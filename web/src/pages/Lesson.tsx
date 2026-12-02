// The lesson and quiz screen (SRS 3.9.3): big Start and Stop buttons at the
// bottom in thumb reach, the agent's listening or speaking state, the example
// or question in large text (FR-013, FR-025), what the agent heard (FR-023),
// a type box for answers (FR-026), the score (FR-031) and the end message.

import { useEffect, useState, type FormEvent } from "react";

import type { Mode } from "../api";
import { go } from "../router";
import { t } from "../text";
import { useLesson } from "../useLesson";

function stateText(agentState: string): string {
  if (agentState === "speaking") return t.speaking;
  if (agentState === "thinking") return t.thinking;
  if (agentState === "listening") return t.listening;
  return t.connecting;
}

function useMinutesLeft(endsAt: number | null): number | null {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (endsAt === null) return;
    const id = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(id);
  }, [endsAt]);
  return endsAt === null ? null : Math.max(0, Math.ceil((endsAt - now) / 60_000));
}

export function Lesson({ topicId, mode }: { topicId: string; mode: Mode }) {
  const s = useLesson(topicId, mode);
  const [typed, setTyped] = useState("");
  const minutesLeft = useMinutesLeft(s.endsAt);
  const live = s.phase === "live";

  const submit = (e: FormEvent) => {
    e.preventDefault();
    void s.sendAnswer(typed);
    setTyped("");
  };

  return (
    <div className="lesson">
      <header className="lesson-top">
        <button className="btn link" onClick={() => { void s.stop(); go("home"); }}>← {t.backHome}</button>
        <span>{mode === "quiz" ? t.quiz : t.lesson}</span>
        {minutesLeft !== null && <span className="muted">{t.timeLeft(minutesLeft)}</span>}
      </header>

      <main className="page lesson-body">
        <p className="notice small">{t.aiNotice}</p>

        {s.phase === "idle" && (
          <>
            <p className="lead">{t.tapStart}</p>
            <p className="muted">{t.earphones}</p>
          </>
        )}
        {s.phase === "connecting" && <p className="lead">{t.connecting}</p>}

        {live && (
          <div className={`agent-state ${s.agentState}`} role="status" aria-live="polite">
            <span className="dot" aria-hidden="true" />
            {stateText(s.agentState)}
          </div>
        )}

        {s.audioBlocked && live && (
          <button className="btn primary" onClick={() => void s.resumeAudio()}>🔊 {t.tapToHear}</button>
        )}

        {s.card && (
          <section className="screen-card">
            <small>
              {s.card.type === "example" ? t.example(s.card.step, s.card.total)
                : t.question(s.card.number, s.card.total)}
            </small>
            {/* English example or question in large text */}
            <p className="big-text" lang="en">{s.card.text}</p>
          </section>
        )}

        {s.result && <ResultView result={s.result.result} correct={s.result.correct_answer} />}

        {s.score && (
          <section className="score" role="status">
            <strong>{t.score(s.score.right, s.score.total)}</strong>
            <span>{s.score.percent}%</span>
            {s.score.percent < 60 && <p>{t.practiseAgain}</p>}
          </section>
        )}

        {live && s.heard && (
          <section className="heard">
            <small>{t.heard}</small>
            <p>{s.heard}</p>
          </section>
        )}

        {s.phase === "ended" && (
          <section className="ended" role="status">
            <p className="lead">{t.ended[s.endReason ?? "other"] ?? t.ended.other}</p>
            <button className="btn primary big" onClick={() => go("home")}>{t.backHome}</button>
          </section>
        )}

        {s.error && <p className="error" role="alert">{s.error}</p>}
      </main>

      <footer className="lesson-bottom">
        {/* FR-026: type the answer when a quiz question is on screen */}
        {live && s.card?.type === "question" && (
          <form className="type-box" onSubmit={submit}>
            <input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={t.typeAnswer}
                   lang="en" autoCapitalize="off" autoComplete="off" maxLength={200} />
            <button className="btn" disabled={!typed.trim()}>{t.send}</button>
          </form>
        )}
        {(s.phase === "idle" || s.phase === "connecting") && (
          <button className="btn primary huge" disabled={s.phase === "connecting"} onClick={() => void s.start()}>
            {s.phase === "connecting" ? t.connecting : `▶ ${t.start}`}
          </button>
        )}
        {live && (
          <button className="btn danger huge" onClick={() => void s.stop()}>■ {t.stop}</button>
        )}
      </footer>
    </div>
  );
}

function ResultView({ result, correct }: { result: string; correct: string | null }) {
  if (result === "right") return <p className="result right" role="status">✓ {t.right}</p>;
  if (result === "try_again") return <p className="result again" role="status">{t.tryAgain}</p>;
  if (result === "unclear") return <p className="result again" role="status">{t.unclear}</p>;
  if (result === "wrong") {
    return (
      <p className="result wrong" role="status">
        {t.correctAnswer} <strong lang="en">{correct}</strong>
      </p>
    );
  }
  return null;
}
