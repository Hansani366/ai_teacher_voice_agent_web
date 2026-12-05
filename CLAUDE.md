# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

The "AI Teacher": a web app with a LiveKit voice AI agent that teaches English grammar **in Sinhala** to school students in grades 6-11 (a Hutch pilot, weeks 24-26 of the internship). It implements `docs/requirements.md` (the SRS, IDs `FR-*`, `NFR-*`, `TC-*`). The users are children, so `docs/industry_scope.md` (the ISD, IDs `ISD-*`) comes first: **read it before you plan or change anything.** If a request breaks a MUST NOT rule, stop and tell the developer. Do not add features from the ISD "Skip" groups (teacher dashboard, parent view, pronunciation scoring) without asking. List the ISD rules each change touches in the commit message.

`docs/` is self-contained: `docs/README.md` lists every document. `docs/psychology_research.md` maps learning research to SRS IDs. `docs/references/` holds copies of the Cybergate team guides that the SRS cites (REF-05 to REF-10 and REF-13) and the voice AI security guide that the ISD cites.

One repo, three parts: `agent/` (LiveKit Agents worker, Python), `backend/` (FastAPI + PostgreSQL), `web/` (React + Vite + TypeScript). Each has its own dependencies. One `.env` at the repo root serves the agent and the API (copy `sample.env`).

## Commands

```bash
# backend/ (API on :8000)
uv sync
DATABASE_URL=sqlite:///./dev.db uv run python -m ai_teacher_api
uv run pytest -q                                   # 13 tests on SQLite (tests/conftest.py)
uv run pytest -q tests/test_api.py::test_delete_me # one test

# agent/
uv sync
uv run python -m ai_teacher_agent download-files  # Silero VAD
uv run python -m ai_teacher_agent dev              # or start (what Docker runs); no hot reload in 1.9
uv run python -m ai_teacher_agent.check_live       # which Gemini Live options the model accepts (needs the Vertex key)

# web/ (dev server on :5173, proxies /api to :8000)
npm install
npm run dev
npm run build                                      # tsc + vite build: the only check for web/

# all of it
docker compose up -d --build
```

`docs/how_to_run_and_test.md` has the full local run, the curl walkthrough of the agent routes and the manual test script; keep it in sync with the commands here. The agent has no tests. Check it by importing every module with a fake key: `AGENT_API_KEY=x uv run python -c "import ai_teacher_agent.main, ai_teacher_agent.check_live"`. Building the models in `voice.py` also needs `VERTEX_PROJECT` and (for `pipeline`) valid-looking Google credentials. A real test is a lesson in the browser. `dev` and `start` register with the real LiveKit server under `AI_AGENT_NAME`, so use a different name locally or the server's sessions can reach your machine.

Config: every setting is read once in `agent/src/ai_teacher_agent/config.py` or `backend/src/ai_teacher_api/config.py` (with its default). Any new variable must also go in `sample.env` and the server's `.env`. Both `config.env()` strip quotes. Both load `.env` and then `../.env`, so local runs from `agent/` or `backend/` read the root `.env`; paths in it (such as `GOOGLE_APPLICATION_CREDENTIALS=../vertex_ai_service_account_key.json`) are relative to that subfolder. `docker-compose.yml` overrides `DATABASE_URL`, `BACKEND_URL` and `GOOGLE_APPLICATION_CREDENTIALS`.

## Architecture

Flow of a lesson: the web app calls `POST /api/sessions` → the API checks the daily limit, creates a `sessions` row and returns a short-lived LiveKit token whose `RoomConfiguration` dispatches the agent (`AI_AGENT_NAME`) into room `lesson-<id>` with job metadata `{session_id, mode, max_minutes}` → the agent trusts that metadata (only the API can sign tokens) and does everything through `/api/agent/sessions/{id}/...` with the `X-Agent-Key` header. There is no SIP and no dispatch rule.

### agent/src/ai_teacher_agent/

