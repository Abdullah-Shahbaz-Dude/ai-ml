import { getRoomClock } from "./clock";
import { isFocusRoomId } from "./rooms";
import type { FocusCycleKind, FocusRoomId } from "./types";

/** A normal 1s timer tick may arrive slightly after the synchronized boundary. */
export const SHARED_BOUNDARY_GRACE_MS = 2_000;

type SharedBlock = {
  cycle: FocusCycleKind;
  roomId: FocusRoomId;
  startAt: number;
  endAt: number;
  lastObservedAt: number;
};

export type SharedParticipation = SharedBlock & (
  | { status: "waiting" | "tracking" | "completed"; sessionId: string }
  | { status: "remaining"; sessionId: null }
  | { status: "expired"; sessionId: string | null }
);

function validTime(now: number): boolean {
  return Number.isSafeInteger(now) && now >= 0;
}

/** Join the NEXT epoch-aligned focus start; never claim the already-running block. */
export function joinSharedNext(
  cycle: FocusCycleKind,
  roomId: FocusRoomId,
  now: number,
  sessionId: string,
): SharedParticipation {
  if (!validTime(now) || !sessionId.trim()) {
    throw new Error("Invalid shared focus join");
  }
  const { cycleMs, focusMs } = getRoomClock(now, cycle);
  const startAt = (Math.floor(now / cycleMs) + 1) * cycleMs;
  return {
    status: "waiting",
    cycle,
    roomId,
    startAt,
    endAt: startAt + focusMs,
    lastObservedAt: now,
    sessionId,
  };
}

/** Study the remainder of the current focus phase, explicitly without credit. */
export function joinSharedRemaining(
  cycle: FocusCycleKind,
  roomId: FocusRoomId,
  now: number,
): SharedParticipation {
  if (!validTime(now)) throw new Error("Invalid shared focus join");
  const clock = getRoomClock(now, cycle);
  const startAt = Math.floor(now / clock.cycleMs) * clock.cycleMs;
  return {
    status: clock.phase === "focus" ? "remaining" : "expired",
    cycle,
    roomId,
    startAt,
    endAt: startAt + clock.focusMs,
    lastObservedAt: now,
    sessionId: null,
  };
}

function expire(state: SharedParticipation): SharedParticipation {
  return { ...state, status: "expired" };
}

/**
 * Advance a single, explicitly joined block. Terminal states never restart.
 * Completion keeps its stable ID so the caller can deduplicate persistence.
 * Credit requires an observation at the start boundary, not simply elapsed time
 * since a late join. A completion first observed after a subsequent cycle is stale.
 */
export function advanceSharedParticipation(
  state: SharedParticipation,
  now: number,
): SharedParticipation {
  if (state.status === "completed" || state.status === "expired") return state;
  if (!validTime(now) || now < state.lastObservedAt) return expire(state);
  const observed = { ...state, lastObservedAt: now };
  if (state.status === "remaining") {
    return now >= state.endAt ? expire(observed) : observed;
  }
  if (state.status === "waiting") {
    if (now < state.startAt) return observed;
    if (now - state.startAt > SHARED_BOUNDARY_GRACE_MS) return expire(observed);
    return { ...observed, status: "tracking", sessionId: state.sessionId };
  }
  if (now < state.endAt) return observed;
  if (now >= state.startAt + getRoomClock(now, state.cycle).cycleMs) {
    return expire(observed);
  }
  return { ...observed, status: "completed", sessionId: state.sessionId };
}

function isParticipation(value: unknown): value is SharedParticipation {
  if (!value || typeof value !== "object") return false;
  const s = value as Partial<SharedParticipation>;
  if (
    !s.roomId || !isFocusRoomId(s.roomId) ||
    (s.cycle !== "classic" && s.cycle !== "deep") ||
    !validTime(s.startAt as number) || !validTime(s.endAt as number) ||
    !validTime(s.lastObservedAt as number) ||
    !s.status || !["waiting", "tracking", "remaining", "completed", "expired"].includes(s.status)
  ) return false;
  const startAt = s.startAt!;
  const endAt = s.endAt!;
  const observed = s.lastObservedAt!;
  const clock = getRoomClock(startAt, s.cycle);
  if (startAt % clock.cycleMs !== 0 || endAt !== startAt + clock.focusMs) return false;
  const hasFullId = typeof s.sessionId === "string" && s.sessionId.trim().length > 0;
  switch (s.status) {
    case "waiting": return hasFullId && observed < startAt && observed >= startAt - clock.cycleMs;
    case "tracking": return hasFullId && observed >= startAt && observed < endAt;
    case "completed": return hasFullId && observed >= endAt && observed < startAt + clock.cycleMs;
    case "remaining": return s.sessionId === null && observed >= startAt && observed < endAt;
    case "expired": return s.sessionId === null || hasFullId;
    default: return false;
  }
}

/**
 * Parse storage cautiously. A waiting join cannot start retroactively after the
 * grace period. Restoring an already-tracking block after its end does not
 * award credit: its completion was not observed during the prior page lifetime.
 */
export function restoreSharedParticipation(
  raw: unknown,
  now: number,
  cycle: FocusCycleKind,
  roomId: FocusRoomId,
): SharedParticipation | null {
  let value = raw;
  if (typeof raw === "string") {
    try { value = JSON.parse(raw); } catch { return null; }
  }
  if (!isParticipation(value) || value.cycle !== cycle || value.roomId !== roomId) return null;
  if (!validTime(now) || now < value.lastObservedAt) return expire(value);
  if (value.status === "tracking" && now >= value.endAt) return expire(value);
  return advanceSharedParticipation(value, now);
}

/** Scope persisted joins by authenticated owner/guest identity, room and board/class. */
export function sharedParticipationKey(owner: string, room: FocusRoomId, scope: string): string {
  return `toi-shared-focus-v1:${encodeURIComponent(owner)}:${room}:${encodeURIComponent(scope)}`;
}
