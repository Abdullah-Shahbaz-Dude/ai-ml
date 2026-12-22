import { cycleDurations } from "./rooms";
import type { FocusCycleKind } from "./types";

export type RoomClockSnapshot = {
  phase: "focus" | "break";
  remainingMs: number;
  elapsedMs: number;
  cycleMs: number;
  focusMs: number;
  breakMs: number;
  progress: number;
};

export function getRoomClock(
  nowMs: number,
  cycle: FocusCycleKind,
): RoomClockSnapshot {
  const { focusMinutes, breakMinutes } = cycleDurations(cycle);
  const focusMs = focusMinutes * 60_000;
  const breakMs = breakMinutes * 60_000;
  const cycleMs = focusMs + breakMs;
  const elapsedInCycle = ((nowMs % cycleMs) + cycleMs) % cycleMs;

  if (elapsedInCycle < focusMs) {
    const remainingMs = focusMs - elapsedInCycle;
    return {
      phase: "focus",
      remainingMs,
      elapsedMs: elapsedInCycle,
      cycleMs,
      focusMs,
      breakMs,
      progress: elapsedInCycle / focusMs,
    };
  }

  const breakElapsed = elapsedInCycle - focusMs;
  return {
    phase: "break",
    remainingMs: breakMs - breakElapsed,
    elapsedMs: breakElapsed,
    cycleMs,
    focusMs,
    breakMs,
    progress: breakElapsed / breakMs,
  };
}

export function formatClock(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function localStudyDate(now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function weekStartMonday(studyDate: string): string {
  const [year, month, day] = studyDate.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const weekday = date.getUTCDay();
  const offset = weekday === 0 ? 6 : weekday - 1;
  date.setUTCDate(date.getUTCDate() - offset);
  return date.toISOString().slice(0, 10);
}

export function addDays(studyDate: string, delta: number): string {
  const [year, month, day] = studyDate.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + delta);
  return date.toISOString().slice(0, 10);
}

export function computeStreak(
  studyDates: Iterable<string>,
  today: string,
): number {
  const set = new Set(studyDates);
  let cursor = set.has(today) ? today : addDays(today, -1);
  if (!set.has(cursor)) return 0;
  let streak = 0;
  while (set.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}
