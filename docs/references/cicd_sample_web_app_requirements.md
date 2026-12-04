# Getting Started with CI/CD Pipelines (Sample Web App): Software Requirements Specification

| Item | Detail |
| --- | --- |
| Project | Getting Started with CI/CD Pipelines (Sample Web App) |
| Company | Cybergate Services (Pvt) Ltd |
| Client | Cybergate development team (internal training project) |
| Prepared by | Chanaka Bandara (Tech Lead) |
| Reviewed by | Not yet reviewed |
| Planned period | Week 23 (02-11-2026 to 08-11-2026) |
| Tools | Docker Desktop and Docker Compose. GitLab CI/CD and Docker Hub. Nginx. |
| Standard | ISO/IEC/IEEE 29148:2018 |
| Status | Version 1.3 (waiting for review) |

### Version history

| Version | Date | Change |
| --- | --- | --- |
| 1.0 | 02-11-2026 | First draft after the requirement meeting |
| 1.1 | 21-11-2026 | Added the Industry Scoping Document as REF-12. |
| 1.2 | 24-11-2026 | Removed the separate UI/UX design stage and the Figma wireframe. The goal of the project is the pipeline. |
| 1.3 | 04-12-2026 | Section 4.2: the test plan follows ISO/IEC/IEEE 29119-3 and not IEEE 730. IEEE 730 is for the QA plan. |

## 1. Introduction

### 1.1 Purpose

This document states the requirements of a training project on CI/CD pipelines. The intern builds a small sample web app. Then the intern deploys it with Docker Compose through a GitLab CI/CD pipeline and Docker Hub.

The document is the base for design and development. It is also the test basis for QA.

These people should read it:

- The Tech Lead who sets and approves the work.
- The intern who builds the app and the pipeline.
- The QA tester who checks the pipeline and the app.

### 1.2 Scope

The main goal is to learn CI/CD. The web app is only a small sample. It must be simple so that the intern can spend most of the week on Docker and the pipeline.

Every push to GitLab shall start a pipeline. The pipeline tests the code and builds Docker images. Then it pushes the images to Docker Hub. When a release tag is pushed the pipeline deploys the new images to a test server with Docker Compose.

#### In scope

- Learning tasks with Docker Desktop.
- Learning videos from the TechWorld with Nana YouTube channel (REF-07).
- A small task list web app with a frontend and a backend and a database.
- A Dockerfile for each part of the app.
- A Docker Compose file that runs the full app.
- Nginx to serve the frontend and to forward API calls to the backend.
- A GitLab CI/CD pipeline with test and build and push and deploy stages.
- Docker images stored in Docker Hub.
- Deployment to a Cybergate test server.
- A README that explains how to run and deploy the app.

#### Out of scope

- User login and roles.
- Kubernetes.
- Other registries such as the Cybergate Harbor registry. The CFC Pharmacy project already uses Harbor.
- Real customer data.
- Production hosting with a custom domain. HTTPS is optional (FR-047).

### 1.3 Product Overview

#### 1.3.1 Product perspective

Cybergate deploys its apps as Docker containers. The CFC Pharmacy project (weeks 20-22) used a GitLab CI pipeline that the team had already written. The intern used that pipeline but did not build one from the start. Its test stage was also only a placeholder.

This project closes that gap. The intern builds every part of a pipeline by hand on a small app. The intern also learns the tools behind it.

The product has five parts:

- A React frontend.
- A FastAPI backend with a REST API.
- A PostgreSQL database.
- An Nginx container in front of the app.
- A GitLab CI/CD pipeline that uses Docker Hub.

#### 1.3.2 Product functions

- Show a list of tasks.
- Add and edit and delete a task.
- Mark a task as done.
- Show the app version on the page.
- Give a health check API.
- Test and build and push and deploy the app through the pipeline.

#### 1.3.3 User characteristics

| User | Role | Skill level |
| --- | --- | --- |
| Intern | Builds the app and the Docker files and the pipeline. | Knows web development. New to Docker and CI/CD. |
| Tech Lead | Sets the work. Reviews the pipeline and the merge requests. | Expert in Docker and GitLab CI. |
| App user (demo) | Adds and completes tasks in the web app. | Any person who can use a browser. |

