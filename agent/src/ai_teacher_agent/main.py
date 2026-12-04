"""Worker entrypoint: one job per lesson session.

Run with `uv run python -m ai_teacher_agent <start|dev|download-files>`.

The browser joins room "lesson-<session id>" with a token from the backend.
That token dispatches this agent with the session details as job metadata.
The session time limit and the silence watchdog are in code here, not in the
LLM (FR-040 to FR-042).
"""

import asyncio
import json
import logging

from livekit import agents
from livekit.agents import AgentSession, JobContext, room_io
from livekit.agents.voice.events import (
    CloseEvent,
    ConversationItemAddedEvent,
    UserStateChangedEvent,
)
from livekit.plugins import noise_cancellation, silero

from . import config
from .agent import AiTeacherAgent, SessionState, finish
from .client import BackendClient, BackendUnavailable
from .prompts import (
    build_system_prompt,
    initial_greeting_prompt,
    silence_goodbye,
    silence_reprompt,
    time_limit_goodbye,
)
from .tracing import setup_langfuse
from .voice import session_models

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(config.AI_AGENT_NAME)
for noisy in ("websockets", "websockets.client", "websockets.server", "httpx", "httpcore"):
    logging.getLogger(noisy).setLevel(logging.WARNING)

# Fail at worker start (not mid-session) if settings are wrong
if not config.AGENT_API_KEY:
    raise RuntimeError("AGENT_API_KEY is not set")
if config.VOICE_APPROACH not in ("live", "pipeline"):
    raise RuntimeError(f"VOICE_APPROACH must be 'live' or 'pipeline', not {config.VOICE_APPROACH!r}")

vad_model = silero.VAD.load()


async def entrypoint(ctx: JobContext):
    await ctx.connect()
    try:
        meta = json.loads(ctx.job.metadata or "{}")
        state = SessionState(session_id=int(meta["session_id"]), mode=meta.get("mode", "lesson"),
                             max_minutes=float(meta.get("max_minutes", 20)))
    except (ValueError, KeyError, TypeError):
        logger.error("Room %s has no valid session metadata: %r", ctx.room.name, ctx.job.metadata)
        ctx.shutdown("no session metadata")
        return
    logger.info("Session %s (%s, %s, max %.1f min) in room %s", state.session_id, state.mode,
                config.VOICE_APPROACH, state.max_minutes, ctx.room.name)

    client = BackendClient(state.session_id)
    tracer_provider = setup_langfuse(session_id=f"session-{state.session_id}")
    tasks: set[asyncio.Task] = set()

    def spawn(coro) -> asyncio.Task:
        task = asyncio.create_task(coro)
        tasks.add(task)
        task.add_done_callback(tasks.discard)
        return task

    async def on_shutdown(reason: str = "") -> None:
        for task in list(tasks):
            task.cancel()
        try:
            if not state.ending_in_progress:
                # The student closed the page, or the job stopped: still save the minutes
                state.ending_in_progress = True
                await client.end(end_reason=state.end_reason, minutes=state.minutes(), cost=state.cost())
        finally:
            await client.aclose()
            if tracer_provider:
                tracer_provider.force_flush()

    ctx.add_shutdown_callback(on_shutdown)

    participant = await ctx.wait_for_participant()

    try:
        summary = await client.summary()
    except BackendUnavailable as e:
        logger.error("Backend unavailable at session start: %s", e)
        summary = {"error": "unavailable"}
    if "error" in summary:
        state.end_reason = "error"
        await finish(ctx, state, client)
        return

    session = AgentSession(
        **session_models(),
        vad=vad_model,
        user_away_timeout=config.SILENCE_TIMEOUT_S,
    )

    async def end_with(reason: str, line: str) -> None:
        if state.ending_in_progress:
            return
        state.end_reason = reason
        try:
            await session.generate_reply(instructions=line, tool_choice="none")
        finally:
            await finish(ctx, state, client)

    # ---------- silence watchdog (FR-041) ----------
    silence_task: asyncio.Task | None = None

    async def ask_then_end() -> None:
        # No tools: the question only brings the student back, it never acts
        await session.generate_reply(instructions=silence_reprompt, tool_choice="none")
        await asyncio.sleep(config.SILENCE_END_AFTER_S)
        # Shielded: once the goodbye starts, the student talking does not stop the save
        await asyncio.shield(end_with("silence", silence_goodbye))

    def student_is_back() -> None:
        nonlocal silence_task
        if silence_task and not silence_task.done():
            silence_task.cancel()
        silence_task = None

    @session.on("user_state_changed")
    def _on_user_state(ev: UserStateChangedEvent) -> None:
        nonlocal silence_task
        if ev.new_state == "speaking":
            student_is_back()
        elif ev.new_state == "away" and silence_task is None and not state.ending_in_progress:
            silence_task = spawn(ask_then_end())

    @session.on("conversation_item_added")
    def _on_item(ev: ConversationItemAddedEvent) -> None:
        # A typed answer (FR-026) does not change the user state, so count it here
        if getattr(ev.item, "role", None) == "user":
            student_is_back()
            session.reset_away_timer()

    # ---------- AI service failure (NFR-018) ----------
    @session.on("close")
    def _on_close(ev: CloseEvent) -> None:
        if ev.error:
            logger.error("Session closed with an error: %s", ev.error)
            state.end_reason = "error"
            spawn(finish(ctx, state, client))

    await session.start(
        room=ctx.room,
        agent=AiTeacherAgent(
            instructions=build_system_prompt(
                first_name=summary.get("first_name", ""), grade=summary.get("grade", 0),
                topic_title=summary["topic"]["title_en"], mode=state.mode,
                weak_topics=summary.get("weak_topics") or [],
            ),
            client=client, state=state, job_ctx=ctx,
        ),
        room_options=room_io.RoomOptions(
            participant_identity=participant.identity,
            audio_input=room_io.AudioInputOptions(
                **({"noise_cancellation": noise_cancellation.BVC()} if config.NOISE_CANCELLATION else {}),
            ),
        ),
        # NFR-013 / ISD-021: no voice recordings
        record=False,
    )

    # ---------- session time limit (FR-040) ----------
    async def time_limit() -> None:
        await asyncio.sleep(state.max_minutes * 60)
        await asyncio.shield(end_with("time_limit", time_limit_goodbye))

    spawn(time_limit())

    await session.generate_reply(instructions=initial_greeting_prompt)


def run() -> None:
    agents.cli.run_app(
        agents.WorkerOptions(
            entrypoint_fnc=entrypoint,
            agent_name=config.AI_AGENT_NAME,
            port=config.PORT,
        )
    )
