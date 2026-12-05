// Home: the learning path map (FR-008, FR-018, FR-037, FR-043), progress
// (FR-035, FR-036), stickers, the treasure, settings (FR-006, NFR-017 delete
// my data) and about. Layout from ux/ui_ux_v4.html ("Web · Home: learning path
// map", "Web · Progress", "Web · Stickers", "Web · Treasure celebration",
// "Web · Settings", "Web · About"). The game rules are in game.ts.

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";

import {
  ApiError, api, currentProfile, forgetProfile, loadProfiles, saveProfiles, setCurrentProfile,
  type Me, type Topic, type TopicList,
} from "../api";
import { Chest, Coin, PlaceIcon, StickerArt } from "../Art";
import {
  COIN, STICKERS, earnedStickers, markTreasureOpened, pathOf, treasureOpened, type Path, type StopState,
} from "../game";
import { Feet, Icon, Mascot, type IconName } from "../Mascot";
import { PathMap } from "../PathMap";
import { go } from "../router";
import { errorText, t } from "../text";
import { setThemeChoice, themeChoice, type ThemeChoice } from "../theme";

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

const opened = () => {
  const p = currentProfile();
  return p ? treasureOpened(p.id) : false;
};

type Tab = "home" | "progress" | "stickers" | "settings";

const TABS: [Tab, string, IconName][] = [
  ["home", t.navHome, "map"],
  ["progress", t.navProgress, "chart"],
  ["stickers", t.navStickers, "star"],
  ["settings", t.navSettings, "sliders"],
];

/** Header, page and navigation shared by the student screens.
 *  The nav sits in the header on wide screens and at the bottom on phones. */
