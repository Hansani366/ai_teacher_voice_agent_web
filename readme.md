# AI Teacher Voice Agent

A web app with a voice AI agent that teaches English grammar in Sinhala to
students in grades 6-11. It is a Hutch pilot project. The student talks to the
agent in the browser on a phone or a laptop. The voice runs on LiveKit.

- Requirements: [docs/requirements.md](docs/requirements.md) (the SRS)
- Industry rules: [docs/industry_scope.md](docs/industry_scope.md) (the ISD). The users are children. When a rule and a feature request disagree the rule wins.
- How to run and test: [docs/how_to_run_and_test.md](docs/how_to_run_and_test.md)
- Deployment: [docs/deployment_guide.md](docs/deployment_guide.md)
- All documents and the team guides they refer to: [docs/README.md](docs/README.md)
- UI design: [ux/ui_ux_v4.html](ux/ui_ux_v4.html) (open it in a browser); [ux/ui_ux_v3.html](ux/ui_ux_v3.html) and [ux/ui_ux_v2.html](ux/ui_ux_v2.html) are earlier versions

## What the student can do

| Screen | What it does |
| --- | --- |
| Sign up | Name and grade and the parent's mobile number. The parent ticks the consent box and enters the SMS code (FR-001 to FR-003). |
| Login | The parent's number and an SMS code. One number can have up to three students (FR-004 and FR-007). |
| Welcome | Aliya the elephant waves hello. Sign up or log in. |
| Home | A learning path map. Each topic of the grade is a stop on the path, and Aliya stands at the next one. A finished stop gives 20 coins. The treasure at the end opens when every stop is done. The coins, the stops done, the minutes left today and the streak. |
| Lesson | Aliya the elephant shows the agent's state (listening, thinking, speaking) with the state in text under her. The round mic button starts the lesson. Stop is in the header. The English example in large text. What the agent heard. |
| Quiz | The question as text with the gap. Answer by voice or in the type box. Footprints show the progress. A green card for right, a yellow card with a hint for a near miss, a blue card with the answer and a Sinhala explanation for wrong. The score card at the end. |
| Progress | Topics done and the best score. "Practise again" below 60%. The stickers collected. |
| Stickers | Six animal stickers for learning goals, such as the first lesson or a full quiz score. A new sticker also shows on the score card. |
| Treasure | A celebration when the whole path is done. It gives the Golden Elephant sticker. |
| Settings | Change the grade. Light, dark or follow the device. About this app. Log out. Delete my data. |

All UI text is Sinhala and sits in one file: `web/src/text.ts` (NFR-003).

## How it works

```
Browser (web/) ──HTTPS──> Nginx ──/api──> API (backend/) ──> PostgreSQL
   │                                        ^
   └──WebRTC──> LiveKit server <── agent (agent/) ── X-Agent-Key ──┘
```

1. The student taps the mic button. The API checks the daily limit and creates a session row.
2. The API returns a short-lived LiveKit token. The token sends the agent into room `lesson-<session id>` with the session id as metadata.
3. The agent reads the lesson and the quiz through its function tools. Each tool calls the API under `/api/agent/sessions/<id>/...`. So the agent can reach only that one session.
4. The agent sends the example and the question and the result to the screen on the text stream `lesson.screen`.
5. At the end the agent saves the minutes and the cost and the end reason. Then it closes the room.

| Folder | What it is |
| --- | --- |
| `agent/` | LiveKit Agents 1.9 worker in Python. Gemini Live or the STT then LLM then TTS pipeline. |
| `backend/` | FastAPI and PostgreSQL. Student routes and agent tool routes. Lessons are JSON files in `backend/lessons/`. |
| `web/` | React and Vite and TypeScript with `livekit-client`. Mobile first. Light and dark mode. Self-hosted fonts (Noto Sans Sinhala, Nunito). |
| `ux/` | The UI design (`ui_ux_v4.html`) and its earlier versions (`ui_ux_v3.html`, `ui_ux_v2.html`). |
| `docs/` | The SRS and the ISD and the psychology notes and the deployment guide. `docs/references/` has copies of the team guides. |

