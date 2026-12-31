import type { FocusGoal } from "./types";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A supplied ID is only an idempotency key, never proof of ownership. */
export function normalizeFocusSessionId(value: unknown): string | null {
  return typeof value === "string" && UUID_PATTERN.test(value)
    ? value.toLowerCase()
    : null;
}

export function isFocusStudyDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00.000Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export type FocusSessionPayload = {
  roomId: string;
  cycleKind: string;
  focusMinutes: number;
  studyDate: string;
  goals?: FocusGoal[];
};

export function sameFocusSessionPayload(a: FocusSessionPayload, b: FocusSessionPayload): boolean {
  if (
    a.roomId !== b.roomId ||
    a.cycleKind !== b.cycleKind ||
    a.focusMinutes !== b.focusMinutes ||
    a.studyDate !== b.studyDate
  ) return false;
  const first = a.goals ?? [];
  const second = b.goals ?? [];
  return first.length === second.length && first.every((goal, i) => {
    const other = second[i];
    return goal.id === other.id && goal.text === other.text && goal.done === other.done;
  });
}

export type FocusCreditTotals = { focusMinutes: number; sessionsCompleted: number };

/** The ledger is authoritative for new credit; don't erase higher legacy totals. */
export function reconcileFocusTotals(
  existing: FocusCreditTotals | null,
  ledger: FocusCreditTotals,
): FocusCreditTotals {
  return {
    focusMinutes: Math.max(existing?.focusMinutes ?? 0, ledger.focusMinutes),
    sessionsCompleted: Math.max(existing?.sessionsCompleted ?? 0, ledger.sessionsCompleted),
  };
}
