"""Routes for the voice agent's function tools (SRS section 3.9.2).

Every route is scoped to one session. The agent knows only the session id from
the job metadata, so it can reach only that student's data (NFR-016).
Results are short so the agent's reply stays fast.
"""

from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from ..auth import agent_key, now
from ..db import get_db
from ..learning import (
    check_answer,
    lesson_items,
    progress_row,
    quiz_score,
    quiz_states,
    student_summary,
)
from ..models import LessonSession, Student, Topic

router = APIRouter(prefix="/api/agent/sessions/{session_id}", dependencies=[Depends(agent_key)])


def _session(db: Session, session_id: int, *, open_only: bool = True) -> LessonSession:
    session = db.get(LessonSession, session_id)
    if session is None:
        raise HTTPException(404, "no_session")
    if open_only and session.ended_at is not None:
        raise HTTPException(409, "session_ended")
    return session


@router.get("/summary")
def get_student_summary(session_id: int, db: Session = Depends(get_db)) -> dict:
    session = _session(db, session_id)
    topic = db.get(Topic, session.topic_id)
    return {
        **student_summary(db, db.get(Student, session.student_id)),
        "mode": session.mode,
        "topic": {"id": topic.id, "title_en": topic.title_en, "title_si": topic.title_si},
    }


@router.get("/topic")
def get_topic(session_id: int, db: Session = Depends(get_db)) -> dict:
    """The lesson in order. resume_from_step is where the student stopped last time (FR-017)."""
    session = _session(db, session_id)
    p = progress_row(db, session.student_id, session.topic_id)
    db.commit()
    items = lesson_items(db, session.topic_id)
    resume = p.last_step if 0 < p.last_step < len(items) and not p.lesson_done else 1
    return {
        "resume_from_step": resume,
        "steps": [{"step": i.order, "type": i.type, "text_si": i.text_si, "text_en": i.text_en}
                  for i in items],
    }


class StepIn(BaseModel):
    step: int


@router.post("/step")
def show_step(session_id: int, body: StepIn, db: Session = Depends(get_db)) -> dict:
    """Saves the step the student reached and returns its text for the screen (FR-013)."""
    session = _session(db, session_id)
    items = {i.order: i for i in lesson_items(db, session.topic_id)}
    item = items.get(body.step)
    if item is None:
        raise HTTPException(404, "no_step")
    p = progress_row(db, session.student_id, session.topic_id)
    p.last_step = max(p.last_step, body.step)
    p.last_at = now()
    db.commit()
    return {"step": item.order, "type": item.type, "text_en": item.text_en, "text_si": item.text_si,
            "total_steps": len(items)}


@router.post("/quiz/next")
def get_quiz_question(session_id: int, db: Session = Depends(get_db)) -> dict:
    """The next open question, never with its answer (ISD-026). A question with one wrong
    try comes back again for the second chance (FR-032)."""
    session = _session(db, session_id)
    states = quiz_states(db, session)
    for n, st in enumerate(states, start=1):
        if not st.done:
            return {"question_id": st.question.id, "question": st.question.question,
                    "number": n, "total": len(states), "second_try": st.tries > 0}
    right, total = quiz_score(states)
    return {"quiz_complete": True, "right": right, "total": total}


class AnswerIn(BaseModel):
    question_id: str
    answer_text: str


@router.post("/quiz/check")
def check(session_id: int, body: AnswerIn, db: Session = Depends(get_db)) -> dict:
    return check_answer(db, _session(db, session_id), body.question_id, body.answer_text)


class ProgressIn(BaseModel):
    lesson_done: bool = False


@router.post("/progress")
def save_progress(session_id: int, body: ProgressIn, db: Session = Depends(get_db)) -> dict:
    session = _session(db, session_id)
    p = progress_row(db, session.student_id, session.topic_id)
    if body.lesson_done:
        p.lesson_done = True
        p.last_step = 0
    p.last_at = now()
    db.commit()
    return {"saved": True}


class EndIn(BaseModel):
    end_reason: Literal["finished", "time_limit", "silence", "error", "student_left"]
    minutes: float
    cost: float | None = None
    voice_approach: str | None = None


@router.post("/end")
def end_session(session_id: int, body: EndIn, db: Session = Depends(get_db)) -> dict:
    """FR-044: voice minutes and AI cost. Only the first call counts."""
    session = _session(db, session_id, open_only=False)
    if session.ended_at is None:
        session.ended_at = now()
        session.minutes = round(body.minutes, 2)
        session.cost = body.cost
        session.end_reason = body.end_reason
        session.voice_approach = body.voice_approach
        db.commit()
    return {"ended": True}
