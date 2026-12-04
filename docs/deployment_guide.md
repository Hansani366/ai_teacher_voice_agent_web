# Deployment Guide

How to put the AI Teacher online. It goes from a clean VPS to a test lesson.

You set up the server by hand once (sections 1 to 8). After that every release goes through the GitLab CI/CD pipeline on a release tag (section 9). The pipeline uses the steps from the week 23 CI/CD training project (SRS FR-053 to FR-060).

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

## 2. Prepare the server

The server does not need the code. The pipeline copies `docker-compose.yml` and `deploy/remote_deploy.sh` to the app folder on each release. The images come from Docker Hub.

1. Log in to the server:
   ```bash
   ssh <user>@<vps>
   ```
2. Check Docker. Compose must be version 2.20 or newer for `--wait-timeout`:
   ```bash
   docker --version && docker compose version
   ```
3. Create the app folder. The deploy job uses this path (`APP_DIR` in `.gitlab-ci.yml`):
   ```bash
   sudo mkdir -p /opt/voice-ai-agents/hutch_ai_teacher_sinhala_agent
   sudo chown -R $USER: /opt/voice-ai-agents/hutch_ai_teacher_sinhala_agent
   cd /opt/voice-ai-agents/hutch_ai_teacher_sinhala_agent
   ```
4. Copy `sample.env` from the repo into this folder. Use `scp` from your laptop.
5. Create a deploy user for the pipeline. It needs the `docker` group and write access to the app folder only. Give it its own SSH key (section 9).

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

## 4. First start

Push the first release tag (section 9). The deploy job starts the four containers and checks the health API.

To check the containers on the server:

```bash
docker compose --env-file .env --env-file release.env ps    # all four are "healthy"
docker compose logs -f agent      # look for "registered worker" and no errors
docker compose logs api           # look for "Loaded 10 lesson files"
```

`release.env` holds the image names and the tag of the live release. Always pass it with `up` and `pull`. Without it Compose looks for local images and tries to build them. `logs` and `ps` and `exec` work without it.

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

It prints OK or FAILED for each option. Turn on `GEMINI_LANGUAGE=si-LK` or `GEMINI_PROACTIVE_AUDIO` or `GEMINI_AFFECTIVE_DIALOG` only if it prints OK. Then restart the app with the same images:

```bash
docker compose --env-file .env --env-file release.env up -d --no-build
```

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

## 9. Release with the GitLab CI/CD pipeline

`.gitlab-ci.yml` has four stages:

| Stage | Jobs | When it runs | What it does |
| --- | --- | --- | --- |
| test | `lint-python` and `test-api` and `test-agent` and `test-web` | Every push | Ruff. The API pytest tests. An import check of every agent module. The web build. A failed job stops the pipeline (FR-054). |
| build | `build-images` | Every push except Dependabot branches | Builds the api and agent and web images. The API gets the version: the tag on a release and the short commit hash otherwise. Keeps the images in the project's GitLab Container Registry for the next job. |
| push | `push-images` | `main` and release tags | Pushes the three images to Docker Hub with the short commit hash. A release also gets the tag name (FR-055). |
| deploy | `deploy-pilot` | Release tags only | Copies the compose file and `deploy/remote_deploy.sh` to the server over SSH. Pulls the new images and restarts the app. Then calls `APP_URL/api/health` until it answers `ok` with the version of the tag (FR-056 and FR-057). |

### GitLab CI/CD variables

Add them in Settings > CI/CD > Variables. Mark every one as **protected**. Mark the secrets as **masked** too.

| Variable | Masked | Value |
| --- | --- | --- |
| `DOCKERHUB_USERNAME` | yes | The Docker Hub user or team name |
| `DOCKERHUB_TOKEN` | yes | A Docker Hub access token with read and write rights to the three repositories only. Never the account password. |
| `SSH_PRIVATE_KEY_B64` | yes | The deploy key on one line: `base64 < id_deploy \| tr -d '\n'` |
| `SSH_KNOWN_HOSTS` | no | The output of `ssh-keyscan <server>`. The job checks the server key with it. |
| `DEPLOY_HOST` | no | The server host name or IP |
| `DEPLOY_USER` | no | The deploy user from section 2 |
| `APP_URL` | no | The public HTTPS address such as `https://teacher.example.lk` |

The app secrets (LiveKit and Vertex AI and JWT and the database) are **not** pipeline variables. They stay in `.env` and the Vertex key file on the server (FR-059 and NFR-015).

Also in GitLab:

- Protect `main` and the tags `v*` in Settings > Repository. Then only the Tech Lead and the team can push a release tag.
- Turn on "Pipelines must succeed" in Settings > Merge requests.
- Keep the GitLab Container Registry on. The build and push jobs use it with their own login.
- Keep the three Docker Hub repositories private. The images belong to a children's app.

### Release

1. Merge the work into `main`. Release outside school hours.
2. Create a release tag with the Cybergate naming rule and push it:
   ```bash
   git tag -a v1.0.0-alpha.1 -m "v1.0.0-alpha.1"
   git push origin v1.0.0-alpha.1
   ```
3. The pipeline tests and builds and pushes the images. Then it deploys them.
4. The old agent stops taking new lessons. It lets the running lessons finish first (at most 20 minutes). So the deploy job can take up to 21 minutes (FR-060).
5. The deploy job passes only when the health API returns the tag as the version.
6. Run a short test lesson (section 8).

The server script writes the image names and the tag to `release.env`. The last release is kept in `release.env.previous`. The script removes this app's old images. It never runs `docker system prune`.

### Roll back

1. Open Operate > Environments > pilot in GitLab.
2. Find the last working deployment and press **Rollback**.
3. GitLab runs the deploy job of that older tag again. The server pulls the older images from Docker Hub.
4. Check `/api/health` and run a short test lesson.

If GitLab is down you can roll back on the server. Log in to Docker Hub first. Then run the script with the older tag:

```bash
cd /opt/voice-ai-agents/hutch_ai_teacher_sinhala_agent
docker login -u <docker hub user>
sh deploy/remote_deploy.sh "$PWD" <docker hub user> v1.0.0-alpha.1
```

The database stays in the `db-data` volume during a release and a rollback. There is no Alembic yet. So a change to a table needs a migration first (see the readme TODOs). A rollback does not undo a table change.

### Build on the server (emergency only)

When Docker Hub or GitLab cannot be used you can build from a copy of the repo on the server with `docker compose up -d --build`. The images then get the version `local`. Go back to the pipeline at the next release.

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