#### 1.3.4 Limitations

- The app is a sample. It is not for real users.
- The test server is shared. The app must use its own folder and port.
- Docker Hub limits the number of image pulls without a login. The server must log in to Docker Hub before it pulls.

### 1.4 Definitions, Acronyms and Abbreviations

| Term | Meaning |
| --- | --- |
| CI | Continuous Integration. Each code change is tested and built by an automatic pipeline. |
| CD | Continuous Delivery or Deployment. Each approved build is released to a server by the pipeline. |
| Container | A running copy of an image. It holds the app and everything it needs. |
| Docker Compose | A tool that runs many containers together from one YAML file. |
| Docker Desktop | A desktop app to run and manage Docker containers on a laptop. |
| Docker Hub | An online registry from Docker that stores Docker images. |
| Dockerfile | A text file with the steps to build a Docker image. |
| GitLab Runner | A program that runs the jobs of a GitLab pipeline. |
| Health check | A small API or command that shows if a service is working. |
| Image | A packed app that Docker can run as a container. |
| Job | One task in a pipeline such as "run tests". |
| Masked variable | A GitLab CI variable whose value is hidden in the job logs. |
| Multi-stage build | A Dockerfile with several steps where the last image keeps only what it needs to run. |
| Nginx | A web server. It can also forward requests to another service (reverse proxy). |
| Pipeline | A set of jobs in stages that GitLab runs on each push. |
| Registry | A server that stores Docker images. |
| Reverse proxy | A server that takes requests from users and forwards them to the right service. |
| Rollback | Going back to the last working version after a bad release. |
| Stage | A group of jobs in a pipeline. Stages run in order. |
| Volume | Storage that keeps container data after the container stops. |

## 2. References

| ID | Document |
| --- | --- |
| REF-01 | ISO/IEC/IEEE 29148:2018. Requirements engineering. |
| REF-02 | ISO/IEC 25010:2023. Product quality model. |
| REF-03 | IEEE 730. Software quality assurance processes. |
| REF-04 | ISO/IEC/IEEE 29119-3. Test documentation. |
| REF-05 | Cybergate best practices (`cybergate_best_practices.md`). Git branch and tag names. |
| REF-06 | Cybergate release readiness guide (`Release_Readiness_Guide.md`). |
| REF-07 | TechWorld with Nana YouTube channel: https://www.youtube.com/@TechWorldwithNana |
| REF-08 | Docker documentation: https://docs.docker.com |
| REF-09 | GitLab CI/CD documentation: https://docs.gitlab.com/ci/ |
| REF-10 | CFC Pharmacy requirement document (`projects/web/cfc_pharmacy_inventory_management_system/`). Section on deployment. |
| REF-11 | Notes from the requirement meeting in week 23 (02-11-2026). |
| REF-12 | Industry Scoping Document of this project (`INDUSTRY_SCOPE.md` in the same folder). It lists the industry rules and the scope of this release. |

## 3. Specific Requirements

### 3.1 External Interfaces

#### 3.1.1 User interfaces

The app has one main page. Section 3.9.3 describes it.

#### 3.1.2 Hardware interfaces

- The intern needs a laptop that can run Docker Desktop.
- The test server is a Linux VPS from Cybergate.

#### 3.1.3 Software interfaces

| Interface | Use |
| --- | --- |
| Docker Desktop | Builds and runs the containers on the laptop |
| GitLab | Stores the code and runs the pipeline |
| GitLab Runner | Runs the pipeline jobs |
| Docker Hub | Stores the Docker images |
| PostgreSQL 16 | Stores the tasks |
| Test server with Docker Engine and Docker Compose | Runs the deployed app |

#### 3.1.4 Communication interfaces

- The browser talks to Nginx over HTTP. HTTPS is optional (FR-047).
- Nginx forwards `/api` requests to the backend inside the Docker network.
- The pipeline pushes images to Docker Hub over HTTPS.
- The deploy job connects to the test server over SSH.

