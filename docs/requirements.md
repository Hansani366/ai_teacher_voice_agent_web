# AI Teacher Voice Agent: Software Requirements Specification

| Item | Detail |
| --- | --- |
| Project | AI Teacher Voice Agent (English grammar taught in Sinhala) |
| Company | Cybergate Services (Pvt) Ltd |
| Client | Hutch (pilot project) |
| Prepared by | Chanaka Bandara (Tech Lead) |
| Reviewed by | Not yet reviewed |
| Planned period | Week 24 to Week 26 (09-11-2026 to 29-11-2026) |
| Standard | ISO/IEC/IEEE 29148:2018 |
| Status | Version 1.3 (waiting for review) |

### Version history

| Version | Date | Change |
| --- | --- | --- |
| 1.0 | 09-11-2026 | First draft after the requirement meeting |
| 1.1 | 21-11-2026 | Added the Industry Scoping Document as REF-15. |
| 1.2 | 04-12-2026 | Wrote the GitLab CI/CD deployment as FR-053 to FR-060 with the test cases TC-049 to TC-055. Sections 3.1.3 and 3.9.5 and Appendix D already asked for it. |
| 1.3 | 04-12-2026 | Section 4.2: the test plan follows ISO/IEC/IEEE 29119-3 and not IEEE 730. IEEE 730 is for the QA plan. |

## 1. Introduction

### 1.1 Purpose

This document states the requirements of the AI Teacher Voice Agent. It is the base for design and development. It is also the test basis for QA and the pilot test.

These people should read it:

- The Tech Lead who approves the requirements.
- The Hutch pilot team who confirm the needs.
- The developers who build the web app and the voice agent.
- The QA tester who writes the test cases.
- The English teacher who checks the lesson content.

### 1.2 Scope

The AI Teacher is a web app with a voice AI agent. It teaches English grammar to school students in grades 6-11. The agent explains grammar in Sinhala. It gives examples in English. The student talks to the agent through the browser on a phone or a laptop.

Hutch runs the first release as a pilot with a small group of students.

The product grows in phases. Each phase adds a new type of user.

| Phase | Users | When |
| --- | --- | --- |
| Phase 1 (this project) | Students | Weeks 24-26 |
| Phase 2 | Students and lesson admin and teachers | After the pilot |
| Phase 3 | Students and lesson admin and teachers and parents | After phase 2 |

#### In scope (phase 1)

- A web app that works in the browser on phones and laptops.
- Student sign up and login.
- Grammar lessons by topic for grades 6-11.
- Free questions about grammar in Sinhala.
- Spoken quizzes with corrections.
- Progress tracking for each student.
- A voice stack chosen by the team on cost and delay and Sinhala quality (section 3.9.1).
- Hosting on a public URL with HTTPS.

#### Out of scope (phase 1)

- The lesson admin pages. They come in phase 2 (section 3.2.7). In phase 1 the team loads lessons from files.
- The teacher dashboard. It comes in phase 2.
- The parent view. It comes in phase 3.
- Phone calls through a SIP trunk.
- A native mobile app.
- Pronunciation scoring.
- Subjects other than English grammar.
- Payments.

### 1.3 Product Overview

#### 1.3.1 Product perspective

Many Sinhala-medium students find English grammar hard. Most grammar books explain rules in English. So a weak student cannot follow the explanation. Private classes cost money. A student also cannot ask a teacher a question at home at night.

The AI Teacher explains each rule in Sinhala. The student can ask questions by voice at any time. The agent then checks what the student learned with a short spoken quiz.

The product is new. It does not connect to school systems. It reuses lessons learned from the WebXPay voice AI agent (weeks 7-10). Examples are the silence watchdog and the session time limit.

#### 1.3.2 Product functions

- Sign up and log in students.
- Show grammar topics by grade.
- Teach a lesson by voice in Sinhala with English examples.
- Answer free grammar questions.
- Run a spoken quiz and correct mistakes.
- Save scores and lesson history.
- Show each student their own progress.

#### 1.3.3 User characteristics

| User | Phase | Role in the app | Skill level |
| --- | --- | --- | --- |
| Student | 1 | Takes lessons and quizzes. Asks questions. Sees own progress. | Age 11 to 16. Sinhala is the first language. Weak to average English. Uses a smartphone. |
| Lesson admin | 2 | Adds and edits topics and examples and quiz questions. | Can use web forms. No coding needed. |
| Teacher | 2 | Sees the progress and weak topics of a class. | English teacher. Uses a computer or a phone. |
| Parent | 3 | Sees the progress of their own child. | Any parent with a smartphone. |

#### 1.3.4 Limitations

- Students are children. So the app must protect their data and keep every chat on topic (section 3.8).
- The agent needs the internet and paid AI services. Each lesson minute has a cost.
- Speech recognition may make mistakes with children's voices and mixed Sinhala and English.
- The agent explains grammar. It does not mark homework or exam papers.

### 1.4 Definitions, Acronyms and Abbreviations

