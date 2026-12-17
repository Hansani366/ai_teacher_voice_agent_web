# How to Run on Windows

This guide runs the AI Teacher on a Windows 10 or Windows 11 computer. Run every command in **PowerShell** from the repo root unless a step says otherwise. The full test steps (the curl walkthrough and the manual test script) are in [docs/how_to_run_and_test.md](docs/how_to_run_and_test.md). Those commands are for bash: run them in **Git Bash**, which comes with Git for Windows.

The app has four parts: the React web app, the FastAPI API, the LiveKit voice agent and a LiveKit server.

| You want to | Parts to run | Needs |
| --- | --- | --- |
| Use the web app without voice (sign up, map, settings) | API and web app | Section 3 |
| Have a full voice lesson | All four | Sections 3 and 4, a Vertex AI key |

## 1. Install the tools

| Tool | Install command |
| --- | --- |
| Git | `winget install Git.Git` |
| Python 3.11 | `winget install Python.Python.3.11` |
| uv | `winget install astral-sh.uv` |
| Node.js 24 | Download the Node.js 24 LTS installer from https://nodejs.org |
| Docker Desktop (only for section 5) | `winget install Docker.DockerDesktop` |

Close PowerShell and open it again after the installs, so it finds the new commands. Then get the code and install the packages once:

```powershell
git clone <repository URL> ai_teacher_voice_agent_web
cd ai_teacher_voice_agent_web
cd backend; uv sync; cd ..
cd agent; uv sync; cd ..
cd web; npm install; cd ..
```

## 2. Make a local .env

```powershell
Copy-Item sample.env .env
notepad .env
```

Change these lines. Make each random value with `[guid]::NewGuid().ToString('N') + [guid]::NewGuid().ToString('N')`.

```dotenv
JWT_SECRET=<random value>
AGENT_API_KEY=<another random value>

# Test settings. Never use these on the pilot server.
OTP_TEST_CODE=123456
REQUIRE_TEACHER_REVIEW=false

# Your own name for the agent. Never keep the server's name: with it the real
# server can send live student sessions to your computer.
AI_AGENT_NAME=ai-teacher-local-<your name>

# Local LiveKit server (section 4)
LIVEKIT_URL=ws://localhost:7880
LIVEKIT_API_KEY=devkey
LIVEKIT_API_SECRET=secret
NOISE_CANCELLATION=false
```

For voice lessons also set `VERTEX_PROJECT` and put the Vertex AI service account key at the repo root as `vertex_ai_service_account_key.json`. Never commit the key or `.env`.

## 3. Run the API and the web app

**Window 1: the API on http://localhost:8000**

```powershell
cd backend
$env:DATABASE_URL = "sqlite:///./dev.db"
uv run python -m ai_teacher_api
```

Wait for `Loaded 10 lesson files` and `Uvicorn running on http://0.0.0.0:8000`. To start with an empty database, stop the API and delete `backend\dev.db`.

**Window 2: the web app on http://localhost:5173**

```powershell
cd web
npm run dev
```

Open http://localhost:5173. Sign up, tick the consent box and enter the code `123456`.

## 4. Add voice: LiveKit server and the agent

**Window 3: LiveKit server**

1. Download the Windows zip (`livekit_<version>_windows_amd64.zip`) from https://github.com/livekit/livekit/releases and unzip it, for example to `C:\livekit`.
2. Start it in dev mode:

   ```powershell
   C:\livekit\livekit-server.exe --dev
   ```

3. If Windows Firewall asks, allow access on **private** networks.

Dev mode uses the key `devkey` and the secret `secret` on `ws://localhost:7880`, as in the `.env` above. You can also use the team's LiveKit server: put its URL, key and secret in `.env`.

**Window 4: the agent**

```powershell
cd agent
uv run python -m ai_teacher_agent download-files      # once
uv run python -m ai_teacher_agent.check_live          # the line "OK      baseline" must show
uv run python -m ai_teacher_agent dev
```

Wait for `registered worker`. In the web app tap a lesson and then the mic button. Allow the microphone.

The microphone works only on `http://localhost`. Do not open the app by the computer's IP address.

## 5. Run everything in Docker (optional)

This is the server setup without HTTPS. Start Docker Desktop first and wait for **Engine running**.

Inside Docker `ws://localhost:7880` points to the container itself. So set `LIVEKIT_URL` to a LiveKit server with a real address (for example the team's server), and keep your own `AI_AGENT_NAME`. Set `POSTGRES_PASSWORD` in `.env` to letters and digits only.

```powershell
docker compose up -d --build
docker compose ps                  # db is "healthy" and the rest are "running"
docker compose logs -f agent       # "registered worker"
```

Open http://localhost:8030. Stop with `docker compose down` (add `-v` to delete the database).

## 6. Run the checks

```powershell
cd backend; uv run pytest -q; cd ..
cd agent; $env:AGENT_API_KEY = "fake"; uv run python -c "import ai_teacher_agent.main, ai_teacher_agent.check_live; print('agent OK')"; cd ..
cd web; npm run build; cd ..
```

Close the window afterwards, or run `Remove-Item Env:AGENT_API_KEY`, so the fake key does not stay set.

## 7. Problems and fixes

| Problem | Fix |
| --- | --- |
| `npm : running scripts is disabled on this system` | Run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once. Then open PowerShell again. |
| The lesson does not connect | Check that `livekit-server.exe --dev` runs, that the agent shows `registered worker`, and that `AI_AGENT_NAME` is the same for the API and the agent (one `.env` does that). |
| The agent fails with a Google credentials error | The key file must be at the repo root as `vertex_ai_service_account_key.json`, and `VERTEX_PROJECT` must be set. |
| `check_live` prints FAILED | Fix the key or the model name before you start the agent. |
| The browser does not ask for the microphone | Open the app on `http://localhost:5173`, not on an IP address. |
| No lessons show | Set `REQUIRE_TEACHER_REVIEW=false` in `.env` and restart the API. |
