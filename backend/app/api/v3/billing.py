"""
Billing, Subscriptions & Organizations Router (V3).
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.api.v1.auth import get_current_user_id
from app.core.authz import require_owned_case
from app.core.config import get_settings
from app.services.billing.service import PLANS_CATALOG
from app.services.billing.service import BillingService
from app.services.organization.service import OrganizationService
from app.schemas.v3 import (
    PlanItem, PaymentCheckoutRequest, PaymentCheckoutResponse,
    OrganizationCreate, OrganizationItem
)

router = APIRouter()


# --- Subscriptions & Billing ---
@router.get("/plans")
async def get_subscription_plans(db: AsyncSession = Depends(get_db)):
    service = BillingService(db)
    return {"plans": service.get_plans()}


@router.get("/usage")
async def get_usage_and_subscription(
    db: AsyncSession = Depends(get_db),
    user_id: str = Depends(get_current_user_id),
):
    service = BillingService(db)
    return await service.get_user_subscription(user_id)


@router.post("/checkout", response_model=PaymentCheckoutResponse)
async def checkout_payment(
    payload: PaymentCheckoutRequest,
    db: AsyncSession = Depends(get_db),
    user_id: str = Depends(get_current_user_id),
):
    settings = get_settings()
    # No real gateway yet: never grant paid access outside local development.
    if settings.PAYMENT_GATEWAY == "none" and not settings.is_development:
        raise HTTPException(status_code=503, detail="Online payments are not available yet.")
    if settings.PAYMENT_GATEWAY != "none":
        raise HTTPException(status_code=501, detail="Payment gateway integration is not implemented.")

    # The price always comes from the server-side catalogue, never from the client.
    amount_inr = payload.amount_inr
    if payload.payment_type == "subscription":
        plan = next((p for p in PLANS_CATALOG if p["id"] == payload.plan_id), None)
        if not plan:
            raise HTTPException(status_code=400, detail="Unknown plan.")
        amount_inr = plan["price_inr_monthly"]
    if payload.case_id:
        await require_owned_case(db, payload.case_id, user_id)

    service = BillingService(db)
    return await service.initialize_payment(
        user_id=user_id,
        payment_type=payload.payment_type,
        amount_inr=amount_inr,
        plan_id=payload.plan_id,
        lawyer_id=payload.lawyer_id,
        case_id=payload.case_id,
    )


# --- Organizations (Multi-Tenancy) ---
@router.get("/organizations/")
async def list_organizations(
    db: AsyncSession = Depends(get_db),
    user_id: str = Depends(get_current_user_id),
):
    service = OrganizationService(db)
    return await service.list_user_organizations(user_id)


@router.post("/organizations/", response_model=OrganizationItem)
async def create_organization(
    payload: OrganizationCreate,
    db: AsyncSession = Depends(get_db),
    user_id: str = Depends(get_current_user_id),
):
    service = OrganizationService(db)
    return await service.create_organization(
        user_id=user_id,
        name=payload.name,
        slug=payload.slug,
        contact_email=payload.contact_email,
        org_type=payload.org_type,
    )