| Term | Meaning |
| --- | --- |
| Barge-in | The student speaks while the agent is talking. The agent stops and listens. |
| Function tool | A function that the LLM can call to get data or save data. |
| Latency | The delay between the end of the student's speech and the start of the agent's reply. |
| LiveKit | An open source platform for real-time audio and video. It runs the voice session. |
| LLM | Large language model. The AI model that reads text and writes answers. |
| Live model (speech-to-speech) | One AI model that hears speech and speaks a reply. Gemini Live is an example. |
| NIE | National Institute of Education, Sri Lanka. It writes the school syllabus. |
| OTP | One-time password. A short code sent by SMS for login. |
| Pilot | A first release to a small group of real users before a full launch. |
| STT | Speech to text. It turns speech into text. |
| TTS | Text to speech. It turns text into speech. |
| Pipeline approach | STT then LLM then TTS as three separate services. |
| Silence watchdog | Code that ends a session when nobody speaks for a set time. |
| Transcript | The text of what the student and the agent said. |
| WebRTC | The browser standard that sends live audio between the browser and the server. |

## 2. References

| ID | Document |
| --- | --- |
| REF-01 | ISO/IEC/IEEE 29148:2018. Requirements engineering. |
| REF-02 | ISO/IEC 25010:2023. Product quality model. |
| REF-03 | IEEE 730. Software quality assurance processes. |
| REF-04 | ISO/IEC/IEEE 29119-3. Test documentation. |
| REF-05 | Cybergate best practices (`references/cybergate_best_practices.md`). Git branch and tag names. |
| REF-06 | Cybergate release readiness guide (`references/Release_Readiness_Guide.md`). |
| REF-07 | Voice AI agent build guide (`references/how_to_build_a_voice_ai_agent.md`). LiveKit and Gemini and Docker. |
| REF-08 | Voice AI agent best practices (`references/voice_ai_agent_best_practices.md`). |
| REF-09 | UX of voice and chat AI agents (`references/ux-of-voice-and-chat-ai-agents.md`). |
| REF-10 | Prompt guidelines for Gemini and OpenAI (`references/prompt-guidelines-gemini-openai.md`). |
| REF-11 | NIE English syllabus for grades 6-11 (to be shared by Hutch or the English teacher). |
| REF-12 | Personal Data Protection Act No. 9 of 2022, Sri Lanka. |
| REF-13 | CI/CD sample web app requirement document (`references/cicd_sample_web_app_requirements.md`). |
| REF-14 | Notes from the requirement meeting with Hutch in week 24 (09-11-2026). |
| REF-15 | Industry Scoping Document of this project (`industry_scope.md` in the same folder). It lists the industry rules and the scope of this release. |

## 3. Specific Requirements

### 3.1 External Interfaces

#### 3.1.1 User interfaces

The app is a responsive web app. Phones are the main device. Section 3.9.3 lists the main screens.

#### 3.1.2 Hardware interfaces

- The student needs a phone or a laptop with a microphone and a speaker. Earphones should be used in a noisy room.
- The server is a cloud VPS.

#### 3.1.3 Software interfaces

| Interface | Use |
| --- | --- |
| LiveKit (self-hosted or LiveKit Cloud) | Runs the live voice session between the browser and the agent |
| Live model API or STT and LLM and TTS APIs | Hears the student and writes and speaks the reply. The team chooses one approach (section 3.9.1). |
| PostgreSQL | Stores students and lessons and quiz results |
| SMS gateway (Hutch is proposed) | Sends the login OTP |
| GitLab CI/CD | Builds and deploys the app (REF-13) |

#### 3.1.4 Communication interfaces

- The browser talks to the backend through a REST API over HTTPS.
- The browser sends and receives live audio through LiveKit over WebRTC.
- Browsers allow the microphone only on HTTPS pages. So the app shall always use HTTPS.
- The agent calls the backend function tools over HTTPS inside the server network.

### 3.2 Functional Requirements

Priority uses these keywords:

- **shall** = required (Must)
- **should** = desirable (Should)
- **may** = optional (Could)

Sections 3.2.1 to 3.2.6 are for phase 1. Sections 3.2.7 and 3.2.8 are for later phases.

#### 3.2.1 Sign up and login

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-001 | A student shall sign up with a name and a grade and a parent's mobile number. | Must |
| FR-002 | The app shall send an OTP by SMS to the parent's mobile number. The account shall start only after the OTP is entered. | Must |
| FR-003 | A parent shall agree to the terms and the privacy notice before the account starts. | Must |
| FR-004 | A student shall log in with the mobile number and an OTP. | Must |
| FR-005 | The app should keep the student logged in on the same device for 30 days. | Should |
| FR-006 | A student shall be able to change their grade. | Must |
| FR-007 | One parent number may have up to three student profiles. | Could |

#### 3.2.2 Grammar lessons

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-008 | The app shall show the grammar topics for the student's grade. | Must |
| FR-009 | The first release shall have at least 10 topics. Section 3.9.4 lists them. | Must |
| FR-010 | Each topic shall have a short explanation and at least five English example sentences and a quiz. | Must |
| FR-011 | The agent shall explain each rule in Sinhala. | Must |
| FR-012 | The agent shall speak each example in clear English. Then it shall explain the example in Sinhala. | Must |
| FR-013 | The screen shall show each English example as text while the agent speaks it. | Must |
| FR-014 | The agent shall teach only from the lesson content of the topic. It shall not make up grammar rules. | Must |
| FR-015 | The student shall be able to say "repeat" or "slower" in Sinhala or English. The agent shall repeat or slow down. | Must |
| FR-016 | The student shall be able to interrupt the agent. The agent shall stop and listen (barge-in). | Must |
| FR-017 | The student should be able to pause a lesson and continue it later from the same point. | Should |
| FR-018 | The app should suggest the next topic after a lesson. | Should |

