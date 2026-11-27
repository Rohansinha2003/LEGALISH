"""
Authorization helpers: resource ownership and role checks.

Every route that takes a resource id from the URL must resolve it through one of
these helpers so a user can only ever reach their own data. Lookups that fail —
missing record, malformed id, or someone else's record — all raise the same 404,
so the API never reveals whether another user's resource exists.
"""
import uuid

from fastapi import Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.database import get_db
from app.models import (
    Case,
    Consultation,
    Document,
    Lawyer,
    OrganizationMember,
    UserRole,
    WorkflowExecution,
)

settings = get_settings()


def _uuid(value: str, what: str) -> uuid.UUID:
    try:
        return uuid.UUID(str(value))
    except (ValueError, TypeError):
        raise HTTPException(status_code=404, detail=f"{what} not found.")


async def require_owned_case(db: AsyncSession, case_id: str, user_id: str) -> Case:
    """Return the case only if it belongs to the current user."""
    result = await db.execute(
        select(Case).where(Case.id == _uuid(case_id, "Case"), Case.user_id == _uuid(user_id, "User"))
    )
    case = result.scalar_one_or_none()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found.")
    return case


async def require_owned_document(db: AsyncSession, document_id: str, user_id: str) -> Document:
    """Return an uploaded document only if it belongs to the current user."""
    result = await db.execute(
        select(Document).where(
            Document.id == _uuid(document_id, "Document"), Document.user_id == _uuid(user_id, "User")
        )
    )
    doc = result.scalar_one_or_none()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")
    return doc


async def get_lawyer_for_user(db: AsyncSession, user_id: str) -> Lawyer | None:
    result = await db.execute(select(Lawyer).where(Lawyer.user_id == _uuid(user_id, "User")))
    return result.scalar_one_or_none()


async def require_verified_lawyer(db: AsyncSession, user_id: str) -> Lawyer:
    """The current user must have a Bar Council–verified lawyer profile."""
    lawyer = await get_lawyer_for_user(db, user_id)
    if not lawyer or lawyer.verification_status != "verified":
        raise HTTPException(status_code=403, detail="Only verified advocates can perform this action.")
    return lawyer


async def require_consultation_participant(
    db: AsyncSession, consultation_id: str, user_id: str
) -> Consultation:
    """The current user must be the client who opened the consultation or its assigned lawyer."""
    result = await db.execute(select(Consultation).where(Consultation.id == _uuid(consultation_id, "Consultation")))
    consultation = result.scalar_one_or_none()
    if consultation:
        uid = _uuid(user_id, "User")
        if consultation.user_id == uid:
            return consultation
        lawyer = await get_lawyer_for_user(db, user_id)
        if lawyer and consultation.lawyer_id == lawyer.id:
            return consultation
    raise HTTPException(status_code=404, detail="Consultation not found.")


async def require_org_member(
    db: AsyncSession, org_id: str, user_id: str, roles: set[str] | None = None
) -> OrganizationMember:
    """The current user must belong to the organization (optionally with one of `roles`)."""
    result = await db.execute(
        select(OrganizationMember).where(
            OrganizationMember.organization_id == _uuid(org_id, "Organization"),
            OrganizationMember.user_id == _uuid(user_id, "User"),
        )
    )
    member = result.scalar_one_or_none()
    if not member:
        raise HTTPException(status_code=404, detail="Organization not found.")
    if roles and member.role not in roles:
        raise HTTPException(status_code=403, detail="You don't have permission for this organization action.")
    return member


async def require_owned_execution(db: AsyncSession, execution_id: str, user_id: str) -> WorkflowExecution:
    """A workflow execution is reachable only by the owner of the case it runs on."""
    result = await db.execute(
        select(WorkflowExecution)
        .join(Case, Case.id == WorkflowExecution.case_id)
        .where(
            WorkflowExecution.id == _uuid(execution_id, "Workflow execution"),
            Case.user_id == _uuid(user_id, "User"),
        )
    )
    execution = result.scalar_one_or_none()
    if not execution:
        raise HTTPException(status_code=404, detail="Workflow execution not found.")
    return execution


async def is_admin(db: AsyncSession, user_id: str) -> bool:
    result = await db.execute(
        select(UserRole).where(UserRole.user_id == _uuid(user_id, "User"), UserRole.role_name == "admin")
    )
    return result.scalar_one_or_none() is not None


def _current_user_dep():
    # Imported lazily to avoid a circular import (auth.py imports models/db too).
    from app.api.v1.auth import get_current_user_id

    return get_current_user_id


async def require_admin(
    user_id: str = Depends(_current_user_dep()),
    db: AsyncSession = Depends(get_db),
) -> str:
    """Admin-only routes. The development bypass user is treated as admin locally."""
    if settings.dev_auth_bypass or await is_admin(db, user_id):
        return user_id
    raise HTTPException(status_code=403, detail="Admin access required.")


def require_seed_enabled() -> None:
    """Seed/demo-data endpoints exist only when explicitly enabled (never in production)."""
    if not (settings.is_development or settings.ENABLE_SEED_ENDPOINTS):
        raise HTTPException(status_code=404, detail="Not found.")