### 3.2 Functional Requirements

Priority uses these keywords:

- **shall** = required (Must)
- **should** = desirable (Should)
- **may** = optional (Could)

#### 3.2.1 Learning tasks

These tasks come first. The intern shall finish them before the pipeline work.

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-001 | The intern shall install Docker Desktop on the laptop. | Must |
| FR-002 | The intern shall use Docker Desktop to pull and run a public image such as `nginx`. | Must |
| FR-003 | The intern shall use Docker Desktop to view containers and images and volumes. | Must |
| FR-004 | The intern shall use Docker Desktop to read container logs and open a terminal inside a container. | Must |
| FR-005 | The intern shall stop and remove containers and images and volumes with Docker Desktop. The intern shall also do it with the `docker` command. | Must |
| FR-006 | The intern shall watch videos from the TechWorld with Nana channel (REF-07) on Docker and Docker Compose. | Must |
| FR-007 | The intern shall watch videos from the same channel on CI/CD and GitLab CI/CD. | Must |
| FR-008 | The intern should watch a video from the same channel on Nginx or reverse proxies if one is there. | Should |
| FR-009 | The intern shall keep a learning log with the title and link of each video watched. The log shall also list one or two key points for each video. | Must |

Section 3.9.1 gives the learning plan.

#### 3.2.2 Sample web app

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-010 | The app shall show a list of tasks. | Must |
| FR-011 | A user shall be able to add a task with a title. | Must |
| FR-012 | A user shall be able to edit and delete a task. | Must |
| FR-013 | A user shall be able to mark a task as done or not done. | Must |
| FR-014 | The app shall keep tasks in PostgreSQL. | Must |
| FR-015 | The backend shall give `GET /api/health`. It shall return the status and the app version. | Must |
| FR-016 | The page shall show the app version in the footer. The version shall come from the Git tag or the commit hash. | Must |
| FR-017 | The app should show an empty state when there are no tasks. | Should |

#### 3.2.3 Docker and Docker Compose

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-018 | The backend and the frontend shall each have a Dockerfile. | Must |
| FR-019 | The frontend Dockerfile should use a multi-stage build. The first stage builds the React app. The last stage copies the build into an Nginx image. | Should |
| FR-020 | Each image should include only what it needs to run. A `.dockerignore` file shall keep files such as `node_modules` and `.env` out of the image. | Should |
| FR-021 | One `docker-compose.yml` file shall run Nginx and the backend and the database. | Must |
| FR-022 | The database shall use a named volume. So tasks stay after the containers restart. | Must |
| FR-023 | The database and the backend shall have health checks. The backend shall start only after the database is healthy. | Must |
| FR-024 | All containers shall use `restart: unless-stopped`. | Must |
| FR-025 | Settings and secrets shall come from a `.env` file. The repository shall have a `.env.example` file with no real values. | Must |
| FR-026 | Only Nginx shall publish a port to the host. The backend and the database shall stay inside the Docker network. | Must |
| FR-027 | The compose file shall read the image names and tags from variables. So the server can run any version from Docker Hub. | Must |

#### 3.2.4 Nginx

Use Nginx when the app needs one public port for both the web page and the API. It is also needed to serve the built React files and to add HTTPS later. This app needs all of these. So it uses Nginx.

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-028 | Nginx shall serve the built React files at `/`. | Must |
| FR-029 | Nginx shall forward `/api` requests to the backend container. | Must |
| FR-030 | Nginx shall send `index.html` for unknown paths. So page refresh works in the React app. | Should |
| FR-031 | Nginx should add basic security headers such as `X-Content-Type-Options`. | Should |