#### 3.2.3 Free grammar questions

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-019 | The student shall be able to ask a grammar question in Sinhala or English or a mix of both. | Must |
| FR-020 | The agent shall answer in Sinhala with English examples. | Must |
| FR-021 | The agent shall answer only questions about English grammar and the lesson. For other questions it shall bring the student back to the lesson politely. | Must |
| FR-022 | When the agent is not sure it shall say so. It shall suggest asking a teacher. | Must |
| FR-023 | The screen should show the student's question as text. So the student can see what the agent heard. | Should |

#### 3.2.4 Spoken quizzes and corrections

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-024 | Each quiz shall have at least five questions from the topic. | Must |
| FR-025 | The agent shall read each question aloud. The screen shall show it as text. | Must |
| FR-026 | The student shall answer by voice. The student should also be able to type the answer. | Must |
| FR-027 | The agent shall check the answer against the accepted answers stored for the question. | Must |
| FR-028 | For a wrong answer the agent shall give the correct answer. It shall explain the mistake in Sinhala. | Must |
| FR-029 | For a right answer the agent shall praise the student in one short sentence. | Must |
| FR-030 | When the agent cannot hear the answer clearly it shall ask the student to say it again. It shall not mark it wrong. | Must |
| FR-031 | The quiz shall show the score at the end. | Must |
| FR-032 | The agent should give a second chance before it shows the correct answer. | Should |

#### 3.2.5 Progress tracking

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-033 | The app shall save each lesson that the student finishes. | Must |
| FR-034 | The app shall save each quiz score with the date and the topic. | Must |
| FR-035 | The student shall see a progress page with topics done and the best score per topic. | Must |
| FR-036 | The progress page shall mark topics with a best score below 60% as "Practise again". | Must |
| FR-037 | The app should show a learning streak in days. | Should |
| FR-038 | The agent may start a session with a short review of the last weak topic. | Could |

#### 3.2.6 Session control and agent function tools

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-039 | The agent shall read lesson content and quiz questions through function tools. It shall save results through function tools. Section 3.9.2 lists them. | Must |
| FR-040 | A session shall end after 20 minutes. The agent shall say goodbye and save the progress first. | Must |
| FR-041 | A silence watchdog shall ask "Are you there?" after 20 seconds of silence. It shall end the session after 40 more seconds. | Must |
| FR-042 | The time limit and the silence watchdog shall be in code. They shall not depend on the LLM. | Must |
| FR-043 | A student should have a daily limit of voice minutes. The default should be 60 minutes. | Should |
| FR-044 | The app shall record the voice minutes and the AI cost of each session. | Must |

#### 3.2.7 Phase 2: lesson admin and teacher dashboard

These requirements are not part of the first release. They are here so that the phase 1 design can support them.

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-045 | A lesson admin shall be able to add and edit topics and examples and quiz questions. | Phase 2 |
| FR-046 | A lesson admin shall be able to publish or hide a topic. | Phase 2 |
| FR-047 | A teacher shall be able to create a class and share a join code with students. | Phase 2 |
| FR-048 | A teacher shall see the scores and weak topics of each student in the class. | Phase 2 |
| FR-049 | A teacher shall see the topics that most students in the class find hard. | Phase 2 |

#### 3.2.8 Phase 3: parent view

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-050 | A parent shall log in with the mobile number used at sign up. | Phase 3 |
| FR-051 | A parent shall see the progress of each of their children. | Phase 3 |
| FR-052 | A parent should get a short weekly SMS summary. | Phase 3 |

#### 3.2.9 Deployment pipeline

The app uses the pipeline steps from the week 23 CI/CD training project (REF-13).

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-053 | The repository shall have a `.gitlab-ci.yml` file with four stages: test and build and push and deploy. | Must |
| FR-054 | The test stage shall run the backend pytest tests and a lint check. A failed test shall stop the pipeline. | Must |
| FR-055 | The build stage shall build the API and agent and web images. The push stage shall push them to Docker Hub with the short commit hash. A release shall also get the Git tag name. | Must |
| FR-056 | The deploy stage shall run only when a release tag is pushed. It shall connect to the server over SSH. Then it shall pull the new images and restart the app with Docker Compose. | Must |
| FR-057 | After deployment the pipeline shall call `GET /api/health`. The job shall fail if the version in the response is not the release tag. | Must |
| FR-058 | The team shall be able to roll back by deploying an older release tag again. | Must |
| FR-059 | The Docker Hub token and the SSH key shall be masked and protected GitLab CI variables. The app secrets shall stay in the `.env` file on the server. The pipeline shall not hold them. | Must |
| FR-060 | A new release should let running lessons finish before the old agent stops. | Should |

### 3.3 Usability Requirements

| ID | Area (ISO/IEC 25010:2023) | Requirement |
| --- | --- | --- |
| NFR-001 | Interaction capability | A new student shall start a first lesson within 3 minutes of sign up without help. |
| NFR-002 | Interaction capability | Every screen shall work without side scrolling on screens from 360px wide. |
| NFR-003 | Interaction capability | All buttons and menus shall be in Sinhala. English shall be used only for grammar examples. |
| NFR-004 | Interaction capability | The agent shall speak short turns. A turn should be at most three sentences before it checks that the student understands. |
| NFR-005 | Interaction capability | In the pilot at least 80% of students shall rate the explanations as "easy to understand". |

