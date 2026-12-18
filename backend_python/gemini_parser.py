import io
import json
import logging
import os
import secrets
import time
from typing import Any

from google import genai
from google.genai import types
from pypdf import PdfReader

from schemas import ResumeData, sanitize_url

logger = logging.getLogger("foliocraft.parser")

PRIMARY_MODEL = "gemini-3.5-flash-lite"
FALLBACK_MODEL = "gemini-4-hydrogen"
RETRY_SLEEP_SECONDS = 0.5
MIN_EXTRACTED_PDF_CHARS = 80
MAX_EXTRACTED_TEXT_CHARS = 50_000

SYSTEM_INSTRUCTION = """You are a precision resume parser and portfolio copy editor.
Extract every factual detail from the provided resume (PDF or plain text) into the requested JSON schema.
Rules:
1. Never invent companies, degrees, metrics, or URLs that are not in the resume.
2. Write the "summary" in clean, confident first-person prose suitable for a personal portfolio website (2-3 sentences).
3. If the resume has projects, craft a punchy 6-12 word "tagline" for each project and mark the top 1-2 projects as featured: true.
4. Group technical and domain skills cleanly into 2-4 logical categories.
5. For any missing optional URL or field, return an empty string "".
6. Keep bullet highlights crisp, impact-focused, and free of raw PDF line-break artifacts.
7. If a project includes a GitHub/GitLab/repository link, put it in "repoUrl"; if it includes a live demo or deployed website link, put it in "liveUrl". Leave them "" if not provided for that project."""

RESUME_RESPONSE_SCHEMA: dict[str, Any] = {
    "type": "OBJECT",
    "properties": {
        "basics": {
            "type": "OBJECT",
            "properties": {
                "fullName": {"type": "STRING"},
                "headline": {"type": "STRING"},
                "location": {"type": "STRING"},
                "email": {"type": "STRING"},
                "summary": {"type": "STRING"},
                "availabilityBadge": {"type": "STRING"},
                "links": {
                    "type": "OBJECT",
                    "properties": {
                        "github": {"type": "STRING"},
                        "linkedin": {"type": "STRING"},
                        "website": {"type": "STRING"},
                        "twitter": {"type": "STRING"},
                    },
                    "required": ["github", "linkedin", "website", "twitter"],
                },
            },
            "required": [
                "fullName",
                "headline",
                "location",
                "email",
                "summary",
                "availabilityBadge",
                "links",
            ],
        },
        "experience": {
            "type": "ARRAY",
            "items": {
                "type": "OBJECT",
                "properties": {
                    "company": {"type": "STRING"},
                    "role": {"type": "STRING"},
                    "startDate": {"type": "STRING"},
                    "endDate": {"type": "STRING"},
                    "location": {"type": "STRING"},
                    "highlights": {
                        "type": "ARRAY",
                        "items": {"type": "STRING"},
                    },
                },
                "required": ["company", "role", "startDate", "endDate", "location", "highlights"],
            },
        },
        "projects": {
            "type": "ARRAY",
            "items": {
                "type": "OBJECT",
                "properties": {
                    "name": {"type": "STRING"},
                    "tagline": {"type": "STRING"},
                    "description": {"type": "STRING"},
                    "techStack": {
                        "type": "ARRAY",
                        "items": {"type": "STRING"},
                    },
                    "liveUrl": {"type": "STRING"},
                    "repoUrl": {"type": "STRING"},
                    "featured": {"type": "BOOLEAN"},
                },
                "required": [
                    "name",
                    "tagline",
                    "description",
                    "techStack",
                    "liveUrl",
                    "repoUrl",
                    "featured",
                ],
            },
        },
        "education": {
            "type": "ARRAY",
            "items": {
                "type": "OBJECT",
                "properties": {
                    "school": {"type": "STRING"},
                    "degree": {"type": "STRING"},
                    "year": {"type": "STRING"},
                },
                "required": ["school", "degree", "year"],
            },
        },
        "skills": {
            "type": "ARRAY",
            "items": {
                "type": "OBJECT",
                "properties": {
                    "category": {"type": "STRING"},
                    "items": {
                        "type": "ARRAY",
                        "items": {"type": "STRING"},
                    },
                },
                "required": ["category", "items"],
            },
        },
    },
    "required": ["basics", "experience", "projects", "education", "skills"],
}


def _get_gemini_client() -> genai.Client:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError(
            "GEMINI_API_KEY is not configured. Add it to backend_python/.env before parsing resumes."
        )
    return genai.Client(api_key=api_key)


