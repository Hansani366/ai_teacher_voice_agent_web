"""Tables from SRS section 3.5, plus otp_codes for the parent OTP.

There are no migrations yet: main.py runs create_all() at start, which adds
missing tables but never changes existing ones. Add Alembic before the first
change to a table that already holds pilot data.
"""

from datetime import datetime

from sqlalchemy import JSON, Boolean, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from .db import Base


class Student(Base):
    __tablename__ = "students"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(80))
    grade: Mapped[int] = mapped_column(Integer)
    # Kept from phase 1 so the phase 3 parent view can link to it
    parent_phone: Mapped[str] = mapped_column(String(20), index=True)
    consent_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))


class Topic(Base):
    __tablename__ = "topics"
    # A stable slug from the lesson file, e.g. "present-simple"
    id: Mapped[str] = mapped_column(String(60), primary_key=True)
    grade_from: Mapped[int] = mapped_column(Integer)
    grade_to: Mapped[int] = mapped_column(Integer)
    title_si: Mapped[str] = mapped_column(String(200))
    title_en: Mapped[str] = mapped_column(String(200))
    order: Mapped[int] = mapped_column(Integer)
    is_published: Mapped[bool] = mapped_column(Boolean, default=False)
    # ISD-005: an English teacher checked the content
    reviewed_by_teacher: Mapped[bool] = mapped_column(Boolean, default=False)


class LessonItem(Base):
    __tablename__ = "lesson_items"
    id: Mapped[str] = mapped_column(String(80), primary_key=True)
    topic_id: Mapped[str] = mapped_column(ForeignKey("topics.id", ondelete="CASCADE"), index=True)
    type: Mapped[str] = mapped_column(String(20))  # explanation | example
    text_si: Mapped[str] = mapped_column(Text, default="")
    text_en: Mapped[str] = mapped_column(Text, default="")
    order: Mapped[int] = mapped_column(Integer)


class QuizQuestion(Base):
    __tablename__ = "quiz_questions"
    id: Mapped[str] = mapped_column(String(80), primary_key=True)
    topic_id: Mapped[str] = mapped_column(ForeignKey("topics.id", ondelete="CASCADE"), index=True)
    question: Mapped[str] = mapped_column(Text)
    accepted_answers: Mapped[list[str]] = mapped_column(JSON)
    explanation_si: Mapped[str] = mapped_column(Text)
    hint_si: Mapped[str] = mapped_column(Text, default="")
    order: Mapped[int] = mapped_column(Integer)


class LessonSession(Base):
    __tablename__ = "sessions"
    id: Mapped[int] = mapped_column(primary_key=True)
    student_id: Mapped[int] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"), index=True)
    topic_id: Mapped[str] = mapped_column(ForeignKey("topics.id"))
    mode: Mapped[str] = mapped_column(String(10))  # lesson | quiz
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    ended_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    minutes: Mapped[float | None] = mapped_column(Float, nullable=True)
    # FR-044: estimated AI cost in USD (agent config COST_PER_MINUTE_*). None if no rate is set.
    cost: Mapped[float | None] = mapped_column(Float, nullable=True)
    # finished | time_limit | silence | error | student_left
    end_reason: Mapped[str | None] = mapped_column(String(20), nullable=True)
    voice_approach: Mapped[str | None] = mapped_column(String(10), nullable=True)


class QuizAttempt(Base):
    __tablename__ = "quiz_attempts"
    id: Mapped[int] = mapped_column(primary_key=True)
    session_id: Mapped[int] = mapped_column(ForeignKey("sessions.id", ondelete="CASCADE"), index=True)
    question_id: Mapped[str] = mapped_column(ForeignKey("quiz_questions.id"))
    answer_text: Mapped[str] = mapped_column(Text)
    is_correct: Mapped[bool] = mapped_column(Boolean)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))


class Progress(Base):
    __tablename__ = "progress"
    student_id: Mapped[int] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"), primary_key=True)
    topic_id: Mapped[str] = mapped_column(ForeignKey("topics.id"), primary_key=True)
    lesson_done: Mapped[bool] = mapped_column(Boolean, default=False)
    # FR-017: the last lesson step shown, so a lesson can continue from there
    last_step: Mapped[int] = mapped_column(Integer, default=0)
    best_score: Mapped[int | None] = mapped_column(Integer, nullable=True)  # percent
    last_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))


class OtpCode(Base):
    __tablename__ = "otp_codes"
    id: Mapped[int] = mapped_column(primary_key=True)
    phone: Mapped[str] = mapped_column(String(20), index=True)
    code_hash: Mapped[str] = mapped_column(String(64))
    purpose: Mapped[str] = mapped_column(String(10))  # signup | login
    # For signup: the student details, saved only after the OTP is entered (FR-002)
    payload: Mapped[dict] = mapped_column(JSON, default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    attempts: Mapped[int] = mapped_column(Integer, default=0)
    used: Mapped[bool] = mapped_column(Boolean, default=False)
