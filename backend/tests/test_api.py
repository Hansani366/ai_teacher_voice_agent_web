from datetime import UTC

from conftest import AGENT

from ai_teacher_api.answers import is_correct, normalize


def test_normalize_and_accepted_answers():
    assert normalize("They DON'T play tennis!") == "they do not play tennis"
    assert is_correct("Goes.", ["goes", "she goes to school every day"])
    assert is_correct("she goes to school every day", ["goes", "she goes to school every day"])
    assert not is_correct("go", ["goes"])
    assert not is_correct("   ", ["goes"])


def test_signup_needs_consent(client):
    r = client.post("/api/auth/signup", json={
        "name": "A", "grade": 7, "parent_phone": "0771234567", "consent": False})
    assert r.status_code == 422


def test_bad_phone_is_rejected(client):
    r = client.post("/api/auth/signup", json={
        "name": "A", "grade": 7, "parent_phone": "12345", "consent": True})
    assert r.status_code == 422


def test_wrong_otp(client):
    client.post("/api/auth/signup", json={
        "name": "A", "grade": 7, "parent_phone": "0771234567", "consent": True})
    r = client.post("/api/auth/verify", json={"parent_phone": "0771234567", "code": "000000"})
    assert r.status_code == 400


def test_topics_follow_grade(client, student):
    ids = [t["id"] for t in client.get("/api/topics", headers=student).json()["topics"]]
    assert ids == ["articles", "pronouns", "present-simple", "present-continuous", "past-simple",
                   "prepositions", "adjectives", "question-forms"]
    client.patch("/api/me", json={"grade": 11}, headers=student)
    ids = [t["id"] for t in client.get("/api/topics", headers=student).json()["topics"]]
    assert ids == ["modal-verbs"]


def test_lesson_files():
    """SRS 3.9.4 and TC-008: 10 topics, each with explanations, at least five examples and a quiz.
    The learning path map has room for at most eight stops in one grade."""
    import json
    from pathlib import Path

    files = sorted((Path(__file__).resolve().parents[1] / "lessons").glob("*.json"))
    lessons = [json.loads(f.read_text(encoding="utf-8")) for f in files]
    assert len(lessons) == 10
    assert [x["order"] for x in lessons] == list(range(1, 11))
    assert len({x["id"] for x in lessons}) == 10
    for x in lessons:
        types = [i["type"] for i in x["items"]]
        assert "explanation" in types and types.count("example") >= 5, x["id"]
        assert len(x["quiz"]) >= 5, x["id"]
        for q in x["quiz"]:
            assert q["accepted_answers"] and q["explanation_si"] and q["hint_si"], q["question"]
            assert all(is_correct(a, q["accepted_answers"]) for a in q["accepted_answers"])
    for grade in range(6, 12):
        stops = [x for x in lessons if x["grade_from"] <= grade <= x["grade_to"]]
        assert 1 <= len(stops) <= 8, grade


def test_agent_routes_need_the_key(client, student):
    sid = client.post("/api/sessions", json={"topic_id": "articles"}, headers=student).json()["session_id"]
    assert client.get(f"/api/agent/sessions/{sid}/summary").status_code == 401


def test_quiz_flow_second_chance_and_score(client, student):
    r = client.post("/api/sessions", json={"topic_id": "present-simple", "mode": "quiz"}, headers=student)
    assert r.status_code == 200, r.text
    sid = r.json()["session_id"]
    base = f"/api/agent/sessions/{sid}"

    q = client.post(f"{base}/quiz/next", headers=AGENT).json()
    assert q["number"] == 1 and "accepted_answers" not in q  # ISD-026: never the answer

    # Unclear answers are not marked wrong (FR-030)
    assert client.post(f"{base}/quiz/check", json={"question_id": q["question_id"], "answer_text": " "},
                       headers=AGENT).json()["result"] == "unclear"
    # First wrong try gets a hint, the same question comes back (FR-032)
    r = client.post(f"{base}/quiz/check", json={"question_id": q["question_id"], "answer_text": "go"},
                    headers=AGENT).json()
    assert r["result"] == "try_again" and "correct_answer" not in r
    assert client.post(f"{base}/quiz/next", headers=AGENT).json()["second_try"] is True
    r = client.post(f"{base}/quiz/check", json={"question_id": q["question_id"], "answer_text": "gone"},
                    headers=AGENT).json()
    assert r["result"] == "wrong" and r["correct_answer"] == "goes"

    # Answer the rest correctly
    answers = {"present-simple-q2": "eat", "present-simple-q3": "plays", "present-simple-q4": "does",
               "present-simple-q5": "They don't play tennis", "present-simple-q6": "boils"}
    while True:
        q = client.post(f"{base}/quiz/next", headers=AGENT).json()
        if q.get("quiz_complete"):
            break
        r = client.post(f"{base}/quiz/check", json={
            "question_id": q["question_id"], "answer_text": answers[q["question_id"]]}, headers=AGENT).json()
        assert r["result"] == "right"
    assert r["quiz_complete"] and r["right"] == 5 and r["total"] == 6 and r["percent"] == 83

    topic = next(t for t in client.get("/api/topics", headers=student).json()["topics"]
                 if t["id"] == "present-simple")
    assert topic["best_score"] == 83 and not topic["practise_again"]


