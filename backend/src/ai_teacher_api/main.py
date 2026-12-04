"""FastAPI app: student routes for the web app and tool routes for the voice agent.

Run with `uv run python -m ai_teacher_api` (from backend/).
"""

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Response, status
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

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
def health(response: Response) -> dict:
    """Status and version. The deploy job passes only when the version is the release tag."""
    try:
        with SessionLocal() as db:
            db.execute(text("SELECT 1"))
    except SQLAlchemyError:
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
        return {"ok": False, "status": "error", "database": "down", "version": config.APP_VERSION}
    return {"ok": True, "status": "ok", "database": "ok", "version": config.APP_VERSION}


def run() -> None:
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=int(config.env("API_PORT", "8000")))
