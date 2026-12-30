import {
  ANONYMOUS_QUESTION_COUNT_KEY,
  TUTOR_SESSIONS_STORAGE_KEY,
} from "@/lib/tutor/anonymousGateStorage";
import {
  ACTIVITY_KEY,
  COMPLETED_KEY,
  PROFILE_KEY,
  QUIZ_KEY,
  VISITS_KEY,
  karachiDateKey,
  readAcademyVisits,
  readActivityDays,
  readCompletedLessons,
  readQuizAttempts,
  readStudentProfile,
  writeStudentProfile,
} from "@/lib/parent-report/progressStore";
import type { ChatSession } from "@/lib/useGeminiChat";
import type { AcademyVisit, QuizAttempt, StudentProgressProfile } from "@/lib/parent-report/types";
import type { DashboardBoardId, DashboardGradeId } from "./types";

export const DASHBOARD_SAMPLE_KEY = "toi_dashboard_sample_view";
export const FOCUS_STORE_KEY = "toi-focus-rooms-v1";

const TEST_SESSION_KEYS = [
  "toi_test_session_history",
  "toi_board_test_sessions",
  "toi_test_session_results",
];
const PRACTICAL_KEYS = ["toi_practicals_progress", "toi_viva_attempts", "toi_practical_viva_history"];
const FLASHCARD_KEYS = ["toi_flashcards", "toi-flashcards-v1", "toi_flashcard_progress"];
const DERIVATION_KEYS = [
  "toi_derivations_progress_v1",
  "toi_derivations",
  "toi-derivations-v1",
  "toi_derivation_progress",
];
const MISTAKE_KEYS = ["toi_mistake_bank_v1", "toi_mistakes", "toi_mistake_bank", "toi-mistakes-v1"];
const PAPER_GRADER_KEYS = [
  "firstprinciples:paper_grader_free_grades_v1",
  "toi_paper_grader",
  "toi-paper-grader-v1",
  "toi_paper_grader_attempts",
];
const FOCUS_FALLBACK_KEYS = ["toi_focus", "toi-focus-v1", "toi_focus_minutes"];

export type FocusLocalSnapshot = {
  todayMinutes: number;
  todaySessions: number;
  dailyTargetMinutes: number;
  streakDays: number;
  present: boolean;
};

export type TutorLocalSnapshot = {
  sessions: ChatSession[];
  questionsUsed: number;
  photoDoubtAttempts: number;
  lastUserDoubt: string | null;
};

export type LooseProgressItem = {
  classLevel?: string;
  grade?: string;
  board?: string;
  topic?: string;
  chapter?: string;
  subject?: string;
  title?: string;
  percentage?: number;
  score?: number;
  finishedAt?: string;
};

function canUseStorage(): boolean {
  return typeof window !== "undefined";
}

export function readJson<T>(key: string, fallback: T): T {
  if (!canUseStorage()) return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function readRaw(key: string): string | null {
  if (!canUseStorage()) return null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeSampleView(enabled: boolean) {
  if (!canUseStorage()) return;
  try {
    localStorage.setItem(DASHBOARD_SAMPLE_KEY, enabled ? "1" : "0");
  } catch {
    // Storage may be disabled.
  }
}

export function readSampleViewPreference(): boolean | null {
  const raw = readRaw(DASHBOARD_SAMPLE_KEY);
  if (raw === "1") return true;
  if (raw === "0") return false;
  return null;
}

export function normalizeGrade(grade: string): DashboardGradeId {
  if (grade === "10th" || grade === "11th" || grade === "12th") return grade;
  return "9th";
}

export function normalizeBoard(board: string): DashboardBoardId {
  return board === "fbise" ? "fbise" : "punjab";
}

export function persistBoardClass(grade: DashboardGradeId, board: DashboardBoardId) {
  writeStudentProfile({ grade, board });
}

function readFirstPresent(keys: string[]): unknown {
  for (const key of keys) {
    const raw = readRaw(key);
    if (!raw) continue;
    try {
      return JSON.parse(raw) as unknown;
    } catch {
      const numeric = Number(raw);
      if (Number.isFinite(numeric)) return numeric;
    }
  }
  return null;
}

function collectLooseItems(value: unknown): LooseProgressItem[] {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value.filter((item) => item && typeof item === "object") as LooseProgressItem[];
  }
  if (typeof value === "object") {
    const record = value as Record<string, unknown>;
    for (const nested of ["attempts", "history", "items", "sessions", "results", "cards"]) {
      if (Array.isArray(record[nested])) {
        return collectLooseItems(record[nested]);
      }
    }
  }
  return [];
}

export function readProfileSafe(): StudentProgressProfile {
  try {
    return readStudentProfile();
  } catch {
    return { displayName: "", grade: "9th", board: "fbise" };
  }
}

export function readActivityDaysSafe(): string[] {
  try {
    return readActivityDays();
  } catch {
    return [];
  }
}

export function readVisitsSafe(): AcademyVisit[] {
  try {
    return readAcademyVisits();
  } catch {
    return [];
  }
}

export function readQuizzesSafe(): QuizAttempt[] {
  try {
    return readQuizAttempts();
  } catch {
    return [];
  }
}

export function readCompletedSafe(): Record<string, boolean> {
  try {
    return readCompletedLessons();
  } catch {
    return {};
  }
}

export function readTutorSnapshot(): TutorLocalSnapshot {
  const sessions = readJson<ChatSession[]>(TUTOR_SESSIONS_STORAGE_KEY, []);
  const safeSessions = Array.isArray(sessions) ? sessions : [];
  const questionsUsedRaw = readRaw(ANONYMOUS_QUESTION_COUNT_KEY);
  const questionsUsed = questionsUsedRaw ? Number.parseInt(questionsUsedRaw, 10) : 0;
  let photoDoubtAttempts = 0;
  let lastUserDoubt: string | null = null;

  for (const session of safeSessions) {
    const messages = Array.isArray(session?.messages) ? session.messages : [];
    for (const message of messages) {
      if (message?.imagePreviewUrl || message?.solverMode) photoDoubtAttempts += 1;
      if (message?.role === "user" && typeof message.content === "string" && message.content.trim()) {
        lastUserDoubt = message.content.trim().slice(0, 140);
      }
    }
  }

  const sessionsWithUserMessages = safeSessions.filter((session) =>
    Array.isArray(session?.messages)
      ? session.messages.some((message) => message?.role === "user" && Boolean(message.content?.trim()))
      : false,
  );

  return {
    sessions: sessionsWithUserMessages,
    questionsUsed: Number.isFinite(questionsUsed) && questionsUsed > 0 ? questionsUsed : 0,
    photoDoubtAttempts,
    lastUserDoubt,
  };
}

function shiftDate(key: string, delta: number): string {
  const [year, month, day] = key.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + delta, 12));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

