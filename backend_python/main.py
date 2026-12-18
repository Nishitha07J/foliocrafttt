import logging
import os
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from fastapi import Depends, FastAPI, Request
from fastapi.concurrency import run_in_threadpool
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy import select, text, update
from sqlalchemy.orm import Session
from starlette.datastructures import UploadFile

from database import Base, SessionLocal, engine, get_db
from gemini_parser import parse_resume_with_gemini
from models import Portfolio
from schemas import (
    PublishedPortfolioPublic,
    PublishPortfolioRequest,
    ResumeData,
    SAMPLE_RESUME,
    SAMPLE_STYLE,
    sanitize_url,
)
from security import (
    SlidingWindowRateLimiter,
    generate_edit_token,
    validate_slug,
    verify_edit_token,
)

logger = logging.getLogger("foliocraft.api")

MAX_PDF_BYTES = 5 * 1024 * 1024  # 5 MB
MAX_TEXT_CHARS = 50_000
parse_rate_limiter = SlidingWindowRateLimiter(max_requests=15, window_seconds=15 * 60)


def _serialize_portfolio(row: Portfolio) -> dict[str, Any]:
    return PublishedPortfolioPublic(
        slug=row.slug,
        resume=ResumeData.model_validate(row.resume_json),
        style=row.style_json,
        views=row.views,
        createdAt=row.created_at.isoformat(),
        updatedAt=row.updated_at.isoformat(),
    ).model_dump()


def _sanitize_resume_urls(resume: ResumeData) -> dict[str, Any]:
    data = resume.model_dump()
    basics = data["basics"]
    basics["avatarUrl"] = sanitize_url(basics.get("avatarUrl"))
    links = basics["links"]
    for key in ("github", "linkedin", "website", "twitter"):
        links[key] = sanitize_url(links.get(key))
    for project in data["projects"]:
        project["liveUrl"] = sanitize_url(project.get("liveUrl"))
        project["repoUrl"] = sanitize_url(project.get("repoUrl"))
        project["coverImage"] = sanitize_url(project.get("coverImage"))
    return data


def _seed_demo_portfolio() -> None:
    """Create the sample Elena Vance portfolio on first startup if it is not yet in PostgreSQL."""
    with SessionLocal() as db:
        existing = db.get(Portfolio, "elena-vance")
        if existing is None:
            _, salt, token_hash = generate_edit_token()
            now = datetime.now(timezone.utc)
            demo = Portfolio(
                slug="elena-vance",
                resume_json=SAMPLE_RESUME,
                style_json=SAMPLE_STYLE,
                views=128,
                edit_token_salt=salt,
                edit_token_hash=token_hash,
                created_at=now,
                updated_at=now,
            )
            db.add(demo)
            db.commit()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    # Automatically create PostgreSQL tables on startup and seed the demo portfolio
    Base.metadata.create_all(bind=engine)
    _seed_demo_portfolio()
    yield


app = FastAPI(
    title="FolioCraft API",
    description="Python + FastAPI + PostgreSQL backend for FolioCraft resume-to-portfolio studio.",
    version="1.0.0",
    lifespan=lifespan,
)