#### 3.2.5 GitLab CI/CD pipeline and Docker Hub

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-032 | The repository shall have a `.gitlab-ci.yml` file with four stages: test and build and push and deploy. | Must |
| FR-033 | The test stage shall run real backend unit tests with pytest. It shall fail the pipeline when a test fails. | Must |
| FR-034 | The test stage should also run a lint check on the backend and the frontend. | Should |
| FR-035 | The build stage shall build the backend and frontend images. | Must |
| FR-036 | The push stage shall push both images to Docker Hub. | Must |
| FR-037 | Each image shall get a tag with the short commit hash. A release shall also get the Git tag name such as `v1.0.0-alpha.1`. | Must |
| FR-038 | The pipeline shall log in to Docker Hub with an access token. It shall not use the account password. | Must |
| FR-039 | Docker Hub user names and tokens and SSH keys shall be stored as masked and protected GitLab CI variables. | Must |
| FR-040 | The deploy stage shall run only when a release tag is pushed. | Must |
| FR-041 | The deploy job shall connect to the test server over SSH. It shall copy the compose file and write the `.env` file. Then it shall pull the new images and restart the app with Docker Compose. | Must |
| FR-042 | After deployment the pipeline shall call `GET /api/health`. The job shall fail if the health check fails. | Must |
| FR-043 | The deploy job should remove old images of this app from the server. | Should |
| FR-044 | The team shall be able to roll back by running the deploy job again with an older tag. | Must |
| FR-045 | Git branch names and tags shall follow the Cybergate naming rules (REF-05). | Must |
| FR-046 | Merge requests to the main branch should need a passing pipeline. | Should |
| FR-047 | The app may use HTTPS on the test server with a Certbot certificate. | Could |

#### 3.2.6 Documentation

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-048 | The README shall explain how to run the app on a laptop with Docker Compose. | Must |
| FR-049 | The README shall explain each pipeline stage and the GitLab CI variables it needs. | Must |
| FR-050 | The README shall explain how to deploy a release and how to roll back. | Must |
| FR-051 | The README should include a diagram of the pipeline. | Should |

### 3.3 Usability Requirements

| ID | Area (ISO/IEC 25010:2023) | Requirement |
| --- | --- | --- |
| NFR-001 | Interaction capability | A new developer shall run the app on a laptop within 10 minutes by following the README. |
| NFR-002 | Interaction capability | The task page shall work without side scrolling on screens from 360px wide. |

### 3.4 Performance Requirements

| ID | Area (ISO/IEC 25010:2023) | Requirement |
| --- | --- | --- |
| NFR-003 | Performance efficiency | A full pipeline from push to deployment should finish within 10 minutes. |
| NFR-004 | Performance efficiency | The frontend image should be smaller than 100 MB. |
| NFR-005 | Performance efficiency | The task page shall load within 2 seconds on the test server. |

### 3.5 Logical Database Requirements

The app uses one PostgreSQL database with one table.

| Table | Main fields | Rule |
| --- | --- | --- |
| tasks | `id` `title` `is_done` `created_at` `updated_at` | Title is required and is at most 200 characters. |

### 3.6 Design Constraints

- The app shall run only in Docker containers.
- Images shall be stored in Docker Hub.
- The pipeline shall run in GitLab CI/CD.
- The app shall be small. The intern should spend most of the week on Docker and the pipeline.
- The app shall use its own folder (`/opt/cicd-sample-app`) and its own port on the shared test server.

### 3.7 Standards Compliance

- This document follows ISO/IEC/IEEE 29148:2018 (REF-01).
- Quality requirements use the quality characteristics of ISO/IEC 25010:2023 (REF-02). Availability is part of Reliability. Confidentiality is part of Security. Flexibility was called Portability in the 2011 version.
- The QA plan follows IEEE 730 (REF-03). The test report follows ISO/IEC/IEEE 29119-3 (REF-04).
- Git branches and tags follow the Cybergate naming rules (REF-05).
- The release follows the Cybergate release readiness guide (REF-06).

### 3.8 Software System Attributes

