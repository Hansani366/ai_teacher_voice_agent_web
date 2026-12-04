# The AI Teacher API (FastAPI). Build context is the repo root (see docker-compose.yml).
# syntax=docker/dockerfile:1

ARG PYTHON_VERSION=3.13
FROM ghcr.io/astral-sh/uv:python${PYTHON_VERSION}-bookworm-slim

# The venv's python runs the app directly, so "uv run" never installs the dev group (pytest)
ENV PYTHONUNBUFFERED=1 \
    PATH="/app/.venv/bin:$PATH"

# Non-root user, the same UID as the agent
ARG UID=10001
RUN adduser --disabled-password --gecos "" --home "/app" --shell "/sbin/nologin" --uid "${UID}" appuser

WORKDIR /app

# Dependencies first, for layer caching. psycopg[binary] has wheels, so no compiler is needed.
COPY backend/pyproject.toml backend/uv.lock ./
RUN uv sync --locked --no-dev --no-install-project

# Source and the lesson JSON files (lessons/)
COPY backend/ .
RUN uv sync --locked --no-dev && chown -R appuser:appuser /app

# The pipeline passes the release tag or the short commit hash. /api/health returns it.
ARG APP_VERSION=dev
ENV APP_VERSION=${APP_VERSION}

USER appuser

EXPOSE 8000

# Creates the tables and loads lessons/ at start, then serves on API_PORT (8000)
CMD ["python", "-m", "ai_teacher_api"]
