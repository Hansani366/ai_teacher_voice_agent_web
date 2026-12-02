"""Load the lesson files in LESSONS_DIR into the database (NFR-020: lessons are data).

Runs at every start. Each file is one topic. Item and question ids come from
the topic id and their position ("present-simple-3", "present-simple-q2"), so
add new items and questions at the end of a list: inserting one in the middle
changes the ids after it. Questions that quiz_attempts point to are never deleted.
"""

import json
import logging
from pathlib import Path

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from . import config
from .models import LessonItem, QuizAttempt, QuizQuestion, Topic

logger = logging.getLogger("ai_teacher_api")


def load_lessons(db: Session, lessons_dir: Path | None = None) -> int:
    lessons_dir = lessons_dir or config.LESSONS_DIR
    files = sorted(lessons_dir.glob("*.json"))
    for path in files:
        data = json.loads(path.read_text(encoding="utf-8"))
        _load_topic(db, data)
    db.commit()
    logger.info("Loaded %d lesson files from %s", len(files), lessons_dir)
    return len(files)


def _load_topic(db: Session, data: dict) -> None:
    topic_id = data["id"]
    topic = db.get(Topic, topic_id) or Topic(id=topic_id)
    topic.title_si = data["title_si"]
    topic.title_en = data["title_en"]
    topic.grade_from = data["grade_from"]
    topic.grade_to = data["grade_to"]
    topic.order = data["order"]
    topic.is_published = data.get("is_published", False)
    topic.reviewed_by_teacher = data.get("reviewed_by_teacher", False)
    db.add(topic)
    db.flush()

    item_ids = []
    for n, item in enumerate(data["items"], start=1):
        item_id = f"{topic_id}-{n}"
        item_ids.append(item_id)
        row = db.get(LessonItem, item_id) or LessonItem(id=item_id, topic_id=topic_id)
        row.type = item["type"]
        row.text_si = item.get("text_si", "")
        row.text_en = item.get("text_en", "")
        row.order = n
        db.add(row)
    db.execute(delete(LessonItem).where(LessonItem.topic_id == topic_id, LessonItem.id.not_in(item_ids)))

    question_ids = []
    for n, q in enumerate(data["quiz"], start=1):
        question_id = f"{topic_id}-q{n}"
        question_ids.append(question_id)
        row = db.get(QuizQuestion, question_id) or QuizQuestion(id=question_id, topic_id=topic_id)
        row.question = q["question"]
        row.accepted_answers = q["accepted_answers"]
        row.explanation_si = q["explanation_si"]
        row.hint_si = q.get("hint_si", "")
        row.order = n
        db.add(row)
    answered = select(QuizAttempt.question_id)
    db.execute(delete(QuizQuestion).where(
        QuizQuestion.topic_id == topic_id,
        QuizQuestion.id.not_in(question_ids),
        QuizQuestion.id.not_in(answered),
    ))
    # Removed questions that have attempts stay in the table but leave the quiz
    for old in db.scalars(select(QuizQuestion).where(
            QuizQuestion.topic_id == topic_id, QuizQuestion.id.not_in(question_ids))):
        old.order = 0


def visible_topics_filter():
    """Topics a student may see and learn (ISD-005)."""
    conditions = [Topic.is_published.is_(True)]
    if config.REQUIRE_TEACHER_REVIEW:
        conditions.append(Topic.reviewed_by_teacher.is_(True))
    return conditions