# Explicit CORS origins (never use wildcard '*' with Authorization headers)
configured_origin = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173").strip()
allowed_origins = list(
    dict.fromkeys(
        [
            configured_origin,
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "http://localhost:3000",
            "http://127.0.0.1:3000",
        ]
    )
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(_request: Request, _exc: RequestValidationError):
    return JSONResponse(
        status_code=400,
        content={"error": "Resume data validation failed. Please check your fields and lengths."},
    )


@app.get("/api/health")
def health_check(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    return {"ok": True, "backend": "fastapi", "database": "postgresql"}


@app.post("/api/parse-resume")
async def parse_resume(request: Request):
    client_ip = request.client.host if request.client else "unknown"
    allowed, retry_after = parse_rate_limiter.check(client_ip)
    if not allowed:
        return JSONResponse(
            status_code=429,
            content={
                "error": f"Too many resume parses in a short time. Please try again in {retry_after} seconds."
            },
        )

    content_type = request.headers.get("content-type", "")
    pdf_bytes: bytes | None = None
    resume_text: str | None = None

    if "multipart/form-data" in content_type:
        form = await request.form()
        uploaded = form.get("file")
        if not isinstance(uploaded, UploadFile):
            return JSONResponse(
                status_code=400,
                content={"error": "Please upload a PDF file under the 'file' field."},
            )
        raw_bytes = await uploaded.read(MAX_PDF_BYTES + 1)
        if len(raw_bytes) > MAX_PDF_BYTES:
            return JSONResponse(
                status_code=400,
                content={"error": "PDF file exceeds the 5 MB size limit."},
            )
        is_pdf_magic = len(raw_bytes) >= 5 and raw_bytes[:5] == b"%PDF-"
        if uploaded.content_type != "application/pdf" and not is_pdf_magic:
            return JSONResponse(
                status_code=400,
                content={"error": "Please upload a valid PDF document (.pdf)."},
            )
        pdf_bytes = raw_bytes
    else:
        try:
            body = await request.json()
        except Exception:  # noqa: BLE001
            return JSONResponse(
                status_code=400,
                content={"error": "Invalid JSON body."},
            )
        raw_text = body.get("text") if isinstance(body, dict) else ""
        cleaned = raw_text.strip() if isinstance(raw_text, str) else ""
        if len(cleaned) < 25:
            return JSONResponse(
                status_code=400,
                content={
                    "error": "Please paste at least a short resume (25+ characters) or upload a PDF file."
                },
            )
        if len(cleaned) > MAX_TEXT_CHARS:
            return JSONResponse(
                status_code=400,
                content={"error": "Resume text is too long. Please keep it under 50,000 characters."},
            )
        resume_text = cleaned

    try:
        parsed_resume = await run_in_threadpool(
            parse_resume_with_gemini,
            pdf_bytes=pdf_bytes,
            text=resume_text,
        )
        return {"resume": parsed_resume.model_dump()}
    except Exception as exc:  # noqa: BLE001
        message = str(exc)
        if any(k in message for k in ("API_KEY_INVALID", "PERMISSION_DENIED", "GEMINI_API_KEY")):
            logger.warning("Gemini API key is missing or invalid.")
            return JSONResponse(
                status_code=500,
                content={
                    "error": "AI parsing service is not configured. Check GEMINI_API_KEY in backend_python/.env."
                },
            )
        if "RESOURCE_EXHAUSTED" in message or "429" in message:
            logger.warning("Gemini API quota limit reached.")
            return JSONResponse(
                status_code=429,
                content={
                    "error": (
                        "Free-tier daily Gemini API quota has been reached. "
                        "Use a billing-enabled API key in backend_python/.env or try again after the daily reset."
                    )
                },
            )
        if "UNAVAILABLE" in message or "503" in message or "high demand" in message:
            logger.warning("Gemini API temporarily experiencing high demand.")
            return JSONResponse(
                status_code=429,
                content={
                    "error": "The AI resume parser is temporarily experiencing high demand. Please wait a few seconds and try again."
                },
            )
        if any(k in message for k in ("INVALID_ARGUMENT", "corrupted", "malformed")):
            logger.warning("Uploaded PDF could not be read by Gemini.")
            return JSONResponse(
                status_code=400,
                content={
                    "error": "This PDF could not be read. Try exporting a fresh PDF or switch to the Paste Text tab."
                },
            )
        logger.exception("Unexpected error parsing resume")
        return JSONResponse(
            status_code=500,
            content={"error": "Failed to parse resume. Please try again or paste your resume text."},
        )


@app.get("/api/portfolios/{slug}/availability")
def check_slug_availability(slug: str, db: Session = Depends(get_db)):
    clean_slug = slug.strip().lower()
    valid, reason = validate_slug(clean_slug)
    if not valid:
        return {"available": False, "valid": False, "reason": reason}

    exists = db.scalar(select(Portfolio.slug).where(Portfolio.slug == clean_slug)) is not None
    return {
        "available": not exists,
        "valid": True,
        "reason": None
        if not exists
        else "Already claimed — enter its Private Edit Key to update, or try another handle.",
    }


@app.get("/api/portfolios/{slug}")
def get_portfolio(slug: str, db: Session = Depends(get_db)):
    clean_slug = slug.strip().lower()
    row = db.get(Portfolio, clean_slug)
    if row is None:
        return JSONResponse(status_code=404, content={"error": "Portfolio not found."})
    return {"portfolio": _serialize_portfolio(row)}


@app.post("/api/portfolios/{slug}/view")
def increment_portfolio_views(slug: str, db: Session = Depends(get_db)):
    clean_slug = slug.strip().lower()
    stmt = (
        update(Portfolio)
        .where(Portfolio.slug == clean_slug)
        .values(views=Portfolio.views + 1)
        .returning(Portfolio.views)
    )
    new_views = db.execute(stmt).scalar_one_or_none()
    if new_views is None:
        return JSONResponse(status_code=404, content={"error": "Portfolio not found."})
    db.commit()
    return {"views": new_views}


@app.post("/api/portfolios")
def publish_or_update_portfolio(
    payload: PublishPortfolioRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    clean_slug = payload.slug.strip().lower()
    valid, reason = validate_slug(clean_slug)
    if not valid:
        return JSONResponse(status_code=400, content={"error": reason or "Invalid slug."})

    auth_header = request.headers.get("authorization", "")
    bearer_token = auth_header[7:].strip() if auth_header.startswith("Bearer ") else ""
    body_token = (payload.editToken or "").strip()
    provided_token = bearer_token or body_token

    sanitized_resume = _sanitize_resume_urls(payload.resume)
    style_dict = payload.style.model_dump()
    now = datetime.now(timezone.utc)

    existing = db.get(Portfolio, clean_slug)
    if existing is not None:
        if not verify_edit_token(
            provided_token, existing.edit_token_salt, existing.edit_token_hash
        ):
            return JSONResponse(
                status_code=401,
                content={
                    "error": (
                        "This URL handle is already claimed. Provide its Private Edit Key "
                        "to update it, or choose a new handle."
                    )
                },
            )

        existing.resume_json = sanitized_resume
        existing.style_json = style_dict
        existing.updated_at = now
        db.commit()
        db.refresh(existing)

        return JSONResponse(
            status_code=200,
            content={
                "portfolio": _serialize_portfolio(existing),
                "created": False,
            },
        )

    plain_token, salt, token_hash = generate_edit_token()
    record = Portfolio(
        slug=clean_slug,
        resume_json=sanitized_resume,
        style_json=style_dict,
        views=0,
        edit_token_salt=salt,
        edit_token_hash=token_hash,
        created_at=now,
        updated_at=now,
    )
    db.add(record)
    db.commit()
    db.refresh(record)

    return JSONResponse(
        status_code=201,
        content={
            "portfolio": _serialize_portfolio(record),
            "created": True,
            "editToken": plain_token,
        },
    )


@app.api_route("/api/{path:path}", methods=["GET", "POST", "PUT", "PATCH", "DELETE"])
def api_not_found(path: str):
    return JSONResponse(status_code=404, content={"error": f"API route /api/{path} not found."})


# Optional production static serving: if you run `npm run build`, FastAPI can also serve the React app!
DIST_DIR = Path(__file__).resolve().parent.parent / "dist"
if DIST_DIR.is_dir():
    assets_dir = DIST_DIR / "assets"
    if assets_dir.is_dir():
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")
    src_assets_dir = DIST_DIR / "src" / "assets"
    if src_assets_dir.is_dir():
        app.mount("/src/assets", StaticFiles(directory=src_assets_dir), name="src-assets")

    @app.get("/{full_path:path}")
    def serve_spa(full_path: str):
        dist_root = DIST_DIR.resolve()
        candidate = (dist_root / full_path).resolve()
        if candidate.is_file() and candidate.is_relative_to(dist_root):
            return FileResponse(candidate)
        index_html = DIST_DIR / "index.html"
        if index_html.is_file():
            return FileResponse(index_html)
        return JSONResponse(
            status_code=404,
            content={"error": "Frontend build not found. Run `npm run build` first."},
        )