| ID | Attribute | Requirement |
| --- | --- | --- |
| NFR-006 | Security | No secret shall be in the repository or in a Docker image. |
| NFR-007 | Security | Secrets shall not appear in the pipeline job logs. |
| NFR-008 | Security | The Docker Hub token shall have only read and write rights for this app's repositories. |
| NFR-009 | Reliability | A failed test shall stop the pipeline. No image from that commit shall reach Docker Hub. |
| NFR-010 | Reliability | Tasks shall stay after `docker compose down` and `docker compose up`. |
| NFR-011 | Maintainability | Each job in `.gitlab-ci.yml` shall have short comments that explain its steps. |
| NFR-012 | Flexibility | The full app shall start on any machine with Docker using one `docker compose up` command. |
| NFR-013 | Compatibility | The app shall run on the shared test server next to other apps. It shall use its own folder and its own host port. |

### 3.9 Supporting Information

#### 3.9.1 Learning plan

The intern watches videos from the TechWorld with Nana channel (REF-07). The intern picks the videos that match each topic below. Then the intern adds the title and link of each video to the learning log (FR-009).

| Day | Topic | Practice with Docker Desktop or GitLab |
| --- | --- | --- |
| Monday | Docker basics: images and containers and volumes | Install Docker Desktop. Run `nginx` and open it in the browser. Read its logs. |
| Monday | Dockerfile | Build an image from a small Dockerfile. Check its size in Docker Desktop. |
| Tuesday | Docker Compose | Run two containers with one compose file. Stop them and start them again. Check the volume. |
| Tuesday | Nginx and reverse proxies | Forward `/api` to a backend container. |
| Wednesday | CI/CD basics and GitLab CI/CD | Write a pipeline with one test job. Read the job log in GitLab. |
| Wednesday | Docker registries and Docker Hub | Push one image to Docker Hub by hand. Then pull it again. |

Learning rules:

- Watch the videos at the start of the day. Then practise the same topic.
- Do not copy code from a video without understanding it. Write the steps in the learning log in your own words.
- Ask the Tech Lead when a video uses a tool that this project does not use. For example Kubernetes is out of scope.

#### 3.9.2 Proposed system design

| Layer | Tool | Reason |
| --- | --- | --- |
| Frontend | React with Vite | The team uses it in other projects |
| Web server | Nginx | Serves the React files and forwards `/api` on one port |
| Backend API | Python with FastAPI | The team uses it in other projects. Easy to test with pytest. |
| Database | PostgreSQL 16 | Shows a service with a volume and a health check |
| Local run | Docker Desktop with Docker Compose | Same setup as the server |
| Pipeline | GitLab CI/CD with a GitLab Runner | Cybergate keeps its code in GitLab |
| Registry | Docker Hub | Free and simple for a training project |
| Server | Cybergate test VPS with Docker Engine | Shared server with a separate folder and port |

The request path is: browser → Nginx container → FastAPI backend → PostgreSQL.

The pipeline path is: Git push → test → build → push to Docker Hub → deploy on a release tag → health check.

#### 3.9.3 Main screen

The app has one task page:

- A text box and an "Add" button at the top.
- A list of tasks with a tick box and an edit button and a delete button for each task.
- A footer with the app version.

This project has no separate UI/UX design stage. The goal of this project is the pipeline. So the page is built straight from this list during development.

Page notes:

- Keep the design plain.
- Ask before delete.
- Show a short message after an error.
- Show the version in the footer. It proves which release is live after each deployment.

#### 3.9.4 How a release is deployed

1. The intern merges the work into the main branch.
2. The intern creates a release tag such as `v1.0.0-alpha.1` and pushes it (REF-05).
3. The test stage runs pytest. The pipeline stops if a test fails.
4. The build stage builds the backend and frontend images.
5. The push stage pushes both images to Docker Hub with the commit hash and the tag name.
6. The deploy stage connects to the test server over SSH. It pulls the new images and runs `docker compose up -d`.
7. The pipeline calls `GET /api/health`. The job passes only when the version in the response matches the tag.
8. The intern opens the app and checks the version in the footer.

## 4. Verification

### 4.1 Verification Methods

| Method | Meaning |
| --- | --- |
| Test | Use the app or the pipeline with set inputs and check the output. |
| Inspection | Read the code or the pipeline file or the server settings. |
| Analysis | Study pipeline logs or Docker logs. |
| Demonstration | Show the feature working to the Tech Lead. |

