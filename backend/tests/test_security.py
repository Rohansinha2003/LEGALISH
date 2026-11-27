"""
Security regression tests: authentication, ownership (IDOR), admin/seed lockdown,
payments and webhook targets.

These tests deliberately do NOT use the `grant_access` fixture: the mocked DB
returns no rows, which models "this resource is not yours".
"""
import time
import uuid

import pytest
from httpx import ASGITransport, AsyncClient
from jose import jwt

from app.api.v1 import auth as auth_module
from app.core.config import Settings, get_settings
from app.main import app

pytestmark = pytest.mark.asyncio

OTHER = str(uuid.uuid4())  # an id that does not belong to the current user


def client():
    return AsyncClient(transport=ASGITransport(app=app), base_url="http://test")


@pytest.fixture
def production(monkeypatch):
    """Run a test as if deployed: production mode with Supabase configured."""
    s = get_settings()
    monkeypatch.setattr(s, "ENVIRONMENT", "production")
    monkeypatch.setattr(s, "SUPABASE_URL", "https://example.supabase.co")
    monkeypatch.setattr(s, "SUPABASE_ANON_KEY", "public-anon-key")
    monkeypatch.setattr(s, "SUPABASE_JWT_SECRET", "real-jwt-secret")
    return s


# ── Ownership: another user's resources are invisible ──────────────────────
@pytest.mark.parametrize(
    "method,path,body",
    [
        ("GET", f"/api/v2/cases/{OTHER}/timeline", None),
        ("POST", f"/api/v2/cases/{OTHER}/timeline", {"title": "x", "date_display": "today"}),
        ("GET", f"/api/v2/cases/{OTHER}/evidence", None),
        ("POST", f"/api/v2/cases/{OTHER}/evidence", {"name": "x", "evidence_type": "receipt"}),
        ("POST", f"/api/v2/cases/{OTHER}/notes", {"content": "x"}),
        ("GET", f"/api/v3/cases/{OTHER}/facts", None),
        ("POST", f"/api/v3/cases/{OTHER}/facts", {"fact_key": "k", "fact_value": "v"}),
        ("PATCH", f"/api/v3/cases/{OTHER}/facts/{uuid.uuid4()}", {"fact_value": "v"}),
        ("GET", f"/api/v3/cases/{OTHER}/deadlines", None),
        ("PATCH", f"/api/v3/cases/{OTHER}/deadlines/{uuid.uuid4()}", {"is_completed": True}),
        ("GET", f"/api/v3/cases/{OTHER}/contradictions", None),
        ("GET", f"/api/v3/cases/{OTHER}/export", None),
        ("GET", f"/api/v4/documents/cases/{OTHER}/obligations", None),
        ("POST", f"/api/v4/documents/cases/{OTHER}/obligations/extract", {}),
        ("POST", f"/api/v4/documents/cases/{OTHER}/reconcile", {}),
        ("GET", f"/api/v3/lawyers/consultations/{OTHER}/messages", None),
        ("POST", f"/api/v3/lawyers/consultations/{OTHER}/messages", {"content": "hi"}),
        ("POST", f"/api/v3/lawyers/consultations/{OTHER}/revoke", None),
        ("POST", "/api/v3/lawyers/consultations/", {"case_id": OTHER, "lawyer_id": "lawyer_rao_01"}),
        ("GET", f"/api/v4/workflows/executions/{OTHER}", None),
        ("POST", f"/api/v4/workflows/executions/{OTHER}/decision", {"approved": True}),
        ("POST", "/api/v4/workflows/execute", {"workflow_id": str(uuid.uuid4()), "case_id": OTHER}),
        ("GET", f"/api/v4/workspaces/ngo/dashboard/{OTHER}", None),
        ("GET", f"/api/v4/workspaces/organization/{OTHER}/knowledge", None),
        ("GET", f"/api/v4/webhooks/subscriptions?organization_id={OTHER}", None),
    ],
)
async def test_other_users_resources_are_not_found(method, path, body):
    async with client() as c:
        res = await c.request(method, path, json=body)
    assert res.status_code == 404, f"{method} {path} → {res.status_code} {res.text[:120]}"


@pytest.mark.parametrize(
    "path,body",
    [
        (f"/api/v4/workspaces/lawyer/dashboard/{OTHER}", None),
        ("/api/v4/workspaces/lawyer/reviews", {"consultation_id": OTHER, "document_id": OTHER, "review_status": "lawyer_approved"}),
        ("/api/v4/workspaces/lawyer/feedback", {"lawyer_id": OTHER, "ai_output_type": "x", "original_ai_text": "a", "corrected_text": "b", "correction_reason": "c"}),
    ],
)
async def test_lawyer_actions_require_verified_advocate(path, body):
    async with client() as c:
        res = await (c.get(path) if body is None else c.post(path, json=body))
    assert res.status_code == 403


async def test_malformed_ids_do_not_leak_parser_errors():
    async with client() as c:
        res = await c.get("/api/v3/cases/not-a-uuid/facts")
    assert res.status_code == 404
    assert "hexadecimal" not in res.text


