"""
First-sign-in user provisioning against a real (in-memory SQLite) database.

Regression for: a failed INSERT left the session in a rolled-back state, so every
later query in the request raised PendingRollbackError → HTTP 500. This happened
when a new user's first page load fired parallel requests, or when an email was
already held by an older account.
"""
import uuid

import pytest
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.api.v1.auth import _ensure_user_exists
from app.models import Base, Case, User

pytestmark = pytest.mark.asyncio


@pytest.fixture
async def session_factory():
    engine = create_async_engine("sqlite+aiosqlite:///:memory:")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    await engine.dispose()


async def test_first_sign_in_creates_user(session_factory):
    uid = str(uuid.uuid4())
    async with session_factory() as db:
        await _ensure_user_exists(db, uid, "new@example.com")
        user = (await db.execute(select(User).where(User.id == uuid.UUID(uid)))).scalar_one()
        assert user.email == "new@example.com"


async def test_repeat_calls_are_idempotent(session_factory):
    uid = str(uuid.uuid4())
    async with session_factory() as db:
        await _ensure_user_exists(db, uid, "same@example.com")
        await _ensure_user_exists(db, uid, "same@example.com")
        assert len((await db.execute(select(User))).scalars().all()) == 1


async def test_email_held_by_older_account_does_not_break_or_merge(session_factory):
    old_id, new_id = uuid.uuid4(), str(uuid.uuid4())
    async with session_factory() as db:
        db.add(User(id=old_id, email="asha@example.com"))
        db.add(Case(id=uuid.uuid4(), user_id=old_id, title="Old private case", issue_type="Rent", description="x"))
        await db.commit()

    async with session_factory() as db:
        await _ensure_user_exists(db, new_id, "asha@example.com")
        # The session is still usable afterwards (this used to raise PendingRollbackError).
        new_user = (await db.execute(select(User).where(User.id == uuid.UUID(new_id)))).scalar_one()
        assert new_user.email.endswith("@users.invalid")
        # The new account must not see the old account's data.
        cases = (await db.execute(select(Case).where(Case.user_id == uuid.UUID(new_id)))).scalars().all()
        assert cases == []


async def test_concurrent_first_requests_race(session_factory, monkeypatch):
    """Another request inserts the same user between our existence check and our INSERT."""
    uid = str(uuid.uuid4())
    async with session_factory() as other:
        other.add(User(id=uuid.UUID(uid), email="race@example.com"))
        await other.commit()

    async with session_factory() as db:
        real_execute = db.execute
        calls = {"n": 0}

        async def stale_first_check(stmt, *args, **kwargs):
            calls["n"] += 1
            if calls["n"] == 1:  # simulate the check running before the other request committed
                class Empty:
                    def scalar_one_or_none(self):
                        return None
                return Empty()
            return await real_execute(stmt, *args, **kwargs)

        monkeypatch.setattr(db, "execute", stale_first_check)
        await _ensure_user_exists(db, uid, "race@example.com")  # must not raise
        monkeypatch.setattr(db, "execute", real_execute)
        assert len((await db.execute(select(User))).scalars().all()) == 1