Appendix C gives the method for each requirement.

### 4.2 Verification Activities

Developer testing:

- Write pytest unit tests for the task API.
- Test the API in Postman.
- Run the full app with Docker Compose on the laptop. Check the Docker logs in Docker Desktop.
- Run the pipeline on a feature branch before merging.

QA:

- Write a short test plan that follows ISO/IEC/IEEE 29119-3 (REF-04). IEEE 730 (REF-03) is for the QA plan and not for the test plan.
- Run every test case in section 4.3.
- Break the pipeline on purpose and check that it stops.
- Record results in a test report that follows ISO/IEC/IEEE 29119-3 (REF-04). Attach pipeline logs and Docker logs and screenshots of Docker Hub.

### 4.3 Test Cases

| ID | Test | Expected result |
| --- | --- | --- |
| TC-001 | Run `nginx` from Docker Desktop and open it in the browser | Nginx welcome page shows. Logs show the request. |
| TC-002 | Open a terminal inside a running container from Docker Desktop | Terminal opens. Commands run. |
| TC-003 | Remove the test container and image and volume | They are gone from Docker Desktop and from `docker ps -a`. |
| TC-004 | Tech Lead reads the learning log | Log lists the videos with links and key points for each topic in section 3.9.1. |
| TC-005 | Add and edit and delete a task | Each action works. List updates. |
| TC-006 | Mark a task as done and reload the page | Task is still done. |
| TC-007 | Open the app with no tasks | Empty state shows. |
| TC-008 | Call `GET /api/health` | Returns status OK and the version. |
| TC-009 | Run `docker compose up --build` on a laptop with only Docker Desktop | All three containers start and become healthy. |
| TC-010 | Stop the database and start the stack | Backend waits until the database is healthy. |
| TC-011 | Add tasks and run `docker compose down` then `docker compose up` | Tasks are still there. |
| TC-012 | Run `docker ps` on the server | Only Nginx publishes a port. |
| TC-013 | Check the images with `docker history` and `docker image ls` | No `.env` file or `node_modules` in the image. Frontend image is under 100 MB. |
| TC-014 | Open `/api/tasks` and `/` and a page path through Nginx | API answers. Page loads. Refresh on a page path works. |
| TC-015 | Push a commit with all tests passing | Test and build and push stages pass. Deploy stage does not run. |
| TC-016 | Push a commit with a failing test | Pipeline fails at the test stage. No new image appears in Docker Hub. |
| TC-017 | Open Docker Hub after TC-015 | Both images have the short commit hash as a tag. |
| TC-018 | Push a release tag `v1.0.0-alpha.1` | Deploy runs. Images have the tag name. Footer shows `v1.0.0-alpha.1`. |
| TC-019 | Break the backend on purpose and push a release tag | Health check fails. The deploy job fails. |
| TC-020 | Run the deploy job with the last working tag | App goes back to that version within 5 minutes. |
| TC-021 | Read all job logs of a full pipeline | No token or password or key shows in the logs. |
| TC-022 | Search the repository for secrets | Only `.env.example` with empty values is found. |
| TC-023 | Check the GitLab CI variables | Secrets are masked and protected. |
| TC-024 | Check the branch and tag names in GitLab | They follow REF-05. |
| TC-025 | Check old images on the server after two releases | Only the current images of this app remain. |
| TC-026 | A team member follows the README on a new laptop | App runs within 10 minutes. |
| TC-027 | Time a full release pipeline | It finishes within 10 minutes. |
| TC-028 | Open the task page on a phone 360px wide | No side scrolling. |
| TC-029 | Open the app with HTTPS (only if FR-047 is done) | Page loads with a valid certificate. |

### 4.4 Acceptance Criteria

- All "Must" requirements pass QA.
- The intern shows the Tech Lead a full release from Git tag to live app.
- A failed test stops the pipeline (TC-016).
- A rollback works (TC-020).
- The learning log covers every topic in section 3.9.1.

## 5. Appendices

### Appendix A: Assumptions and Dependencies