# ── Token verification ──────────────────────────────────────────────────────
def _token(secret, **claims):
    payload = {"sub": str(uuid.uuid4()), "aud": "authenticated", "exp": int(time.time()) + 600, **claims}
    return jwt.encode(payload, secret, algorithm="HS256")


async def test_token_signed_with_public_anon_key_is_rejected(production):
    assert await auth_module._verify_supabase_jwt(_token("public-anon-key")) is None


async def test_token_with_correct_secret_is_accepted(production):
    payload = await auth_module._verify_supabase_jwt(_token("real-jwt-secret"))
    assert payload and payload["aud"] == "authenticated"


async def test_expired_or_wrong_audience_tokens_are_rejected(production):
    assert await auth_module._verify_supabase_jwt(_token("real-jwt-secret", exp=int(time.time()) - 10)) is None
    assert await auth_module._verify_supabase_jwt(_token("real-jwt-secret", aud="anon")) is None


async def test_unsigned_alg_none_token_is_rejected(production):
    header = "eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0"  # {"alg":"none","typ":"JWT"}
    body = "eyJzdWIiOiJ4IiwiYXVkIjoiYXV0aGVudGljYXRlZCJ9"
    assert await auth_module._verify_supabase_jwt(f"{header}.{body}.") is None


async def test_protected_route_requires_token_in_production(production):
    async with client() as c:
        res = await c.get("/api/v2/cases/")
    assert res.status_code == 401


# ── Safe defaults ───────────────────────────────────────────────────────────
def test_environment_defaults_to_production(monkeypatch):
    monkeypatch.delenv("ENVIRONMENT", raising=False)
    assert Settings(_env_file=None).ENVIRONMENT == "production"


def test_production_refuses_to_start_without_auth_config():
    s = Settings(_env_file=None, ENVIRONMENT="production", SUPABASE_URL="")
    assert any("SUPABASE_URL" in e for e in s.production_config_errors())


# ── Admin, seed and evaluation lockdown ─────────────────────────────────────
async def test_admin_routes_require_login_in_production(production):
    async with client() as c:
        assert (await c.get("/api/v2/admin/health")).status_code == 401
        assert (await c.post("/api/v4/evaluation/run-benchmark", json={})).status_code == 401


@pytest.mark.parametrize("path", ["/api/v4/caselaw/seed", "/api/v4/knowledge-graph/seed", "/api/v4/temporal/seed"])
async def test_seed_endpoints_hidden_in_production(production, path):
    async with client() as c:
        res = await c.post(path, json={})
    assert res.status_code == 404


# ── Payments ────────────────────────────────────────────────────────────────
async def test_checkout_refused_in_production_without_gateway(production, monkeypatch):
    # Authenticate as a real user so we reach the payment check itself.
    async def user():
        return str(uuid.uuid4())

    app.dependency_overrides[auth_module.get_current_user_id] = user
    try:
        async with client() as c:
            res = await c.post("/api/v3/billing/checkout", json={"payment_type": "subscription", "plan_id": "plus", "amount_inr": 0})
    finally:
        app.dependency_overrides.pop(auth_module.get_current_user_id, None)
    assert res.status_code == 503


async def test_checkout_uses_server_price_not_client_amount():
    async with client() as c:
        res = await c.post("/api/v3/billing/checkout", json={"payment_type": "subscription", "plan_id": "plus", "amount_inr": 0})
    assert res.status_code == 200
    assert res.json()["amount_inr"] > 0


async def test_checkout_rejects_unknown_plan():
    async with client() as c:
        res = await c.post("/api/v3/billing/checkout", json={"payment_type": "subscription", "plan_id": "free-forever-hack", "amount_inr": 0})
    assert res.status_code == 400


# ── Webhook targets ─────────────────────────────────────────────────────────
@pytest.mark.usefixtures("grant_access")
@pytest.mark.parametrize(
    "url",
    ["http://example.com/hook", "https://127.0.0.1/hook", "https://10.0.0.5/hook", "https://169.254.169.254/latest",
     "https://localhost/hook", "https://[::1]/hook", "https://db.internal/hook"],
)
async def test_webhooks_cannot_target_internal_or_plaintext_urls(url):
    async with client() as c:
        res = await c.post(f"/api/v4/webhooks/subscriptions?organization_id={uuid.uuid4()}", json={"target_url": url, "subscribed_events": ["case.created"]})
    assert res.status_code == 400, url


async def test_webhooks_require_organization():
    async with client() as c:
        res = await c.get("/api/v4/webhooks/subscriptions")
    assert res.status_code == 422


# ── LLM-backed routes need a user ───────────────────────────────────────────
@pytest.mark.parametrize(
    "path,body",
    [("/api/v2/translate/", {"text": "hello", "target_language": "hi"}),
     ("/api/v2/generate/review", {"title": "t", "doc_type": "x", "content": "c"})],
)
async def test_llm_routes_require_login_in_production(production, path, body):
    async with client() as c:
        res = await c.post(path, json=body)
    assert res.status_code == 401