### Voice approach

Both approaches sit behind `agent/src/ai_teacher_agent/voice.py` (NFR-021). Choose one with `VOICE_APPROACH`:

| Value | Approach |
| --- | --- |
| `live` | A. Gemini Live hears the student and speaks the reply. |
| `pipeline` | B. Google STT then a Gemini text model then Google TTS. |

The week 24 test picks one (SRS 3.9.1). Nothing else in the app changes.

## Local run

You need Python 3.11 and [uv](https://docs.astral.sh/uv/) and Node.js 24. Copy `sample.env` to `.env` at the repo root first. For a local run use a different `AI_AGENT_NAME`. Otherwise the server's sessions may come to your local agent.

```bash
# Run each part in its own terminal, from the repo root.
# 1. API (port 8000). SQLite is fine for a local run.
cd backend
uv sync
DATABASE_URL=sqlite:///./dev.db uv run python -m ai_teacher_api
uv run pytest -q                                   # 13 tests on SQLite

# 2. Agent. Put the Vertex AI key at the repo root as vertex_ai_service_account_key.json.
cd agent
uv sync
uv run python -m ai_teacher_agent download-files  # Silero VAD model
uv run python -m ai_teacher_agent dev              # or: start

# 3. Web app (port 5173). The dev server sends /api to localhost:8000.
cd web
npm install
npm run dev
npm run build                                      # type check and build
```

For a local test set `OTP_TEST_CODE=123456` and `REQUIRE_TEACHER_REVIEW=false` in `.env`. The full steps and a test script are in [docs/how_to_run_and_test.md](docs/how_to_run_and_test.md). The microphone works on `http://localhost`. On any other address it needs HTTPS.

## Code checks and dependency updates

- **Pre-commit hooks** run on every `git commit` ([.pre-commit-config.yaml](.pre-commit-config.yaml)). They check file hygiene and YAML/JSON/TOML files. gitleaks stops secrets such as API keys and passwords. Ruff checks the Python code ([ruff.toml](ruff.toml)).
  - Set them up once after you clone: `uvx pre-commit install`
  - Check every file: `uvx pre-commit run --all-files`
- **Dependabot** opens a pull request (GitHub) or a merge request (GitLab) when a dependency has an update or a security fix. Minor and patch updates come in one request a week.
  - GitHub: [.github/dependabot.yml](.github/dependabot.yml). GitHub runs it by itself.
  - GitLab: [.gitlab/dependabot.yml](.gitlab/dependabot.yml) and the jobs in [.gitlab/dependabot-ci.yml](.gitlab/dependabot-ci.yml). The comments at the top of the jobs file list the token and the weekly pipeline schedule to set up.
  - Keep the two files in step when you add a package folder or a Dockerfile.

## Docker

On your own computer:

```bash
cp sample.env .env                    # then fill in the real values
# copy the Vertex AI key here as vertex_ai_service_account_key.json
docker compose up -d --build
docker compose logs -f agent          # look for "registered worker"
```

On the server a release goes through the GitLab CI/CD pipeline in [.gitlab-ci.yml](.gitlab-ci.yml). It has test and build and push and deploy stages (SRS FR-053 to FR-060). It deploys only on a release tag such as `v1.0.0-alpha.1`. Then it checks that `/api/health` returns that tag as the version. See section 9 of the deployment guide.

The web app is on `127.0.0.1:${WEB_PORT}`. The host Nginx adds HTTPS in front of it. See [docs/deployment_guide.md](docs/deployment_guide.md).

To check the Gemini Live options on the server:
`docker exec hutch-ai-teacher-sinhala-agent uv run python -m ai_teacher_agent.check_live`

## Agent tools

| Tool | API route | Result starts with |
| --- | --- | --- |
| `get_student_summary` | `GET /summary` | `summary:` |
| `get_topic` | `GET /topic` | The lesson steps as JSON. `error:` if the topic is missing. |
| `show_example(step)` | `POST /step` | `shown:` |
| `get_quiz_question` | `POST /quiz/next` | `question:` or `quiz_complete:` |
| `check_answer(question_id, answer_text)` | `POST /quiz/check` | `right:` or `try_again:` or `wrong:` or `unclear:` or `already_answered:` |
| `save_progress(lesson_done)` | `POST /progress` | `saved` |
| `end_session` | `POST /end` | `session ended` |

Any tool returns `unavailable:` when the API does not answer. The model then says sorry and does not guess.

## ISD rules in the code

| Rule | Where |
| --- | --- |
| ISD-001 parent consent and OTP | `POST /api/auth/signup` refuses without consent. The account starts only after `POST /api/auth/verify`. |
| ISD-002 only the needed data | Sign up takes only the name and the grade and the parent's number. |
| ISD-004 the agent says it is an AI | The greeting in `prompts.py`. The lesson screen also shows it. |
| ISD-005 checked lessons only | The API hides topics with `reviewed_by_teacher: false` unless `REQUIRE_TEACHER_REVIEW=false`. |
| ISD-007 and ISD-026 answers checked in the API | `check_answer` decides. `get_quiz_question` never returns the answer. |
| ISD-008 time limit and silence watchdog in code | `main.py`: 20 minutes, then "Are you there?" after 20 seconds and the end 40 seconds later. |
| ISD-010 delete on request | `DELETE /api/me` and Settings in the app. |
| ISD-011 own data only | Student routes use the student's token. Agent routes are scoped to one session. |
| ISD-012 HTTPS and short tokens | The host Nginx and Certbot. The LiveKit token lasts 10 minutes. |
| ISD-013 minutes and cost | `POST /end` saves the minutes and the cost of each session. |
| ISD-015 daily limit | `POST /api/sessions` refuses after 60 minutes a day. |
| ISD-021 no voice recordings | `record=False` in `main.py`. Nothing stores audio. |
| ISD-022 no full transcripts | The database keeps only the quiz answer text. Langfuse gets no conversation text unless `LANGFUSE_ALLOW_PII=true`. |

ISD-003 and ISD-006 and ISD-009 and ISD-020 and ISD-023 are rules in the system prompt (`guardrails` in `prompts.py`). QA tests them with the cases in ISD section 5.

## Open TODOs

- [ ] **SMS gateway.** `SMS_PROVIDER=console` writes the OTP to the log. Add the real gateway in `backend/src/ai_teacher_api/sms.py` (SRS Appendix F). Test it only with written permission from Hutch.
- [ ] **Sinhala scripts.** The lines marked `TODO(si-script)` in `prompts.py` give only the meaning. Rewrite them with Gemini (not Claude). Then the English teacher checks them.
- [ ] **Sinhala UI text.** A Sinhala speaker checks `web/src/text.ts` (`TODO(si-ui)`). Hutch confirms the consent text and the privacy notice (`TODO(hutch)`).
- [ ] **Lessons.** All 10 topics of SRS 3.9.4 are in `backend/lessons/`. Their Sinhala text is a draft written with Claude (see `draft_note` in each file). Rewrite it with Gemini. Then the English teacher checks all 10 and sets `reviewed_by_teacher: true`.
- [ ] **Cost per minute.** Fill in `COST_PER_MINUTE_LIVE` and `COST_PER_MINUTE_PIPELINE` from the week 24 usage records.
- [ ] **Database migrations.** The API creates the tables with `create_all`. Add Alembic before the first change to a table.
- [ ] **AI service settings.** Check that each AI service keeps no audio and does not train on it (ISD-014). Set a spend limit (ISD-013).
