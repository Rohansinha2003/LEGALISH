"""
Professional Workspaces API Router (V4).
Provides Lawyer Professional Workspace, NGO / Legal Aid Case Manager,
and Enterprise Tenant-Isolated Knowledge Bases.
"""
import uuid
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.api.v1.auth import get_current_user_id
from app.core.authz import (
    require_verified_lawyer,
    require_consultation_participant,
    require_org_member,
)
from sqlalchemy import select
from app.models import GeneratedDocument
from app.services.lawyer.workspace import LawyerWorkspaceService
from app.services.organization.workspace import OrganizationWorkspaceService
from app.schemas.v4 import (
    LawyerReviewSubmit,
    LawyerFeedbackCreate,
    OrganizationKnowledgeCreate,
)

router = APIRouter()


# --- Advocate Professional Workspace ---

@router.get("/lawyer/dashboard/{lawyer_id}")
async def get_lawyer_dashboard(
    lawyer_id: str,
    db: AsyncSession = Depends(get_db),
    user_id: str = Depends(get_current_user_id),
):
    """Retrieves lawyer professional dashboard metrics, active matters, and pending reviews."""
    lawyer = await require_verified_lawyer(db, user_id)
    if str(lawyer.id) != str(lawyer_id):
        raise HTTPException(status_code=404, detail="Lawyer workspace not found.")
    service = LawyerWorkspaceService(db)
    dashboard = await service.get_dashboard(lawyer_id=lawyer_id)
    return dashboard


@router.post("/lawyer/reviews")
async def submit_lawyer_review(
    payload: LawyerReviewSubmit,
    db: AsyncSession = Depends(get_db),
    user_id: str = Depends(get_current_user_id),
):
    """
    Lawyer signs off on AI-drafted document with SHA-256 signature
    advancing review status badge from AI Generated to Lawyer Approved / Final.
    """
    # Only the verified advocate assigned to this consultation may sign off,
    # and only on a draft that belongs to the consultation's case.
    lawyer = await require_verified_lawyer(db, user_id)
    consultation = await require_consultation_participant(db, payload.consultation_id, user_id)
    if consultation.lawyer_id != lawyer.id:
        raise HTTPException(status_code=403, detail="You are not the advocate on this consultation.")
    if consultation.status == "cancelled":
        raise HTTPException(status_code=403, detail="The client has revoked access to this consultation.")
    try:
        doc_uuid = uuid.UUID(payload.document_id)
    except ValueError:
        raise HTTPException(status_code=404, detail="Document not found.")
    doc = (await db.execute(
        select(GeneratedDocument).where(
            GeneratedDocument.id == doc_uuid,
            GeneratedDocument.case_id == consultation.case_id,
        )
    )).scalar_one_or_none()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")

    service = LawyerWorkspaceService(db)
    review = await service.submit_document_review(
        lawyer_id=str(lawyer.id),
        consultation_id=payload.consultation_id,
        document_id=payload.document_id,
        review_status=payload.review_status,
        correction_notes=payload.correction_notes,
        verified_clauses=payload.verified_clauses,
    )
    return review


@router.post("/lawyer/feedback")
async def submit_lawyer_feedback(
    payload: LawyerFeedbackCreate,
    db: AsyncSession = Depends(get_db),
    user_id: str = Depends(get_current_user_id),
):
    """Submits advocate ground-truth corrections on AI outputs for evaluation logging."""
    # The feedback is always attributed to the caller's own verified profile.
    lawyer = await require_verified_lawyer(db, user_id)
    service = LawyerWorkspaceService(db)
    fb = await service.log_lawyer_feedback(
        lawyer_id=str(lawyer.id),
        case_id=payload.case_id,
        ai_output_type=payload.ai_output_type,
        original_ai_text=payload.original_ai_text,
        corrected_text=payload.corrected_text,
        correction_reason=payload.correction_reason,
    )
    return fb


# --- NGO & Legal Aid Workspace ---

@router.get("/ngo/dashboard/{org_id}")
async def get_ngo_dashboard(
    org_id: str,
    db: AsyncSession = Depends(get_db),
    user_id: str = Depends(get_current_user_id),
):
    """Operational metrics, Section 12 NALSA eligibility breakdown, and DLSA reporting."""
    await require_org_member(db, org_id, user_id)
    service = OrganizationWorkspaceService(db)
    overview = await service.get_ngo_workspace_overview(org_id=org_id)
    return overview


# --- Enterprise Knowledge Base (Tenant Isolated) ---

@router.post("/organization/{org_id}/knowledge")
async def add_org_knowledge_document(
    org_id: str,
    payload: OrganizationKnowledgeCreate,
    db: AsyncSession = Depends(get_db),
    user_id: str = Depends(get_current_user_id),
):
    """Uploads private, tenant-isolated SOP or agreement template."""
    await require_org_member(db, org_id, user_id, roles={"admin", "staff"})
    service = OrganizationWorkspaceService(db)
    doc = await service.add_knowledge_document(
        organization_id=org_id,
        title=payload.title,
        doc_type=payload.doc_type,
        content=payload.content,
    )
    return doc


@router.get("/organization/{org_id}/knowledge")
async def list_org_knowledge_documents(
    org_id: str,
    db: AsyncSession = Depends(get_db),
    user_id: str = Depends(get_current_user_id),
):
    """Lists private knowledge base documents for an organization."""
    await require_org_member(db, org_id, user_id)
    service = OrganizationWorkspaceService(db)
    docs = await service.list_knowledge_documents(organization_id=org_id)
    return docs