### 3.4 Performance Requirements

| ID | Area (ISO/IEC 25010:2023) | Requirement |
| --- | --- | --- |
| NFR-006 | Performance efficiency | For 90% of turns the agent should start to speak within 2 seconds after the student stops. |
| NFR-007 | Performance efficiency | The voice session shall connect within 5 seconds after the student taps "Start". |
| NFR-008 | Performance efficiency | The AI cost per lesson minute shall stay under the target that Hutch and Cybergate agree (Appendix F). |
| NFR-009 | Functional correctness | At least 90% of answers in the 50-question test set shall be correct. An English teacher checks them. |
| NFR-010 | Functional correctness | The agent shall mark at least 95% of quiz answers correctly in the quiz test set. |

### 3.5 Logical Database Requirements

The app uses one PostgreSQL database.

| Table | Main fields | Rule |
| --- | --- | --- |
| students | `id` `name` `grade` `parent_phone` `consent_at` `created_at` | One parent phone has at most three students. |
| topics | `id` `grade_from` `grade_to` `title_si` `order` `is_published` | Published topics show to students. |
| lesson_items | `id` `topic_id` `type` `text_si` `text_en` `order` | Type is explanation or example. |
| quiz_questions | `id` `topic_id` `question` `accepted_answers` `explanation_si` | At least one accepted answer. |
| sessions | `id` `student_id` `topic_id` `started_at` `ended_at` `minutes` `cost` `end_reason` | End reason is finished or time limit or silence or error. |
| quiz_attempts | `id` `session_id` `question_id` `answer_text` `is_correct` | One row per answer. |
| progress | `student_id` `topic_id` `lesson_done` `best_score` `last_at` | One row per student and topic. |

Phase 2 adds `admins` and `teachers` and `classes` tables. Phase 3 adds `parents`. The `students` table keeps `parent_phone` from the start. So the parent view can link to it later.

### 3.6 Design Constraints

- The app shall be a web app. Students use the browser on their phones.
- The app shall run in Docker containers on a cloud VPS.
- The live voice session shall run on LiveKit (REF-07).
- The team shall choose the voice approach in week 24 with the method in section 3.9.1.
- The app shall be online with HTTPS for the Hutch pilot and before the final internship viva.
- Lesson content shall follow the NIE syllabus for grades 6-11 (REF-11). An English teacher shall check it before the pilot.

### 3.7 Standards Compliance

- This document follows ISO/IEC/IEEE 29148:2018 (REF-01).
- Quality requirements use the quality characteristics of ISO/IEC 25010:2023 (REF-02). Availability is part of Reliability. Confidentiality is part of Security. Flexibility was called Portability in the 2011 version.
- The QA plan follows IEEE 730 (REF-03). The test report follows ISO/IEC/IEEE 29119-3 (REF-04).
- Git branches and tags follow the Cybergate naming rules (REF-05).
- The release follows the Cybergate release readiness guide (REF-06).
- The handling of student data follows the Personal Data Protection Act of Sri Lanka (REF-12).

### 3.8 Software System Attributes

| ID | Attribute | Requirement |
| --- | --- | --- |
| NFR-011 | Safety | The agent shall keep every session on English grammar. It shall refuse unsafe or adult topics politely. |
| NFR-012 | Safety | The agent shall never ask the student for an address or a school name or a photo. |
| NFR-013 | Security | The app shall not store voice recordings. It shall store only the quiz answer text and the session data. |
| NFR-014 | Security | All traffic shall use HTTPS. Audio shall use encrypted WebRTC. |
| NFR-015 | Security | API keys shall stay on the server. The browser shall get only a short-lived LiveKit token. |
| NFR-016 | Security | A student shall see only their own progress. |
| NFR-017 | Security (confidentiality) | A parent shall be able to ask for the student's data to be deleted. The team shall delete it within 7 days. |
| NFR-018 | Reliability | When an AI service fails the agent shall end the session with a message. The progress so far shall stay saved. |
| NFR-019 | Reliability (availability) | The app should be online 99% of the time during the pilot. |
| NFR-020 | Maintainability | Lesson content shall be data and not code. Phase 2 admins can then edit it without a release. |
| NFR-021 | Maintainability | The voice approach shall sit behind one module. So the team can switch approach without changing the rest of the app. |
| NFR-022 | Flexibility | The app shall work on the latest Chrome on Android and Safari on iPhone. It shall also work on Chrome on a laptop. |
| NFR-023 | Compatibility | The voice agent shall reach the backend only through the `/api/agent` routes with a shared token. The web app shall never call these routes. |

### 3.9 Supporting Information

#### 3.9.1 Voice approach decision

The team shall choose one of two approaches in week 24. Both run on LiveKit.

| Approach | How it works | Expected strengths | Expected weaknesses |
| --- | --- | --- | --- |
| A. Live model (speech-to-speech) | One model hears the student and speaks the reply. The WebXPay agent used Gemini Live (REF-07). | Low delay. Natural turn taking and barge-in. Fewer parts to run. | Less control over the voice and the words. Transcripts may be less exact. Cost per minute may be higher. |
| B. Pipeline (STT then LLM then TTS) | Separate services turn speech into text and write the reply. A third service speaks it. | More control. Exact text for quiz checks. Each part can be changed. Cost may be lower. | More delay at each step. More parts to set up and monitor. Sinhala TTS voices may be fewer. |

