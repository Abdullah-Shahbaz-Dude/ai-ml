import { addDays, computeStreak, localStudyDate, weekStartMonday } from "./clock";
import { isFocusStudyDate, normalizeFocusSessionId, sameFocusSessionPayload } from "./idempotency";
import {
  DEFAULT_DAILY_TARGET,
  FOCUS_HISTORY_DAYS,
  normalizeFocusDailyTarget,
  type FocusDailyStat,
  type FocusGoal,
  type FocusLeaderboardEntry,
  type FocusRoomId,
  type FocusStateSnapshot,
} from "./types";

// The old v1 store mixed every learner using this browser. Its ownership
// cannot be inferred safely: retain it untouched and start distinct stores.
function storageKey(accountId?: string): string {
  return accountId
    ? `toi-focus-rooms-v2:account:${encodeURIComponent(accountId)}`
    : "toi-focus-rooms-v2:guest";
}

type LocalSession = {
  sessionId?: string;
  roomId: FocusRoomId;
  cycleKind: "classic" | "deep";
  focusMinutes: number;
  studyDate: string;
  completedAt: string;
};

type LocalFocusStore = {
  dailyTargetMinutes: number;
  sessions: LocalSession[];
  goalsByRoom: Record<string, FocusGoal[]>;
  guestName: string;
};

function emptyStore(): LocalFocusStore {
  return {
    dailyTargetMinutes: DEFAULT_DAILY_TARGET,
    sessions: [],
    goalsByRoom: {},
    guestName: "",
  };
}

function readStore(accountId?: string): LocalFocusStore {
  if (typeof window === "undefined") return emptyStore();
  try {
    const raw = window.localStorage.getItem(storageKey(accountId));
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw) as Partial<LocalFocusStore>;
    return {
      dailyTargetMinutes:
        typeof parsed.dailyTargetMinutes === "number"
          ? parsed.dailyTargetMinutes
          : DEFAULT_DAILY_TARGET,
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      goalsByRoom:
        parsed.goalsByRoom && typeof parsed.goalsByRoom === "object"
          ? parsed.goalsByRoom
          : {},
      guestName: typeof parsed.guestName === "string" ? parsed.guestName : "",
    };
  } catch {
    return emptyStore();
  }
}

function writeStore(store: LocalFocusStore, accountId?: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(storageKey(accountId), JSON.stringify(store));
}

export function getOrCreateGuestName(): string {
  const store = readStore();
  if (store.guestName) return store.guestName;
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  const guestName = `Guest ${suffix}`;
  writeStore({ ...store, guestName });
  return guestName;
}

export function loadLocalGoals(roomId: FocusRoomId, accountId?: string): FocusGoal[] {
  return readStore(accountId).goalsByRoom[roomId] ?? [];
}

export function saveLocalGoals(roomId: FocusRoomId, goals: FocusGoal[], accountId?: string) {
  const store = readStore(accountId);
  writeStore({
    ...store,
    goalsByRoom: { ...store.goalsByRoom, [roomId]: goals },
  }, accountId);
}

export function setLocalDailyTarget(minutes: number, accountId?: string) {
  const target = normalizeFocusDailyTarget(minutes);
  if (target === null) return;
  const store = readStore(accountId);
  writeStore({ ...store, dailyTargetMinutes: target }, accountId);
}

