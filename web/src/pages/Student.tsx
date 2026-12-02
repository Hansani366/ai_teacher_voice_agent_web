// Home (FR-008, FR-018, FR-037, FR-043), progress (FR-035, FR-036) and settings
// (FR-006, NFR-017 delete my data). Layout from ux/ui_ux_v3.html ("Web · Home",
// "Web · My progress", "Web · Settings").

import { useEffect, useState, type ReactNode } from "react";

import {
  ApiError, api, currentProfile, forgetProfile, loadProfiles, saveProfiles, setCurrentProfile,
  type Me, type Topic, type TopicList,
} from "../api";
import { Feet, Icon, Mascot, type IconName } from "../Mascot";
import { go } from "../router";
import { errorText, t } from "../text";

/** Load data for the current student. A 401 sends the student back to log in. */
function useData<T>(load: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let alive = true;
    load().then(
      (d) => alive && setData(d),
      (e) => {
        if (!alive) return;
        if (e instanceof ApiError && e.status === 401) {
          const p = currentProfile();
          if (p) forgetProfile(p.id);
          go(loadProfiles().length ? "profiles" : "", true);
          return;
        }
        setError(errorText(e instanceof ApiError ? e.code : "other"));
      },
    );
    return () => { alive = false; };
  }, deps);
  return { data, error };
}

type Tab = "home" | "progress" | "settings";

const TABS: [Tab, string, IconName][] = [
  ["home", t.navHome, "home"],
  ["progress", t.navProgress, "chart"],
  ["settings", t.navSettings, "sliders"],
];

/** Header, page and navigation shared by the three student screens.
 *  The nav sits in the header on wide screens and at the bottom on phones. */
function AppShell({ active, children }: { active: Tab; children: ReactNode }) {
  const links = (cls: string, size: number) =>
    TABS.map(([key, label, icon]) => (
      <a key={key} href={`#/${key}`} className={cls}
         aria-current={key === active ? "page" : undefined}>
        <Icon name={icon} size={size} />{label}
      </a>
    ));
  return (
    <div className="shell">
      <header className="shell-top">
        <div className="wrap shell-top-row">
          <div className="brand">
            <Mascot look="logo" size={44} />
            <span>{t.subject}</span>
          </div>
          <nav className="topnav" aria-label={t.navHome}>{links("navlink", 20)}</nav>
          {/* ISD-004: the teacher is an AI */}
          <span className="chip sky" title={t.aiNotice}>
            <Icon name="chip" size={16} color="var(--sky-text)" />{t.aiTeacher}
          </span>
        </div>
      </header>
      <main className="wrap shell-main">{children}</main>
      <nav className="botnav" aria-label={t.navHome}>{links("botlink", 22)}</nav>
    </div>
  );
}

/** Footprint icon in a soft green tile, in front of each topic. */
function TopicBadge() {
  return (
    <span className="topic-badge" aria-hidden="true">
      <Feet filled={[true]} total={1} size={24} />
    </span>
  );
}

function statusChip(topic: Topic) {
  if (topic.lesson_done) return <span className="chip leaf">{t.lessonDone}</span>;
  if (topic.in_progress) return <span className="chip sky">{t.inProgress}</span>;
  return <span className="chip">{t.notStarted}</span>;
}

function TopicTitle({ topic, as: H }: { topic: Topic; as: "h2" | "h3" }) {
  return (
    <div className="topic-name">
      <H>{topic.title_si}</H>
      <span lang="en">{topic.title_en}</span>
    </div>
  );
}

export function Home() {
  const me = useData<Me>(api.me);
  const list = useData<TopicList>(api.topics);
  const error = me.error || list.error;
  const noMinutes = me.data !== null && me.data.minutes_left_today < 1;
  const suggested = list.data?.topics.find((x) => x.id === list.data?.suggested_topic_id);

  return (
    <AppShell active="home">
      {(me.data || (suggested && !noMinutes)) && (
        <section className="hero">
          {me.data && (
            <div className="hello-card">
              <Mascot look="connecting" size={140} />
              <div className="hello-text">
                <h1 className="page-title">{t.hello(me.data.name.split(" ")[0])}</h1>
                <div className="chips">
                  <span className="chip sky"><Icon name="clock" size={16} />{t.minutesLeft(me.data.minutes_left_today)}</span>
                  {me.data.streak_days > 0 && <span className="chip sun">{t.streak(me.data.streak_days)}</span>}
                </div>
              </div>
            </div>
          )}
          {suggested && !noMinutes && (
            <div className="continue-card">
              <div className="continue-text">
                <span>{t.continueHint}</span>
                <p>{suggested.title_si}</p>
              </div>
              <button className="btn continue-btn btn-press" onClick={() => go(`lesson/${suggested.id}/lesson`)}>
                <Icon name="play" size={22} />{t.continue}
              </button>
            </div>
          )}
        </section>
      )}
      {error && <p className="error" role="alert">{error}</p>}
      {noMinutes && <p className="notice">{t.dailyLimit}</p>}
      {!me.data && !error && <p>{t.wait}</p>}

      {list.data && (
        <section className="section" aria-labelledby="topics">
          <h2 id="topics" className="section-title">{t.topics}</h2>
          {list.data.topics.length === 0 && <p>{t.noTopics}</p>}
          <ul className="topic-grid">
            {list.data.topics.map((topic) => (
              <li key={topic.id} className="card topic-card">
                <div className="topic-head">
                  <TopicBadge />
                  <div className="topic-head-text">
                    <TopicTitle topic={topic} as="h3" />
                    <div className="chips">{statusChip(topic)}</div>
                  </div>
                </div>
                <div className="two-btns">
                  <button className="btn primary btn-press" disabled={noMinutes}
                          onClick={() => go(`lesson/${topic.id}/lesson`)}>
                    <Icon name="play" />{t.lesson}
                  </button>
                  <button className="btn btn-press" disabled={noMinutes}
                          onClick={() => go(`lesson/${topic.id}/quiz`)}>
                    <Icon name="list" />{t.quiz}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </AppShell>
  );
}

const FEET = 5;

export function Progress() {
  const list = useData<TopicList>(api.topics);
  const topics = list.data?.topics ?? [];
  const nothingYet = list.data !== null && !topics.some((x) => x.lesson_done || x.in_progress || x.best_score !== null);
  const first = topics.find((x) => x.id === list.data?.suggested_topic_id) ?? topics[0];

  return (
    <AppShell active="progress">
      <h1 className="page-title">{t.progressTitle}</h1>
      {list.error && <p className="error" role="alert">{list.error}</p>}
      {!list.data && !list.error && <p>{t.wait}</p>}
      {topics.length > 0 && (
        <ul className="progress-list">
          {topics.map((topic) => {
            // The best score as footprints out of five
            const filled = Math.round(((topic.best_score ?? 0) / 100) * FEET);
            return (
              <li key={topic.id} className={`card progress-card ${topic.practise_again ? "weak" : ""}`}>
                <div className="topic-head">
                  <TopicBadge />
                  <div className="topic-head-text">
                    <TopicTitle topic={topic} as="h2" />
                    <div className="chips">
                      {statusChip(topic)}
                      <span className={`chip ${topic.best_score === null ? "" : "leaf"}`}>
                        {topic.best_score === null ? t.noScore : t.bestScore(topic.best_score)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="progress-side">
                  <Feet filled={Array.from({ length: FEET }, (_, i) => i < filled)} total={FEET} size={24} />
                  {topic.practise_again && (
                    <button className="btn primary btn-press" onClick={() => go(`lesson/${topic.id}/lesson`)}>
                      {t.practiseAgain}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {nothingYet && (
        <section className="empty-card">
          <Mascot look="idle" size={150} />
          <p className="empty-title">{t.progressEmpty}</p>
          <p className="empty-text">{t.progressEmptyText}</p>
          {first && (
            <button className="btn primary btn-press" onClick={() => go(`lesson/${first.id}/lesson`)}>
              <Icon name="play" />{t.startLesson}
            </button>
          )}
        </section>
      )}
    </AppShell>
  );
}

export function Settings() {
  const me = useData<Me>(api.me);
  const [grade, setGrade] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const shownGrade = grade ?? me.data?.grade ?? 6;

  const saveGrade = async () => {
    setBusy(true);
    setError("");
    try {
      const updated = await api.changeGrade(shownGrade);
      // Keep the grade on the profile picker in step
      saveProfiles(loadProfiles().map((p) => (p.id === updated.id ? { ...p, grade: updated.grade } : p)));
      setMessage(t.saved);
    } catch (e) {
      setError(errorText(e instanceof ApiError ? e.code : "other"));
    } finally {
      setBusy(false);
    }
  };

  const deleteData = async () => {
    setBusy(true);
    setError("");
    try {
      await api.deleteMe();
      const p = currentProfile();
      if (p) forgetProfile(p.id);
      alert(t.deleted);
      go(loadProfiles().length ? "profiles" : "", true);
    } catch (e) {
      setError(errorText(e instanceof ApiError ? e.code : "other"));
      setBusy(false);
    }
  };

  const logout = () => {
    const p = currentProfile();
    if (p) forgetProfile(p.id);
    go(loadProfiles().length ? "profiles" : "", true);
  };

  return (
    <AppShell active="settings">
      <h1 className="page-title">{t.navSettings}</h1>
      {me.error && <p className="error" role="alert">{me.error}</p>}

      <div className="settings-cols">
        <div className="settings-col">
          <section className="card stack">
            <label htmlFor="grade" className="card-title">{t.changeGrade}</label>
            <select id="grade" className="grade-select" value={shownGrade}
                    onChange={(e) => { setGrade(Number(e.target.value)); setMessage(""); }}>
              {[6, 7, 8, 9, 10, 11].map((g) => <option key={g} value={g}>{t.gradeN(g)}</option>)}
            </select>
            <div className="save-row">
              <button className="btn primary btn-press" disabled={busy || !me.data} onClick={saveGrade}>{t.save}</button>
              {message && <span className="ok fade" role="status"><Icon name="check" />{message}</span>}
            </div>
          </section>

          <section className="card stack">
            {loadProfiles().length > 1 && (
              <button className="btn btn-press" onClick={() => { setCurrentProfile(null); go("profiles"); }}>
                <Icon name="users" />{t.switchProfile}
              </button>
            )}
            <button className="btn btn-press" onClick={logout}><Icon name="logout" />{t.logout}</button>
          </section>
        </div>

        {/* NFR-017 / ISD-010: the student or parent deletes all data at once */}
        <section className="danger-card" aria-labelledby="del">
          <h2 id="del"><Icon name="trash" size={22} />{t.deleteTitle}</h2>
          <p>{t.deleteText}</p>
          {!confirmDelete ? (
            <button className="btn danger btn-press" onClick={() => setConfirmDelete(true)}>
              <Icon name="trash" />{t.deleteTitle}
            </button>
          ) : (
            <div className="confirm fade">
              <p role="status">{t.deleteSure}</p>
              <div className="confirm-btns">
                <button className="btn btn-press" onClick={() => setConfirmDelete(false)}>{t.keepData}</button>
                <button className="btn danger btn-press" disabled={busy} onClick={deleteData}>{t.deleteConfirm}</button>
              </div>
            </div>
          )}
        </section>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
    </AppShell>
  );
}
