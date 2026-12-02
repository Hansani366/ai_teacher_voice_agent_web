"""Check which Gemini Live options the configured model accepts.

Run where the Vertex service account key is (the server):
    docker exec hutch-ai-teacher-sinhala-agent uv run python -m ai_teacher_agent.check_live

It opens one short text-only session per option (a few tokens each) and prints
OK or FAILED. Turn on GEMINI_LANGUAGE, GEMINI_PROACTIVE_AUDIO or
GEMINI_AFFECTIVE_DIALOG only for options that print OK: an unsupported option
makes every session fail at connect. It checks approach A (VOICE_APPROACH=live)
only. No student audio is sent.
"""

import asyncio

from google import genai
from google.genai import types

from . import config


def _speech(language: str | None) -> types.SpeechConfig:
    return types.SpeechConfig(
        voice_config=types.VoiceConfig(
            prebuilt_voice_config=types.PrebuiltVoiceConfig(voice_name=config.LIVE_VOICE)),
        language_code=language,
    )


async def _check(label: str, language: str | None = config.LIVE_LANGUAGE, **options) -> bool:
    client = genai.Client(vertexai=True, project=config.GCP_PROJECT, location=config.GCP_LOCATION)
    live_config = types.LiveConnectConfig(response_modalities=["AUDIO"], speech_config=_speech(language),
                                          **options)
    try:
        async with client.aio.live.connect(model=config.LIVE_MODEL, config=live_config) as session:
            await session.send_client_content(
                turns=types.Content(role="user", parts=[types.Part(text="Say OK.")]),
                turn_complete=True,
            )
            async for message in session.receive():
                if message.server_content and message.server_content.turn_complete:
                    break
    except Exception as e:  # noqa: BLE001
        print(f"FAILED  {label}: {type(e).__name__}: {str(e)[:300]}")
        return False
    print(f"OK      {label}")
    return True


async def _main() -> None:
    print(f"Model {config.LIVE_MODEL}, voice {config.LIVE_VOICE}, language "
          f"{config.LIVE_LANGUAGE or '(auto)'} on Vertex ({config.GCP_PROJECT}, {config.GCP_LOCATION})")
    if not await _check("baseline (current settings)"):
        print("The baseline failed, so the results below mean nothing. Fix the credentials, "
              "GEMINI_LIVE_MODEL, GEMINI_VOICE or GEMINI_LANGUAGE first.")
        return
    if config.LIVE_LANGUAGE != "si-LK":
        await _check("GEMINI_LANGUAGE=si-LK", language="si-LK")
    await _check("GEMINI_PROACTIVE_AUDIO",
                 proactivity=types.ProactivityConfig(proactive_audio=True))
    await _check("GEMINI_AFFECTIVE_DIALOG", enable_affective_dialog=True)


if __name__ == "__main__":
    asyncio.run(asyncio.wait_for(_main(), timeout=120))
