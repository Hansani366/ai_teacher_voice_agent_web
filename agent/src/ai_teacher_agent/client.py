"""Client for the backend's agent routes (/api/agent/sessions/{id}/...).

Every call is scoped to the one session in the job metadata. A failed call
raises BackendUnavailable; the @api_guard decorator on the tools turns it into
an answer that tells the model not to guess.
"""

import logging

import httpx

from . import config

logger = logging.getLogger(config.AI_AGENT_NAME)


class BackendUnavailable(Exception):
    pass


class BackendClient:
    def __init__(self, session_id: int) -> None:
        if not config.AGENT_API_KEY:
            raise RuntimeError("AGENT_API_KEY is not set")
        self.session_id = session_id
        self._http = httpx.AsyncClient(
            base_url=f"{config.BACKEND_URL}/api/agent/sessions/{session_id}",
            headers={"X-Agent-Key": config.AGENT_API_KEY},
            timeout=config.BACKEND_TIMEOUT_S,
        )

    async def aclose(self) -> None:
        await self._http.aclose()

    async def _call(self, method: str, path: str, json: dict | None = None) -> dict:
        try:
            r = await self._http.request(method, path, json=json)
        except httpx.HTTPError as e:
            raise BackendUnavailable(f"{method} {path}: {e}") from e
        if r.status_code >= 500 or r.status_code == 401:
            raise BackendUnavailable(f"{method} {path}: HTTP {r.status_code}")
        if r.status_code >= 400:
            return {"error": r.json().get("detail", r.status_code)}
        return r.json()

    async def summary(self) -> dict:
        return await self._call("GET", "/summary")

    async def topic(self) -> dict:
        return await self._call("GET", "/topic")

    async def step(self, step: int) -> dict:
        return await self._call("POST", "/step", {"step": step})

    async def next_question(self) -> dict:
        return await self._call("POST", "/quiz/next")

    async def check_answer(self, question_id: str, answer_text: str) -> dict:
        return await self._call("POST", "/quiz/check", {"question_id": question_id, "answer_text": answer_text})

    async def save_progress(self, lesson_done: bool) -> dict:
        return await self._call("POST", "/progress", {"lesson_done": lesson_done})

    async def end(self, *, end_reason: str, minutes: float, cost: float | None) -> None:
        """Never raises: the session is over either way."""
        try:
            await self._call("POST", "/end", {
                "end_reason": end_reason, "minutes": minutes, "cost": cost,
                "voice_approach": config.VOICE_APPROACH,
            })
        except BackendUnavailable as e:
            logger.error("Could not save the end of session %s: %s", self.session_id, e)