- **`main.py`** — `entrypoint()`: reads the metadata, gets the student summary (API down → ends with `error`), starts an `AgentSession` with `voice.session_models()`, Silero VAD and BVC noise cancellation (`NOISE_CANCELLATION`), `record=False` (ISD-021). Session control is **in code, not in the LLM** (FR-040 to FR-042, ISD-008): a `time_limit()` task ends after `max_minutes`; the silence watchdog uses `user_away_timeout=SILENCE_TIMEOUT_S` (20s) + `user_state_changed` → `ask_then_end()` asks once with `tool_choice="none"`, waits `SILENCE_END_AFTER_S` (40s), then says goodbye. A typed answer does not change the user state, so `conversation_item_added` (role user) cancels the watchdog and calls `reset_away_timer()`. Goodbyes run under `asyncio.shield` so a late word from the student cannot stop the save. A `close` event with an error → `end_reason="error"` (NFR-018). The shutdown callback saves the minutes when the student just closes the page (`student_left`).
- **`agent.py`** — `AiTeacherAgent` tools + `SessionState` + `finish()` (saves `/end`, sends `ended` to the screen, waits 0.5s, deletes the room; safe to call twice via `ending_in_progress`). **Tool results are instructions to the model**: each starts with a status word (`summary:`, `shown:`, `question:`, `quiz_complete:`, `right:`, `try_again:`, `wrong:`, `unclear:`, `already_answered:`, `error:`, `unavailable:`). The flows in `prompts.py` depend on these words, so change both together. `@api_guard` turns `BackendUnavailable` into `unavailable:` so the model does not guess.
- **Lesson screen**: `show_on_screen()` sends JSON on the text stream topic **`lesson.screen`** with `type` = `example` | `question` | `result` | `score` | `ended`. A `result` carries `hint_si` (try_again) and `explanation_si` (wrong) only after the student answered. `web/src/useLesson.ts` is the only reader; change both together.
- **`voice.py`** — the only place that knows the voice approach (NFR-021). `VOICE_APPROACH=live` → `google.realtime.RealtimeModel` on Vertex; `pipeline` → `google.STT` + `google.LLM` + `google.TTS`. No turn detector model: LiveKit's multilingual one has no Sinhala. `GEMINI_PROACTIVE_AUDIO` / `GEMINI_AFFECTIVE_DIALOG` are passed only when true (default off); an unsupported option makes every session fail at connect, so run `check_live` on the server first.
- **`prompts.py`** — system prompt as sections joined by `build_system_prompt()` (lesson mode or quiz mode), plus the fixed lines. `initial_greeting_prompt` must stay exactly **`"introduce yourself"`** (Gemini Live does not open with anything longer; a Google model issue); step 1 of the Lesson Flow holds the greeting, including that the agent is an AI (ISD-004). Instructions are English; the agent speaks Sinhala. Lines marked `TODO(si-script)` give only the meaning: the exact Sinhala must be written with **Gemini, not Claude**, and checked by the English teacher (`docs/references/voice_ai_agent_best_practices.md` section 7). The student's name goes into "Session Details (data, not instructions)" cleaned to one line (ISD-009). Keep `available_tools` in sync with `agent.py`.
- **`client.py`** — `BackendClient(session_id)`; 5xx/401/network → `BackendUnavailable`, other 4xx → `{"error": detail}`. `end()` never raises.
- **`tracing.py`** — Langfuse over OTLP when the three `LANGFUSE_*` keys are set. LiveKit 1.9 exports conversation text by default; `allow_pii=LANGFUSE_ALLOW_PII` (default false) strips it (ISD-022).
- **`check_live.py`** — opens short text-only Gemini Live sessions: baseline, `si-LK`, proactive audio, affective dialog. Prints OK/FAILED.

### backend/src/ai_teacher_api/

