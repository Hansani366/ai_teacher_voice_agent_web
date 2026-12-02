"""AiTeacherAgent: the function tools (SRS 3.9.2) and per-session state.

Tool results start with a status word (right:, try_again:, quiz_complete: ...)
followed by what the model should do next. The flows in prompts.py depend on
these words, so change both together.
"""

import asyncio
import functools
import json
import logging
import time
from dataclasses import dataclass, field

from livekit.agents import Agent, JobContext, RunContext, function_tool

from . import config
from .client import BackendClient, BackendUnavailable

logger = logging.getLogger(config.AI_AGENT_NAME)

# Topic the web app listens on for text to show on the lesson screen
SCREEN_TOPIC = "lesson.screen"

API_UNAVAILABLE = ("unavailable: the lesson service is not answering. Say sorry in Sinhala, "
                   "say there is a small problem, and try again once. Do not guess lesson content.")


def api_guard(fn):
    """Turn a backend outage into a clear tool answer instead of an exception."""
    @functools.wraps(fn)
    async def wrapper(*args, **kwargs):
        try:
            return await fn(*args, **kwargs)
        except BackendUnavailable as e:
            logger.error("Backend unavailable in %s: %s", fn.__name__, e)
            return API_UNAVAILABLE
    return wrapper


@dataclass
class SessionState:
    session_id: int
    mode: str
    max_minutes: float
    started: float = field(default_factory=time.monotonic)
    # finished | time_limit | silence | error | student_left
    end_reason: str = "student_left"
    ending_in_progress: bool = False

    def minutes(self) -> float:
        return (time.monotonic() - self.started) / 60

    def cost(self) -> float | None:
        rate = config.COST_PER_MINUTE.get(config.VOICE_APPROACH)
        return round(rate * self.minutes(), 4) if rate is not None else None


async def show_on_screen(job_ctx: JobContext, payload: dict) -> None:
    """Send text to the lesson screen (FR-013, FR-025, FR-031). Never fails the tool."""
    try:
        await job_ctx.room.local_participant.send_text(json.dumps(payload, ensure_ascii=False),
                                                       topic=SCREEN_TOPIC)
    except Exception as e:  # noqa: BLE001
        logger.warning("Could not update the lesson screen: %s", e)


class AiTeacherAgent(Agent):
    def __init__(self, *, instructions: str, client: BackendClient, state: SessionState,
                 job_ctx: JobContext) -> None:
        super().__init__(instructions=instructions)
        self.client = client
        self.state = state
        self.job_ctx = job_ctx

    # ---------- the student and the lesson ----------
    @function_tool()
    @api_guard
    async def get_student_summary(self, context: RunContext) -> str:
        """The student's first name, grade, last topic and weak topics."""
        s = await self.client.summary()
        weak = ", ".join(s.get("weak_topics") or []) or "none"
        return (f"summary: first_name={s.get('first_name')}, grade={s.get('grade')}, "
                f"last_topic={s.get('last_topic')}, weak_topics={weak}")

    @function_tool()
    @api_guard
    async def get_topic(self, context: RunContext) -> str:
        """Today's lesson steps in order, and the step to resume from."""
        t = await self.client.topic()
        if "error" in t:
            return f"error: {t['error']}. Say sorry and end the session politely."
        return json.dumps(t, ensure_ascii=False)

    @function_tool()
    @api_guard
    async def show_example(self, context: RunContext, step: int) -> str:
        """Show an example step on the student's screen. Call it just before you say that example.

        Args:
            step: The step number from get_topic.
        """
        s = await self.client.step(step)
        if "error" in s:
            return f"error: {s['error']}. Continue with the next step."
        if s["type"] == "example":
            await show_on_screen(self.job_ctx, {"type": "example", "text": s["text_en"],
                                                "step": s["step"], "total": s["total_steps"]})
        return f"shown: now say \"{s['text_en']}\" clearly, then explain it in Sinhala."

    # ---------- quiz ----------
    @function_tool()
    @api_guard
    async def get_quiz_question(self, context: RunContext) -> str:
        """The next quiz question. It never includes the answer."""
        q = await self.client.next_question()
        if q.get("quiz_complete"):
            return (f"quiz_complete: right={q['right']}, total={q['total']}. Tell the score and go "
                    "to Ending.")
        if "error" in q:
            return f"error: {q['error']}."
        await show_on_screen(self.job_ctx, {"type": "question", "text": q["question"],
                                            "number": q["number"], "total": q["total"]})
        again = " This is the student's second try at this question." if q["second_try"] else ""
        return (f"question: question_id={q['question_id']}, number {q['number']} of {q['total']}. "
                f"Read it aloud: \"{q['question']}\".{again}")

    @function_tool()
    @api_guard
    async def check_answer(self, context: RunContext, question_id: str, answer_text: str) -> str:
        """Check the student's answer. Only this tool decides if an answer is right.

        Args:
            question_id: The question_id from get_quiz_question.
            answer_text: The English answer words the student said or typed, as they said them.
        """
        r = await self.client.check_answer(question_id, answer_text)
        result = r.get("result") or "error"
        # The hint (try_again) and the explanation (wrong) come only after the
        # student answered, so the screen never shows the answer early (ISD-026).
        await show_on_screen(self.job_ctx, {"type": "result", "result": result,
                                            "answer": answer_text,
                                            "correct_answer": r.get("correct_answer"),
                                            "hint_si": r.get("hint_si"),
                                            "explanation_si": r.get("explanation_si")})
        if result == "right":
            out = "right: praise the student in one short sentence."
        elif result == "try_again":
            out = f"try_again: give this hint in Sinhala and ask again: {r.get('hint_si')}"
        elif result == "wrong":
            out = (f"wrong: the correct answer is \"{r['correct_answer']}\". Say it, then explain "
                   f"in Sinhala: {r['explanation_si']}")
        elif result == "unclear":
            out = "unclear: ask the student to say the answer again."
        elif result == "already_answered":
            out = "already_answered: call get_quiz_question for the next question."
        else:
            out = f"error: {r.get('error', result)}. Call get_quiz_question."
        if r.get("quiz_complete"):
            await show_on_screen(self.job_ctx, {"type": "score", "right": r["right"],
                                                "total": r["total"], "percent": r["percent"]})
            out += (f" quiz_complete: right={r['right']}, total={r['total']}, percent={r['percent']}. "
                    "After that, tell the score and go to Ending.")
        return out

    @function_tool()
    @api_guard
    async def save_progress(self, context: RunContext, lesson_done: bool) -> str:
        """Save that the lesson is finished.

        Args:
            lesson_done: True when all lesson steps were taught.
        """
        await self.client.save_progress(lesson_done)
        return "saved"

    # ---------- ending ----------
    @function_tool()
    async def end_session(self, context: RunContext) -> str:
        """End the session after you have said goodbye."""
        self.state.end_reason = "finished"
        await context.wait_for_playout()
        await finish(self.job_ctx, self.state, self.client)
        return "session ended"


async def finish(job_ctx: JobContext, state: SessionState, client: BackendClient) -> None:
    """Save the session and close the room. Safe to call more than once."""
    if state.ending_in_progress:
        return
    state.ending_in_progress = True
    await client.end(end_reason=state.end_reason, minutes=state.minutes(), cost=state.cost())
    await show_on_screen(job_ctx, {"type": "ended", "reason": state.end_reason})
    await asyncio.sleep(0.5)  # let the last audio frames reach the student
    # Deleting the room disconnects the student
    await job_ctx.delete_room()