function AppShell({ active, children }: { active: Tab | null; children: ReactNode }) {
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

function CoinChip({ children, big = false }: { children: ReactNode; big?: boolean }) {
  return <span className="chip sun coin-chip"><Coin size={big ? 20 : 18} />{children}</span>;
}

// ---------- home: the learning path map ----------
export function Home() {
  const me = useData<Me>(api.me);
  const list = useData<TopicList>(api.topics);
  const [picked, setPicked] = useState<number | null>(null);
  const error = me.error || list.error;
  const noMinutes = me.data !== null && me.data.minutes_left_today < 1;
  const topics = list.data?.topics ?? [];
  const path = pathOf(topics);
  const isOpened = opened();
  // The stop the child is at is picked first; after the last stop, the treasure
  const selected = picked ?? path.here;

  return (
    <AppShell active="home">
      <section className="home-head">
        <div className="home-hello">
          {me.data && <h1 className="page-title">{t.hello(me.data.name.split(" ")[0])}</h1>}
          <p className="muted home-sub">{t.homeSub}</p>
        </div>
        {me.data && list.data && (
          <div className="chips">
            <CoinChip big><span>{t.coins(path.coins)}</span></CoinChip>
            <span className="chip leaf"><Icon name="map" size={16} />{t.stopsDone(path.doneCount, topics.length)}</span>
            <span className="chip sky"><Icon name="clock" size={16} />{t.minutesLeft(me.data.minutes_left_today)}</span>
            {/* FR-037: shown from the first day in a row */}
            {me.data.streak_days > 0 && <span className="chip sun">{t.streak(me.data.streak_days)}</span>}
          </div>
        )}
      </section>

      {error && <p className="error" role="alert">{error}</p>}
      {noMinutes && <p className="notice">{t.dailyLimit}</p>}
      {(!me.data || !list.data) && !error && <p>{t.wait}</p>}
      {list.data && topics.length === 0 && <p>{t.noTopics}</p>}

      {list.data && topics.length > 0 && (
        <>
          <PathMap path={path} selected={selected} onSelect={setPicked}
                   treasureReady={path.allDone} treasureOpened={isOpened} />
          <section className="card stop-card" aria-live="polite">
            {selected < topics.length
              ? <StopCard path={path} index={selected} noMinutes={noMinutes} />
              : <TreasureCard path={path} />}
          </section>
        </>
      )}
    </AppShell>
  );
}

function StopCard({ path, index, noMinutes }: { path: Path; index: number; noMinutes: boolean }) {
  const stop = path.stops[index];
  const topic = stop.topic;
  const place = t.places[index % t.places.length];
  const chip: Record<StopState, string> = { done: "leaf", here: "leaf", next: "" };
  let cta = t.startLesson;
  if (stop.state === "done") cta = t.playAgain;
  else if (topic.in_progress || path.doneCount > 0) cta = t.continueWalk;
  const prev = index > 0 ? t.places[(index - 1) % t.places.length] : "";

  return (
    <>
      <div className="stop-card-main">
        <span className="stop-card-art"><PlaceIcon place={index} size={56} /></span>
        <div className="stop-card-text">
          <span className="stop-card-kicker">{t.stopOf(index + 1, place)}</span>
          <h2>{topic.title_si}</h2>
          <span className="stop-card-en" lang="en">{topic.title_en}</span>
          <div className="chips">
            <span className={`chip ${chip[stop.state]}`}>{t.stopStatus[stop.state]}</span>
            <CoinChip>{stop.state === "done" ? t.coinsEarned(COIN) : t.coinsToEarn(COIN)}</CoinChip>
          </div>
        </div>
      </div>
      {stop.open ? (
        <div className="stop-card-btns">
          <button className="btn primary btn-press" disabled={noMinutes} onClick={() => go(`lesson/${topic.id}/lesson`)}>
            <Icon name="play" />{cta}
          </button>
          <button className="btn btn-press" disabled={noMinutes} onClick={() => go(`lesson/${topic.id}/quiz`)}>
            <Icon name="list" />{t.quiz}
          </button>
        </div>
      ) : (
        <p className="stop-card-note">{t.lockedText(prev)}</p>
      )}
    </>
  );
}

function TreasureCard({ path }: { path: Path }) {
  return (
    <>
      <div className="stop-card-main">
        <span className="stop-card-art sun"><Chest width={64} /></span>
        <div className="stop-card-text">
          <span className="stop-card-kicker">{t.endOfPath}</span>
          <h2>{t.bigTreasure}</h2>
          <div className="chips"><CoinChip>{t.coinsOf(path.coins, path.maxCoins)}</CoinChip></div>
        </div>
      </div>
      {path.allDone ? (
        <button className="btn gold btn-press" onClick={() => go("treasure")}>
          <Coin size={24} />{t.openTreasure}
        </button>
      ) : (
        <p className="stop-card-note">{t.treasureHint(path.stops.length, COIN)}</p>
      )}
    </>
  );
}

// ---------- the treasure celebration ----------
// Where each falling leaf, star, coin and square starts, copied from the design.
const FALL: [string, number, number, number][] = [
  ["leaf", 43, -5.69, 6.18], ["star", 8, -0.43, 6.61], ["coin", 48, -3.5, 7.73], ["square", 29, -0.22, 6.3],
  ["leaf", 10, -1.44, 6.65], ["star", 9, -4.96, 5.37], ["coin", 30, -3.78, 6.75], ["square", 9, -3.46, 6.19],
  ["leaf", 30, -0.28, 7.58], ["star", 39, -2.51, 6.62], ["coin", 75, -1.85, 7.45], ["square", 25, -0.62, 6.71],
  ["leaf", 26, -2.23, 6.64], ["star", 10, -3.39, 6.86], ["coin", 65, -4.08, 6.28], ["square", 42, -2.79, 7.77],
  ["leaf", 48, -1.8, 7.38], ["star", 91, -4.68, 5.25], ["coin", 40, -3.15, 7.63], ["square", 95, -2.69, 6.83],
  ["leaf", 11, -0.71, 6.25], ["star", 45, -0.91, 6.47],
];
const BURST: [number, number][] = [[-110, 0], [-60, 0.5], [0, 1], [60, 1.5], [110, 2], [-30, 1.2], [30, 0.3]];

function Falling({ kind }: { kind: string }) {
  if (kind === "coin") return <Coin size={22} />;
  if (kind === "leaf") return <svg width="16" height="24" viewBox="0 0 16 24"><path d="M8 0 C16 6 16 18 8 24 C0 18 0 6 8 0 Z" fill="var(--leaf)" /></svg>;
  if (kind === "star") return <svg width="20" height="20" viewBox="0 0 20 20"><path d="M10 0 L12.6 7.4 L20 10 L12.6 12.6 L10 20 L7.4 12.6 L0 10 L7.4 7.4 Z" fill="#F2B630" /></svg>;
  return <svg width="14" height="14" viewBox="0 0 14 14"><rect width="14" height="14" rx="3" fill="#F2B630" /></svg>;
}

export function Treasure() {
  const list = useData<TopicList>(api.topics);
  const topics = list.data?.topics ?? [];
  const path = pathOf(topics);
  const ready = list.data !== null && path.allDone;

  // Opening the treasure gives the Golden Elephant sticker
  useEffect(() => {
    const p = currentProfile();
    if (ready && p) markTreasureOpened(p.id);
  }, [ready]);

  useEffect(() => {
    // The treasure opens only at the end of the path
    if (list.data && !path.allDone) go("home", true);
  }, [list.data]);

  return (
    <AppShell active={null}>
      {list.error && <p className="error" role="alert">{list.error}</p>}
      {!ready && !list.error && <p>{t.wait}</p>}
      {ready && (
        <>
          <section className="win" aria-labelledby="win">
            <svg aria-hidden="true" className="a-rays win-rays" width="760" height="760" viewBox="-100 -100 200 200">
              {Array.from({ length: 12 }, (_, i) => {
                const a = (i * Math.PI) / 6, b = a + 0.16;
                return <path key={i} d={`M0 0 L${(100 * Math.cos(a)).toFixed(1)} ${(100 * Math.sin(a)).toFixed(1)} L${(100 * Math.cos(b)).toFixed(1)} ${(100 * Math.sin(b)).toFixed(1)} Z`} fill="var(--sun-bg)" />;
              })}
            </svg>
            {FALL.map(([kind, left, delay, duration], i) => (
              <span key={i} className="a-fall win-fall" aria-hidden="true"
                    style={{ left: `${left}%`, animationDelay: `${delay}s`, animationDuration: `${duration}s` }}>
                <Falling kind={kind} />
              </span>
            ))}
            <div className="win-art">
              <div className="a-dance win-mascot"><Mascot look="festive" size={290} /></div>
              <div className="win-chest">
                {BURST.map(([dx, delay], i) => (
                  <span key={i} className="a-burst win-coin" aria-hidden="true"
                        style={{ "--dx": `${dx}px`, animationDelay: `${delay}s` } as CSSProperties}>
                    <Coin size={26} />
                  </span>
                ))}
                <Chest width={170} open />
              </div>
            </div>
            <h1 id="win" role="status" className="win-title">{t.foundTreasure}</h1>
            <p className="win-text">{t.treasureText(topics.length)}</p>
          </section>

          <section className="reward-grid" aria-label={t.rewards}>
            <div className="card reward">
              <span className="reward-art"><Coin size={64} /></span>
              <div className="reward-text">
                <span className="reward-coins">{t.coins(path.coins)}</span>
                <span className="muted">{t.coinsFromEach(COIN)}</span>
              </div>
            </div>
            <div className="card reward">
              <span className="reward-art gold-ring"><Mascot look="logo" size={72} gold /></span>
              <div className="reward-text">
                <span className="reward-name">{t.goldenSticker}</span>
                <span className="muted">{t.goldenStickerText}</span>
              </div>
            </div>
          </section>

          <div className="win-btns">
            <button className="btn primary btn-press" onClick={() => go("home")}><Icon name="map" />{t.backToMap}</button>
            <button className="btn btn-press" onClick={() => go("stickers")}><Icon name="star" />{t.seeStickers}</button>
          </div>
        </>
      )}
    </AppShell>
  );
}

// ---------- progress ----------
const FEET = 5;

function TopicTitle({ topic }: { topic: Topic }) {
  return (
    <div className="topic-name">
      <h3>{topic.title_si}</h3>
      <span lang="en">{topic.title_en}</span>
    </div>
  );
}

/** Stickers the child has, in a small overlapping row, linking to the sticker page. */
function StickerSummary({ topics }: { topics: Topic[] }) {
  const earned = earnedStickers(topics, opened());
  if (earned.size === 0) return null;
  return (
    <a href="#/stickers" className="card sticker-summary">
      <div className="sticker-row">
        {STICKERS.filter((id) => earned.has(id)).slice(0, 3).map((id) => (
          <span key={id}><StickerArt id={id} earned size={64} /></span>
        ))}
      </div>
      <div className="sticker-summary-text">
        <span>{t.stickersCount(earned.size, STICKERS.length)}</span>
        <span className="ok">{t.seeStickers}</span>
      </div>
    </a>
  );
}

export function Progress() {
  const list = useData<TopicList>(api.topics);
  const topics = list.data?.topics ?? [];
  const path = pathOf(topics);
  const nothingYet = list.data !== null && !topics.some((x) => x.lesson_done || x.in_progress || x.best_score !== null);

  return (
    <AppShell active="progress">
      <h1 className="page-title">{t.progressTitle}</h1>
      {list.error && <p className="error" role="alert">{list.error}</p>}
      {!list.data && !list.error && <p>{t.wait}</p>}
      {topics.length > 0 && (
        <section className="section" aria-labelledby="tp">
          <h2 id="tp" className="section-title">{t.topics}</h2>
          <ul className="progress-list">
            {path.stops.map(({ topic, state }) => {
              // The best score as footprints out of five
              const filled = Math.round(((topic.best_score ?? 0) / 100) * FEET);
              return (
                <li key={topic.id} className="card progress-card">
                  <div className="topic-head">
                    <span className="topic-badge" aria-hidden="true"><Feet filled={[true]} total={1} size={24} /></span>
                    <div className="topic-head-text">
                      <TopicTitle topic={topic} />
                      <div className="chips">
                        {state === "done" && <span className="chip leaf"><Icon name="check" size={16} />{t.finished}</span>}
                        {state === "here" && <span className="chip sky"><Icon name="map" size={16} />{t.youAreHere}</span>}
                        {state === "next" && <span className="chip muted-chip">{t.notStarted}</span>}
                        {topic.best_score !== null
                          ? <span className="chip">{t.bestScore(topic.best_score)}</span>
                          : state === "next" && <span className="chip muted-chip">{t.noScore}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="progress-side">
                    <Feet filled={Array.from({ length: FEET }, (_, i) => i < filled)} total={FEET} size={24} />
                    {/* FR-036 */}
                    {topic.practise_again && (
                      <button className="btn small-btn btn-press" onClick={() => go(`lesson/${topic.id}/lesson`)}>
                        <Icon name="next" size={18} />{t.practiseAgain}
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      {nothingYet && (
        <section className="empty-card">
          <Mascot look="idle" size={140} />
          <p className="empty-title">{t.progressEmpty}</p>
          <p className="empty-text">{t.progressEmptyText}</p>
          <button className="btn primary btn-press" onClick={() => go("home")}><Icon name="map" />{t.goToMap}</button>
        </section>
      )}
      {list.data && <StickerSummary topics={topics} />}
    </AppShell>
  );
}

// ---------- stickers ----------
export function Stickers() {
  const list = useData<TopicList>(api.topics);
  const earned = list.data ? earnedStickers(list.data.topics, opened()) : new Set();

  return (
    <AppShell active="stickers">
      <section className="hello-card">
        <Mascot look="score" size={120} />
        <div className="hello-text">
          <h1 className="page-title">{t.stickersTitle}</h1>
          <p className="muted">{t.stickersText}</p>
        </div>
        {list.data && (
          <div className="sticker-count">
            <span className="en">{earned.size}<span> / {STICKERS.length}</span></span>
            <span>{t.collected}</span>
          </div>
        )}
      </section>
      {list.error && <p className="error" role="alert">{list.error}</p>}
      {!list.data && !list.error && <p>{t.wait}</p>}
      {list.data && (
        <ul className="sticker-grid" aria-label={t.stickerCollection}>
          {STICKERS.map((id) => {
            const has = earned.has(id);
            const s = t.stickers[id];
            return (
              <li key={id} className="card sticker-card">
                <StickerArt id={id} earned={has} />
                <span className="sticker-name">{s.name}</span>
                <span className="sticker-goal">{s.goal}</span>
                {has
                  ? <span className="chip leaf"><Icon name="check" size={16} />{t.earned}</span>
                  : <span className="chip muted-chip">{t.notYet}</span>}
              </li>
            );
          })}
        </ul>
      )}
    </AppShell>
  );
}

// ---------- settings ----------
export function Settings() {
  const me = useData<Me>(api.me);
  const [grade, setGrade] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [theme, setTheme] = useState<ThemeChoice>(themeChoice);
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

          {/* Light or dark for this device; "auto" follows the phone (theme.ts) */}
          <fieldset className="card stack theme-card">
            <legend className="card-title">{t.theme}</legend>
            <div className="theme-options">
              {([["auto", "device"], ["light", "sun"], ["dark", "moon"]] as [ThemeChoice, IconName][]).map(([key, icon]) => (
                <label key={key} className="theme-option">
                  <input type="radio" name="theme" value={key} className="visually-hidden" checked={theme === key}
                         onChange={() => { setTheme(key); setThemeChoice(key); }} />
                  <span><Icon name={icon} size={22} />{t.themes[key]}</span>
                </label>
              ))}
            </div>
            <p className="muted small theme-hint">{t.themeHint}</p>
          </fieldset>

          <a href="#/about" className="card link-card">
            <span className="link-card-label"><Mascot look="logo" size={44} />{t.aboutApp}</span>
            <Icon name="next" size={22} />
          </a>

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

// ---------- partners (settings and about) ----------
// The logos are in public/logos/. The partner sites are plain text, not links:
// a link from a children's app to a company's sales pages could count as
// advertising (ISD-024).
const PARTNERS: [string, string, string][] = [
  ["hutch", "Hutch", "hutch.lk"],
  ["cybergate", "Cybergate", "cybergate.lk"],
];

function PartnerCards() {
  return (
    <section className="partner-grid" aria-label={t.partners}>
      {PARTNERS.map(([key, name, site], i) => (
        <article key={key} className="card partner">
          <span className="partner-kicker">{i === 0 ? t.poweredBy : t.developedBy}</span>
          <div className="partner-logo">
            <img src={`/logos/${key}.png`} alt={name} className="partner-img" loading="lazy" />
          </div>
          <span className="partner-site en">{site}</span>
        </article>
      ))}
    </section>
  );
}

// ---------- about ----------

export function About() {
  return (
    <AppShell active={null}>
      <a href="#/settings" className="back-link"><Icon name="back" />{t.backToSettings}</a>
      <section className="hello-card about-hero">
        <Mascot look="connecting" size={140} />
        <div className="hello-text">
          <h1 className="page-title">{t.aboutTitle}</h1>
          <p className="about-text">{t.aboutText}</p>
          {/* ISD-004 */}
          <div><span className="chip sky"><Icon name="chip" size={16} color="var(--sky-text)" />{t.aliyaIsAi}</span></div>
        </div>
      </section>
      <PartnerCards />
    </AppShell>
  );
}