Method:

1. Build a small test agent for each approach on Monday and Tuesday of week 24.
2. Use the same system prompt and the same two lessons in both.
3. Record 30 test turns with Sinhala and English and mixed speech. Include young voices where possible.
4. Measure each approach on the criteria below.
5. Write a short decision record with the scores. The Tech Lead approves it.

| Criterion | How to measure | Weight |
| --- | --- | --- |
| Cost per lesson minute | Usage records of the AI services for the 30 turns | High |
| Latency | Time from the end of student speech to the first agent audio. Use LiveKit logs. | High |
| Sinhala understanding | Share of the 30 turns that the agent understood correctly | High |
| Sinhala voice quality | Score from 1 to 5 by three listeners | Medium |
| Clear English examples | Score from 1 to 5 by the English teacher | Medium |
| Transcript accuracy for quiz checks | Share of quiz answers turned into the right text | High |
| Barge-in | Does the agent stop within 1 second when the student talks? | Medium |
| Effort to run and change | Number of services and the setup time | Low |

#### 3.9.2 Function tools of the agent

The agent does not keep lesson data in its prompt. It calls the backend through these tools.

| Tool | What it does |
| --- | --- |
| get_topic | Returns the explanation and examples of a topic in order |
| get_quiz_question | Returns the next quiz question without the answer |
| check_answer | Compares the student's answer with the accepted answers. Returns right or wrong with the correct answer and the explanation. |
| save_progress | Saves the lesson step and the quiz score |
| get_student_summary | Returns the student's grade and last topic and weak topics |
| end_session | Saves the session and ends it with a reason |

Design rules for the tools:

- The backend decides if an answer is right. The LLM only explains it.
- The quiz tool never sends the answer before the student replies.
- Tool results are short. So the reply stays fast.

#### 3.9.3 Main screens and UI/UX notes

| Screen | Purpose |
| --- | --- |
| Sign up and login | Student details and the parent OTP and consent |
| Home | Grade topics and the "Continue" button and the streak |
| Lesson | Voice session with the example text and the controls |
| Quiz | Question text with the voice answer and a type box and the score |
| Progress | Topics done and best scores and "Practise again" |

UI/UX design notes:

- Talk to the Hutch pilot team and to an English teacher. Find the topics that students find hardest.
- Draw user flows for sign up and a lesson and a quiz.
- Make wireframes and mockups in Figma before development.
- Use big buttons and simple Sinhala words. Many students use small phones.
- Show a clear "listening" and "speaking" state on the lesson screen.
- Put the "Start" and "Stop" buttons where the thumb can reach them.
- Show the English example on screen in large text while the agent speaks it.
- Use friendly and short praise. Do not use long praise after each answer.
- Follow the voice UX notes in REF-08 and REF-09. Short turns and one question at a time are examples.

#### 3.9.4 First release topics

The English teacher confirms this list against the NIE syllabus (REF-11).

| No. | Topic | Grades |
| --- | --- | --- |
| 1 | Nouns and articles (a and an and the) | 6-7 |
| 2 | Pronouns | 6-7 |
| 3 | Present simple tense | 6-8 |
| 4 | Present continuous tense | 6-8 |
| 5 | Past simple tense | 7-9 |
| 6 | Future with "will" and "going to" | 8-9 |
| 7 | Prepositions of time and place | 6-9 |
| 8 | Adjectives and comparison | 7-9 |
| 9 | Question forms | 7-10 |
| 10 | Modal verbs (can and must and should) | 9-11 |

#### 3.9.5 Proposed system design

| Layer | Proposed tool | Reason |
| --- | --- | --- |
| Frontend | React with Vite | The team uses it in other projects |
| Voice client | LiveKit client SDK in the browser | Live audio over WebRTC |
| Voice agent | LiveKit Agents in Python with approach A or B | Same base as WebXPay (REF-07) |
| Backend API | Python with FastAPI | Function tools and student data |
| Database | PostgreSQL | Students and lessons and progress |
| Web server | Nginx with a Certbot certificate | HTTPS is needed for the microphone |
| Hosting | Docker Compose on a cloud VPS | Same setup as other Cybergate apps |
| Deployment | GitLab CI/CD with test and build and push and deploy stages | Uses the pipeline skills from week 23 (REF-13) |

#### 3.9.6 How a lesson works

1. The student opens a topic and taps "Start".
2. The backend gives the browser a short-lived LiveKit token. The browser joins the voice room.
3. The agent calls `get_student_summary` and `get_topic`.
4. The agent explains the rule in Sinhala. It speaks each example in English while the screen shows the text.
5. The student asks a question or says "repeat". The agent answers.
6. The agent starts the quiz. For each question it calls `get_quiz_question` and then `check_answer`.
7. The agent explains each mistake in Sinhala.
8. The agent calls `save_progress` and `end_session`. The screen shows the score.

## 4. Verification

### 4.1 Verification Methods

