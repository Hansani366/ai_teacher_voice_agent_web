// REST calls to the backend (/api, see backend/src/ai_teacher_api/routes/student.py)
// and the student profiles saved on this device.

import { forgetTreasure } from "./game";

export interface Profile {
  id: number;
  name: string;
  grade: number;
  token: string;
}

export interface Me {
  id: number;
  name: string;
  grade: number;
  streak_days: number;
  minutes_left_today: number;
}

export interface Topic {
  id: string;
  title_si: string;
  title_en: string;
  lesson_done: boolean;
  best_score: number | null;
  practise_again: boolean;
  in_progress: boolean;
  /** Started at least twice in the same mode (the "Keep going" sticker) */
  repeated: boolean;
}

export interface TopicList {
  topics: Topic[];
  suggested_topic_id: string | null;
}

export interface SessionStart {
  session_id: number;
  livekit_url: string;
  token: string;
  room: string;
  max_minutes: number;
}

export type Mode = "lesson" | "quiz";

/** An API error. `code` is the backend's detail code, such as "otp_wrong". */
export class ApiError extends Error {
  constructor(public code: string, public status: number) {
    super(code);
  }
}

// ---------- profiles on this device (FR-005: the token lasts 30 days) ----------
const PROFILES_KEY = "ai_teacher.profiles";
const CURRENT_KEY = "ai_teacher.current";

export function loadProfiles(): Profile[] {
  try {
    return JSON.parse(localStorage.getItem(PROFILES_KEY) ?? "[]") as Profile[];
  } catch {
    return [];
  }
}

export function saveProfiles(profiles: Profile[]): void {
  localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
}

export function currentProfile(): Profile | null {
  const id = Number(localStorage.getItem(CURRENT_KEY));
  return loadProfiles().find((p) => p.id === id) ?? null;
}

export function setCurrentProfile(id: number | null): void {
  if (id === null) localStorage.removeItem(CURRENT_KEY);
  else localStorage.setItem(CURRENT_KEY, String(id));
}

/** Remove one profile from this device (log out or after its data is deleted). */
export function forgetProfile(id: number): void {
  saveProfiles(loadProfiles().filter((p) => p.id !== id));
  forgetTreasure(id);
  if (currentProfile() === null) setCurrentProfile(null);
}

// ---------- requests ----------
async function request<T>(method: string, path: string, body?: unknown, auth = true): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth) {
    const profile = currentProfile();
    if (!profile) throw new ApiError("not_logged_in", 401);
    headers.Authorization = `Bearer ${profile.token}`;
  }
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("network", 0);
  }
  if (!res.ok) {
    let code = "other";
    try {
      const data = await res.json();
      // Validation errors (422) have a list as detail: show the general message
      if (typeof data.detail === "string") code = data.detail;
    } catch {
      /* not JSON */
    }
    throw new ApiError(code, res.status);
  }
  return (await res.json()) as T;
}

export const api = {
  signup: (name: string, grade: number, parent_phone: string, consent: boolean) =>
    request<{ sent: boolean }>("POST", "/auth/signup", { name, grade, parent_phone, consent }, false),
  login: (parent_phone: string) =>
    request<{ sent: boolean }>("POST", "/auth/login", { parent_phone }, false),
  verify: (parent_phone: string, code: string) =>
    request<{ students: Profile[] }>("POST", "/auth/verify", { parent_phone, code }, false),
  me: () => request<Me>("GET", "/me"),
  changeGrade: (grade: number) => request<Me>("PATCH", "/me", { grade }),
  deleteMe: () => request<{ deleted: boolean }>("DELETE", "/me"),
  topics: () => request<TopicList>("GET", "/topics"),
  startSession: (topic_id: string, mode: Mode) =>
    request<SessionStart>("POST", "/sessions", { topic_id, mode }),
};
