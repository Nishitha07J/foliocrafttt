import hashlib
import hmac
import math
import secrets
import time
from collections import defaultdict

from schemas import RESERVED_SLUGS, SLUG_REGEX


def hash_edit_token(token: str, salt: str) -> str:
    """Hash a Private Edit Key using salted scrypt (never store raw tokens in PostgreSQL)."""
    derived = hashlib.scrypt(
        token.encode("utf-8"),
        salt=salt.encode("utf-8"),
        n=16384,
        r=8,
        p=1,
        dklen=64,
    )
    return derived.hex()


def verify_edit_token(token: str, salt: str, expected_hash: str) -> bool:
    """Constant-time verification of a Private Edit Key against its stored scrypt hash."""
    if not token or not salt or not expected_hash:
        return False
    actual_hash = hash_edit_token(token, salt)
    return hmac.compare_digest(actual_hash, expected_hash)


def generate_edit_token() -> tuple[str, str, str]:
    """Generate a new (plain_token, salt, token_hash) tuple for a newly published portfolio."""
    plain_token = f"fc_{secrets.token_hex(20)}"
    salt = secrets.token_hex(16)
    token_hash = hash_edit_token(plain_token, salt)
    return plain_token, salt, token_hash


def validate_slug(slug: str) -> tuple[bool, str | None]:
    """Validate handle length, allowed characters, and reserved paths."""
    clean = slug.strip().lower()
    if not SLUG_REGEX.match(clean):
        return (
            False,
            "Use 3 to 40 lowercase letters, numbers, or hyphens (cannot start or end with a hyphen).",
        )
    if clean in RESERVED_SLUGS:
        return (
            False,
            f'"{clean}" is reserved. Please pick another handle.',
        )
    return True, None


class SlidingWindowRateLimiter:
    """In-memory per-IP rate limiter to protect the AI resume parsing endpoint."""

    def __init__(self, max_requests: int = 15, window_seconds: int = 15 * 60) -> None:
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._hits: dict[str, list[float]] = defaultdict(list)

    def check(self, client_ip: str) -> tuple[bool, int | None]:
        now = time.monotonic()
        recent = [ts for ts in self._hits[client_ip] if now - ts < self.window_seconds]
        if len(recent) >= self.max_requests:
            oldest = recent[0]
            retry_after = max(1, math.ceil(self.window_seconds - (now - oldest)))
            self._hits[client_ip] = recent
            return False, retry_after
        recent.append(now)
        self._hits[client_ip] = recent
        return True, None
