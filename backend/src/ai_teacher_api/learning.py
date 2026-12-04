"""Lesson, quiz and progress rules shared by the student and agent routes."""

from dataclasses import dataclass
from datetime import UTC, date, datetime, timedelta
from zoneinfo import ZoneInfo

from sqlalchemy import select
from sqlalchemy.orm import Session

from . import config
from .answers import is_correct
from .auth import aware, now
from .lessons import visible_topics_filter
from .models import (
    LessonItem,
    LessonSession,
    Progress,
    QuizAttempt,
    QuizQuestion,
    Student,
    Topic,
)

# FR-032: a wrong answer gets one more try before the correct answer is given
MAX_TRIES = 2


def local_today() -> date:
    return datetime.now(ZoneInfo(config.TIMEZONE)).date()


def _local_day_start() -> datetime:
    """The start of today in TIMEZONE, given in UTC. Times are stored in UTC, and
    SQLite drops the timezone when it compares, so the bound must be UTC too."""
    tz = ZoneInfo(config.TIMEZONE)
    return datetime.combine(local_today(), datetime.min.time(), tzinfo=tz).astimezone(UTC)


# ---------- topics ----------
def visible_topics(db: Session) -> list[Topic]:
    return list(db.scalars(select(Topic).where(*visible_topics_filter()).order_by(Topic.order)))


def topics_for_grade(db: Session, grade: int) -> list[Topic]:
    return [t for t in visible_topics(db) if t.grade_from <= grade <= t.grade_to]


def lesson_items(db: Session, topic_id: str) -> list[LessonItem]:
    return list(db.scalars(select(LessonItem).where(LessonItem.topic_id == topic_id)
                           .order_by(LessonItem.order)))


def progress_row(db: Session, student_id: int, topic_id: str) -> Progress:
    row = db.get(Progress, (student_id, topic_id))
    if row is None:
        row = Progress(student_id=student_id, topic_id=topic_id, lesson_done=False,
                       last_step=0, best_score=None, last_at=now())
        db.add(row)
    return row


# ---------- minutes and streak ----------
def minutes_used_today(db: Session, student_id: int) -> float:
    """FR-043. A session that is still open counts its time so far (up to the session limit),
    so opening a second session does not get around the daily limit."""
    total = 0.0
    for s in db.scalars(select(LessonSession).where(
            LessonSession.student_id == student_id, LessonSession.started_at >= _local_day_start())):
        if s.minutes is not None:
            total += s.minutes
        elif s.ended_at is None:
            running = (now() - aware(s.started_at)).total_seconds() / 60
            total += min(running, config.SESSION_LIMIT_MIN)
    return total


def streak_days(db: Session, student_id: int) -> int:
    """FR-037: days in a row with at least one session, up to today (or yesterday)."""
    tz = ZoneInfo(config.TIMEZONE)
    days = {aware(s).astimezone(tz).date() for s in db.scalars(
        select(LessonSession.started_at).where(LessonSession.student_id == student_id))}
    day = local_today()
    if day not in days:
        day -= timedelta(days=1)
    streak = 0
    while day in days:
        streak += 1
        day -= timedelta(days=1)
    return streak


# ---------- quiz ----------
@dataclass
class QuestionState:
    question: QuizQuestion
    tries: int = 0
    right: bool = False

    @property
    def done(self) -> bool:
        return self.right or self.tries >= MAX_TRIES


def quiz_states(db: Session, session: LessonSession) -> list[QuestionState]:
    questions = db.scalars(select(QuizQuestion).where(
        QuizQuestion.topic_id == session.topic_id, QuizQuestion.order > 0).order_by(QuizQuestion.order))
    states = {q.id: QuestionState(q) for q in questions}
    for a in db.scalars(select(QuizAttempt).where(QuizAttempt.session_id == session.id)
                        .order_by(QuizAttempt.id)):
        st = states.get(a.question_id)
        if st and not st.done:
            st.tries += 1
            st.right = a.is_correct
    return list(states.values())


def quiz_score(states: list[QuestionState]) -> tuple[int, int]:
    """(right, total) over the whole quiz."""
    return sum(1 for s in states if s.right), len(states)


def record_quiz_result(db: Session, session: LessonSession, states: list[QuestionState]) -> int:
    right, total = quiz_score(states)
    percent = round(100 * right / total) if total else 0
    row = progress_row(db, session.student_id, session.topic_id)
    if row.best_score is None or percent > row.best_score:
        row.best_score = percent
    row.last_at = now()
    return percent


def check_answer(db: Session, session: LessonSession, question_id: str, answer_text: str) -> dict:
    states = {s.question.id: s for s in quiz_states(db, session)}
    st = states.get(question_id)
    if st is None:
        return {"result": "unknown_question"}
    if st.done:
        return {"result": "already_answered"}
    if not answer_text.strip():
        # FR-030: an unclear answer is not marked wrong
        return {"result": "unclear"}

    correct = is_correct(answer_text, st.question.accepted_answers)
    db.add(QuizAttempt(session_id=session.id, question_id=question_id, answer_text=answer_text[:500],
                       is_correct=correct, created_at=now()))
    st.tries += 1
    st.right = correct
    db.flush()

    if correct:
        out = {"result": "right"}
    elif st.tries < MAX_TRIES:
        out = {"result": "try_again", "hint_si": st.question.hint_si}
    else:
        out = {"result": "wrong", "correct_answer": st.question.accepted_answers[0],
               "explanation_si": st.question.explanation_si}

    all_states = list(states.values())
    if all(s.done for s in all_states):
        right, total = quiz_score(all_states)
        out.update(quiz_complete=True, right=right, total=total,
                   percent=record_quiz_result(db, session, all_states))
    db.commit()
    return out


# ---------- summary ----------
def student_summary(db: Session, student: Student) -> dict:
    rows = list(db.scalars(select(Progress).where(Progress.student_id == student.id)
                           .order_by(Progress.last_at.desc())))
    titles = {t.id: t.title_en for t in visible_topics(db)}
    weak = [titles[r.topic_id] for r in rows
            if r.best_score is not None and r.best_score < config.WEAK_SCORE and r.topic_id in titles]
    return {
        "first_name": student.name.split()[0] if student.name.strip() else "",
        "grade": student.grade,
        "last_topic": titles.get(rows[0].topic_id) if rows else None,
        "weak_topics": weak[:3],
    }
