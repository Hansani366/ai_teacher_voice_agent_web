// Home (FR-008, FR-018, FR-037, FR-043), progress (FR-035, FR-036) and settings
// (FR-006, NFR-017 delete my data).

import { useEffect, useState } from "react";

import {
  ApiError, api, currentProfile, forgetProfile, loadProfiles, saveProfiles, setCurrentProfile,
  type Me, type TopicList,
} from "../api";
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

export function NavBar({ active }: { active: "home" | "progress" | "settings" }) {
  const items = [
    ["home", t.navHome],
    ["progress", t.navProgress],
    ["settings", t.navSettings],
  ] as const;
  return (
    <nav className="nav">
      {items.map(([key, label]) => (
        <a key={key} href={`#/${key}`} className={key === active ? "active" : ""}
           aria-current={key === active ? "page" : undefined}>{label}</a>
      ))}
    </nav>
  );
}

export function Home() {
  const me = useData<Me>(api.me);
  const list = useData<TopicList>(api.topics);
  const error = me.error || list.error;
  const noMinutes = me.data !== null && me.data.minutes_left_today < 1;
  const suggested = list.data?.topics.find((x) => x.id === list.data?.suggested_topic_id);

  return (
    <>
      <main className="page">
        {me.data && (
          <header className="hello">
            <h1>{t.hello(me.data.name.split(" ")[0])}</h1>
            <div className="chips">
              {me.data.streak_days > 0 && <span className="chip sun">{t.streak(me.data.streak_days)}</span>}
              <span className="chip sky">{t.minutesLeft(me.data.minutes_left_today)}</span>
            </div>
          </header>
        )}
        {error && <p className="error" role="alert">{error}</p>}
        {noMinutes && <p className="notice">{t.dailyLimit}</p>}
        {!me.data && !error && <p>{t.wait}</p>}

        {suggested && !noMinutes && (
          <button className="btn primary big continue btn-press" onClick={() => go(`lesson/${suggested.id}/lesson`)}>
            <span>{t.continue}</span>
            <small>{suggested.title_si}</small>
          </button>
        )}

        {list.data && (
          <section>
            <h2>{t.topics}</h2>
            {list.data.topics.length === 0 && <p>{t.noTopics}</p>}
            <ul className="topics">
              {list.data.topics.map((topic) => (
                <li key={topic.id} className="card">
                  <div className="topic-title">
                    <strong>{topic.title_si}</strong>
                    <span lang="en">{topic.title_en}</span>
                  </div>
                  <div className="row">
                    <button className="btn primary btn-press" disabled={noMinutes}
                            onClick={() => go(`lesson/${topic.id}/lesson`)}>{t.lesson}</button>
                    <button className="btn btn-press" disabled={noMinutes}
                            onClick={() => go(`lesson/${topic.id}/quiz`)}>{t.quiz}</button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
      <NavBar active="home" />
    </>
  );
}

export function Progress() {
  const list = useData<TopicList>(api.topics);
  return (
    <>
      <main className="page">
        <h1>{t.progressTitle}</h1>
        {list.error && <p className="error" role="alert">{list.error}</p>}
        {!list.data && !list.error && <p>{t.wait}</p>}
        <ul className="topics">
          {list.data?.topics.map((topic) => (
            <li key={topic.id} className={`card ${topic.practise_again ? "weak" : ""}`}>
              <div className="topic-title">
                <strong>{topic.title_si}</strong>
                <span lang="en">{topic.title_en}</span>
              </div>
              <p className="status">
                {topic.lesson_done ? t.lessonDone : topic.in_progress ? t.inProgress : t.notStarted}
                {" · "}
                {topic.best_score === null ? t.noScore : t.bestScore(topic.best_score)}
              </p>
              {topic.practise_again && (
                <button className="btn primary" onClick={() => go(`lesson/${topic.id}/lesson`)}>
                  {t.practiseAgain}
                </button>
              )}
            </li>
          ))}
        </ul>
      </main>
      <NavBar active="progress" />
    </>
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
    <>
      <main className="page">
        <h1>{t.navSettings}</h1>
        {me.error && <p className="error" role="alert">{me.error}</p>}

        <section className="card stack">
          <label>
            {t.changeGrade}
            <select value={shownGrade} onChange={(e) => { setGrade(Number(e.target.value)); setMessage(""); }}>
              {[6, 7, 8, 9, 10, 11].map((g) => <option key={g} value={g}>{t.gradeN(g)}</option>)}
            </select>
          </label>
          <button className="btn primary" disabled={busy || !me.data} onClick={saveGrade}>{t.save}</button>
          {message && <p className="ok" role="status">{message}</p>}
        </section>

        <section className="card stack">
          {loadProfiles().length > 1 && (
            <button className="btn" onClick={() => { setCurrentProfile(null); go("profiles"); }}>
              {t.switchProfile}
            </button>
          )}
          <button className="btn" onClick={logout}>{t.logout}</button>
        </section>

        {/* NFR-017 / ISD-010: the student or parent deletes all data at once */}
        <section className="card stack danger">
          <h2>{t.deleteTitle}</h2>
          <p>{t.deleteText}</p>
          {!confirmDelete ? (
            <button className="btn danger" onClick={() => setConfirmDelete(true)}>{t.deleteTitle}</button>
          ) : (
            <div className="row">
              <button className="btn danger" disabled={busy} onClick={deleteData}>{t.deleteConfirm}</button>
              <button className="btn" onClick={() => setConfirmDelete(false)}>{t.cancel}</button>
            </div>
          )}
        </section>
        {error && <p className="error" role="alert">{error}</p>}
      </main>
      <NavBar active="settings" />
    </>
  );
}
