import os
from pathlib import Path

# Settings are read at import, so set them before the app is imported
os.environ.update({
    "DATABASE_URL": "sqlite:///./test.db",
    "JWT_SECRET": "test-secret-test-secret-test-secret",
    "AGENT_API_KEY": "test-agent-key",
    "OTP_TEST_CODE": "123456",
    "REQUIRE_TEACHER_REVIEW": "false",
    "LESSONS_DIR": str(Path(__file__).resolve().parents[1] / "lessons"),
    "LIVEKIT_URL": "wss://livekit.test",
    "LIVEKIT_API_KEY": "devkey",
    "LIVEKIT_API_SECRET": "devsecret-devsecret-devsecret-123",
})

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from ai_teacher_api.db import Base, engine  # noqa: E402
from ai_teacher_api.main import app  # noqa: E402

AGENT = {"X-Agent-Key": "test-agent-key"}


@pytest.fixture
def client():
    Base.metadata.drop_all(engine)
    with TestClient(app) as c:
        yield c
    Base.metadata.drop_all(engine)
    engine.dispose()
    Path("test.db").unlink(missing_ok=True)


@pytest.fixture
def student(client):
    """A signed-up grade 7 student. Returns the auth header."""
    r = client.post("/api/auth/signup", json={
        "name": "Nimal Perera", "grade": 7, "parent_phone": "077 123 4567", "consent": True})
    assert r.status_code == 200, r.text
    r = client.post("/api/auth/verify", json={"parent_phone": "0771234567", "code": "123456"})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['students'][0]['token']}"}