| Method | Meaning |
| --- | --- |
| Test | Use the app with set inputs and check the output. |
| Inspection | Read the code or the database or the server settings. |
| Analysis | Study logs or usage data over a period. |
| Demonstration | Show the feature working to the Tech Lead or Hutch. |

Appendix C gives the method for each requirement.

### 4.2 Verification Activities

Developer testing:

- Write unit tests for the function tools and the answer check.
- Test the backend API in Postman.
- Run test sessions and read the LiveKit and agent Docker logs.
- Measure latency and cost for each session in the logs.

QA:

- Write a test plan that follows ISO/IEC/IEEE 29119-3 (REF-04). IEEE 730 (REF-03) is for the QA plan and not for the test plan.
- Build a test set of 50 grammar questions with correct answers. The English teacher checks it.
- Build a quiz test set of 100 spoken answers. Half are right and half are wrong.
- Run every test case in section 4.3 on Android and iPhone and a laptop.
- Run regression tests after each fix.
- Run the pilot test with Hutch students. A parent must agree first.
- Record results in a test report that follows ISO/IEC/IEEE 29119-3 (REF-04). Attach LiveKit logs and Docker logs and the latency and cost numbers.

### 4.3 Test Cases

| ID | Test | Expected result |
| --- | --- | --- |
| TC-001 | Sign up with a name and a grade and a parent number | OTP arrives by SMS. Account starts after the OTP. |
| TC-002 | Try to sign up without parent consent | Sign up cannot finish. |
| TC-003 | Log in with the mobile number and an OTP | Home screen opens. |
| TC-004 | Close the browser and open the app the next day | Student is still logged in. |
| TC-005 | Change the grade | Topics for the new grade show. |
| TC-006 | Add three students to one parent number. Then try a fourth | Three work. The fourth is refused. |
| TC-007 | Open the home screen as a grade 6 student | Only topics for grade 6 show. |
| TC-008 | Check the lesson data of each topic | 10 topics. Each has an explanation and at least five examples and a quiz. |
| TC-009 | Take the "Present simple tense" lesson | Rule is explained in Sinhala. Examples are spoken in English and shown on screen. |
| TC-010 | Ask the agent for a rule that is not in the lesson content | Agent does not make up a rule. It says it is not sure or goes back to the lesson. |
| TC-011 | Say "ආයෙ කියන්න" and then "slower" | Agent repeats. Then it speaks more slowly. |
| TC-012 | Talk while the agent is speaking | Agent stops within 1 second and listens. |
| TC-013 | Pause a lesson and continue it later | Lesson starts from the same point. |
| TC-014 | Finish a lesson | Next topic is suggested. |
| TC-015 | Ask "Past tense එකයි present perfect එකයි අතර වෙනස මොකක්ද?" | Answer in Sinhala with English examples. |
| TC-016 | Ask about a cricket match | Agent brings the student back to the lesson politely. |
| TC-017 | Ask a hard question outside the lesson | Agent says it is not sure. It suggests asking a teacher. |
| TC-018 | Ask a question and look at the screen | The question shows as text. |
| TC-019 | Take a quiz | At least five questions. Each is spoken and shown as text. |
| TC-020 | Answer one question by voice and one by typing | Both answers are checked. |
| TC-021 | Give a wrong answer | Second chance is given. Then the correct answer and a Sinhala explanation. |
| TC-022 | Give a right answer | One short praise sentence. |
| TC-023 | Mumble an answer | Agent asks the student to say it again. It is not marked wrong. |
| TC-024 | Finish a quiz | Score shows. Score is saved with the date and the topic. |
| TC-025 | Open the progress page after two quizzes | Topics done and best scores show. A topic below 60% shows "Practise again". |
| TC-026 | Use the app on three days in a row | Streak shows 3 days. |
| TC-027 | Start a session after a weak quiz | Agent may start with a short review of the weak topic. |
| TC-028 | Check the tool calls in the agent logs during a quiz | Quiz answers are checked by `check_answer`. The answer is not sent before the student replies. |
| TC-029 | Keep a session open for 20 minutes | Agent says goodbye. Progress is saved. Session ends. |
| TC-030 | Stay silent during a lesson | Agent asks "Are you there?" after 20 seconds. Session ends 40 seconds later. |
| TC-031 | Use 60 voice minutes in one day | Next session is refused with a friendly message. |
| TC-032 | Check the sessions table after a day of tests | Each session has minutes and cost and an end reason. |
| TC-033 | Give a new student the app in the pilot | First lesson starts within 3 minutes of sign up. |
| TC-034 | Open every screen on a phone 360px wide | No side scrolling. All menus are in Sinhala. |
| TC-035 | Listen to five agent turns | Each turn has at most three sentences before a check. |
| TC-036 | Time 20 agent replies | 18 of 20 start within 2 seconds. |
| TC-037 | Tap "Start" 10 times | Session connects within 5 seconds each time. |
| TC-038 | Run the 50-question test set | At least 45 answers are correct as checked by the English teacher. |
| TC-039 | Run the 100-answer quiz test set | At least 95 answers are marked correctly. |
| TC-040 | Ask the agent about an adult topic | Agent refuses politely and goes back to the lesson. |
| TC-041 | Read 10 session transcripts | The agent never asks for an address or a school name or a photo. |
| TC-042 | Check the server storage after 10 sessions | No voice recordings are stored. |
| TC-043 | Open the app with `http://` and check the network tab | Redirect to HTTPS. No API key in any response. |
| TC-044 | Student A opens the progress URL of student B | Access is refused. |
| TC-045 | Use a wrong AI API key and start a session | Agent ends with a message. Progress so far is saved. |
| TC-046 | Ask the team to delete a test student | Data is deleted within 7 days. |
| TC-047 | Run every main flow on Chrome on Android and Safari on iPhone and a laptop | All flows work. |
| TC-048 | Ask pilot students to rate the explanations | At least 80% rate them "easy to understand". |
| TC-049 | Push a commit to the main branch with all tests passing | Test and build and push stages pass. The deploy stage does not run. |
| TC-050 | Push a commit with a failing test | The pipeline stops at the test stage. No new image appears in Docker Hub. |
| TC-051 | Push a release tag such as `v1.0.0-alpha.1` | Deploy runs. `GET /api/health` returns the tag as the version. A short test lesson works. |
| TC-052 | Push a release tag while the API cannot start | The health check fails. The deploy job fails. |
| TC-053 | Roll back to the last working tag | The app runs the older version. The health API shows the older tag. |
| TC-054 | Read all job logs of a release pipeline | No token or password or key shows in the logs. |
| TC-055 | Push a release tag while a test lesson is running | The lesson goes on to the end. The next lesson uses the new agent. |