def _normalize_parsed_resume(raw: dict[str, Any]) -> ResumeData:
    basics_raw = raw.get("basics") if isinstance(raw.get("basics"), dict) else {}
    links_raw = basics_raw.get("links") if isinstance(basics_raw.get("links"), dict) else {}

    experience_raw = raw.get("experience") if isinstance(raw.get("experience"), list) else []
    projects_raw = raw.get("projects") if isinstance(raw.get("projects"), list) else []
    education_raw = raw.get("education") if isinstance(raw.get("education"), list) else []
    skills_raw = raw.get("skills") if isinstance(raw.get("skills"), list) else []

    normalized_experience = []
    for idx, item in enumerate(experience_raw[:20]):
        if not isinstance(item, dict):
            continue
        company = str(item.get("company") or "")[:140]
        role = str(item.get("role") or "")[:140]
        if not company and not role:
            continue
        raw_highlights = item.get("highlights") if isinstance(item.get("highlights"), list) else []
        highlights = [str(h).strip()[:500] for h in raw_highlights if str(h).strip()][:12]
        normalized_experience.append(
            {
                "id": f"exp-{idx + 1}-{secrets.token_hex(3)}",
                "company": company,
                "role": role,
                "startDate": str(item.get("startDate") or "")[:60],
                "endDate": str(item.get("endDate") or "Present")[:60],
                "location": str(item.get("location") or "")[:100],
                "highlights": highlights,
            }
        )

    normalized_projects = []
    for idx, item in enumerate(projects_raw[:20]):
        if not isinstance(item, dict):
            continue
        name = str(item.get("name") or "")[:140]
        if not name:
            continue
        raw_stack = item.get("techStack") if isinstance(item.get("techStack"), list) else []
        tech_stack = [str(t).strip()[:60] for t in raw_stack if str(t).strip()][:16]
        normalized_projects.append(
            {
                "id": f"proj-{idx + 1}-{secrets.token_hex(3)}",
                "name": name,
                "tagline": str(item.get("tagline") or "")[:220],
                "description": str(item.get("description") or "")[:2000],
                "techStack": tech_stack,
                "liveUrl": sanitize_url(str(item.get("liveUrl") or "")),
                "repoUrl": sanitize_url(str(item.get("repoUrl") or "")),
                "coverImage": "",
                "featured": bool(item.get("featured")) if "featured" in item else idx < 2,
            }
        )

    normalized_education = []
    for idx, item in enumerate(education_raw[:10]):
        if not isinstance(item, dict):
            continue
        school = str(item.get("school") or "")[:160]
        degree = str(item.get("degree") or "")[:180]
        if not school and not degree:
            continue
        normalized_education.append(
            {
                "id": f"edu-{idx + 1}-{secrets.token_hex(3)}",
                "school": school,
                "degree": degree,
                "year": str(item.get("year") or "")[:60],
            }
        )

    normalized_skills = []
    for idx, item in enumerate(skills_raw[:12]):
        if not isinstance(item, dict):
            continue
        raw_items = item.get("items") if isinstance(item.get("items"), list) else []
        items = [str(x).strip()[:60] for x in raw_items if str(x).strip()][:24]
        if not items:
            continue
        normalized_skills.append(
            {
                "id": f"skill-{idx + 1}-{secrets.token_hex(3)}",
                "category": str(item.get("category") or "Core Skills")[:80],
                "items": items,
            }
        )

    candidate = {
        "basics": {
            "fullName": str(basics_raw.get("fullName") or "Your Name")[:120],
            "headline": str(basics_raw.get("headline") or "Builder & Technologist")[:200],
            "location": str(basics_raw.get("location") or "")[:120],
            "email": str(basics_raw.get("email") or "")[:160],
            "summary": str(basics_raw.get("summary") or "")[:2000],
            "availabilityBadge": str(
                basics_raw.get("availabilityBadge") or "Open to opportunities"
            )[:100],
            "avatarUrl": "",
            "links": {
                "github": sanitize_url(str(links_raw.get("github") or "")),
                "linkedin": sanitize_url(str(links_raw.get("linkedin") or "")),
                "website": sanitize_url(str(links_raw.get("website") or "")),
                "twitter": sanitize_url(str(links_raw.get("twitter") or "")),
            },
        },
        "experience": normalized_experience,
        "projects": normalized_projects,
        "education": normalized_education,
        "skills": normalized_skills,
    }

    return ResumeData.model_validate(candidate)


