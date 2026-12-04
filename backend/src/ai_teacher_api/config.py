"""Settings, read once from the environment (.env in the working directory).

See sample.env at the repo root for every variable. Any new variable must also
be added to sample.env and to the .env on the server.
"""

import logging
import os
from pathlib import Path

from dotenv import load_dotenv

load_dotenv(".env")
load_dotenv("../.env")  # local runs from backend/ use the repo-root .env

logger = logging.getLogger("ai_teacher_api")


def env(name: str, default: str | None = None) -> str | None:
    value = os.getenv(name, default)
    # docker compose may keep the quotes from KEY="value" lines
    return value.strip().strip('"').strip("'") if value else value


def env_bool(name: str, default: str) -> bool:
    return (env(name, default) or "").lower() == "true"


# ---------- Release ----------
# The Git tag of a release or the short commit hash. The pipeline sets it as a build
# argument. The deploy job checks that /api/health returns the release tag.
APP_VERSION = env("APP_VERSION", "dev") or "dev"

# ---------- Database ----------
DATABASE_URL = env("DATABASE_URL", "postgresql+psycopg://ai_teacher:ai_teacher@localhost:5432/ai_teacher")

# ---------- Student login ----------
JWT_SECRET = env("JWT_SECRET") or ""
# FR-005: stay logged in on the same device for 30 days
LOGIN_DAYS = int(env("LOGIN_DAYS", "30"))
OTP_TTL_S = int(env("OTP_TTL_S", "300"))
OTP_MAX_ATTEMPTS = 5
OTP_MAX_PER_15_MIN = 3
# Test servers only (ISD section 7.1: "Parent OTP: Fake"). Never set it in production.
OTP_TEST_CODE = env("OTP_TEST_CODE") or None
# "console" logs the OTP. A real SMS gateway goes in sms.py (Appendix F: not chosen yet).
SMS_PROVIDER = env("SMS_PROVIDER", "console")
# FR-007: one parent number may have up to three student profiles
MAX_STUDENTS_PER_PHONE = 3

# ---------- Lessons ----------
LESSONS_DIR = Path(env("LESSONS_DIR", "lessons"))
# ISD-005: teach only lesson content that an English teacher checked.
# "false" shows unchecked topics too. Use it on a test server only.
REQUIRE_TEACHER_REVIEW = env_bool("REQUIRE_TEACHER_REVIEW", "true")
# FR-036: topics below this best score show "Practise again"
WEAK_SCORE = 60

# ---------- Voice sessions ----------
LIVEKIT_URL = env("LIVEKIT_URL") or ""
LIVEKIT_API_KEY = env("LIVEKIT_API_KEY") or ""
LIVEKIT_API_SECRET = env("LIVEKIT_API_SECRET") or ""
# Must match AI_AGENT_NAME of the agent worker. The token dispatches this agent.
AI_AGENT_NAME = env("AI_AGENT_NAME", "hutch-ai-teacher-sinhala-agent")
# NFR-015: the browser gets only a short-lived token (it is needed only to join)
LIVEKIT_TOKEN_TTL_S = int(env("LIVEKIT_TOKEN_TTL_S", "600"))
# FR-040: a session ends after 20 minutes
SESSION_LIMIT_MIN = float(env("SESSION_LIMIT_MIN", "20"))
# FR-043: daily voice minutes per student
DAILY_LIMIT_MIN = float(env("DAILY_LIMIT_MIN", "60"))
# Days and streaks use Sri Lanka time
TIMEZONE = env("TIMEZONE", "Asia/Colombo")

# ---------- Agent service key ----------
# The agent sends it as X-Agent-Key on /api/agent/* routes
AGENT_API_KEY = env("AGENT_API_KEY") or ""


def check() -> None:
    """Fail at start (not on the first request) if a required secret is missing."""
    missing = [n for n, v in (("JWT_SECRET", JWT_SECRET), ("AGENT_API_KEY", AGENT_API_KEY)) if not v]
    if missing:
        raise RuntimeError(f"Missing required settings: {', '.join(missing)}")
    if len(JWT_SECRET) < 32:
        raise RuntimeError("JWT_SECRET must be at least 32 characters (openssl rand -hex 32)")
    if OTP_TEST_CODE:
        logger.warning("OTP_TEST_CODE is set: any phone can log in with it. Test servers only.")
    if not REQUIRE_TEACHER_REVIEW:
        logger.warning("REQUIRE_TEACHER_REVIEW=false: unchecked lessons are shown. Test servers only.")
