// One voice session with the AI Teacher agent over LiveKit.
//
// What the agent sends (agent/src/ai_teacher_agent/agent.py and LiveKit Agents 1.9):
// - text stream "lesson.screen": JSON {type: example | question | result | score | ended}
// - text stream "lk.transcription": what was said. A stream whose
//   "lk.transcribed_track_id" is our own microphone track is what the agent heard
//   from the student (FR-023). The agent's own speech is not shown.
// - participant attribute "lk.agent.state": initializing | idle | listening | thinking | speaking
// What we send: typed answers as text on topic "lk.chat" (FR-026).

import { useCallback, useEffect, useRef, useState } from "react";
import { ParticipantKind, Room, RoomEvent, Track, type Participant } from "livekit-client";

import { ApiError, api, type Mode } from "./api";
import { errorText, t } from "./text";

export type Phase = "idle" | "connecting" | "live" | "ended";

export type Card =
  | { type: "example"; text: string; step: number; total: number }
  | { type: "question"; text: string; number: number; total: number };

export interface Result {
  result: string;
  answer: string;
  correct_answer: string | null;
  hint_si?: string | null;
  explanation_si?: string | null;
}

export interface Score {
  right: number;
  total: number;
  percent: number;
}

type ScreenMessage =
  | (Card & Record<string, unknown>)
  | ({ type: "result" } & Result)
  | ({ type: "score" } & Score)
  | { type: "ended"; reason: string };

const SCREEN_TOPIC = "lesson.screen";
const CHAT_TOPIC = "lk.chat";
const TRANSCRIPTION_TOPIC = "lk.transcription";
const AGENT_STATE = "lk.agent.state";

export function useLesson(topicId: string, mode: Mode) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [agentState, setAgentState] = useState("");
  const [card, setCard] = useState<Card | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [score, setScore] = useState<Score | null>(null);
  // The final result of each quiz question by number: true = right, false = wrong
  const [answers, setAnswers] = useState<Record<number, boolean>>({});
  const questionRef = useRef(0);
  const [heard, setHeard] = useState("");
  const [endReason, setEndReason] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [endsAt, setEndsAt] = useState<number | null>(null);
  // iOS Safari may block audio until the student taps again
  const [audioBlocked, setAudioBlocked] = useState(false);
  const roomRef = useRef<Room | null>(null);

  const onScreen = useCallback((msg: ScreenMessage) => {
    switch (msg.type) {
      case "example":
        setCard({ type: "example", text: msg.text, step: msg.step, total: msg.total });
        setResult(null);
        break;
      case "question":
        setCard({ type: "question", text: msg.text, number: msg.number, total: msg.total });
        questionRef.current = msg.number;
        setResult(null);
        setHeard("");
        break;
      case "result": {
        setResult({
          result: msg.result, answer: msg.answer, correct_answer: msg.correct_answer,
          hint_si: msg.hint_si, explanation_si: msg.explanation_si,
        });
        const n = questionRef.current;
        if (n && (msg.result === "right" || msg.result === "wrong")) {
          setAnswers((a) => ({ ...a, [n]: msg.result === "right" }));
        }
        break;
      }
      case "score":
        setScore({ right: msg.right, total: msg.total, percent: msg.percent });
        break;
      case "ended":
        setEndReason(msg.reason);
        break;
    }
  }, []);

  const start = useCallback(async () => {
    if (roomRef.current) return;
    setPhase("connecting");
    setError("");
    setCard(null);
    setResult(null);
    setScore(null);
    setAnswers({});
    questionRef.current = 0;
    setHeard("");
    setEndReason(null);

    let session;
    try {
      session = await api.startSession(topicId, mode);
    } catch (e) {
      setError(errorText(e instanceof ApiError ? e.code : "other"));
      setPhase("idle");
      return;
    }

    const room = new Room({
      audioCaptureDefaults: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    });
    roomRef.current = room;

    const watchAgent = (p: Participant) => {
      if (p.kind === ParticipantKind.AGENT) setAgentState(p.attributes[AGENT_STATE] ?? "");
    };

    room.registerTextStreamHandler(SCREEN_TOPIC, async (reader) => {
      try {
        onScreen(JSON.parse(await reader.readAll()) as ScreenMessage);
      } catch {
        /* ignore a broken message */
      }
    });
    room.registerTextStreamHandler(TRANSCRIPTION_TOPIC, async (reader) => {
      const trackId = reader.info.attributes?.["lk.transcribed_track_id"];
      if (!trackId || !room.localParticipant.trackPublications.has(trackId)) return;
      let text = "";
      for await (const chunk of reader) {
        text += chunk;
        setHeard(text);
      }
    });
    room
      .on(RoomEvent.TrackSubscribed, (track) => {
        if (track.kind === Track.Kind.Audio) document.body.appendChild(track.attach());
      })
      .on(RoomEvent.TrackUnsubscribed, (track) => {
        track.detach().forEach((el) => el.remove());
      })
      .on(RoomEvent.ParticipantConnected, watchAgent)
      .on(RoomEvent.ParticipantAttributesChanged, (_changed, p) => watchAgent(p))
      .on(RoomEvent.AudioPlaybackStatusChanged, () => setAudioBlocked(!room.canPlaybackAudio))
      .on(RoomEvent.Disconnected, () => {
        roomRef.current = null;
        setAgentState("");
        setEndsAt(null);
        setPhase("ended");
      });

    try {
      await room.connect(session.livekit_url, session.token);
      room.remoteParticipants.forEach(watchAgent);
      await room.startAudio().catch(() => setAudioBlocked(true));
      await room.localParticipant.setMicrophoneEnabled(true);
    } catch (e) {
      const denied = e instanceof Error && (e.name === "NotAllowedError" || e.name === "SecurityError");
      setError(denied ? t.micDenied : t.connectFailed);
      roomRef.current = null;
      await room.disconnect();
      setPhase("idle");
      return;
    }
    setEndsAt(Date.now() + session.max_minutes * 60_000);
    setPhase("live");
  }, [topicId, mode, onScreen]);

  /** The student taps Stop. The agent saves the minutes when the student leaves. */
  const stop = useCallback(async () => {
    await roomRef.current?.disconnect();
  }, []);

  /** A typed quiz answer (FR-026). */
  const sendAnswer = useCallback(async (text: string) => {
    const room = roomRef.current;
    const answer = text.trim();
    if (!room || !answer) return;
    await room.localParticipant.sendText(answer, { topic: CHAT_TOPIC });
    setHeard(answer);
  }, []);

  const resumeAudio = useCallback(async () => {
    await roomRef.current?.startAudio();
    setAudioBlocked(false);
  }, []);

  // Leave the room when the page closes or the student goes back
  useEffect(() => () => void roomRef.current?.disconnect(), []);

  return {
    phase, agentState, card, result, score, answers, heard, endReason, error, endsAt, audioBlocked,
    start, stop, sendAnswer, resumeAudio,
  };
}
