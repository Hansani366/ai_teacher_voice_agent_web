// The game rules of the v4 design (ux/ui_ux_v4.html): the learning path map,
// coins, the treasure and the stickers. Everything comes from the topic list
// the API already returns (lesson_done, best_score, repeated), so the app
// stores no new data about the child (ISD-002). Only "the treasure was opened"
// is kept, on this device, because opening it is a moment on the screen.
//
// The rewards are for effort and steps the child controls (ISD-016, the
// psychology notes section 5): no ranking, no comparing with other students,
// nothing to buy (ISD-024).

import type { Topic } from "./api";

/** Coins for each finished stop on the path. */
export const COIN = 20;

export type StopState = "done" | "here" | "next";

export interface Stop {
  topic: Topic;
  /** 0-based position on the path */
  index: number;
  state: StopState;
  /** Done stops and the stop the child is at can be opened. Later stops wait. */
  open: boolean;
}

export interface Path {
  stops: Stop[];
  /** The stop the child is at; stops.length when every stop is done */
  here: number;
  doneCount: number;
  coins: number;
  /** Coins when every stop is done */
  maxCoins: number;
  allDone: boolean;
}

/** One stop per topic of the student's grade, in lesson order. A stop is done
 *  when its lesson is finished. The child is at the first stop not done. */
export function pathOf(topics: Topic[]): Path {
  const first = topics.findIndex((x) => !x.lesson_done);
  const here = first === -1 ? topics.length : first;
  const stops = topics.map((topic, index): Stop => {
    const state: StopState = topic.lesson_done ? "done" : index === here ? "here" : "next";
    return { topic, index, state, open: state !== "next" };
  });
  const doneCount = topics.filter((x) => x.lesson_done).length;
  return {
    stops, here, doneCount,
    coins: doneCount * COIN,
    maxCoins: topics.length * COIN,
    allDone: topics.length > 0 && doneCount === topics.length,
  };
}

// ---------- the treasure (kept on this device, per student) ----------
const TREASURE_KEY = "ai_teacher.treasure";

function openedIds(): number[] {
  try {
    const ids = JSON.parse(localStorage.getItem(TREASURE_KEY) ?? "[]");
    return Array.isArray(ids) ? ids.filter((x) => typeof x === "number") : [];
  } catch {
    return [];
  }
}

export function treasureOpened(studentId: number): boolean {
  return openedIds().includes(studentId);
}

export function markTreasureOpened(studentId: number): void {
  if (!treasureOpened(studentId)) localStorage.setItem(TREASURE_KEY, JSON.stringify([...openedIds(), studentId]));
}

/** Called when a profile leaves this device or its data is deleted. */
export function forgetTreasure(studentId: number): void {
  localStorage.setItem(TREASURE_KEY, JSON.stringify(openedIds().filter((x) => x !== studentId)));
}

// ---------- stickers ----------
export type StickerId = "first_steps" | "sharp_eye" | "keep_going" | "quiz_explorer" | "new_place" | "golden";

/** In the order of the design's sticker page. */
export const STICKERS: StickerId[] = ["first_steps", "sharp_eye", "keep_going", "quiz_explorer", "new_place", "golden"];

export function earnedStickers(topics: Topic[], opened: boolean): Set<StickerId> {
  const path = pathOf(topics);
  const earned = new Set<StickerId>();
  // Finish your first lesson
  if (path.doneCount >= 1) earned.add("first_steps");
  // Get every question right in a quiz
  if (topics.some((x) => x.best_score === 100)) earned.add("sharp_eye");
  // Practise a topic again
  if (topics.some((x) => x.repeated)) earned.add("keep_going");
  // Finish your first quiz (a score is saved only when the quiz is complete)
  if (topics.some((x) => x.best_score !== null)) earned.add("quiz_explorer");
  // Reach a new stop on the path: walk on from the second stop you finish
  if (path.doneCount >= 2) earned.add("new_place");
  // Walk the whole path and open the treasure
  if (opened) earned.add("golden");
  return earned;
}
