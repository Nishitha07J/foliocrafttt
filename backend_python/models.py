from datetime import datetime, timezone
from typing import Any

from sqlalchemy import DateTime, Integer, String
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from database import Base


class Portfolio(Base):
    """PostgreSQL table storing published FolioCraft portfolios."""

    __tablename__ = "portfolios"

    # Unique public URL handle, e.g. "elena-vance" -> /u/elena-vance
    slug: Mapped[str] = mapped_column(String(40), primary_key=True, index=True)

    # Structured resume content and visual theme saved as PostgreSQL JSONB
    resume_json: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False)
    style_json: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False)

    # Public visit counter
    views: Mapped[int] = mapped_column(Integer, nullable=False, default=0, server_default="0")

    # Salted scrypt hash of the no-login Private Edit Key (fc_...) — never store plain keys
    edit_token_salt: Mapped[str] = mapped_column(String(64), nullable=False)
    edit_token_hash: Mapped[str] = mapped_column(String(256), nullable=False)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )
