// The lesson and quiz screen (SRS 3.9.3), as designed in ux/ui_ux_v4.html:
// the mascot with the agent's state (listening, thinking, speaking, right,
// try again, wrong), the example or question in large text (FR-013, FR-025),
// what the agent heard (FR-023), a type box for answers (FR-026), the big mic
// button that starts the lesson, the score (FR-031), the end message and any
// sticker the child earned in this session.

import { useEffect, useState, type FormEvent, type ReactNode } from "react";

import { api, currentProfile, type Mode, type Topic } from "../api";
import { StickerArt } from "../Art";
import { STICKERS, earnedStickers, treasureOpened, type StickerId } from "../game";
import { Feet, Icon, Mascot, StopIcon, type Look } from "../Mascot";
import { go } from "../router";
import { t } from "../text";
import { useLesson, type Result } from "../useLesson";

function useMinutesLeft(endsAt: number | null): number | null {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (endsAt === null) return;
    const id = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(id);
  }, [endsAt]);
  return endsAt === null ? null : Math.max(0, Math.ceil((endsAt - now) / 60_000));
}

/** The topics when the screen opens: the English name of the topic for the
 *  header chip, and the stickers the child had before this session. Not needed
 *  to run the lesson, so an error only leaves them out. */
function useTopicsAtStart(topicId: string): { title: string; before: Topic[] | null } {
  const [state, setState] = useState<{ title: string; before: Topic[] | null }>({ title: "", before: null });
  useEffect(() => {
    let alive = true;
    api.topics().then(
      (list) => alive && setState({
        title: list.topics.find((x) => x.id === topicId)?.title_en ?? "",
        before: list.topics,
      }),
      () => undefined,
    );
    return () => { alive = false; };
  }, [topicId]);
  return state;
}

/** Stickers earned in this session: loaded again when the end card shows. */
function useNewStickers(before: Topic[] | null, ended: boolean): StickerId[] {
  const [fresh, setFresh] = useState<StickerId[]>([]);
  useEffect(() => {
    if (!ended || before === null) return;
    let alive = true;
    const p = currentProfile();
    const opened = p ? treasureOpened(p.id) : false;
    const had = earnedStickers(before, opened);
    api.topics().then(
      (list) => {
        if (!alive) return;
        const now = earnedStickers(list.topics, opened);
        setFresh(STICKERS.filter((id) => now.has(id) && !had.has(id)));
      },
      () => undefined,
    );
    return () => { alive = false; };
  }, [ended, before]);
  return fresh;
}

const GAP = /_{2,}/;

/** The sentence of a question without the instruction before the colon. */
function gapSentence(question: string): string | null {
  if (!GAP.test(question)) return null;
  const i = question.lastIndexOf(":");
  return (i >= 0 && GAP.test(question.slice(i)) ? question.slice(i + 1) : question).trim();
}

/** English text where each gap ___ is a dashed blank, or is filled with a word. */
function withGap(text: string, fill?: string, fillClass = "hl"): ReactNode {
  const parts = text.split(GAP);
  return parts.map((part, i) => (
    <span key={i}>
      {part}
      {i < parts.length - 1 && (fill
        ? <span className={fillClass}>{fill}</span>
        : <span className="gap">{"​"}</span>)}
    </span>
  ));
}

export function Lesson({ topicId, mode }: { topicId: string; mode: Mode }) {
  const s = useLesson(topicId, mode);
  const [typed, setTyped] = useState("");
  const minutesLeft = useMinutesLeft(s.endsAt);
  const { title: topicTitle, before } = useTopicsAtStart(topicId);
  const live = s.phase === "live";
  const shownResult = s.result && ["right", "try_again", "wrong", "unclear"].includes(s.result.result)
    ? s.result : null;

  // Which mascot and status to show
  let look: Look;
  if (s.phase === "idle") look = "idle";
  else if (s.phase === "connecting") look = "connecting";
  else if (s.score) look = "score";
  else if (shownResult?.result === "right") look = "right";
  else if (shownResult?.result === "wrong") look = "wrong";
  // After a near miss the mascot waits for the next try: back to listening
  else if (shownResult && s.agentState !== "listening") look = "try_again";
  else if (s.agentState === "speaking" || s.agentState === "thinking" || s.agentState === "listening") {
    look = s.agentState;
  } else look = "connecting";

  const question = s.card?.type === "question" ? s.card : null;
  // A right or wrong result closes the question until the agent shows the next one
  const closed = shownResult?.result === "right" || shownResult?.result === "wrong";
  const statusText = shownResult?.result === "unclear" && look === "try_again" ? t.status.unclear : t.status[look];
  let subText = "";
  if (look === "idle") subText = t.earphones;
  else if (look === "listening") subText = question ? t.sayOrType : t.speakNow;
  else if (look === "thinking") subText = t.waitLittle;
  else if (look === "try_again") subText = t.sayOrType;

  const listeningMic = look === "idle" || s.agentState === "listening";
  const micClass = listeningMic ? "listening" : s.agentState === "speaking" ? "speaking" : "busy";
  const micIcon = listeningMic ? "mic" : s.agentState === "speaking" ? "waves" : "dots";

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!typed.trim()) return;
    void s.sendAnswer(typed);
    setTyped("");
  };

  const restart = async () => {
    await s.stop();
    void s.start();
  };

  // The quiz footprints: one per question
  const total = question?.total ?? s.score?.total ?? 0;
  const feet = Array.from({ length: total }, (_, i) =>
    s.score ? s.answers[i + 1] === true : s.answers[i + 1] !== undefined);

  const showEnd = s.score !== null || s.phase === "ended";
  const newStickers = useNewStickers(before, showEnd);

  return (
    <div className="lesson">
      <header className="lesson-top">
        <div className="wrap lesson-top-row">
          <div className="lesson-title">
            <span className="subject">{t.subject}</span>
            {topicTitle && <span className="chip en" lang="en">{topicTitle}</span>}
          </div>
          <div className="lesson-actions">
            {/* ISD-004: the teacher is an AI */}
            <span className="chip sky" title={t.aiNotice}><Icon name="chip" size={16} color="var(--sky-text)" />{t.aiTeacher}</span>
            {minutesLeft !== null && (
              <span className="chip"><Icon name="clock" size={16} />{t.timeLeft(minutesLeft)}</span>
            )}
            {live ? (
              <button className="pill-btn btn-press" onClick={() => void s.stop()}><StopIcon />{t.stop}</button>
            ) : (
              <button className="pill-btn btn-press" onClick={() => { void s.stop(); go("home"); }}>
                <Icon name="back" size={18} />{t.backHome}
              </button>
            )}
          </div>
        </div>
      </header>

      {showEnd ? (
        <EndCard
          look={s.score || s.endReason === "finished" ? "score" : "idle"}
          score={s.score}
          feet={feet}
          reason={s.endReason}
          ended={s.phase === "ended"}
          onRestart={() => void restart()}
          error={s.error}
          newStickers={newStickers}
        />
      ) : (
        <main className="wrap lesson-main">
          <section className="mascot-panel" aria-label={t.aiTeacher}>
            <Mascot look={look} />
            <p role="status" aria-live="polite" className="status-text">{statusText}</p>
            {subText && <p className="sub-text">{subText}</p>}
            {look === "idle" && <p className="sub-text small">{t.aiNotice}</p>}
          </section>

          <section className="lesson-work">
            {s.card && (
              <div className="work-top">
                {question ? <Feet filled={feet} total={question.total} /> : <span />}
                <span className="counter">
                  {s.card.type === "example" ? t.exampleOf(s.card.step, s.card.total)
                    : t.questionOf(s.card.number, s.card.total)}
                </span>
              </div>
            )}

            {s.audioBlocked && live && (
              <button className="btn primary big btn-press" onClick={() => void s.resumeAudio()}>
                <Icon name="speaker" />{t.tapToHear}
              </button>
            )}

            {s.card?.type === "example" && (
              <div className="lesson-card fade" key={`e${s.card.step}`}>
                <span className="card-label">{t.exampleLabel}</span>
                {/* The English example in large text while the agent says it (FR-013) */}
                <p className="en big-en example" lang="en">{s.card.text}</p>
              </div>
            )}

            {question && (
              <div className="lesson-card fade" key={`q${question.number}`}>
                <span className="card-label">{t.questionLabel}</span>
                <p className="en big-en" lang="en">{withGap(question.text)}</p>
              </div>
            )}

            {shownResult && <ResultCard result={shownResult} question={question?.text ?? ""} />}

            {live && s.heard && look !== "speaking" && (
              <div className="heard">
                <span className="card-label">{t.heard}</span>
                <span className="en heard-text" lang="en">{s.heard}</span>
              </div>
            )}

            {s.error && <p className="error" role="alert">{s.error}</p>}

            <div className="spacer" />

            <div className="answer-row">
              {/* FR-026: type the answer when a quiz question is on screen */}
              {live && question && !closed && (
                <form className="type-box" onSubmit={submit}>
                  <label htmlFor="answer" className="visually-hidden">{t.typeAnswer}</label>
                  <input id="answer" className="en" value={typed} onChange={(e) => setTyped(e.target.value)}
                         placeholder={t.typeAnswer} lang="en" autoCapitalize="off" autoComplete="off" maxLength={200} />
                  <button type="submit" className="send btn-press" aria-label={t.send}>
                    <Icon name="send" size={24} />
                  </button>
                </form>
              )}
              {s.phase === "idle" ? (
                <button className={`mic-btn btn-press ${micClass}`} aria-label={`${t.mic}: ${t.start}`}
                        onClick={() => void s.start()}>
                  <span className="a-pulse mic-ring" aria-hidden="true" />
                  <Icon name="mic" size={38} width={2.6} />
                </button>
              ) : (
                // While the lesson runs the mic is always on; this only shows the state
                <span className={`mic-btn ${micClass}`} aria-hidden="true">
                  {listeningMic && <span className="a-pulse mic-ring" />}
                  <Icon name={micIcon} size={38} width={micIcon === "dots" ? 4 : 2.6} />
                </span>
              )}
            </div>
          </section>
        </main>
      )}
    </div>
  );
}

function ResultCard({ result, question }: { result: Result; question: string }) {
  const sentence = gapSentence(question);
  if (result.result === "right") {
    const short = result.answer.trim().split(/\s+/).length <= 3;
    return (
      <div className="result-card right fade" role="status">
        <div className="result-head">
          <span className="result-icon"><Icon name="check" size={24} width={2.8} /></span>
          <p>{t.status.right}</p>
        </div>
        <p className="en result-en" lang="en">
          {sentence && short ? withGap(sentence, result.answer.trim()) : result.answer}
        </p>
      </div>
    );
  }
  if (result.result === "wrong") {
    const correct = result.correct_answer ?? "";
    const short = correct.split(/\s+/).length <= 3;
    return (
      <div className="result-card wrong fade" role="status">
        <div className="result-head">
          <span className="result-icon"><Icon name="book" size={24} width={2.8} /></span>
          <p>{t.status.wrong}</p>
        </div>
        <span className="card-label">{t.correctAnswer}</span>
        <p className="en result-en" lang="en">
          {sentence && short ? withGap(sentence, correct, "hl sky") : correct}
        </p>
        {result.explanation_si && <p className="result-si">{result.explanation_si}</p>}
      </div>
    );
  }
  // try_again and unclear
  return (
    <div className="result-card again fade" role="status">
      <div className="result-head">
        <span className="result-icon"><Icon name="bulb" size={24} width={2.8} /></span>
        <p>{result.result === "unclear" ? t.status.unclear : t.status.try_again}</p>
      </div>
      <p className="result-si">{result.result === "unclear" ? t.unclear : result.hint_si}</p>
    </div>
  );
}

function EndCard({ look, score, feet, reason, ended, onRestart, error, newStickers }: {
  look: Look;
  score: { right: number; total: number; percent: number } | null;
  feet: boolean[];
  reason: string | null;
  ended: boolean;
  onRestart: () => void;
  error: string;
  newStickers: StickerId[];
}) {
  const good = score ? score.percent >= 60 : true;
  const title = score || reason === "finished" ? t.status.score : t.sessionOver;
  let message = "";
  if (score) message = good ? t.scoreGood : t.scoreLow;
  else if (ended) message = t.ended[reason ?? "other"] ?? t.ended.other;

  const home = (primary: boolean, label: string) => (
    <button className={`btn ${primary ? "primary big" : "big"} btn-press`} onClick={() => go("home")}>
      {label}<Icon name="next" size={primary ? 24 : 20} />
    </button>
  );
  const again = (primary: boolean, label: string) => (
    <button className={`btn ${primary ? "primary big" : "big"} btn-press`} onClick={onRestart}>
      <Icon name="retry" size={primary ? 22 : 20} />{label}
    </button>
  );

  return (
    <main className="wrap end-main">
      <div className="end-card fade">
        <Mascot look={look} size={190} />
        <p role="status" aria-live="polite" className="end-title">{title}</p>
        {score && (
          <>
            <p className="en score-num">{score.right}<span> / {score.total}</span></p>
            <Feet filled={feet} total={score.total} />
          </>
        )}
        {message && <p className="end-text">{message}</p>}
        {newStickers.map((id) => (
          <div key={id} className="new-sticker fade" role="status">
            <div className="a-pop new-sticker-art"><StickerArt id={id} earned size={76} plain /></div>
            <div className="new-sticker-text">
              <span className="new-sticker-title">{t.newSticker}</span>
              <span>{t.stickers[id].name}: {t.stickers[id].got}</span>
            </div>
          </div>
        ))}
        {error && <p className="error" role="alert">{error}</p>}
        <div className="end-actions">
          {score && good && <>{home(true, t.nextLesson)}{again(false, t.practiseAgainShort)}</>}
          {score && !good && <>{again(true, t.practiseAgainShort)}{home(false, t.backHome)}</>}
          {!score && <>{home(true, t.backHome)}{reason !== "time_limit" && ended && again(false, t.startAgain)}</>}
        </div>
      </div>
    </main>
  );
}
