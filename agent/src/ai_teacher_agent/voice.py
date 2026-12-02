"""The voice approach, in one module (NFR-021).

VOICE_APPROACH=live      A. Gemini Live hears the student and speaks the reply.
VOICE_APPROACH=pipeline  B. Google STT, then a Gemini text model, then Google TTS.

Both use the same Vertex AI service account. The rest of the agent does not
know which approach runs: it only passes these options to AgentSession.
There is no turn detector model: the LiveKit multilingual turn detector does
not support Sinhala. Live uses Gemini's own turn detection; the pipeline uses
Silero VAD and the STT endpointing.
"""

from livekit.plugins import google

from . import config


def session_models() -> dict:
    if config.VOICE_APPROACH == "live":
        return {"llm": google.realtime.RealtimeModel(
            model=config.LIVE_MODEL,
            voice=config.LIVE_VOICE,
            temperature=config.LLM_TEMPERATURE,
            vertexai=True,
            project=config.GCP_PROJECT,
            location=config.GCP_LOCATION,
            **({"language": config.LIVE_LANGUAGE} if config.LIVE_LANGUAGE else {}),
            # Pass these only when on: some models refuse the fields even when false
            **({"proactivity": True} if config.LIVE_PROACTIVE_AUDIO else {}),
            **({"enable_affective_dialog": True} if config.LIVE_AFFECTIVE_DIALOG else {}),
        )}
    if config.VOICE_APPROACH == "pipeline":
        return {
            "stt": google.STT(
                model=config.STT_MODEL,
                languages=config.STT_LANGUAGES,
                location=config.STT_LOCATION,
                project=config.GCP_PROJECT,
            ),
            "llm": google.LLM(
                model=config.PIPELINE_LLM_MODEL,
                vertexai=True,
                project=config.GCP_PROJECT,
                location=config.GCP_LOCATION,
                temperature=config.LLM_TEMPERATURE,
            ),
            "tts": google.TTS(
                model_name=config.TTS_MODEL,
                language=config.TTS_LANGUAGE,
                voice_name=config.TTS_VOICE,
                speaking_rate=config.TTS_SPEAKING_RATE,
            ),
        }
    raise ValueError(f"VOICE_APPROACH must be 'live' or 'pipeline', not {config.VOICE_APPROACH!r}")