export function computeStreak(days: string[], today = karachiDateKey()): number {
  const set = new Set(days);
  let cursor = today;
  if (!set.has(cursor)) {
    const yesterday = shiftDate(today, -1);
    if (!set.has(yesterday)) return 0;
    cursor = yesterday;
  }
  let streak = 0;
  while (set.has(cursor)) {
    streak += 1;
    cursor = shiftDate(cursor, -1);
  }
  return streak;
}

export function readFocusSnapshot(): FocusLocalSnapshot {
  const fallback: FocusLocalSnapshot = {
    todayMinutes: 0,
    todaySessions: 0,
    dailyTargetMinutes: 45,
    streakDays: 0,
    present: false,
  };

  const primary = readJson<{
    dailyTargetMinutes?: number;
    sessions?: Array<{ focusMinutes?: number; studyDate?: string }>;
  } | null>(FOCUS_STORE_KEY, null);

  if (primary && typeof primary === "object") {
    const today = karachiDateKey();
    const sessions = Array.isArray(primary.sessions) ? primary.sessions : [];
    const todaySessions = sessions.filter((session) => session.studyDate === today);
    const todayMinutes = todaySessions.reduce(
      (sum, session) => sum + (typeof session.focusMinutes === "number" ? session.focusMinutes : 0),
      0,
    );
    const days = Array.from(
      new Set(sessions.map((session) => session.studyDate).filter((day): day is string => Boolean(day))),
    );
    return {
      todayMinutes,
      todaySessions: todaySessions.length,
      dailyTargetMinutes:
        typeof primary.dailyTargetMinutes === "number" && primary.dailyTargetMinutes > 0
          ? primary.dailyTargetMinutes
          : 45,
      streakDays: computeStreak(days, today),
      present: true,
    };
  }

  const loose = readFirstPresent(FOCUS_FALLBACK_KEYS);
  if (typeof loose === "number") {
    return { ...fallback, todayMinutes: Math.max(0, loose), present: true };
  }
  if (loose && typeof loose === "object") {
    const record = loose as Record<string, unknown>;
    const minutes =
      typeof record.todayMinutes === "number"
        ? record.todayMinutes
        : typeof record.minutes === "number"
          ? record.minutes
          : 0;
    return {
      ...fallback,
      todayMinutes: Math.max(0, minutes),
      present: true,
    };
  }

  return fallback;
}

export function readTestSessionHistory(): LooseProgressItem[] {
  for (const key of TEST_SESSION_KEYS) {
    const items = collectLooseItems(readJson<unknown>(key, null));
    if (items.length > 0) return items;
  }
  return [];
}

export function readPracticalHistory(): LooseProgressItem[] {
  for (const key of PRACTICAL_KEYS) {
    const items = collectLooseItems(readJson<unknown>(key, null));
    if (items.length > 0) return items;
  }
  return [];
}

export function readMistakeItems(): LooseProgressItem[] {
  for (const key of MISTAKE_KEYS) {
    const items = collectLooseItems(readJson<unknown>(key, null)).filter((item) => {
      const status = (item as { status?: string; isDemo?: boolean }).status;
      const isDemo = (item as { isDemo?: boolean }).isDemo;
      return !isDemo && status !== "Mastered";
    });
    if (items.length > 0) return items;
  }
  return [];
}

export function readToolCount(kind: "flashcards" | "derivations" | "paper-grader"): number {
  const keys =
    kind === "flashcards" ? FLASHCARD_KEYS : kind === "derivations" ? DERIVATION_KEYS : PAPER_GRADER_KEYS;
  const value = readFirstPresent(keys);
  if (typeof value === "number") return Math.max(0, Math.round(value));
  const items = collectLooseItems(value);
  if (items.length > 0) return items.length;
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    if (typeof record.count === "number") return record.count;
    if (typeof record.completed === "number") return record.completed;
    if (record.entries && typeof record.entries === "object") {
      return Object.keys(record.entries as Record<string, unknown>).length;
    }
    return Object.keys(record).length;
  }
  return 0;
}

export function storageKeysPresent(): boolean {
  return Boolean(
    readRaw(PROFILE_KEY) ||
      readRaw(ACTIVITY_KEY) ||
      readRaw(VISITS_KEY) ||
      readRaw(QUIZ_KEY) ||
      readRaw(COMPLETED_KEY) ||
      readRaw(TUTOR_SESSIONS_STORAGE_KEY) ||
      readRaw(FOCUS_STORE_KEY),
  );
}

export { karachiDateKey };