- Cybergate gives a GitLab project with a working GitLab Runner that can run Docker builds.
- Cybergate gives a test VPS with Docker Engine and Docker Compose and an SSH user.
- The intern has a Docker Hub account. Or Cybergate gives a team account.
- The intern's laptop can run Docker Desktop.
- Docker Desktop is free for small companies. Cybergate confirms that its use fits the Docker licence terms.

### Appendix B: Glossary

See section 1.4.

### Appendix C: Traceability Matrix

Source codes:

- **MTG**: requirement meeting in week 23 (REF-11)
- **LRN**: learning goals set by the Tech Lead
- **CFC**: lessons from the CFC Pharmacy deployment (REF-10)
- **RISK**: risk review in Appendix E

| Requirement | Source | Verification method | Test case |
| --- | --- | --- | --- |
| FR-001 | LRN | Demonstration | TC-001 |
| FR-002 | LRN | Demonstration | TC-001 |
| FR-003 | LRN | Demonstration | TC-003 |
| FR-004 | LRN | Demonstration | TC-001 and TC-002 |
| FR-005 | LRN | Demonstration | TC-003 |
| FR-006 | LRN | Inspection | TC-004 |
| FR-007 | LRN | Inspection | TC-004 |
| FR-008 | LRN | Inspection | TC-004 |
| FR-009 | LRN | Inspection | TC-004 |
| FR-010 | MTG | Test | TC-005 |
| FR-011 | MTG | Test | TC-005 |
| FR-012 | MTG | Test | TC-005 |
| FR-013 | MTG | Test | TC-006 |
| FR-014 | MTG | Test | TC-006 |
| FR-015 | MTG | Test | TC-008 |
| FR-016 | MTG | Test | TC-018 |
| FR-017 | MTG | Test | TC-007 |
| FR-018 | MTG | Inspection | TC-009 |
| FR-019 | LRN | Inspection | TC-013 |
| FR-020 | RISK | Inspection | TC-013 |
| FR-021 | MTG | Test | TC-009 |
| FR-022 | MTG | Test | TC-011 |
| FR-023 | MTG | Test | TC-010 |
| FR-024 | MTG | Inspection | Read `docker-compose.yml` |
| FR-025 | RISK | Inspection | TC-022 |
| FR-026 | RISK | Test | TC-012 |
| FR-027 | MTG | Test | TC-020 |
| FR-028 | MTG | Test | TC-014 |
| FR-029 | MTG | Test | TC-014 |
| FR-030 | MTG | Test | TC-014 |
| FR-031 | RISK | Inspection | Read the Nginx config |
| FR-032 | MTG | Inspection | TC-015 |
| FR-033 | CFC | Test | TC-016 |
| FR-034 | LRN | Inspection | Read the test job log |
| FR-035 | MTG | Test | TC-015 |
| FR-036 | MTG | Test | TC-017 |
| FR-037 | MTG | Test | TC-017 and TC-018 |
| FR-038 | RISK | Inspection | TC-023 |
| FR-039 | RISK | Inspection | TC-023 |
| FR-040 | MTG | Test | TC-015 and TC-018 |
| FR-041 | MTG | Test | TC-018 |
| FR-042 | RISK | Test | TC-019 |
| FR-043 | CFC | Test | TC-025 |
| FR-044 | RISK | Test | TC-020 |
| FR-045 | MTG | Inspection | TC-024 |
| FR-046 | MTG | Inspection | Check the merge request settings |
| FR-047 | LRN | Test | TC-029 |
| FR-048 | MTG | Test | TC-026 |
| FR-049 | MTG | Inspection | Read the README |
| FR-050 | MTG | Test | TC-020 |
| FR-051 | LRN | Inspection | Read the README |
| NFR-001 | MTG | Test | TC-026 |
| NFR-002 | MTG | Test | TC-028 |
| NFR-003 | MTG | Test | TC-027 |
| NFR-004 | LRN | Test | TC-013 |
| NFR-005 | MTG | Test | Load the page 20 times on the server |
| NFR-006 | RISK | Inspection | TC-013 and TC-022 |
| NFR-007 | RISK | Inspection | TC-021 |
| NFR-008 | RISK | Inspection | Check the token rights in Docker Hub |
| NFR-009 | CFC | Test | TC-016 |
| NFR-010 | MTG | Test | TC-011 |
| NFR-011 | LRN | Inspection | Read `.gitlab-ci.yml` |
| NFR-012 | MTG | Demonstration | TC-009 |
| NFR-013 | MTG | Inspection | Read `docker-compose.yml` |

