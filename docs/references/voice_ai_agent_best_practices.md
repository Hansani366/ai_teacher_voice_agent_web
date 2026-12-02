# Voice AI Agent Best Practices

These are the lessons we learned while building voice AI agents. Many of them come from the WebXPay project. See the WebxPay bug fix notes (`webxpay_bug_fixes.md` in the Internship repo, not copied here) for the real issues behind them.

## 1. Use the Model's Audio Features

Gemini 2.5 supports advanced audio dialog and generation. Two features are useful for voice agents:

- **Proactive audio:** You control when the model responds and in what contexts.
- **Affective dialog:** The model adapts its style and tone to match how the user speaks. The same words spoken in a different tone can lead to a very different conversation.

Reference: [Gemini Live API documentation](https://ai.google.dev/gemini-api/docs/live-api)

## 2. Start the Call Well

Give the agent a short prompt to open the call:

```python
initial_greeting_prompt = "introduce yourself"
```

**Important:** Use exactly `"introduce yourself"`. Do not change it. With the Google Gemini Live models, a longer or different opening prompt does not work. For example, "Greet the caller now with the exact Welcome Greeting" does not work. This is a Google model issue. Put the words of the greeting in the system prompt instead. Example: "When you are asked to introduce yourself at the start of the call, say exactly: ...".

## 3. Control the Call Flow

- **Use function calls to control the flow.** Do not rely on the system prompt alone.
- **Use guardrails to limit the agent.** Keep it within the topics it is allowed to handle.
- **Stay flexible.** The agent should follow the call flow when the flow is needed. But it should also respond to what the caller actually says. For example: if the caller says "I didn't ask you to end the call" the agent should say sorry and continue. It should not say it did not understand.

## 4. Transfer and End Calls Safely

- Always tell the caller before you transfer the call.
- Always confirm the caller has nothing more to ask before you end the call.
- If the caller says "No" to ending the call, do not end it.
- An explicit "goodbye" from the caller can end the call at once.

## 5. Handle Silence With a Watchdog

A silence watchdog is a timer that speaks when the caller is quiet for too long.

- If the caller is silent for more than about 5 seconds, ask something to bring them back to the call.
- **The watchdog must not take over the caller.** It should help the caller and not reset the conversation.
- If a question is waiting for an answer, repeat that question. Do not play the main menu.
- Give the caller more time for questions that need thought, such as dates or IDs. In WebXPay we moved the first step from 5 seconds to 8 seconds.
- Keep the wait times in environment variables. Then you can tune them without a new build.

## 6. Use the Knowledge Base Well

- **Offer information even when the caller does not ask.** Sometimes the caller needs it to move forward. Example: in WebXPay customer onboarding a new customer needs to know about the business before they take a subscription.
- **Answer general questions at any point in the call.** A general question should not count as off-topic.
- **Return to the flow after a side question.** The agent may ask "Is there anything else you would like to know?" If the caller says "No" the agent should continue the task it was doing before.
- **Wait for the lookup to finish.** Do not say "I don't have that information" while the knowledge base is still searching.
- **Keep collecting the required details.** A side question should not make the agent skip fields it needs. For example it still needs all the details to create a lead.

## 7. Handle Language Correctly

- Switch language in the middle of a call only if the caller's last turn was a full sentence in that language.
- Treat a Sinhala sentence with a few English words in it as Sinhala. Example: "මට ඔයාලගෙ company එක ගැන විස්තර ටිකක් දැනගන්න ඕන".
- Use Gemini to write the language scripts. Do not use Claude. If Claude was used for a script then update it later.

## 8. Design for the Ear

- **Control the pace.** Set the speaking speed of the agent so callers can follow it.
- **Think about auditory memory.** Callers cannot scroll back to hear a sentence again. Keep menus and answers short so they are easy to remember. This is a strong UX point.

## 9. Learn From Human Agents

**TODO:** Explore the methods that real human agents use. The job of an AI agent is to replace a human agent. So it should copy what good human agents do.