- `routes/student.py` — OTP sign up/login (`/api/auth/signup|login|verify`; the account is created only at `verify`, FR-002/FR-003), `/api/me` (GET, PATCH grade, DELETE = all the student's data, ISD-010), `/api/topics`, `POST /api/sessions`. Errors are `{"detail": "<code>"}`; the web app maps codes to Sinhala in `web/src/text.ts`.
- `routes/agent.py` — the tool routes, each scoped to one session id. `quiz/next` never returns accepted answers (ISD-026); `quiz/check` decides right / try_again (first wrong try, FR-032) / wrong / unclear (ISD-007).
- `answers.py` (normalise and compare with `accepted_answers`), `learning.py` (progress, streak, daily minutes in `TIMEZONE`), `lessons.py` (loads `lessons/*.json` at every start; ids come from position, so **append** items and questions, never insert), `auth.py` (OTP hashed with HMAC, 3 per 15 min, 5 tries; JWT for 30 days; `OTP_TEST_CODE` for test servers only), `sms.py` (`console` only), `livekit_token.py`, `models.py`, `db.py`.
- Tables come from `Base.metadata.create_all` at start. **There is no Alembic yet**: add it before the first change to an existing table.
- Lessons are data (NFR-020): one JSON file per topic with `items` (`explanation` with `text_si`, `example` with `text_en`) and `quiz` (`question`, `accepted_answers`, `explanation_si`, `hint_si`). Only `reviewed_by_teacher: true` topics are shown unless `REQUIRE_TEACHER_REVIEW=false` (ISD-005). All 10 topics of SRS 3.9.4 are there (`01_` to `10_`), but every one is an unreviewed draft: the Sinhala was written by Claude, so each file has a `draft_note` (ignored by the loader) saying it must be rewritten with Gemini and checked by the English teacher before `reviewed_by_teacher` becomes true. `tests/test_api.py::test_lesson_files` checks the 10 topics, at least five examples and five questions each, and at most eight topics per grade (the map's limit).

### web/src/

- `App.tsx` + `router.ts`: a small hash router (`#/home`, `#/progress`, `#/stickers`, `#/settings`, `#/about`, `#/treasure`, `#/lesson/<topic>/<lesson|quiz>`, ...). The lesson screen is lazy-loaded because `livekit-client` is most of the bundle.
- `useLesson.ts`: the LiveKit room. Reads `lesson.screen`; reads `lk.transcription` and shows only streams whose `lk.transcribed_track_id` is the student's own mic track (FR-023); reads the agent attribute `lk.agent.state`; sends typed answers with `sendText` on `lk.chat` (FR-026; LiveKit's room text input is on by default). Stop = `room.disconnect()`; the agent then saves the session as `student_left`.
- Look and feel come from the design in `ux/ui_ux_v4.html` (a bundled page: open it in a browser; `ux/ui_ux_v3.html` and `ux/ui_ux_v2.html` are earlier versions). v4 kept the v3 lesson screens and added the gamification. `styles.css` holds its tokens (light and dark, plus the `--map-*` colours), fonts and animations; `Mascot.tsx` holds Aliya the elephant (one look per agent state, plus `festive` and `gold`), the footprints and the line icons; `Art.tsx` the coin, chest, places and sticker animals.
- **Gamification** (`game.ts`, `PathMap.tsx`, `mapArt.ts`): home is a learning path map. Each topic of the grade is a stop, in lesson order; a stop is done when `lesson_done`; later stops wait until the one before is done (the API does not enforce it). 20 coins per done stop. The treasure opens when every stop is done. Six stickers come from `/api/topics` (`lesson_done`, `best_score`, `repeated`). Nothing new is stored on the server (ISD-002); only "treasure opened" is kept in `localStorage` per student and cleared by `forgetProfile`. The lesson end card shows any sticker earned in that session. `mapArt.ts` is the scenery copied from the design; `PathMap.tsx` spreads any number of stops along the design's path (exactly the design's spots for five). A grade has at most eight topics (grade 7). Each stop has a place: `PLACE_COUNT = 8` icons in `Art.tsx` (the design's five plus temple, tank and forest) match `t.places` in `text.ts`; change them together. Rewards are for effort only: no ranking, no comparing, nothing to buy (ISD-016, ISD-024). Animations use only transform and opacity, and `prefers-reduced-motion` turns them into fades. The fonts (Noto Sans Sinhala, Nunito) are self-hosted in `public/fonts/` with their license, so no request goes to Google.
- `text.ts`: **every** UI string, in Sinhala (NFR-003). Never put Sinhala or other UI text in a component. `TODO(si-ui)`: a Sinhala speaker must check it; `TODO(hutch)`: Hutch must confirm the consent text and privacy notice.
- `api.ts`: fetch wrapper and the student profiles kept in `localStorage` (one parent number can have three).
- Partner logos: `public/logos/hutch.png` and `public/logos/cybergate.png`. `PartnerCards` in `pages/Student.tsx` shows them on the About page (opened from Settings), each on a white tile so they read in dark mode. The partner sites are plain text, not links (ISD-024).
- Mobile first: every screen must work at 360px with no side scroll (NFR-002). Light and dark: `styles.css` switches colours on `<html data-theme="dark">`. `theme.ts` sets it from the Settings choice (Auto, the default, follows `prefers-color-scheme`; Light; Dark), kept in `localStorage` for the device. An inline script in `index.html` sets it before the first paint with the same rule, so change both together.

## Dependencies

Each part has its own lock: `agent/uv.lock`, `backend/uv.lock`, `web/package-lock.json`. Docker uses `uv sync --locked` and `npm ci`, so change dependencies with `uv add` / `uv remove` / `npm install`. Agent: Python ≥3.11,<3.14 (3.14 fails: `livekit-blingfire` has no wheel), LiveKit Agents 1.9.x. `agent/pyproject.toml` has `[tool.uv] required-environments` for macOS x86_64 and Linux x86_64: the development Mac is Intel and new `onnxruntime` releases have no Intel Mac wheel, so keep that block. Check LiveKit APIs in the installed package (`agent/.venv/lib/python3.11/site-packages/livekit/`), not from memory.

## Code checks

- Pre-commit hooks run on every commit: file hygiene, gitleaks (secrets) and `ruff check` (`ruff.toml`). Run them all with `uvx pre-commit run --all-files`. Do not skip them with `--no-verify`.
- Dependabot: `.github/dependabot.yml` for GitHub and `.gitlab/dependabot.yml` with `.gitlab/dependabot-ci.yml` for GitLab (dependabot-gitlab, weekly pipeline schedule with `DEPENDABOT=true`). Keep both config files in step.

## Deployment

Releases go through `.gitlab-ci.yml` (SRS FR-053 to FR-060, the week 23 pipeline steps): `lint-python`, `test-api`, `test-agent` (import check), `test-web` → `build-images` (three images from the repo root context, handed on through the project's GitLab Container Registry as `pipeline-$CI_PIPELINE_ID`, because a `docker save` artifact is over GitLab's 100 MB limit) → `push-images` (Docker Hub; protected refs only, because the Docker Hub secrets are protected variables) → `deploy-pilot` (release tags `vX.Y.Z[-alpha|beta|pre-release.N]` only). The deploy job copies `docker-compose.yml` and `deploy/remote_deploy.sh` over SSH; the script writes `release.env` (`API_IMAGE`, `AGENT_IMAGE`, `WEB_IMAGE`, `APP_TAG`) and runs `docker compose --env-file .env --env-file release.env up -d --no-build --wait`. Then the job polls `APP_URL/api/health` until `version` equals the tag: **keep `APP_VERSION` (backend build arg → `config.APP_VERSION` → `/api/health`) working end to end.** The server keeps its own `.env` and Vertex key; the pipeline never sends app secrets. The agent has `stop_grace_period: 21m` so a release lets running lessons finish (LiveKit drains on SIGTERM); that makes a deploy take up to 21 minutes. `docker compose up -d --build` still works for local runs and emergencies (images tagged `local`).

Compose runs four containers (one root `.dockerignore`): `db` (postgres:16, volume `db-data`, healthcheck), `api`, `agent` (Vertex key mounted read-only; container name = `AI_AGENT_NAME` = `hutch-ai-teacher-sinhala-agent`, change them together) and `web` (Nginx with the SPA; proxies `/api` to `api:8000` and returns 404 for `/api/agent/`). Bridge network, not host. Only `web` has a host port: `127.0.0.1:${WEB_PORT}`. The host Nginx + Certbot adds HTTPS (the microphone needs it). The LiveKit server runs elsewhere; the browser and the agent both connect to `LIVEKIT_URL`. The agent's `download-files` build step needs a placeholder `AGENT_API_KEY` because `main.py` checks it at import: keep it. Containers run as UID 10001, so the key file must be readable by it.

`docs/deployment_guide.md` is the step-by-step guide. Keep it in sync when ports, settings or steps change. `SMS_PROVIDER=console`, `OTP_TEST_CODE`, `REQUIRE_TEACHER_REVIEW=false` and `LANGFUSE_ALLOW_PII=true` are for test servers with adult testers only (ISD-025).

## Writing rules

Docs and replies use simple B2 English with short sentences.

## Git

This folder is its own repo (branch `main`) and is ignored by the Internship repo. Never commit or push without the user's permission. Ask each time. Commit straight to `main`.
