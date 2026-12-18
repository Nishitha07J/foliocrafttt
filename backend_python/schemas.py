import re
from typing import Literal
from urllib.parse import urlparse

from pydantic import BaseModel, Field

RESERVED_SLUGS: set[str] = {
    "editor",
    "studio",
    "api",
    "admin",
    "u",
    "create",
    "about",
    "login",
    "signup",
    "dashboard",
    "pricing",
    "assets",
    "src",
    "index",
    "sample",
    "health",
}

SLUG_REGEX = re.compile(r"^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$")


def sanitize_url(raw_url: str | None) -> str:
    """Allow only safe http/https URLs or bundled /src/assets/ paths."""
    if not raw_url or not isinstance(raw_url, str):
        return ""
    trimmed = raw_url.strip()
    if not trimmed:
        return ""

    if trimmed.startswith("/src/assets/"):
        return trimmed

    candidate = trimmed
    if not re.match(r"^[a-zA-Z][a-zA-Z0-9+.-]*:", candidate):
        candidate = f"https://{candidate}"

    try:
        parsed = urlparse(candidate)
        if parsed.scheme in ("http", "https") and parsed.netloc:
            return parsed.geturl()
        return ""
    except ValueError:
        return ""


class ResumeLinks(BaseModel):
    github: str = Field(default="", max_length=300)
    linkedin: str = Field(default="", max_length=300)
    website: str = Field(default="", max_length=300)
    twitter: str = Field(default="", max_length=300)


class ResumeExperience(BaseModel):
    id: str = Field(..., max_length=80)
    company: str = Field(..., max_length=140)
    role: str = Field(..., max_length=140)
    startDate: str = Field(..., max_length=60)
    endDate: str = Field(..., max_length=60)
    location: str = Field(default="", max_length=100)
    highlights: list[str] = Field(default_factory=list, max_length=12)


class ResumeProject(BaseModel):
    id: str = Field(..., max_length=80)
    name: str = Field(..., max_length=140)
    tagline: str = Field(..., max_length=220)
    description: str = Field(..., max_length=2000)
    techStack: list[str] = Field(default_factory=list, max_length=16)
    liveUrl: str = Field(default="", max_length=300)
    repoUrl: str = Field(default="", max_length=300)
    coverImage: str = Field(default="", max_length=400)
    featured: bool = False


class ResumeEducation(BaseModel):
    id: str = Field(..., max_length=80)
    school: str = Field(..., max_length=160)
    degree: str = Field(..., max_length=180)
    year: str = Field(..., max_length=60)


class ResumeSkillGroup(BaseModel):
    id: str = Field(..., max_length=80)
    category: str = Field(..., max_length=80)
    items: list[str] = Field(default_factory=list, max_length=24)


class ResumeBasics(BaseModel):
    fullName: str = Field(..., max_length=120)
    headline: str = Field(..., max_length=200)
    location: str = Field(default="", max_length=120)
    email: str = Field(default="", max_length=160)
    summary: str = Field(..., max_length=2000)
    availabilityBadge: str = Field(default="Open to opportunities", max_length=100)
    avatarUrl: str = Field(default="", max_length=400)
    links: ResumeLinks = Field(default_factory=ResumeLinks)


class ResumeData(BaseModel):
    basics: ResumeBasics
    experience: list[ResumeExperience] = Field(default_factory=list, max_length=20)
    projects: list[ResumeProject] = Field(default_factory=list, max_length=20)
    education: list[ResumeEducation] = Field(default_factory=list, max_length=10)
    skills: list[ResumeSkillGroup] = Field(default_factory=list, max_length=12)


class PortfolioStyle(BaseModel):
    templateId: Literal["editorial", "bento", "noir"]
    paletteId: Literal[
        "paper-ink",
        "slate-cobalt",
        "obsidian-lime",
        "sage-charcoal",
        "midnight-violet",
    ]
    colorMode: Literal["light", "dark"]


class PublishPortfolioRequest(BaseModel):
    slug: str = Field(..., min_length=1, max_length=60)
    resume: ResumeData
    style: PortfolioStyle
    editToken: str | None = None


class PublishedPortfolioPublic(BaseModel):
    slug: str
    resume: ResumeData
    style: PortfolioStyle
    views: int
    createdAt: str
    updatedAt: str


