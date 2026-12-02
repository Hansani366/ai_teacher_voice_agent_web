"""Settings, read once from the environment (.env in the working directory).

See sample.env at the repo root for every variable. Any new variable must also
be added to sample.env and to the .env on the server.
"""

import os

from dotenv import load_dotenv

load_dotenv(".env")
load_dotenv("../.env")  # local runs from agent/ use the repo-root .env


def env(name: str, default: str | None = None) -> str | None:
    value = os.getenv(name, default)
    # docker compose may keep the quotes from KEY="value" lines
    return value.strip().strip('"').strip("'") if value else value


def env_float(name: str) -> float | None:
    value = env(name)
    return float(value) if value else None


# ---------- Worker / LiveKit ----------
# The backend's tokens dispatch the agent with this name. Keep both the same.
AI_AGENT_NAME = env("AI_AGENT_NAME", "hutch-ai-teacher-sinhala-agent")
PORT = int(env("AGENT_PORT", "8081"))

# ---------- Voice approach (SRS 3.9.1, NFR-021) ----------
# "live": Gemini Live speech-to-speech. "pipeline": Google STT, then Gemini, then Google TTS.
VOICE_APPROACH = (env("VOICE_APPROACH", "live") or "live").lower()

GCP_PROJECT = env("VERTEX_PROJECT") or env("GOOGLE_CLOUD_PROJECT")
GCP_LOCATION = env("VERTEX_LOCATION") or env("GOOGLE_CLOUD_LOCATION", "us-central1")

# Approach A: Gemini Live
LIVE_MODEL = env("GEMINI_LIVE_MODEL", "gemini-3.8-live")
LIVE_VOICE = env("GEMINI_VOICE", "Kore")
# Leave empty to let the model pick the language from the speech
LIVE_LANGUAGE = env("GEMINI_LANGUAGE") or None
LLM_TEMPERATURE = float(env("GEMINI_TEMPERATURE", "0.6"))
# Gemini audio features (best practices section 1). Off by default. Turn one on
# only after check_live prints OK for it: an unsupported option makes every
# session fail at connect. Test with adult testers first (ISD-025).
LIVE_PROACTIVE_AUDIO = (env("GEMINI_PROACTIVE_AUDIO", "false") or "").lower() == "true"
LIVE_AFFECTIVE_DIALOG = (env("GEMINI_AFFECTIVE_DIALOG", "false") or "").lower() == "true"

# Approach B: pipeline. Check Sinhala support of each model in the week 24 test.
STT_MODEL = env("STT_MODEL", "chirp_3")
STT_LOCATION = env("STT_LOCATION", "us")
STT_LANGUAGES = [x.strip() for x in (env("STT_LANGUAGES", "si-LK,en-US") or "").split(",") if x.strip()]
PIPELINE_LLM_MODEL = env("PIPELINE_LLM_MODEL", "gemini-3.8-flash")
TTS_MODEL = env("TTS_MODEL", "gemini-2.5-flash-tts")
TTS_LANGUAGE = env("TTS_LANGUAGE", "si-LK")
TTS_VOICE = env("TTS_VOICE", "Kore")
TTS_SPEAKING_RATE = float(env("TTS_SPEAKING_RATE", "0.9"))

# Browser audio noise cancellation (BVC). Set "false" if your LiveKit server does not support it.
NOISE_CANCELLATION = (env("NOISE_CANCELLATION", "true") or "").lower() == "true"

# ---------- Session control (FR-040 to FR-042: in code, not in the LLM) ----------
# Seconds of silence before "Are you there?" (FR-041: 20)
SILENCE_TIMEOUT_S = float(env("SILENCE_TIMEOUT_S", "20"))
# Seconds after that question before the session ends (FR-041: 40)
SILENCE_END_AFTER_S = float(env("SILENCE_END_AFTER_S", "40"))

# ---------- Cost (FR-044) ----------
# Estimated AI cost in USD per voice minute for each approach. Fill in from the
# week 24 usage records. Empty = the session's cost is saved as unknown.
COST_PER_MINUTE = {
    "live": env_float("COST_PER_MINUTE_LIVE"),
    "pipeline": env_float("COST_PER_MINUTE_PIPELINE"),
}

# ---------- Backend API ----------
BACKEND_URL = (env("BACKEND_URL", "http://localhost:8000") or "").rstrip("/")
AGENT_API_KEY = env("AGENT_API_KEY") or ""
BACKEND_TIMEOUT_S = float(env("BACKEND_TIMEOUT_S", "3.0"))

# ---------- Langfuse (all three empty = tracing off) ----------
# Traces hold what the student said. ISD-022: no full transcripts are kept, so
# turn tracing on only for adult test sessions and delete the traces within 7 days.
LANGFUSE_PUBLIC_KEY = env("LANGFUSE_PUBLIC_KEY")
LANGFUSE_SECRET_KEY = env("LANGFUSE_SECRET_KEY")
LANGFUSE_BASE_URL = env("LANGFUSE_BASE_URL") or env("LANGFUSE_HOST")
# LiveKit sends what was said (and tool payloads) to trace exporters by default.
# "false" strips it before export, so traces keep only timings and counts.
# Set "true" only on a test server with adult testers (ISD-022, ISD-025).
LANGFUSE_ALLOW_PII = (env("LANGFUSE_ALLOW_PII", "false") or "").lower() == "true"
