import { computeStreak, localStudyDate, weekStartMonday } from "./clock";
import {
  DEFAULT_DAILY_TARGET,
  FREE_DAILY_SESSION_LIMIT,
  type FocusDailyStat,
  type FocusGoal,
  type FocusLeaderboardEntry,
  type FocusRoomId,
  type FocusStateSnapshot,
} from "./types";

const STORAGE_KEY = "toi-focus-rooms-v1";

type LocalSession = {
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

function readStore(): LocalFocusStore {
  if (typeof window === "undefined") return emptyStore();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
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

function writeStore(store: LocalFocusStore) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

export function getOrCreateGuestName(): string {
  const store = readStore();
  if (store.guestName) return store.guestName;
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  const guestName = `Guest ${suffix}`;
  writeStore({ ...store, guestName });
  return guestName;
}

export function loadLocalGoals(roomId: FocusRoomId): FocusGoal[] {
  return readStore().goalsByRoom[roomId] ?? [];
}

export function saveLocalGoals(roomId: FocusRoomId, goals: FocusGoal[]) {
  const store = readStore();
  writeStore({
    ...store,
    goalsByRoom: { ...store.goalsByRoom, [roomId]: goals },
  });
}

export function setLocalDailyTarget(minutes: number) {
  const store = readStore();
  writeStore({ ...store, dailyTargetMinutes: minutes });
}

export function logLocalSession(params: {
  roomId: FocusRoomId;
  cycleKind: "classic" | "deep";
  focusMinutes: number;
  isPro: boolean;
}): { ok: true } | { ok: false; error: string } {
  const store = readStore();
  const today = localStudyDate();
  const todaySessions = store.sessions.filter((s) => s.studyDate === today).length;
  if (!params.isPro && todaySessions >= FREE_DAILY_SESSION_LIMIT) {
    return {
      ok: false,
      error: `Free focus rooms include ${FREE_DAILY_SESSION_LIMIT} completed sessions per day. Upgrade to AI Tutor Pro from /pricing for unlimited sessions.`,
    };
  }
  writeStore({
    ...store,
    sessions: [
      ...store.sessions,
      {
        roomId: params.roomId,
        cycleKind: params.cycleKind,
        focusMinutes: params.focusMinutes,
        studyDate: today,
        completedAt: new Date().toISOString(),
      },
    ],
  });
  return { ok: true };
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
}): FocusStateSnapshot {
  const store = readStore();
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
    remainingFreeSessions: params.isPro
      ? null
      : Math.max(0, FREE_DAILY_SESSION_LIMIT - todaySessions),
    history: history.slice(0, params.isPro ? 56 : 7),
  };
}

export function readLocalLeaderboard(
  gradeGroup: FocusRoomId | "overall",
): FocusLeaderboardEntry[] {
  const store = readStore();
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
