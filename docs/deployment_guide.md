# Deployment Guide

How to put the AI Teacher online. It goes from a clean VPS to a test lesson.

The app runs as four Docker containers on one VPS: `db` and `api` and `agent` and `web`. The LiveKit server runs somewhere else. The agent connects out to it. The browser connects to it too.

```
Browser ──HTTPS──> host Nginx (Certbot) ──> web container (127.0.0.1:WEB_PORT)
   │                                           └── /api ──> api container ──> db container
   └──WebRTC (wss)──> LiveKit server <──── agent container ──> api container
```

## 1. Before you start

You need these things:

- A cloud VPS with Docker and Docker Compose. The agent needs about 2 GB of free RAM for its models.
- A domain name. Point its DNS A record to the VPS. This guide uses `teacher.example.lk`.
- The LiveKit server details: the `wss://` URL and an API key and secret (section 5).
- A Vertex AI service account key (JSON) with access to Gemini. For the pipeline approach it also needs Speech-to-Text and Text-to-Speech.
- A spend limit on every AI service (ISD-013). Set a budget alert on the Google Cloud project.

## 2. Get the code

1. Log in to the server:
   ```bash
   ssh <user>@<vps>
   ```
2. Check Docker:
   ```bash
   docker --version && docker compose version
   ```
3. Clone the repo:
   ```bash
   sudo mkdir -p /opt/voice-ai-agents && cd /opt/voice-ai-agents
   sudo git clone <repo-url> hutch_ai_teacher_sinhala_agent
   sudo chown -R $USER: hutch_ai_teacher_sinhala_agent && cd hutch_ai_teacher_sinhala_agent
   ```
   If the repo is private then `git clone` needs a token or a deploy key.

## 3. Add the secret files

1. Copy the sample settings and fill them in:
   ```bash
   cp sample.env .env
   nano .env
   ```
   Make the secrets with `openssl rand -hex 32` (`JWT_SECRET` and `AGENT_API_KEY`). Use `openssl rand -hex 16` for `POSTGRES_PASSWORD`.
2. Set `WEB_PORT` to a free port. No output means the port is free:
   ```bash
   sudo ss -ltnp | grep 8030
   ```
3. Copy the Vertex AI key next to `docker-compose.yml` as `vertex_ai_service_account_key.json`. Do this before the first start. If the file is missing then Docker makes an empty folder with that name.
4. The agent runs as user 10001. So it must be able to read the key:
   ```bash
   sudo chown 10001 vertex_ai_service_account_key.json
   ```

### Test server or pilot server

Some settings are for test servers only. Never use them on the pilot server.

| Setting | Test server | Pilot server |
| --- | --- | --- |
| `SMS_PROVIDER` | `console` (the OTP is in the API log) | The real SMS gateway. It is not built yet (see the readme TODOs). |
| `OTP_TEST_CODE` | A fixed code such as `123456` | Not set |
| `REQUIRE_TEACHER_REVIEW` | `false` to see the sample lessons | `true` |
| `LANGFUSE_ALLOW_PII` | `true` only with adult testers. Delete the traces within 7 days. | `false` |

With `SMS_PROVIDER=console` and `OTP_TEST_CODE` anyone can log in with any phone number. So a test server must only have adult testers (ISD-025). It must not have real student data.

## 4. Build and start

```bash
docker compose up -d --build
docker compose ps                 # all four containers are "running", db is "healthy"
docker compose logs -f agent      # look for "registered worker" and no errors
docker compose logs api           # look for "Loaded 2 lesson files"
```

The API creates the tables and loads `backend/lessons/` at every start.

## 5. LiveKit server

The browser joins a LiveKit room with a token from the API. The token also sends the agent into the room. So there is no dispatch rule to create. This is not like the WebxPay SIP setup.

Check these points on the LiveKit server:

- The URL is `wss://` with a valid certificate. A page on HTTPS cannot open a plain `ws://` connection.
- `LIVEKIT_URL` and `LIVEKIT_API_KEY` and `LIVEKIT_API_SECRET` in `.env` match the server. The API and the agent use the same values.
- The WebRTC ports are open to the internet: TCP 7881 and the UDP media range (for example 50000-60000).
- TURN on TLS port 443 helps students on school or office networks that block UDP.
- The server creates rooms on join. That is the default.
- Browser noise cancellation (`NOISE_CANCELLATION=true`) may not work on a self-hosted server. If sessions fail at the start then set it to `false`.