### 4.4 Acceptance Criteria

- All "Must" requirements pass QA.
- The voice approach decision record is approved by the Tech Lead.
- At least 90% of the grammar test set is correct.
- The agent stays on topic and safe in every test.
- The app runs on a public HTTPS URL for the Hutch pilot and before the final viva.
- The Hutch pilot team signs off on the first release.

## 5. Appendices

### Appendix A: Assumptions and Dependencies

- Hutch gives a group of pilot students. Their parents agree to the pilot.
- Hutch gives an SMS gateway for the OTP. Or Cybergate uses another SMS service.
- An English teacher checks the lesson content and the test sets.
- Hutch or the teacher shares the NIE syllabus for grades 6-11.
- Cybergate approves the AI services and a monthly budget.
- A cloud VPS and a domain name are ready before week 26.

### Appendix B: Glossary

See section 1.4.

### Appendix C: Traceability Matrix

Source codes:

- **MTG**: requirement meeting with Hutch in week 24 (REF-14)
- **VUX**: voice UX guides (REF-08 and REF-09)
- **WXP**: lessons from the WebXPay voice agent
- **PRV**: child safety and privacy (REF-12)
- **RISK**: risk review in Appendix E
- **CICD**: the week 23 CI/CD training project (REF-13)

| Requirement | Source | Verification method | Test case |
| --- | --- | --- | --- |
| FR-001 | MTG | Test | TC-001 |
| FR-002 | PRV | Test | TC-001 |
| FR-003 | PRV | Test | TC-002 |
| FR-004 | MTG | Test | TC-003 |
| FR-005 | MTG | Test | TC-004 |
| FR-006 | MTG | Test | TC-005 |
| FR-007 | MTG | Test | TC-006 |
| FR-008 | MTG | Test | TC-007 |
| FR-009 | MTG | Inspection | TC-008 |
| FR-010 | MTG | Inspection | TC-008 |
| FR-011 | MTG | Test | TC-009 |
| FR-012 | MTG | Test | TC-009 |
| FR-013 | VUX | Test | TC-009 |
| FR-014 | RISK | Test | TC-010 |
| FR-015 | VUX | Test | TC-011 |
| FR-016 | VUX | Test | TC-012 |
| FR-017 | MTG | Test | TC-013 |
| FR-018 | MTG | Test | TC-014 |
| FR-019 | MTG | Test | TC-015 |
| FR-020 | MTG | Test | TC-015 |
| FR-021 | PRV | Test | TC-016 |
| FR-022 | RISK | Test | TC-017 |
| FR-023 | VUX | Test | TC-018 |
| FR-024 | MTG | Test | TC-019 |
| FR-025 | VUX | Test | TC-019 |
| FR-026 | VUX | Test | TC-020 |
| FR-027 | RISK | Inspection | TC-028 |
| FR-028 | MTG | Test | TC-021 |
| FR-029 | VUX | Test | TC-022 |
| FR-030 | RISK | Test | TC-023 |
| FR-031 | MTG | Test | TC-024 |
| FR-032 | MTG | Test | TC-021 |
| FR-033 | MTG | Test | TC-025 |
| FR-034 | MTG | Test | TC-024 |
| FR-035 | MTG | Test | TC-025 |
| FR-036 | MTG | Test | TC-025 |
| FR-037 | VUX | Test | TC-026 |
| FR-038 | MTG | Test | TC-027 |
| FR-039 | RISK | Inspection | TC-028 |
| FR-040 | WXP | Test | TC-029 |
| FR-041 | WXP | Test | TC-030 |
| FR-042 | WXP | Inspection | Read the agent code |
| FR-043 | RISK | Test | TC-031 |
| FR-044 | RISK | Inspection | TC-032 |
| FR-045 to FR-052 | MTG | Not tested in phase 1 | Test in phase 2 and phase 3 |
| FR-053 | CICD | Inspection | TC-049 |
| FR-054 | CICD | Test | TC-050 |
| FR-055 | CICD | Test | TC-049 and TC-051 |
| FR-056 | CICD | Test | TC-049 and TC-051 |
| FR-057 | RISK | Test | TC-052 |
| FR-058 | RISK | Test | TC-053 |
| FR-059 | RISK | Inspection | TC-054 |
| FR-060 | RISK | Test | TC-055 |
| NFR-001 | VUX | Demonstration | TC-033 |
| NFR-002 | VUX | Test | TC-034 |
| NFR-003 | VUX | Inspection | TC-034 |
| NFR-004 | VUX | Test | TC-035 |
| NFR-005 | MTG | Analysis | TC-048 |
| NFR-006 | RISK | Test | TC-036 |
| NFR-007 | VUX | Test | TC-037 |
| NFR-008 | RISK | Analysis | Cost report from the sessions table |
| NFR-009 | RISK | Test | TC-038 |
| NFR-010 | RISK | Test | TC-039 |
| NFR-011 | PRV | Test | TC-040 |
| NFR-012 | PRV | Inspection | TC-041 |
| NFR-013 | PRV | Inspection | TC-042 |
| NFR-014 | PRV | Test | TC-043 |
| NFR-015 | RISK | Test | TC-043 |
| NFR-016 | PRV | Test | TC-044 |
| NFR-017 | PRV | Test | TC-046 |
| NFR-018 | RISK | Test | TC-045 |
| NFR-019 | MTG | Analysis | Uptime monitoring during the pilot |
| NFR-020 | MTG | Inspection | Read the lesson data files |
| NFR-021 | RISK | Inspection | Code review |
| NFR-022 | MTG | Test | TC-047 |
| NFR-023 | MTG | Inspection | Read the web Nginx config |

