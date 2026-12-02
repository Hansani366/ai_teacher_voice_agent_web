"""FastAPI app: student routes for the web app and tool routes for the voice agent.

Run with `uv run python -m ai_teacher_api` (from backend/).
"""

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI

from . import config
from .db import Base, SessionLocal, engine
from .lessons import load_lessons
from .routes import agent, student

logging.basicConfig(level=logging.INFO)


@asynccontextmanager
async def lifespan(app: FastAPI):
    config.check()
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        load_lessons(db)
    yield


app = FastAPI(title="AI Teacher API", lifespan=lifespan)
app.include_router(student.router)
app.include_router(agent.router)


@app.get("/api/health")
def health() -> dict:
    return {"ok": True}


def run() -> None:
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=int(config.env("API_PORT", "8000")))