The agent registers with the name `AI_AGENT_NAME` (default `hutch-ai-teacher-sinhala-agent`). The API puts the same name in every token. One `.env` keeps them the same.

## 6. HTTPS with the host Nginx and Certbot

Browsers allow the microphone only on HTTPS pages. So this step is required (NFR-014).

1. Install Nginx and Certbot:
   ```bash
   sudo apt install nginx certbot python3-certbot-nginx
   ```
2. Create `/etc/nginx/sites-available/ai-teacher`:
   ```nginx
   server {
       listen 80;
       server_name teacher.example.lk;

       location / {
           proxy_pass http://127.0.0.1:8030;   # WEB_PORT
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
       }
   }
   ```
3. Turn it on:
   ```bash
   sudo ln -s /etc/nginx/sites-available/ai-teacher /etc/nginx/sites-enabled/
   sudo nginx -t && sudo systemctl reload nginx
   ```
4. Get the certificate:
   ```bash
   sudo certbot --nginx -d teacher.example.lk
   ```
   Choose the redirect from HTTP to HTTPS (TC-043). Certbot renews the certificate by itself.

The web container blocks `/api/agent/*` with a 404. Only the agent container calls those routes on the Docker network.

## 7. Check the AI settings

Before the first real session check that the Gemini Live model accepts the settings:

```bash
docker exec hutch-ai-teacher-sinhala-agent uv run python -m ai_teacher_agent.check_live
```

It prints OK or FAILED for each option. Turn on `GEMINI_LANGUAGE=si-LK` or `GEMINI_PROACTIVE_AUDIO` or `GEMINI_AFFECTIVE_DIALOG` only if it prints OK. Then run `docker compose up -d` again.

Also check these points for each AI service and write them in the week 24 decision record:

- The service does not keep audio and does not use it for training (ISD-014).
- A spend limit or a budget alert is set (ISD-013).

## 8. Test lesson

Use an adult tester. Use a test server with `OTP_TEST_CODE` set and `REQUIRE_TEACHER_REVIEW=false`.

1. Open `http://teacher.example.lk`. It must redirect to HTTPS.
2. Sign up with a name and grade 6 and a phone number. Tick the consent box.
3. Enter the OTP. Use `OTP_TEST_CODE` or find the code in the log:
   ```bash
   docker compose logs api | grep OTP
   ```
4. On the home page tap "පාඩම" (lesson) for the articles topic. Then tap the round mic button. Allow the microphone.
5. Check the first turn. The agent greets the student and says that it is an AI (ISD-004).
6. Check that each English example shows on the screen in large text.
7. Stay silent. After 20 seconds the agent asks if you are there. After 40 more seconds the session ends.
8. Start a quiz. Answer one question by voice and one in the type box.
9. Check the session record. Each session has minutes and an end reason. The cost is empty until `COST_PER_MINUTE_*` is set.
   ```bash
   docker compose exec db psql -U ai_teacher -d ai_teacher \
     -c "select id, mode, minutes, cost, end_reason from sessions order by id desc limit 5;"
   ```
10. Check that no audio files are stored on the server or on LiveKit (ISD-021). The agent starts every session with `record=False`.

## Update

```bash
cd /opt/voice-ai-agents/hutch_ai_teacher_sinhala_agent
git pull && docker compose up -d --build
```

The database stays in the `db-data` volume. There is no Alembic yet. So a change to a table needs a migration first (see the readme TODOs).

## Backup

```bash
docker compose exec db pg_dump -U ai_teacher ai_teacher > backup_$(date +%F).sql
```

The backup holds children's data. Keep it on the server or in encrypted storage only. Delete old backups when the pilot ends.

## Delete a student's data

A parent can ask for the data of a child to be deleted (NFR-017 and ISD-010). The team must do it within 7 days.

The student can do it in the app under Settings ("මගේ දත්ත මකන්න"). The app calls `DELETE /api/me`. It removes the student and their sessions and quiz answers and progress.

There is no admin page yet. So when a parent asks the team then do it in the database. Find the student id first. Then run the same deletes in one transaction:

```bash
docker compose exec db psql -U ai_teacher -d ai_teacher
```
```sql
select id, name, grade, parent_phone from students where parent_phone = '+94771234567';
begin;
delete from quiz_attempts where session_id in (select id from sessions where student_id = 42);
delete from sessions where student_id = 42;
delete from progress where student_id = 42;
delete from students where id = 42;
-- only if the parent has no other child in the app:
delete from otp_codes where phone = '+94771234567';
commit;
```

Write the date of the request and the date of the delete in the team's records.
