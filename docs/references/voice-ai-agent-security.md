# Security Issues in Voice AI Agents

A reading guide for interns. Each section explains one risk in simple terms and links to the main sources.

Voice AI agents have the same risks as other AI agents, plus new ones. Their input is sound, and many of them talk to anyone who calls a phone number.

---

## 1. Audio prompt injection (hidden or spoken commands)

- **What it is:** An attacker gives the agent instructions through sound instead of text.
- **Why it is hard to stop:** Checking only the transcript misses some attacks, for example a command hidden under noise.
- **Hidden in other audio:** Researchers showed that "concurrent" audio played alongside normal speech can hijack an agent and make it bypass security steps or leak data.
- **Indirect injection through data:** Injected instructions can also come from tool results, knowledge base text or CRM notes, not only from the caller.
- **Background audio:** Agents that are always listening should treat ambient audio as untrusted input, in the same way an agent treats a web page it reads.

**References**
- [Check Point: Audio guardrails for voice agents](https://blog.checkpoint.com/ai-security/audio-guardrails-voice-agents/)
- [Paper: Piggybacking on Perception, stealthy concurrent audio prompt injections (arXiv 2607.28165)](https://arxiv.org/pdf/2607.28165)
- [Cekura: Prompt injection testing for voice agents](https://www.cekura.ai/discover/prompt-injection-testing-voice-agents)
- [Paper: Agentic AI Security, threats, defenses, evaluation (arXiv 2510.23883)](https://arxiv.org/pdf/2510.23883)

---

## 2. Audio jailbreaks of speech models

- **Why audio is harder to protect:** Audio is a continuous signal, not a list of words. This lets attackers use gradient-based optimization that is not limited by token boundaries.
- **End-to-end models are more exposed:** Models that process raw speech directly add new attack surfaces, such as small speech perturbations and hidden instructions.
- **Key findings:**
  - AudioJailbreak shows that one jailbreak clip can work even when it is not timed to match what the user says.
  - "I am bad" studies stealthy, universal audio jailbreaks and how models interpret them.
  - JALMBench is a benchmark that tests many audio models (for example GPT-4o-Audio and GLM-4-Voice) against jailbreaks.

**References**
- [Paper: AudioJailbreak, IEEE TDSC (arXiv 2505.14103)](https://arxiv.org/html/2505.14103v3)
- [Paper: "I am bad", audio jailbreaks in audio-language models (arXiv 2502.00718)](https://arxiv.org/html/2502.00718v2)
- [Paper: JALMBench, jailbreak benchmark for audio language models (arXiv 2505.17568)](https://arxiv.org/pdf/2505.17568v3)
- [Paper: From Prompt to Perturbation, voice-based jailbreaks on audio LLMs (arXiv 2502.00735)](https://arxiv.org/pdf/2502.00735)
- [Paper: Audio jailbreak attacks on SpeechGPT (arXiv 2505.18864)](https://arxiv.org/abs/2505.18864)

---

## 3. Inaudible and ultrasonic attacks (hardware level)

- **DolphinAttack (CCS 2017 Best Paper):** Voice commands are placed on ultrasonic frequencies above 20 kHz, so humans cannot hear them. The microphone hardware still picks them up.
- **Tested on real assistants:** Siri, Google Now, Alexa, Cortana and others. Demos included starting a FaceTime call, turning on airplane mode and changing the navigation in an Audi.
- **Cheap to build:** The playback hardware cost less than about $3 in parts.
- **Later work:** NUIT (near-ultrasound inaudible trojan) attacks can be sent remotely by hiding the signal inside normal audio.

**References**
- [Paper: DolphinAttack, inaudible voice commands (arXiv 1708.09537)](https://arxiv.org/abs/1708.09537)
- [TechCrunch: Hackers send silent commands with ultrasound](https://techcrunch.com/2017/09/06/hackers-send-silent-commands-to-speech-recognition-systems-with-ultrasound/)
- [Paper: NUIT near-ultrasound inaudible trojan (NSF PAR)](https://par.nsf.gov/servlets/purl/10406276)
- [Paper: EarArray, detecting inaudible attacks, NDSS 2021](https://www.ndss-symposium.org/wp-content/uploads/ndss2021_5A-4_24551_paper.pdf)

---

## 4. Agent behavior: tool misuse, privilege escalation, data leaks

- **Aegis (2026):** A red-teaming framework for voice agents. It tests privacy leakage, privilege escalation and resource abuse, using banking, IT support and logistics case studies.
- **Main finding:** Access controls reduce data risks, but voice agents are still open to behavioral attacks that access controls alone cannot fix.
- **The phone line as a way in:** Many agents can look up records, send texts and transfer calls. That turns the phone number into an entry point to company systems.
- **Social engineering of the agent:** Attackers use urgent or commanding language, such as pretending a money transfer is an emergency.
- **OWASP Top 10 for Agentic Applications 2026:** Very relevant to voice agents. Key items:
  - ASI01 Agent Goal Hijack: bad content changes the agent's goal.
  - ASI02 Tool Misuse and Exploitation: the agent uses real tools in unsafe ways.
  - ASI03 Identity and Privilege Abuse: the agent leaks or misuses its access.
  - ASI09 Human-Agent Trust Exploitation: people trust the agent too much.

**References**
- [Paper: Aegis, security of AI voice agents (arXiv 2602.07379)](https://arxiv.org/html/2602.07379)
- [Paper: VoiceSHIELD-Small, malicious speech detection (arXiv 2603.07708)](https://arxiv.org/pdf/2603.07708)
- [OWASP Top 10 for Agentic Applications 2026](https://genai.owasp.org/resource/2025-12-09/owasp-top-10-for-agentic-applications-for-2026)
- [TechRepublic: Summary of the OWASP agent risk list](https://www.techrepublic.com/article/news-owasp-ai-agent-risk-list/)
- [JustCall: AI voice agent security](https://justcall.io/blog/ai-voice-agent-security.html)

---

## 5. Voice cloning, deepfakes and weak voice authentication

- **Cloning is fast:** A realistic voice clone can be made from just a few seconds of audio.
- **Losses are large:** Group-IB reports that over 10% of surveyed financial institutions had deepfake voice attacks costing more than US$1 million.
- **Fast growth:** CrowdStrike found that voice phishing (vishing) rose by 442% in 2024. Google's M-Trends 2026 says vishing caused 23% of cloud-related security incidents.
- **Government warning:** The FBI warned in 2025 that attackers sent AI-generated voice messages pretending to be senior US officials.
- **Attack lifecycle:** Mandiant shows voice cloning used for initial access, lateral movement and privilege escalation.
- **Lesson for builders:** Never use the caller's voice alone as proof of identity.
- **Detection research:** The ASVspoof challenge series tests how well systems can detect fake or spoofed voices. ASVspoof 5 added adversarial attacks for the first time.

**References**
- [Group-IB: The Voice of Fraud, deepfake vishing](https://www.group-ib.com/resources/research-hub/voice-of-fraud/)
- [Google Cloud / Mandiant: AI-powered voice spoofing for vishing](https://cloud.google.com/blog/topics/threat-intelligence/ai-powered-voice-spoofing-vishing-attacks/)
- [Google Cloud: How to stop AI voice clones from bypassing security](https://cloud.google.com/transform/how-to-stop-ai-voice-clones-from-bypassing-your-security-perimeter)
- [FBI IC3 Public Service Announcement (May 2025)](https://www.ic3.gov/PSA/2025/PSA250515)
- [J.P. Morgan: AI is making social engineering easier](https://www.jpmorganchase.com/about/technology/blog/ai-is-making-social-engineering-easier-than-ever)
- [Analytics India Mag: CrowdStrike vishing figures](https://analyticsindiamag.com/ai-features/is-ai-led-vishing-the-smartest-scam-yet/)
- [Paper: ASVspoof 5 evaluation (arXiv 2601.03944)](https://arxiv.org/html/2601.03944)
- [Paper: Audio anti-spoofing detection survey (arXiv 2404.13914)](https://arxiv.org/html/2404.13914v1)

---

## 6. Privacy and data handling

- **Sensitive data at every stage:** Audio is captured, sent to a speech-to-text model, passed to the LLM and often stored. Each step can leak data.
- **Typical risks:** collecting more data than needed, unauthorized access, hidden profiling, voice cloning fraud and cross-border compliance problems.
- **Stored recordings:** Cloud recordings are risky if access is not tightly controlled with role-based permissions.
- **Bigger supply chain:** Voice AI mixes old telecom and network risks with new AI risks.

**References**
- [Aircall: Guide to AI voice agent privacy and security](https://aircall.io/en-gb/blog/support/ai-voice-agent-privacy/)
- [Haptik: Security and privacy challenges in enterprise voice agents](https://www.haptik.ai/tech/security-and-privacy-ai-voice-agents)
- [Fin: AI voice agent security and compliance](https://fin.ai/learn/ai-voice-agent-security-compliance)

---

## 7. Traditional security tools cannot hear

- Firewalls and antivirus tools do not understand speech. Voice AI needs its own testing, such as continuous red teaming with spoken attacks.

**References**
- [Cloud Security Alliance: Red teaming voice AI](https://cloudsecurityalliance.org/blog/2025/11/20/red-teaming-voice-ai-securing-the-next-generation-of-conversational-systems)

---

## Main defenses

- Give tools the least privilege they need, and check every high-impact action before it runs (OWASP ASI02).
- Screen the raw audio as well as the transcript for injected commands.
- Do not trust a voice as identity. Confirm important requests through a separate trusted channel.
- Red team with spoken attacks, not only a text jailbreak list.
- Encrypt and redact personal data, and limit who can access recordings.

---

## Where to start reading

1. [Aegis paper (arXiv 2602.07379)](https://arxiv.org/html/2602.07379): the best overview of voice agent security testing.
2. [OWASP Top 10 for Agentic Applications 2026](https://genai.owasp.org/resource/2025-12-09/owasp-top-10-for-agentic-applications-for-2026): the standard list of agent risks.
3. [DolphinAttack (arXiv 1708.09537)](https://arxiv.org/abs/1708.09537): a classic paper on hardware-level voice attacks.
4. [Group-IB: The Voice of Fraud](https://www.group-ib.com/resources/research-hub/voice-of-fraud/): real-world deepfake fraud data.