export function logLocalSession(params: {
  roomId: FocusRoomId;
  cycleKind: "classic" | "deep";
  focusMinutes: number;
  isPro: boolean;
  sessionId?: string;
  studyDate?: string;
  accountId?: string;
}): { ok: true; created: boolean } | { ok: false; error: string } {
  const store = readStore(params.accountId);
  const studyDate = params.studyDate ?? localStudyDate();
  if (!isFocusStudyDate(studyDate)) {
    return { ok: false, error: "studyDate must be a valid YYYY-MM-DD date." };
  }
  const sessionId = params.sessionId === undefined
    ? undefined
    : normalizeFocusSessionId(params.sessionId);
  if (sessionId === null) return { ok: false, error: "Invalid focus session ID." };

  const payload = {
    roomId: params.roomId,
    cycleKind: params.cycleKind,
    focusMinutes: params.focusMinutes,
    studyDate,
  };
  if (sessionId) {
    const existing = store.sessions.find((s) => normalizeFocusSessionId(s.sessionId) === sessionId);
    if (existing) {
      return sameFocusSessionPayload(existing, payload)
        ? { ok: true, created: false }
        : { ok: false, error: "Focus session ID conflicts with a previous session." };
    }
  }
  writeStore({
    ...store,
    sessions: [
      ...store.sessions,
      {
        ...payload,
        ...(sessionId ? { sessionId } : {}),
        completedAt: new Date().toISOString(),
      },
    ],
  }, params.accountId);
  return { ok: true, created: true };
}

function statsFromSessions(
  sessions: LocalSession[],
  dailyTargetMinutes: number,
): FocusDailyStat[] {
  const byDate = new Map<string, FocusDailyStat>();
  for (const session of sessions) {
    const current = byDate.get(session.studyDate) ?? {
      studyDate: session.studyDate,
      focusMinutes: 0,
      sessionsCompleted: 0,
      dailyTargetMinutes,
      targetMet: false,
    };
    current.focusMinutes += session.focusMinutes;
    current.sessionsCompleted += 1;
    current.targetMet = current.focusMinutes >= dailyTargetMinutes;
    byDate.set(session.studyDate, current);
  }
  return Array.from(byDate.values()).sort((a, b) =>
    a.studyDate < b.studyDate ? 1 : -1,
  );
}

export function readLocalFocusState(params: {
  isAuthenticated: boolean;
  isPro: boolean;
  displayName: string;
  accountId?: string;
}): FocusStateSnapshot {
  // A signed-in client missing its identity must not see the guest cache.
  const store = params.isAuthenticated && !params.accountId ? emptyStore() : readStore(params.isAuthenticated ? params.accountId : undefined);
  const today = localStudyDate();
  const history = statsFromSessions(store.sessions, store.dailyTargetMinutes);
  const todayStat = history.find((row) => row.studyDate === today);
  const todaySessions = todayStat?.sessionsCompleted ?? 0;
  return {
    persisted: false,
    isAuthenticated: params.isAuthenticated,
    isPro: params.isPro,
    displayName: params.displayName,
    dailyTargetMinutes: store.dailyTargetMinutes,
    todayMinutes: todayStat?.focusMinutes ?? 0,
    todaySessions,
    currentStreak: computeStreak(
      history.filter((row) => row.sessionsCompleted > 0).map((row) => row.studyDate),
      today,
    ),
    remainingFreeSessions: null,
    history: history.filter(row => row.studyDate >= addDays(today, -(FOCUS_HISTORY_DAYS - 1)) && row.studyDate <= today),
  };
}

export function readLocalLeaderboard(
  gradeGroup: FocusRoomId | "overall",
  accountId?: string,
): FocusLeaderboardEntry[] {
  const store = readStore(accountId);
  const today = localStudyDate();
  const weekStart = weekStartMonday(today);
  const weekSessions = store.sessions.filter(
    (session) =>
      session.studyDate >= weekStart &&
      (gradeGroup === "overall" || session.roomId === gradeGroup),
  );
  const minutes = weekSessions.reduce((sum, session) => sum + session.focusMinutes, 0);
  if (minutes === 0) return [];
  const history = statsFromSessions(store.sessions, store.dailyTargetMinutes);
  return [
    {
      userId: "local",
      displayName: "You (this device)",
      focusMinutes: minutes,
      sessionsCompleted: weekSessions.length,
      currentStreak: computeStreak(
        history.filter((row) => row.sessionsCompleted > 0).map((row) => row.studyDate),
        today,
      ),
      isPro: false,
      rank: 1,
    },
  ];
}
