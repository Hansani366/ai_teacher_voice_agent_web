# The AI Teacher voice agent (LiveKit worker).
# Build context is the repo root (see docker-compose.yml), so paths start with agent/.
# For more information on the build process, see https://docs.livekit.io/agents/ops/deployment/builds/
# syntax=docker/dockerfile:1

# Use the official UV Python base image with Python 3.13 on Debian Bookworm
# UV is a fast Python package manager that provides better performance than pip
# We use the slim variant to keep the image size smaller while still having essential tools
ARG PYTHON_VERSION=3.13
FROM ghcr.io/astral-sh/uv:python${PYTHON_VERSION}-bookworm-slim AS base

# Keeps Python from buffering stdout and stderr to avoid situations where
# the application crashes without emitting any logs due to buffering.
ENV PYTHONUNBUFFERED=1

# Create a non-privileged user that the app will run under.
# See https://docs.docker.com/develop/develop-images/dockerfile_best-practices/#user
ARG UID=10001
RUN adduser \
    --disabled-password \
    --gecos "" \
    --home "/app" \
    --shell "/sbin/nologin" \
    --uid "${UID}" \
    appuser

# Install build dependencies required for Python packages with native extensions
# gcc: C compiler needed for building Python packages with C extensions
# g++: C++ compiler needed for building Python packages with C++ extensions
# python3-dev: Python development headers needed for compilation
# We clean up the apt cache after installation to keep the image size down
RUN apt-get update && apt-get install -y \
    gcc \
    g++ \
    python3-dev \
  && rm -rf /var/lib/apt/lists/*

# Create a new directory for our application code
# And set it as the working directory
WORKDIR /app

# Copy just the dependency files first, for more efficient layer caching
COPY agent/pyproject.toml agent/uv.lock ./

# Install Python dependencies using UV's lock file
# --locked ensures we use exact versions from uv.lock for reproducible builds
# --no-install-project: the source is not copied yet; the project itself is installed below
RUN uv sync --locked --no-install-project

# Copy the agent source (the root .dockerignore keeps secrets and .venv out)
COPY agent/ .
RUN uv sync --locked

# Change ownership of all app files to the non-privileged user
RUN chown -R appuser:appuser /app

# Switch to the non-privileged user for all subsequent operations
USER appuser

# Pre-download the Silero VAD model so the container is ready to run at once.
# ai_teacher_agent/main.py checks AGENT_API_KEY at import. .env is not copied
# into the image (.dockerignore), so pass a placeholder here; the real value
# comes from env_file in docker-compose at run time.
RUN AGENT_API_KEY=build-placeholder \
    uv run python -m ai_teacher_agent download-files

# "start" connects to LiveKit and waits for jobs (lesson sessions)
CMD ["uv", "run", "python", "-m", "ai_teacher_agent", "start"]