def test_lesson_resume_and_end(client, student):
    sid = client.post("/api/sessions", json={"topic_id": "articles"}, headers=student).json()["session_id"]
    base = f"/api/agent/sessions/{sid}"
    assert client.get(f"{base}/topic", headers=AGENT).json()["resume_from_step"] == 1
    step = client.post(f"{base}/step", json={"step": 4}, headers=AGENT).json()
    assert step["text_en"] == "She eats an apple."
    client.post(f"{base}/end", json={"end_reason": "student_left", "minutes": 3.2}, headers=AGENT)

    # The next session continues from step 4 (FR-017)
    sid2 = client.post("/api/sessions", json={"topic_id": "articles"}, headers=student).json()["session_id"]
    assert client.get(f"/api/agent/sessions/{sid2}/topic", headers=AGENT).json()["resume_from_step"] == 4
    me = client.get("/api/me", headers=student).json()
    assert me["streak_days"] == 1 and me["minutes_left_today"] <= 57

    # Two lessons on the same topic: "repeated" (the "Keep going" sticker in the web app)
    topics = {t["id"]: t for t in client.get("/api/topics", headers=student).json()["topics"]}
    assert topics["articles"]["repeated"] and not topics["present-simple"]["repeated"]


def test_daily_limit(client, student, monkeypatch):
    from ai_teacher_api import config
    monkeypatch.setattr(config, "DAILY_LIMIT_MIN", 5.0)
    sid = client.post("/api/sessions", json={"topic_id": "articles"}, headers=student).json()["session_id"]
    client.post(f"/api/agent/sessions/{sid}/end", json={"end_reason": "finished", "minutes": 4.5}, headers=AGENT)
    r = client.post("/api/sessions", json={"topic_id": "articles"}, headers=student)
    assert r.status_code == 429 and r.json()["detail"] == "daily_limit"


def test_minutes_count_from_local_midnight(client, student, monkeypatch):
    """A session in the first hours of the local day counts for today. Local midnight
    in UTC+14 is 10:00 UTC the day before, so this fails if the day start is not
    turned into UTC before the query (SQLite compares the times as text)."""
    from datetime import timedelta

    from ai_teacher_api import config, learning
    from ai_teacher_api.db import SessionLocal
    from ai_teacher_api.models import LessonSession
    monkeypatch.setattr(config, "TIMEZONE", "Etc/GMT-14")
    sid = client.post("/api/sessions", json={"topic_id": "articles"}, headers=student).json()["session_id"]
    client.post(f"/api/agent/sessions/{sid}/end", json={"end_reason": "finished", "minutes": 5}, headers=AGENT)
    with SessionLocal() as db:
        # Stored in UTC, as the app does (auth.now)
        start = learning._local_day_start().astimezone(UTC) + timedelta(seconds=30)
        db.get(LessonSession, sid).started_at = start
        db.commit()
    assert client.get("/api/me", headers=student).json()["minutes_left_today"] == 55


def test_delete_me(client, student):
    client.post("/api/sessions", json={"topic_id": "articles"}, headers=student)
    assert client.delete("/api/me", headers=student).json()["deleted"]
    assert client.get("/api/me", headers=student).status_code == 401


def test_health_returns_the_version(client):
    # The deploy job compares this version with the release tag
    body = client.get("/api/health").json()
    assert body["status"] == "ok"
    assert body["version"] == "dev"