### Appendix D: Project Plan

#### Timeline

The project follows the seven SDLC stages. Week 23 has five working days. Deepavali Festival Day (08-11-2026) falls on a Sunday. So it does not change the plan.

| Day | Date | Stage | Main work |
| --- | --- | --- | --- |
| Monday | 02-11-2026 | 1. Planning and requirements (no separate UI/UX design) | Requirement meeting with the Tech Lead. This document. Install Docker Desktop. Docker basics and Dockerfile videos with practice. Start the learning log. |
| Tuesday | 03-11-2026 | 3. System design and 4. Development | Docker Compose and Nginx videos with practice. App and pipeline design. Task API and React page. Dockerfiles and `docker-compose.yml` and the Nginx config. |
| Wednesday | 04-11-2026 | 4. Development and 5. Developer testing | CI/CD and Docker Hub videos. `.gitlab-ci.yml` with test and build and push stages. pytest and Postman tests. Docker logs in Docker Desktop. |
| Thursday | 05-11-2026 | 6. QA | Deploy stage on a test tag. Run the test cases. Break the pipeline on purpose. Write the test report. |
| Friday | 06-11-2026 | 7. Deployment and maintenance | Fix QA issues. Release `v1.0.0-alpha.1` through the pipeline. Test a rollback. Finish the README and the learning log. Demo to the Tech Lead. |
| Saturday | 07-11-2026 | Weekly holiday | Weekly holiday as per company working schedule. |
| Sunday | 08-11-2026 | Weekly holiday | Weekly holiday as per company working schedule. Deepavali Festival Day. |

#### Deployment and maintenance

- Prepare the test server. Create `/opt/cicd-sample-app` and pick a free port.
- Add an SSH key for the deploy job. Store the private key as a masked GitLab CI variable.
- Create a Docker Hub access token. Store it as a masked and protected GitLab CI variable.
- Release by pushing a tag that follows REF-05.
- Check the footer version and `GET /api/health` after each release.
- Roll back by running the deploy job with the last working tag.
- Read the Docker logs on the server after each release.

### Appendix E: Risks

| ID | Risk | Effect | Plan |
| --- | --- | --- | --- |
| R-01 | A secret is pushed to GitLab or put in an image | Someone can use the Docker Hub account or the server | Use `.env` and `.dockerignore` (FR-020 and FR-025). Use masked variables (FR-039). Check with TC-021 and TC-022. |
| R-02 | Docker Hub blocks pulls because of the rate limit | Deploy fails | Log in to Docker Hub on the server before each pull (FR-041). |
| R-03 | A bad release goes live | The app stops working | Health check after deploy (FR-042). Rollback with an older tag (FR-044). |
| R-04 | The pipeline only pretends to test like the CFC Pharmacy placeholder | Bugs reach the server | Run real pytest tests that can fail the pipeline (FR-033). Check with TC-016. |
| R-05 | The intern spends the week on the app and not on the pipeline | Learning goal is missed | Keep the app to one page and one table (section 3.6). |
| R-06 | The app clashes with other apps on the shared server | Other apps stop working | Use a separate folder and port (section 3.6). |
| R-07 | Videos use other tools or older versions | The intern follows old steps | Check each step with the Docker and GitLab documentation (REF-08 and REF-09). |

### Appendix F: Open Questions

- Should the intern use a personal Docker Hub account or a Cybergate team account?
- Should the Docker Hub repositories be public or private?
- Which test server and port can the app use?
- Does the GitLab Runner support Docker-in-Docker builds?
- Is HTTPS needed for this training project?