SAMPLE_RESUME: dict = {
    "basics": {
        "fullName": "Elena Vance",
        "headline": "Design Engineer & Full-Stack Product Builder",
        "location": "Seattle, WA",
        "email": "elena@vance.studio",
        "summary": (
            "I build tactile web software at the intersection of distributed systems "
            "and interface craft. Over the past 6 years I have led design systems, "
            "real-time collaborative canvases, and developer tooling used by 1.8M monthly creators."
        ),
        "availabilityBadge": "Available for Principal / Founding Roles",
        "avatarUrl": "/src/assets/images/sample_avatar_1796832190115.jpg",
        "links": {
            "github": "https://github.com/elenavance",
            "linkedin": "https://linkedin.com/in/elenavance",
            "website": "https://vance.studio",
            "twitter": "https://x.com/elenavance",
        },
    },
    "experience": [
        {
            "id": "exp-1",
            "company": "Linearity Labs",
            "role": "Staff Design Engineer",
            "startDate": "2023",
            "endDate": "Present",
            "location": "Seattle, WA",
            "highlights": [
                "Architected a multiplayer vector layout engine in TypeScript and WebGL, reducing frame latency from 28ms to 6.4ms on 10,000-node documents.",
                "Unified 48 design-system primitives across 4 product surfaces, cutting front-end bundle size by 34% while achieving WCAG AA compliance.",
                "Mentored 7 product engineers on motion choreography, keyboard-first command palettes, and performance profiling.",
            ],
        },
        {
            "id": "exp-2",
            "company": "Veloce Cloud",
            "role": "Senior Frontend Engineer",
            "startDate": "2021",
            "endDate": "2023",
            "location": "San Francisco, CA",
            "highlights": [
                "Designed and shipped the zero-config deployment dashboard serving 140k weekly developers with real-time edge log streaming.",
                "Built an interactive edge-routing visualizer in React and SVG that lowered deployment misconfiguration tickets by 41%.",
            ],
        },
        {
            "id": "exp-3",
            "company": "Kanso Studio",
            "role": "Product Engineer",
            "startDate": "2019",
            "endDate": "2021",
            "location": "Remote",
            "highlights": [
                "Delivered bespoke interactive editorial sites and e-commerce storefronts for independent architecture and industrial design studios.",
                "Engineered an automated static asset pipeline optimizing Core Web Vitals to 99+ Lighthouse performance across client launches.",
            ],
        },
    ],
    "projects": [
        {
            "id": "proj-1",
            "name": "Prism Atelier",
            "tagline": "Browser-native spatial design system & token compiler",
            "description": (
                "An open-source visual workspace for crafting accessible color systems, "
                "optical type scales, and multi-platform CSS/Tailwind tokens. Features live "
                "contrast auditing, perceptual OKLCH curves, and instant GitHub PR synchronization."
            ),
            "techStack": ["TypeScript", "React", "Tailwind CSS", "WebGL", "Node.js"],
            "liveUrl": "https://vance.studio/prism",
            "repoUrl": "https://github.com/elenavance/prism-atelier",
            "coverImage": "/src/assets/images/sample_project_cover_1796832191335.jpg",
            "featured": True,
        },
        {
            "id": "proj-2",
            "name": "PulseDB Inspector",
            "tagline": "Keyboard-driven latency profiler for serverless Postgres",
            "description": (
                "Zero-install browser companion that turns verbose EXPLAIN ANALYZE outputs "
                "into interactive flamegraphs and index recommendations. Used by over 18,000 "
                "engineers weekly to diagnose slow production queries."
            ),
            "techStack": ["TypeScript", "PostgreSQL", "Vite", "FastAPI", "D3"],
            "liveUrl": "https://vance.studio/pulsedb",
            "repoUrl": "https://github.com/elenavance/pulsedb",
            "coverImage": "",
            "featured": True,
        },
        {
            "id": "proj-3",
            "name": "MonoType Press",
            "tagline": "Markdown-to-monograph publishing engine for technical writers",
            "description": (
                "Transforms plain Markdown manuscripts into print-ready essays and interactive "
                "web monographs with margin sidenotes, live code sandboxes, and clean PDF typesetting."
            ),
            "techStack": ["React", "TypeScript", "Tailwind CSS", "Cloudflare Workers"],
            "liveUrl": "https://vance.studio/monotype",
            "repoUrl": "https://github.com/elenavance/monotype-press",
            "coverImage": "",
            "featured": False,
        },
    ],
    "education": [
        {
            "id": "edu-1",
            "school": "University of Washington",
            "degree": "B.S. in Computer Science & Human-Centered Design",
            "year": "2019",
        }
    ],
    "skills": [
        {
            "id": "skill-1",
            "category": "Frontend & Motion",
            "items": ["TypeScript", "React", "Tailwind CSS", "WebGL", "Vite", "D3"],
        },
        {
            "id": "skill-2",
            "category": "Systems & Backend",
            "items": ["Python", "FastAPI", "PostgreSQL", "SQLAlchemy", "REST APIs"],
        },
        {
            "id": "skill-3",
            "category": "Design Craft",
            "items": ["Design Systems", "Typography", "Prototyping", "Accessibility (WCAG)"],
        },
    ],
}

SAMPLE_STYLE: dict = {
    "templateId": "editorial",
    "paletteId": "slate-cobalt",
    "colorMode": "light",
}