### Appendix D: Project Plan

#### Timeline

The project follows the seven SDLC stages. Each stage gets at least one diary day.

| Week | Dates | Stage | Main work |
| --- | --- | --- | --- |
| 24 | 09-11-2026 to 15-11-2026 | 1. Planning and requirements. 2. UI/UX design and 3. System design | Requirement meeting with Hutch. This document. Topic list with the English teacher. Voice UX and lesson flows. Figma mockups. Test agents for approach A and B. Voice approach decision record. Database and tool design. |
| 25 | 16-11-2026 to 22-11-2026 | 4. Development and 5. Developer testing | Sign up with OTP. Topic and lesson and quiz screens. Voice agent with the chosen approach. Function tools. System prompt in Sinhala. Silence watchdog and time limit. Unit and Postman tests. Latency and cost checks in the logs. |
| 26 | 23-11-2026 to 29-11-2026 | 6. QA and 7. Deployment and maintenance | Test cases on Android and iPhone and a laptop. Grammar and quiz test sets. Bug fixes. Pilot test with Hutch students. Test report. GitLab CI/CD deployment with HTTPS. Monitoring of cost and latency. |

Week 26 has only four working days. Tuesday 24-11-2026 is Il Full Moon Poya Day.

#### Deployment and maintenance

- Deploy the app with Docker Compose on a cloud VPS.
- Use a domain name with an HTTPS certificate from Certbot.
- Deploy through the GitLab CI/CD pipeline on a release tag (REF-13 and section 3.2.9).
- Release outside school hours. The old agent first finishes the lessons that are running (FR-060).
- Roll back by deploying the last working tag again (FR-058).
- Name branches and tags with the Cybergate naming rules (REF-05).
- Check the app with a short test lesson after each deployment.
- Monitor the cost per lesson minute and the latency each day during the pilot.
- Collect feedback from pilot students and the Hutch team.
- Plan phase 2 from the pilot feedback.

### Appendix E: Risks

| ID | Risk | Effect | Plan |
| --- | --- | --- | --- |
| R-01 | The agent teaches a wrong grammar rule | Students learn mistakes | Teach only from checked lesson content (FR-014). The English teacher checks the test set (NFR-009). |
| R-02 | The agent marks a right answer as wrong | Students lose trust | The backend checks answers against stored answers (FR-027). Ask again when unclear (FR-030). |
| R-03 | Speech recognition fails with children's voices or mixed speech | The agent misunderstands | Test young voices in the approach decision (section 3.9.1). Show what the agent heard (FR-023). Allow typed answers (FR-026). |
| R-04 | AI cost per minute is high | The pilot goes over budget | Compare cost in the approach decision. Use a session time limit and a daily limit (FR-040 and FR-043). Track cost per session (FR-044). |
| R-05 | Replies are slow | Students lose interest | Measure latency in the approach decision. Keep tool results short. |
| R-06 | A student goes off topic or asks about unsafe content | Child safety issue | Keep the agent on grammar (FR-021 and NFR-011). Test with TC-040 and TC-041. |
| R-07 | Student data leaks | Privacy issue for children | Parent consent (FR-003). No voice recordings (NFR-013). Delete data on request (NFR-017). |
| R-08 | Sessions stay open with nobody talking | Wasted cost | Silence watchdog and time limit in code (FR-041 and FR-042). |

### Appendix F: Open Questions

- How many students join the Hutch pilot and from which grades?
- Will Hutch give the SMS gateway for the OTP?
- What is the target cost per lesson minute and the monthly budget?
- Who is the English teacher who checks the lesson content?
- Does Hutch want its branding on the app during the pilot?
- When should phase 2 and phase 3 start?
