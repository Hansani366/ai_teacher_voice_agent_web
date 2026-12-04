# Documents

Everything this project needs is in this folder. So the repo works on its own.

## Project documents

| File | What it is |
| --- | --- |
| [requirements.md](requirements.md) | The SRS (ISO/IEC/IEEE 29148). IDs `FR-*` and `NFR-*` and `TC-*`. |
| [industry_scope.md](industry_scope.md) | The Industry Scoping Document (ISD). The MUST and MUST NOT rules for a product for children. IDs `ISD-*`. |
| [psychology_research.md](psychology_research.md) | Research on how children learn. It maps each idea to SRS requirement IDs. Paper titles are copied exactly. |
| [how_to_run_and_test.md](how_to_run_and_test.md) | How to run the app on your own computer. Automatic checks, API tests with curl and a test script for a voice lesson. |
| [deployment_guide.md](deployment_guide.md) | How to set up the VPS with HTTPS once. How to release and roll back with the GitLab CI/CD pipeline. Then run a test lesson. |

## UI design

The design is outside this folder, in `ux/` at the repo root. `ux/ui_ux_v4.html` is the design file: a bundled page, so open it in a browser. It has the design tokens, the mascot states, every lesson screen in light and dark, the learning path map, the progress, stickers, settings and about screens, and the treasure celebration. `ux/ui_ux_v3.html` and `ux/ui_ux_v2.html` are earlier versions.

## References

The SRS and the ISD refer to these guides (REF-05 to REF-10 and REF-13 in the SRS). They are copies of the Cybergate team guides taken on 02-12-2026.

| File | SRS reference |
| --- | --- |
| [references/cybergate_best_practices.md](references/cybergate_best_practices.md) | REF-05. Git branch and tag names. The QA release checklist. |
| [references/Release_Readiness_Guide.md](references/Release_Readiness_Guide.md) | REF-06. How to decide if a release is ready. |
| [references/how_to_build_a_voice_ai_agent.md](references/how_to_build_a_voice_ai_agent.md) | REF-07. LiveKit and Gemini and Docker. |
| [references/voice_ai_agent_best_practices.md](references/voice_ai_agent_best_practices.md) | REF-08. Lessons from earlier voice agents. |
| [references/ux-of-voice-and-chat-ai-agents.md](references/ux-of-voice-and-chat-ai-agents.md) | REF-09. Voice UX. |
| [references/prompt-guidelines-gemini-openai.md](references/prompt-guidelines-gemini-openai.md) | REF-10. Prompt guidelines. |
| [references/cicd_sample_web_app_requirements.md](references/cicd_sample_web_app_requirements.md) | REF-13. The GitLab CI/CD pipeline. |
| [references/voice-ai-agent-security.md](references/voice-ai-agent-security.md) | Named in the ISD. Audio prompt injection and other risks. |
| [references/Software_Requirements_Document_Guide.md](references/Software_Requirements_Document_Guide.md) | The SRS format. The build guide links to it. |
| [references/Software_QA_Document_Guide.md](references/Software_QA_Document_Guide.md) | The QA plan and test report format. The build guide links to it. |

Some guides mention files of other projects (for example the WebxPay bug notes or the CFC Pharmacy documents). Those files are not copied here. The guides still make sense without them.

When a team guide changes then copy the new version here. Update the date above too.
