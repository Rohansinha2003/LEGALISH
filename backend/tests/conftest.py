import importlib
import os
import types

# The app defaults to production; tests run against the local development profile
# (single dev user, no Supabase). Must be set before the app/settings are imported.
os.environ.setdefault("ENVIRONMENT", "development")
os.environ.setdefault("SUPABASE_URL", "")

import pytest
import uuid
from unittest.mock import AsyncMock, MagicMock
from app.main import app
from app.core.database import get_db

DEV_USER_ID = "00000000-0000-0000-0000-000000000001"

_GUARDED_ROUTE_MODULES = [
    "app.api.v2.cases",
    "app.api.v3.intelligence",
    "app.api.v3.lawyers",
    "app.api.v3.billing",
    "app.api.v4.documents",
    "app.api.v4.workflows",
    "app.api.v4.webhooks",
    "app.api.v4.workspaces",
]
_GUARDS = (
    "require_owned_case",
    "require_owned_document",
    "require_owned_execution",
    "require_consultation_participant",
    "require_org_member",
)


@pytest.fixture
def grant_access(monkeypatch):
    """
    Feature tests only: treat the dev user as the owner/member of whatever resource
    a route asks about, because the mocked DB can't hold real rows. Authorization
    itself is covered by tests/test_security.py, which does NOT use this fixture.
    """

    async def owned(db, resource_id, user_id, *args, **kwargs):
        try:
            rid = uuid.UUID(str(resource_id))
        except ValueError:
            rid = uuid.uuid4()
        return types.SimpleNamespace(
            id=rid, user_id=uuid.UUID(user_id), role="admin", status="accepted",
            lawyer_id=None, case_id=None,
        )

    for name in _GUARDED_ROUTE_MODULES:
        module = importlib.import_module(name)
        for guard in _GUARDS:
            if hasattr(module, guard):
                monkeypatch.setattr(module, guard, owned)


@pytest.fixture(autouse=True)
def mock_db_session():
    """
    Provide a mock database session for fast route-level testing
    without requiring a running PostgreSQL server.

    SQLAlchemy AsyncSession exposes synchronous methods like add()/delete()
    and async methods like execute()/commit(). Those must be mocked with the
    correct call type to avoid unawaited coroutine warnings during tests.
    """
    mock_session = MagicMock()
    mock_session.add = MagicMock()
    mock_session.delete = MagicMock()
    mock_session.refresh = AsyncMock(return_value=None)
    mock_session.flush = AsyncMock(return_value=None)
    mock_session.close = AsyncMock(return_value=None)

    mock_result = MagicMock()
    mock_result.scalar_one_or_none.return_value = None
    mock_result.scalars.return_value.all.return_value = []

    mock_session.execute = AsyncMock(return_value=mock_result)
    mock_session.commit = AsyncMock(return_value=None)
    mock_session.rollback = AsyncMock(return_value=None)

    async def override_get_db():
        yield mock_session

    app.dependency_overrides[get_db] = override_get_db
    yield mock_session
    app.dependency_overrides.pop(get_db, None)
