"""Routes for the web app: sign up, login, topics, progress and voice sessions."""

from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import delete, func, select
from sqlalchemy.orm import Session

from .. import config
from ..auth import (
    create_otp,
    current_student,
    normalize_phone,
    now,
    student_token,
    use_otp,
)
from ..db import get_db
from ..learning import (
    lesson_items,
    minutes_used_today,
    progress_row,
    streak_days,
    topics_for_grade,
    visible_topics,
)
from ..livekit_token import lesson_token
from ..models import LessonSession, OtpCode, Progress, QuizAttempt, Student
from ..sms import send_otp

router = APIRouter(prefix="/api")


# ---------- sign up and login ----------
class SignupIn(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    grade: int = Field(ge=6, le=11)
    parent_phone: str
    # FR-003: the parent agrees to the terms and the privacy notice
    consent: bool


class PhoneIn(BaseModel):
    parent_phone: str


class VerifyIn(BaseModel):
    parent_phone: str
    code: str = Field(min_length=4, max_length=8)


def _students_of(db: Session, phone: str) -> list[Student]:
    return list(db.scalars(select(Student).where(Student.parent_phone == phone).order_by(Student.id)))


@router.post("/auth/signup")
def signup(body: SignupIn, db: Session = Depends(get_db)) -> dict:
    if not body.consent:
        raise HTTPException(422, "consent_required")
    phone = normalize_phone(body.parent_phone)
    if len(_students_of(db, phone)) >= config.MAX_STUDENTS_PER_PHONE:
        raise HTTPException(409, "too_many_students")
    # FR-002: the account starts only after the parent enters the OTP
    code = create_otp(db, phone, "signup", {"name": body.name.strip(), "grade": body.grade})
    send_otp(phone, code)
    return {"sent": True}


@router.post("/auth/login")
def login(body: PhoneIn, db: Session = Depends(get_db)) -> dict:
    phone = normalize_phone(body.parent_phone)
    if not _students_of(db, phone):
        raise HTTPException(404, "no_account")
    send_otp(phone, create_otp(db, phone, "login"))
    return {"sent": True}


@router.post("/auth/verify")
def verify(body: VerifyIn, db: Session = Depends(get_db)) -> dict:
    """Returns every student profile of this parent number (FR-007), each with its own token."""
    phone = normalize_phone(body.parent_phone)
    otp = use_otp(db, phone, body.code)
    if otp.purpose == "signup":
        if len(_students_of(db, phone)) >= config.MAX_STUDENTS_PER_PHONE:
            raise HTTPException(409, "too_many_students")
        db.add(Student(name=otp.payload["name"], grade=otp.payload["grade"], parent_phone=phone,
                       consent_at=now(), created_at=now()))
        db.commit()
    return {"students": [
        {"id": s.id, "name": s.name, "grade": s.grade, "token": student_token(s)}
        for s in _students_of(db, phone)
    ]}


# ---------- the student ----------
class GradeIn(BaseModel):
    grade: int = Field(ge=6, le=11)


def _me(db: Session, student: Student) -> dict:
    used = minutes_used_today(db, student.id)
    return {
        "id": student.id, "name": student.name, "grade": student.grade,
        "streak_days": streak_days(db, student.id),
        "minutes_left_today": max(0, round(config.DAILY_LIMIT_MIN - used)),
    }


@router.get("/me")
def me(student: Student = Depends(current_student), db: Session = Depends(get_db)) -> dict:
    return _me(db, student)


@router.patch("/me")
def change_grade(body: GradeIn, student: Student = Depends(current_student),
                 db: Session = Depends(get_db)) -> dict:
    # FR-006
    student.grade = body.grade
    db.commit()
    return _me(db, student)


@router.delete("/me")
def delete_me(student: Student = Depends(current_student), db: Session = Depends(get_db)) -> dict:
    """NFR-017 / ISD-010: delete the student and all their learning data."""
    session_ids = select(LessonSession.id).where(LessonSession.student_id == student.id)
    db.execute(delete(QuizAttempt).where(QuizAttempt.session_id.in_(session_ids)))
    db.execute(delete(LessonSession).where(LessonSession.student_id == student.id))
    db.execute(delete(Progress).where(Progress.student_id == student.id))
    phone = student.parent_phone
    db.delete(student)
    db.flush()
    if not db.scalar(select(func.count()).select_from(Student).where(Student.parent_phone == phone)):
        db.execute(delete(OtpCode).where(OtpCode.phone == phone))
    db.commit()
    return {"deleted": True}


# ---------- topics and progress ----------
@router.get("/topics")
def topics(student: Student = Depends(current_student), db: Session = Depends(get_db)) -> dict:
    """Topics for the student's grade with their progress (FR-008, FR-035, FR-036)."""
    # Topics the student opened at least twice in the same mode. The web app gives the
    # "Keep going" sticker for it (ux/ui_ux_v4.html). Read from the sessions table:
    # no new data is stored (ISD-002).
    repeated = set(db.scalars(
        select(LessonSession.topic_id).where(LessonSession.student_id == student.id)
        .group_by(LessonSession.topic_id, LessonSession.mode).having(func.count() >= 2)))
    out = []
    for t in topics_for_grade(db, student.grade):
        p = db.get(Progress, (student.id, t.id))
        out.append({
            "id": t.id, "title_si": t.title_si, "title_en": t.title_en,
            "lesson_done": bool(p and p.lesson_done),
            "best_score": p.best_score if p else None,
            "practise_again": bool(p and p.best_score is not None and p.best_score < config.WEAK_SCORE),
            "in_progress": bool(p and not p.lesson_done and p.last_step > 0),
            "repeated": t.id in repeated,
        })
    # FR-018: suggest the first topic that is not finished, else the first weak one
    suggested = next((t["id"] for t in out if not t["lesson_done"]), None) or \
        next((t["id"] for t in out if t["practise_again"]), None)
    return {"topics": out, "suggested_topic_id": suggested}


@router.get("/topics/{topic_id}")
def topic_detail(topic_id: str, student: Student = Depends(current_student),
                 db: Session = Depends(get_db)) -> dict:
    topic = next((t for t in visible_topics(db) if t.id == topic_id), None)
    if topic is None:
        raise HTTPException(404, "no_topic")
    examples = [i.text_en for i in lesson_items(db, topic_id) if i.type == "example"]
    return {"id": topic.id, "title_si": topic.title_si, "title_en": topic.title_en, "examples": examples}


# ---------- voice sessions ----------
class SessionIn(BaseModel):
    topic_id: str
    mode: Literal["lesson", "quiz"] = "lesson"


@router.post("/sessions")
def start_session(body: SessionIn, student: Student = Depends(current_student),
                  db: Session = Depends(get_db)) -> dict:
    if not (config.LIVEKIT_URL and config.LIVEKIT_API_KEY and config.LIVEKIT_API_SECRET):
        raise HTTPException(503, "voice_not_configured")
    if not any(t.id == body.topic_id for t in visible_topics(db)):
        raise HTTPException(404, "no_topic")
    left = config.DAILY_LIMIT_MIN - minutes_used_today(db, student.id)
    if left < 1:
        raise HTTPException(429, "daily_limit")
    max_minutes = round(min(config.SESSION_LIMIT_MIN, left), 1)

    session = LessonSession(student_id=student.id, topic_id=body.topic_id, mode=body.mode,
                            started_at=now())
    db.add(session)
    progress_row(db, student.id, body.topic_id).last_at = now()
    db.commit()

    room = f"lesson-{session.id}"
    token = lesson_token(
        room=room, identity=f"student-{student.id}", name=student.name.split()[0],
        metadata={"session_id": session.id, "mode": body.mode, "max_minutes": max_minutes},
    )
    return {"session_id": session.id, "livekit_url": config.LIVEKIT_URL, "token": token,
            "room": room, "max_minutes": max_minutes}