def _extract_pdf_text_and_links(pdf_bytes: bytes) -> str | None:
    """Extract plain text and embedded URI links from a PDF; return None for scanned/empty PDFs."""
    try:
        reader = PdfReader(io.BytesIO(pdf_bytes))
    except Exception as exc:  # noqa: BLE001
        logger.warning("Local PDF reader failed, falling back to raw PDF bytes: %s", exc)
        return None

    page_chunks: list[str] = []
    seen_links: set[str] = set()
    ordered_links: list[str] = []

    for page in reader.pages:
        try:
            page_text = (page.extract_text() or "").strip()
        except Exception:  # noqa: BLE001
            page_text = ""
        if page_text:
            page_chunks.append(page_text)

        try:
            annots = page.get("/Annots") or []
            for annot_ref in annots:
                annot = annot_ref.get_object()
                action = annot.get("/A") if hasattr(annot, "get") else None
                action_obj = action.get_object() if hasattr(action, "get_object") else action
                uri = action_obj.get("/URI") if hasattr(action_obj, "get") else None
                if isinstance(uri, str):
                    clean_uri = uri.strip()
                    if clean_uri and clean_uri not in seen_links:
                        seen_links.add(clean_uri)
                        ordered_links.append(clean_uri)
        except Exception:  # noqa: BLE001
            continue

    combined_text = "\n\n".join(page_chunks).strip()
    if len(combined_text) < MIN_EXTRACTED_PDF_CHARS:
        return None

    if ordered_links:
        links_block = "\n".join(f"- {link}" for link in ordered_links[:40])
        combined_text = f"{combined_text}\n\nEmbedded hyperlinks in PDF:\n{links_block}"

    return combined_text[:MAX_EXTRACTED_TEXT_CHARS]


def parse_resume_with_gemini(
    *,
    pdf_bytes: bytes | None = None,
    text: str | None = None,
) -> ResumeData:
    """Call Gemini on the server to turn a PDF or pasted resume into structured JSON."""
    client = _get_gemini_client()

    extracted_pdf_text: str | None = None
    if pdf_bytes:
        extracted_pdf_text = _extract_pdf_text_and_links(pdf_bytes)

    if extracted_pdf_text:
        logger.info("Extracted %d chars locally from PDF; sending plain text to Gemini.", len(extracted_pdf_text))
        contents: list[Any] = [
            f"Parse the following resume text completely into the structured JSON portfolio schema:\n\n{extracted_pdf_text}"
        ]
    elif pdf_bytes:
        logger.info("PDF had minimal extractable text; sending raw PDF bytes to Gemini.")
        contents = [
            types.Part.from_bytes(data=pdf_bytes, mime_type="application/pdf"),
            "Parse this PDF resume completely into the structured JSON portfolio schema.",
        ]
    elif text:
        contents = [
            f"Parse the following resume text completely into the structured JSON portfolio schema:\n\n{text}"
        ]
    else:
        raise ValueError("Provide either a PDF resume file or pasted resume text.")

    models_to_try = [PRIMARY_MODEL, FALLBACK_MODEL]
    last_error: Exception | None = None
    saw_quota_error = False

    for model_name in models_to_try:
        max_attempts = 2
        for attempt in range(max_attempts):
            try:
                started_at = time.perf_counter()
                thinking_level = "MINIMAL" if model_name == PRIMARY_MODEL else "LOW"
                config_kwargs: dict[str, Any] = {
                    "system_instruction": SYSTEM_INSTRUCTION,
                    "response_mime_type": "application/json",
                    "response_schema": RESUME_RESPONSE_SCHEMA,
                    "thinking_config": types.ThinkingConfig(
                        thinking_level=thinking_level
                    ),
                }

                response = client.models.generate_content(
                    model=model_name,
                    contents=contents,
                    config=types.GenerateContentConfig(**config_kwargs),
                )

                raw_text = (response.text or "").strip()
                if not raw_text:
                    raise RuntimeError("The AI parser returned an empty response. Please try again.")

                parsed_json = json.loads(raw_text)
                if not isinstance(parsed_json, dict):
                    raise RuntimeError("Unexpected AI output format.")
                elapsed = time.perf_counter() - started_at
                logger.info("Resume parsed with %s in %.2fs", model_name, elapsed)
                return _normalize_parsed_resume(parsed_json)

            except Exception as exc:  # noqa: BLE001
                last_error = exc
                msg = str(exc)
                if any(
                    token in msg
                    for token in ("INVALID_ARGUMENT", "API_KEY_INVALID", "PERMISSION_DENIED")
                ):
                    raise
                if "RESOURCE_EXHAUSTED" in msg or "429" in msg:
                    saw_quota_error = True
                    break
                if attempt < max_attempts - 1:
                    time.sleep(RETRY_SLEEP_SECONDS)

    if saw_quota_error:
        raise RuntimeError(
            "RESOURCE_EXHAUSTED: Free-tier daily Gemini quota reached and fallback model is temporarily busy."
        )

    if last_error is not None:
        raise last_error
    raise RuntimeError("Unable to parse resume right now. Please try again.")
