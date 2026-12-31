export const FOCUS_ROOM_IDS = ["matric", "fsc1", "fsc2", "stem"] as const;
export type FocusRoomId = (typeof FOCUS_ROOM_IDS)[number];

export const FOCUS_GRADE_GROUPS = [
  "matric",
  "fsc1",
  "fsc2",
  "stem",
  "overall",
] as const;
export type FocusGradeGroup = (typeof FOCUS_GRADE_GROUPS)[number];

export const FOCUS_CYCLE_KINDS = ["classic", "deep"] as const;
export type FocusCycleKind = (typeof FOCUS_CYCLE_KINDS)[number];

export const FOCUS_PULSES = ["focused", "stuck", "break", "done"] as const;
export type FocusPulse = (typeof FOCUS_PULSES)[number];

export type FocusActivity = "reading" | "typing" | "idle";

export type FocusGoal = {
  id: string;
  text: string;
  done: boolean;
};

export type FocusRoomDefinition = {
  id: FocusRoomId;
  gradeGroup: FocusRoomId;
  title: string;
  subtitle: string;
  groupLabel: string;
  defaultCycle: FocusCycleKind;
};

export type FocusPresencePayload = {
  presenceKey: string;
  displayName: string;
  isGuest: boolean;
  isPro: boolean;
  activity: FocusActivity;
  pulse: FocusPulse | null;
  pulseAt: string | null;
  onlineAt: string;
};

export type FocusPulseBroadcast = {
  presenceKey: string;
  displayName: string;
  pulse: FocusPulse;
  at: string;
};

export type FocusDailyStat = {
  studyDate: string;
  focusMinutes: number;
  sessionsCompleted: number;
  dailyTargetMinutes: number;
  targetMet: boolean;
};

export type FocusLeaderboardEntry = {
  userId: string;
  displayName: string;
  focusMinutes: number;
  sessionsCompleted: number;
  currentStreak: number;
  isPro: boolean;
  rank: number;
};

export type FocusStateSnapshot = {
  persisted: boolean;
  isAuthenticated: boolean;
  isPro: boolean;
  displayName: string;
  dailyTargetMinutes: number;
  todayMinutes: number;
  todaySessions: number;
  currentStreak: number;
  remainingFreeSessions: number | null;
  history: FocusDailyStat[];
};

export const FREE_DAILY_SESSION_LIMIT = 4;
export const FREE_TARGET_PRESETS = [60, 90, 120] as const;
export const DEFAULT_DAILY_TARGET = 60;
export const FOCUS_HISTORY_DAYS = 56;
// Compatibility aliases for older callers. Personal Focus history is equal
// for free and paid accounts; no legacy data is removed.
export const FREE_HISTORY_DAYS = FOCUS_HISTORY_DAYS;
export const PRO_HISTORY_DAYS = FOCUS_HISTORY_DAYS;

export function normalizeFocusDailyTarget(value: number): number | null {
  const minutes = Math.round(value);
  return Number.isFinite(minutes) && minutes >= 15 && minutes <= 240 ? minutes : null;
}
