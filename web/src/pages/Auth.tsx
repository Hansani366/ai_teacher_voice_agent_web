// Welcome, sign up, login, OTP and profile picker (FR-001 to FR-005, FR-007).

import { useState, type FormEvent } from "react";

import { ApiError, api, loadProfiles, saveProfiles, setCurrentProfile } from "../api";
import { Mascot } from "../Mascot";
import { go } from "../router";
import { errorText, t } from "../text";

const GRADES = [6, 7, 8, 9, 10, 11];

function useSubmit() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(errorText(e instanceof ApiError ? e.code : "other"));
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, run };
}

export function Welcome() {
  return (
    <main className="page center welcome">
      {/* Aliya waves hello */}
      <Mascot look="connecting" size={180} />
      <h1>{t.appName}</h1>
      <p className="lead">{t.tagline}</p>
      <p className="notice">{t.aiNotice}</p>
      <div className="stack">
        <button className="btn primary big btn-press" onClick={() => go("signup")}>{t.signup}</button>
        <button className="btn big btn-press" onClick={() => go("login")}>{t.login}</button>
      </div>
    </main>
  );
}

export function Signup({ onCodeSent }: { onCodeSent: (phone: string) => void }) {
  const [name, setName] = useState("");
  const [grade, setGrade] = useState(6);
  const [phone, setPhone] = useState("");
  // FR-003: the button stays off until the parent agrees. The backend checks it too.
  const [consent, setConsent] = useState(false);
  const { busy, error, run } = useSubmit();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    void run(async () => {
      await api.signup(name.trim(), grade, phone, consent);
      onCodeSent(phone);
      go("otp");
    });
  };

  return (
    <main className="page">
      <h1>{t.signup}</h1>
      <p className="notice">{t.parentStep}</p>
      <form className="stack" onSubmit={submit}>
        <label>
          {t.name}
          {/* ISD-002: only the name, the grade and the parent's number */}
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} required
                 autoComplete="given-name" />
        </label>
        <label>
          {t.grade}
          <select value={grade} onChange={(e) => setGrade(Number(e.target.value))}>
            {GRADES.map((g) => <option key={g} value={g}>{t.gradeN(g)}</option>)}
          </select>
        </label>
        <label>
          {t.parentPhone}
          <input value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="tel"
                 placeholder={t.phoneHint} required autoComplete="tel" />
        </label>
        <details className="privacy">
          <summary>{t.privacyTitle}</summary>
          <ul>{t.privacyLines.map((line) => <li key={line}>{line}</li>)}</ul>
        </details>
        <label className="check">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>{t.consent}</span>
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn primary big" disabled={busy || !consent}>
          {busy ? t.wait : t.sendCode}
        </button>
        <button type="button" className="btn link" onClick={() => history.back()}>{t.back}</button>
      </form>
    </main>
  );
}

export function Login({ onCodeSent }: { onCodeSent: (phone: string) => void }) {
  const [phone, setPhone] = useState("");
  const { busy, error, run } = useSubmit();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    void run(async () => {
      await api.login(phone);
      onCodeSent(phone);
      go("otp");
    });
  };

  return (
    <main className="page">
      <h1>{t.login}</h1>
      <form className="stack" onSubmit={submit}>
        <label>
          {t.parentPhone}
          <input value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="tel"
                 placeholder={t.phoneHint} required autoComplete="tel" />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn primary big" disabled={busy}>{busy ? t.wait : t.sendCode}</button>
        <button type="button" className="btn link" onClick={() => history.back()}>{t.back}</button>
      </form>
    </main>
  );
}

export function Otp({ phone }: { phone: string }) {
  const [code, setCode] = useState("");
  const { busy, error, run } = useSubmit();

  if (!phone) {
    go("", true);
    return null;
  }

  const submit = (e: FormEvent) => {
    e.preventDefault();
    void run(async () => {
      const { students } = await api.verify(phone, code.trim());
      // Keep profiles of other parent numbers that are already on this device
      const ids = new Set(students.map((s) => s.id));
      saveProfiles([...loadProfiles().filter((p) => !ids.has(p.id)), ...students]);
      if (students.length === 1) {
        setCurrentProfile(students[0].id);
        go("home", true);
      } else {
        go("profiles", true);
      }
    });
  };

  return (
    <main className="page">
      <h1>{t.otpTitle}</h1>
      <p>{t.otpSentTo(phone)}</p>
      <form className="stack" onSubmit={submit}>
        <label>
          {t.otpLabel}
          <input className="otp" value={code} onChange={(e) => setCode(e.target.value)}
                 inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*" minLength={4}
                 maxLength={8} required />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn primary big" disabled={busy}>{busy ? t.wait : t.confirm}</button>
        <button type="button" className="btn link" onClick={() => history.back()}>{t.back}</button>
      </form>
    </main>
  );
}

export function Profiles() {
  const profiles = loadProfiles();
  if (profiles.length === 0) {
    go("", true);
    return null;
  }
  return (
    <main className="page">
      <h1>{t.pickProfile}</h1>
      <div className="stack">
        {profiles.map((p) => (
          <button key={p.id} className="btn big profile"
                  onClick={() => { setCurrentProfile(p.id); go("home", true); }}>
            <span>{p.name}</span>
            <small>{t.gradeN(p.grade)}</small>
          </button>
        ))}
        {/* FR-007: up to three students for one parent number (the backend checks it) */}
        <button className="btn link" onClick={() => go("signup")}>{t.addChild}</button>
      </div>
    </main>
  );
}
