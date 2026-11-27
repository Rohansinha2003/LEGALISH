"""Auth API — Supabase JWT verification + user management."""
import uuid
from fastapi import APIRouter, Depends, HTTPException, Header
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.core.config import get_settings
from app.core.logging import get_logger
from app.models import User
from pydantic import BaseModel

router = APIRouter()
settings = get_settings()
logger = get_logger(__name__)
security = HTTPBearer(auto_error=False)


class TokenPayload(BaseModel):
    sub: str
    email: str | None = None


async def get_current_user_id(
    credentials: HTTPAuthorizationCredentials | None = Depends(security),
    db: AsyncSession = Depends(get_db),
) -> str:
    """
    Verify Supabase JWT and return the user ID.
    In development mode without Supabase configured, accepts a test header.
    """
    if settings.dev_auth_bypass:
        # Development without Supabase: every request is the fixed dev user.
        return await _get_or_create_dev_user(db)

    if not credentials:
        raise HTTPException(status_code=401, detail="Authentication required.")

    token = credentials.credentials
    payload = await _verify_supabase_jwt(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token.")

    user_id = payload.get("sub")
    email = payload.get("email")

    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token payload.")

    # Ensure user exists in our DB (sync with Supabase auth)
    await _ensure_user_exists(db, user_id, email)
    return user_id


_JWKS_CACHE: dict = {"keys": None, "fetched_at": 0.0}
_JWKS_TTL_SECONDS = 600
_ASYMMETRIC_ALGS = ["RS256", "ES256", "EdDSA"]


async def _get_jwks() -> dict | None:
    """Fetch (and cache) the project's public signing keys."""
    import time
    import httpx

    if _JWKS_CACHE["keys"] and time.time() - _JWKS_CACHE["fetched_at"] < _JWKS_TTL_SECONDS:
        return _JWKS_CACHE["keys"]
    url = f"{settings.SUPABASE_URL.rstrip('/')}/auth/v1/.well-known/jwks.json"
    try:
        async with httpx.AsyncClient(timeout=5) as client:
            res = await client.get(url)
            res.raise_for_status()
            _JWKS_CACHE.update(keys=res.json(), fetched_at=time.time())
            return _JWKS_CACHE["keys"]
    except Exception as e:
        logger.warning("jwks_fetch_failed", error=str(e))
        return _JWKS_CACHE["keys"]  # fall back to last good keys, if any


async def _verify_supabase_jwt(token: str) -> dict | None:
    """
    Verify a Supabase access token: signature, expiry and audience.

    - HS256 tokens (legacy projects) are checked against SUPABASE_JWT_SECRET.
    - RS256/ES256 tokens (asymmetric signing keys) are checked against the JWKS endpoint.
    The public anon key is never used as a verification secret.
    """
    from jose import jwt

    try:
        alg = jwt.get_unverified_header(token).get("alg")
        if alg == "HS256":
            if not settings.SUPABASE_JWT_SECRET:
                logger.error("jwt_secret_missing", msg="HS256 token received but SUPABASE_JWT_SECRET is not set")
                return None
            key, algorithms = settings.SUPABASE_JWT_SECRET, ["HS256"]
        elif alg in _ASYMMETRIC_ALGS:
            key = await _get_jwks()
            if not key:
                return None
            algorithms = [alg]
        else:
            return None

        return jwt.decode(
            token,
            key,
            algorithms=algorithms,
            audience="authenticated",
            options={"verify_exp": True, "verify_aud": True},
        )
    except Exception as e:
        logger.warning("jwt_verification_failed", error=str(e))
        return None


async def _ensure_user_exists(db: AsyncSession, user_id: str, email: str | None):
    """
    Create the local user row on first sign-in.

    Safe under concurrency: a new user's first page load fires several requests at
    once, and only one INSERT can win. A failed INSERT is always rolled back so the
    request's session stays usable.
    """
    from sqlalchemy.exc import IntegrityError

    uid = uuid.UUID(user_id)

    async def exists() -> bool:
        return (await db.execute(select(User.id).where(User.id == uid))).scalar_one_or_none() is not None

    if await exists():
        return

    # Reserved .invalid TLD: a placeholder that can never be a real, deliverable address.
    candidates = ([email] if email else []) + [f"{user_id}@users.invalid"]
    for candidate in candidates:
        try:
            db.add(User(id=uid, email=candidate))
            await db.commit()
            return
        except IntegrityError:
            await db.rollback()
            if await exists():
                return  # another concurrent request created this user first
            # The email belongs to a different (older) account, e.g. a deleted and re-created
            # Supabase user. Never merge accounts; fall through to the placeholder email.
            logger.warning("user_email_conflict", user_id=user_id)
    raise HTTPException(status_code=503, detail="We couldn't set up your account. Please try again.")


async def _get_or_create_dev_user(db: AsyncSession) -> str:
    """Create/return a fixed development user."""
    dev_user_id = "00000000-0000-0000-0000-000000000001"
    try:
        result = await db.execute(select(User).where(User.id == uuid.UUID(dev_user_id)))
        user = result.scalar_one_or_none()
        if not user:
            user = User(id=uuid.UUID(dev_user_id), email="dev@legalsaathi.dev", full_name="Dev User")
            db.add(user)
            await db.commit()
    except Exception:
        # Usually a concurrent first request created it; keep the session usable.
        await db.rollback()
    return dev_user_id


@router.get("/me")
async def get_me(user_id: str = Depends(get_current_user_id), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.id == uuid.UUID(user_id)))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
    return {"id": str(user.id), "email": user.email, "full_name": user.full_name}
