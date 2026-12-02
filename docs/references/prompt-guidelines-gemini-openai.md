# Prompt Guidelines: Gemini and OpenAI Models

Summary of the official prompt guidelines from Google and OpenAI, with links to each source.
Last checked: November 21, 2026.

---

## 1. Gemini Live (voice models)

**Official links**
- [Live API best practices (Gemini API)](https://ai.google.dev/gemini-api/docs/live-api/best-practices)
- [Best practices with Gemini Live API (Google Cloud / Vertex AI)](https://docs.cloud.google.com/vertex-ai/generative-ai/docs/live-api/best-practices)

**System instructions**
- Use one agent per system instruction.
- Write it in this order: persona, then conversational rules, then guardrails.
- Persona: give the agent a name, a role and key traits. If you set an accent, also set the output language (for example, British English).
- Conversational rules: list them in the order the model should follow them. Keep one-time steps (like collecting user details) separate from loops (like open discussion). Tell the model it can stay in a loop as long as the user wants.
- Guardrails: say what the model must not do. Give "if X happens, do Y" examples. If the model is not precise enough, add the word "unmistakably".

**Tools**
- Be specific about each tool's purpose and parameters.
- Say when each tool should be called (for example, only after some details are collected, only once, or only if an earlier tool returned nothing).
- Describe each step of a tool flow in its own sentence and name the tool for that step.

**General tips**
- Give examples of what the model should and should not do.
- Keep each prompt focused on one persona.
- Prefer prompt chaining over long, multi-page prompts. The model works best with single function calls.
- The model waits for user input. If it should speak first, add a starting command, such as "greet the user".
- Add user details to the starting command so the greeting feels personal.
- Keep spoken replies short, share more only when asked, and do not repeat the user's words.

**Language**
- Audio models detect the user's language automatically.
- To force one language, add: `RESPOND IN {OUTPUT_LANGUAGE}. YOU MUST RESPOND UNMISTAKABLY IN {OUTPUT_LANGUAGE}.`

---

## 2. Gemini chat models (Gemini 3 and Gemini 4)

**Official links**
- [Prompt design strategies (Gemini API)](https://ai.google.dev/gemini-api/docs/prompting-strategies)
- [Prompt design strategies (Google Cloud)](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/prompts/prompt-design-strategies)

**General rules**
- Be clear and specific about the task.
- Add a few varied few-shot examples. Too many examples can make the model copy them too closely.
- Keep examples consistent in structure, spacing, separators and tags.
- Add context, such as a reference document, so answers are specific.
- Set constraints: length, what to include and what to avoid.
- Name the output format, or start the format and let the model complete it.
- For complex JSON, use the structured output feature instead of prompt text.
- Break big tasks into smaller chained or parallel prompts.
- Use Google Search grounding for recent facts and code execution for maths.

**Settings for newer models**
- Gemini 4 and Gemini 3.6+: remove `temperature`, `top_p` and `top_k` from requests. Custom values are ignored and will cause errors in a future release.
- Earlier Gemini 3 models: keep these settings at their defaults.

**Gemini 3+ specific tips**
- Be direct. Avoid overly persuasive language.
- Use one delimiter style in the whole prompt (XML tags or Markdown headings).
- Define any unclear terms.
- Answers are short by default. Ask clearly if you want a detailed or chatty reply.
- Put role, key constraints and output format in the system instruction or at the start.
- For long inputs, put all the context first and the question at the end.
- The models reason internally, so you do not need to ask for step-by-step reasoning. For hard problems, asking it to "think carefully" can help.

**Agents**
- Have the agent plan before each action.
- Separate low-risk reads from high-risk writes.
- Ask the user only for information that only they can give, or when permission is needed.
- Retry temporary errors. For other errors, change the approach instead of repeating the same call.
- Have the agent check its claims against its sources.

---

## 3. OpenAI voice models (Realtime API and GPT-Live)

**Official links**
- [Prompting Realtime models (gpt-realtime-2 and gpt-realtime-1.5)](https://developers.openai.com/api/docs/guides/voice-prompting)
- [Prompting GPT-Live](https://developers.openai.com/api/docs/guides/live-prompting)
- [Realtime Prompting Guide (Cookbook)](https://developers.openai.com/cookbook/examples/realtime_prompting_guide)

### Realtime API (gpt-realtime-2)

**Structure**
- Start with a small prompt, test it, and add rules only for behaviours that fail.
- Use short labelled sections, for example: Role & Objective, Personality & Tone, Language, Reasoning, Preambles, Verbosity, Tools, Unclear Audio, Entity Capture, Escalation.
- Use short bullets, not long paragraphs.
- Use "always", "never" and "must" rarely. Too many make the agent rigid.

**Reasoning**
- Pick the lowest reasoning effort that works. Start with `low` for most agents.
- Tell the model when to answer directly (simple lookups) and when to reason first (multi-step tasks).
- If the audio is unclear, ask the user to repeat instead of reasoning about it.

**Preambles (short spoken updates)**
- Use one short sentence before tool calls, such as "I'll check that order now."
- Vary the wording. Avoid filler like "Let me think".
- Skip preambles for direct answers and confirmations.

**Tone and variety**
- Define persona, warmth, formality and reply length.
- For tool results, give a summary first, then the next step.
- Add a rule so the agent does not repeat the same openers.
- Sample phrases guide style. Say clearly that they should not be reused every time.

**Pacing**
- The `speed` setting only changes playback. To sound faster, add pacing instructions in the prompt.

**Language and accent**
- Set one default language and keep the output in it.
- Do not switch language because of an accent, filler words or a single foreign word.
- Switch only when the user asks, or speaks a full sentence in another language.

**Unclear audio and silence**
- Reply only to clear audio. Ask a short question if unsure.
- Do not repeat the same clarification twice.
- For silence or background noise, use a no-op wait tool.

**Numbers and names**
- Collect one exact value at a time.
- Read numbers back digit by digit and spell emails letter by letter.
- Confirm before any tool call that uses an exact ID.

**Tools and confirmation**
- Only mention tools that really exist.
- Call read-only lookups when the request is clear.
- Before write actions (payments, cancellations, account changes, messages), explain the result and get confirmation.
- Say an action worked only after the tool call succeeds.
- On failure, explain simply, do not repeat the same call, and offer another path or a human.

**Escalation**
- Define clear triggers: safety risk, a request for a human, strong frustration, repeated failures.

### GPT-Live (gpt-live-1, full duplex)

- Keep the conversation prompt short. Put detailed workflows in the backend.
- System instructions: role, speaking style, backchannels, interruption rules and when to hand work to the backend.
- Backend prompts and tools: task steps, tool definitions, permission and confirmation checks.
- Choose the voice first, then shape behaviour with instructions.
- Describe sound and behaviour separately. Test the voice and prompt together.
- Test short ("stop", "wait") and longer interruptions.
- Do not let the assistant guess results. It must wait for the backend before stating a price or confirming a booking.
- For exact text (like a legal disclosure), use explicit read-exactly instructions.

---

## 4. OpenAI chat models (GPT-6.2 and earlier)

**Official links**
- [Prompting guide for the latest model (GPT-6.2)](https://developers.openai.com/api/docs/guides/prompt-guidance)
- [Latest model guide (overview and migration)](https://developers.openai.com/api/docs/guides/latest-model)
- [GPT-5.2 Prompting Guide](https://cookbook.openai.com/examples/gpt-5/gpt-5-2_prompting_guide)
- [GPT-5 Prompting Guide](https://developers.openai.com/cookbook/examples/gpt-5/gpt-5_prompting_guide)

**Key guidelines (GPT-6.2)**
- GPT-6.2 Astra is short and direct by default. Review old "be concise" rules when you migrate.
- Set the tone and tell the model who the audience is.
- Make the final answer complete on its own, since users may not see progress updates.
- Tell the model to keep working within scope. It should stop only for a big scope change, a real blocker, a user decision, or an action that cannot be undone.
- Let the model make reasonable, reversible assumptions, state them and continue.
- Ask for a final check that every part of the request is done.
- Use higher `reasoning.effort` for complex or long tasks.
- Coding: describe project rules, reuse existing code, add tests only when needed, avoid extra abstraction.

**Suggested prompt order**
1. Outcome and scope.
2. When to act and when to ask the user.
3. Domain rules (coding standards, audience).
4. Verification steps and final answer format.

**Other tips**
- Put stable instructions in a `developer` message at the start of `input` so they can be cached.
- Write short, clear tool descriptions. Say if a tool must always be called.
- Avoid vague or conflicting instructions.

---

## 5. Guardrails

Guardrails work in two layers:
- **Prompt guardrails:** rules inside the system prompt (what the model must not do, and what to do instead).
- **System guardrails:** checks in your app or API settings that run around the model (filters, classifiers, approvals). These are stronger, because a user cannot talk the model out of them.

Use both. Prompt rules alone are not enough for anything risky.

### 5.1 Gemini guardrails (chat and Live)

**Official links**
- [Safety settings (Gemini API)](https://ai.google.dev/gemini-api/docs/safety-settings)
- [Safety and factuality guidance (Gemini API)](https://ai.google.dev/gemini-api/docs/safety-guidance)
- [Live API best practices: guardrails section](https://ai.google.dev/gemini-api/docs/live-api/best-practices)

**In the prompt (system instructions)**
- Put guardrails last, after persona and conversational rules.
- Write what the model must not do, in clear short lines.
- Add "if X happens, do Y" rules. Example: "If the user asks for medical advice, say you cannot help with that and suggest they speak to a doctor."
- If the model is not strict enough, add the word "unmistakably".
- Tell the model how to steer off-topic users back to the main task.
- Keep one agent per system instruction, so rules for one role do not leak into another.

**In the API (safety settings)**
- Gemini has adjustable safety filters for harm categories such as harassment, hate speech, sexually explicit and dangerous content (check the safety settings page for the current list).
- You set a block level per category, per request. Options include `OFF`, `BLOCK_NONE`, `BLOCK_ONLY_HIGH`, `BLOCK_MEDIUM_AND_ABOVE` and `BLOCK_LOW_AND_ABOVE`.
- Content is blocked based on the **probability** that it is unsafe, not on how severe it is.
- Some core harms (such as content that endangers children) are always blocked and cannot be changed.
- On newer models the extra filters are off by default. Google says the default covers most use cases, so only change them if your app really needs it.
- If a reply is blocked, `finishReason` is `SAFETY`. Check `safetyRatings` to see which category caused it.

**In your app (Google's safety guidance)**
- Use classifiers to label each input for harm or attack signals. Block clear abuse and send a pre-written reply instead.
- If an output is flagged, show an error message or a pre-written reply, or try the request again.
- Protect against prompt injection: treat user text and outside content as data, not as instructions.
- Give each user a unique ID and limit how many requests they can send in a set time.
- Use blocklists for words or topics your app must never output.
- Test with normal and hostile inputs (red-teaming), collect user feedback and monitor usage after launch.

**Live (voice) specific**
- Turn on input and output audio transcription, so your app can check what was said in text form.
- Proactive audio (native audio models) lets the model ignore speech that is not meant for it, which reduces wrong replies.
- Tool rules are also guardrails: say exactly when each tool may be called (for example, only after details are collected, or only once).

### 5.2 OpenAI guardrails (chat and voice)

**Official links**
- [Safety best practices](https://developers.openai.com/api/docs/guides/safety-best-practices)
- [Moderation API](https://developers.openai.com/api/docs/guides/moderation)
- [Guardrails and human review (Agents)](https://developers.openai.com/api/docs/guides/agents/guardrails-approvals)
- [Agents SDK guardrails (Python)](https://openai.github.io/openai-agents-python/guardrails/)
- [Agents SDK guardrails (JavaScript)](https://openai.github.io/openai-agents-js/guides/guardrails)
- [Building voice agents: output guardrails (JavaScript)](https://openai.github.io/openai-agents-js/guides/voice-agents/build)

**In the prompt**
- Write clear rules and remove any rules that conflict with each other.
- Define when the agent must stop and ask (scope change, real blocker, user decision, action that cannot be undone).
- Voice agents: confirm before payments, cancellations, account changes and messages sent for the user. Do not ask for confirmation on simple read-only lookups.
- Voice agents: only say an action worked after the tool call succeeds.
- Voice agents: define escalation triggers (safety risk, request for a human, strong frustration, repeated failures).

**In the API (safety best practices)**
- Use the free Moderation API to check user input and model output for unsafe content.
- Limit how much text users can type, and limit output tokens. This reduces prompt injection and misuse.
- Send a `safety_identifier` (a hashed user ID) with each request. For the Realtime API, send it in the `OpenAI-Safety-Identifier` header.
- Red-team your app with hostile inputs before launch.
- Keep a human in the loop for high-risk outputs where possible.

**In the Agents SDK (guardrail types)**
- **Input guardrails:** check the user's request before the main agent runs, and block requests that are not allowed. They run only on the first agent in a chain.
- **Output guardrails:** check or redact the final answer before the user sees it. They run only on the agent that gives the final answer.
- **Tool guardrails:** check the arguments and results around each function tool call. Use these in multi-agent setups, because agent-level guardrails do not cover every tool call.
- **Human approval:** set `needsApproval: true` (JS) or `needs_approval=True` (Python) on a risky tool. The run pauses so a person can approve or reject, then it resumes.
- When a guardrail trips, the SDK raises an exception (for example `InputGuardrailTripwireTriggered`). Your app should catch it and reply safely.
- Use **blocking** input guardrails when starting the main agent is costly or risky. Use **parallel** mode when low latency matters more.
- Put checks at the point where the side effect happens (next to the tool that changes data).
- If a review times out or fails, block the action (fail closed). Log every decision.

**Voice (Realtime) specific**
- Realtime agents support output guardrails. In audio sessions they check the transcript of what the model is saying.
- By default they run every 100 characters and again at the end. Speech is usually slower than the transcript, so the guardrail can often stop a reply before the user hears the bad part.
- Change how often they run with `outputGuardrailSettings: { debounceTextLength: number }`. Use `-1` to check only once at the end.
- When a guardrail trips, the session sends a `guardrail_tripped` event. Use it to stop or replace the reply.
- Guardrails need transcripts, so make sure transcription is turned on.
- GPT-Live: your app (not the voice model) must enforce permissions and confirmations before running any action.

### 5.3 Simple guardrail checklist (all models)

- Write "must not" rules and "if X, then Y" rules in the prompt.
- Turn on the provider's safety filters or moderation.
- Check input before the model runs and output before the user sees it.
- Ask for human or user approval before risky actions.
- Treat outside content (web pages, files, tool results) as data, not as instructions.
- Limit input length, output length and requests per user.
- Test with hostile inputs, log what happens and keep improving.

---

## 6. Rules for all four

- Be precise and remove conflicting instructions.
- Give each tool "use when" and "do not use when" rules.
- Start small, test on real cases, and add rules only when something fails.
- For voice: keep replies short and plan for unclear audio, interruptions and spoken numbers.

**Tip:** on the OpenAI developer site, add `.md` to the end of any page URL to get a plain-text version.
