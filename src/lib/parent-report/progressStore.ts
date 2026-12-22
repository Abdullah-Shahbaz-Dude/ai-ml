import type {
  AcademyVisit,
  QuizAttempt,
  StudentProgressProfile,
} from "./types";

export const PROFILE_KEY = "toi_student_progress_profile";
export const ACTIVITY_KEY = "toi_study_activity_days";
export const VISITS_KEY = "toi_academy_visits";
export const QUIZ_KEY = "toi_quiz_attempts";
export const COMPLETED_KEY = "academy_completed_lessons";

const MAX_VISITS = 400;
const MAX_QUIZZES = 80;

function canUseStorage(): boolean {
  return typeof window !== "undefined";
}

function readJson<T>(key: string, fallback: T): T {
  if (!canUseStorage()) return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  if (!canUseStorage()) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage may be disabled.
  }
}

export function karachiDateKey(date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Karachi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function getKarachiWeekRange(now = new Date()): { weekStart: string; weekEnd: string } {
  const today = karachiDateKey(now);
  const [year, month, day] = today.split("-").map(Number);
  const utcNoon = Date.UTC(year, month - 1, day, 12, 0, 0);
  const weekday = new Date(utcNoon).getUTCDay();
  const mondayOffset = weekday === 0 ? -6 : 1 - weekday;
  const monday = new Date(utcNoon);
  monday.setUTCDate(monday.getUTCDate() + mondayOffset);
  const sunday = new Date(monday);
  sunday.setUTCDate(monday.getUTCDate() + 6);
  const toKey = (value: Date) =>
    `${value.getUTCFullYear()}-${String(value.getUTCMonth() + 1).padStart(2, "0")}-${String(value.getUTCDate()).padStart(2, "0")}`;
  return { weekStart: toKey(monday), weekEnd: toKey(sunday) };
}

export function readStudentProfile(): StudentProgressProfile {
  const stored = readJson<Partial<StudentProgressProfile>>(PROFILE_KEY, {});
  return {
    displayName: typeof stored.displayName === "string" ? stored.displayName : "",
    grade: typeof stored.grade === "string" && stored.grade ? stored.grade : "9th",
    board: typeof stored.board === "string" && stored.board ? stored.board : "fbise",
  };
}

export function writeStudentProfile(patch: Partial<StudentProgressProfile>) {
  const next = { ...readStudentProfile(), ...patch };
  writeJson(PROFILE_KEY, next);
  return next;
}

export function readActivityDays(): string[] {
  const days = readJson<string[]>(ACTIVITY_KEY, []);
  return Array.isArray(days) ? days.filter((day) => typeof day === "string") : [];
}

export function recordStudyDay(date = new Date()) {
  const key = karachiDateKey(date);
  const days = new Set(readActivityDays());
  days.add(key);
  writeJson(ACTIVITY_KEY, Array.from(days).sort());
}

export function readAcademyVisits(): AcademyVisit[] {
  const visits = readJson<AcademyVisit[]>(VISITS_KEY, []);
  return Array.isArray(visits) ? visits : [];
}

export function readCompletedLessons(): Record<string, boolean> {
  const map = readJson<Record<string, boolean>>(COMPLETED_KEY, {});
  return map && typeof map === "object" ? map : {};
}

export function markAcademyLessonCompleted(lesson: string, href: string) {
  const completed = readCompletedLessons();
  completed[lesson] = true;
  completed[href] = true;
  writeJson(COMPLETED_KEY, completed);
  if (canUseStorage()) {
    window.dispatchEvent(new Event("academy_lesson_progress_updated"));
  }
}

export function recordAcademyVisit(input: {
  href: string;
  grade: string;
  subject: string;
  chapter: string;
  lesson: string;
  completed?: boolean;
}) {
  recordStudyDay();
  if (input.grade) {
    writeStudentProfile({ grade: input.grade });
  }

  const visits = readAcademyVisits();
  const now = new Date().toISOString();
  const existingIdx = visits.findIndex(
    (visit) => visit.href === input.href && visit.lesson === input.lesson,
  );
  const nextVisit: AcademyVisit = {
    href: input.href,
    grade: input.grade,
    subject: input.subject,
    chapter: input.chapter,
    lesson: input.lesson,
    visitedAt: now,
    completed: Boolean(input.completed) || Boolean(readCompletedLessons()[input.lesson]),
  };

  if (existingIdx >= 0) {
    visits[existingIdx] = { ...visits[existingIdx], ...nextVisit, completed: visits[existingIdx].completed || nextVisit.completed };
  } else {
    visits.push(nextVisit);
  }

  writeJson(VISITS_KEY, visits.slice(-MAX_VISITS));
}

export function recordAcademyPath(pathname: string) {
  const parts = pathname.split("/").filter(Boolean);
  if (parts[0] !== "academy") return;
  recordStudyDay();

  if (parts[1] && parts[1] !== "exam-prep") {
    writeStudentProfile({ grade: parts[1] });
  }

  if (parts.length >= 5) {
    const href = `/${parts.join("/")}`;
    recordAcademyVisit({
      href,
      grade: parts[1],
      subject: parts[2],
      chapter: parts[3],
      lesson: parts[4],
      completed: true,
    });
    markAcademyLessonCompleted(parts[4], href);
  }
}

export function readQuizAttempts(): QuizAttempt[] {
  const attempts = readJson<QuizAttempt[]>(QUIZ_KEY, []);
  return Array.isArray(attempts) ? attempts : [];
}

export function recordQuizAttempt(attempt: Omit<QuizAttempt, "id" | "finishedAt">) {
  recordStudyDay();
  writeStudentProfile({
    grade: attempt.classLevel === "9" || attempt.classLevel === "10" || attempt.classLevel === "11" || attempt.classLevel === "12"
      ? `${attempt.classLevel}th`
      : readStudentProfile().grade,
    board: attempt.board || readStudentProfile().board,
  });

  const attempts = readQuizAttempts();
  const finishedAt = new Date().toISOString();
  const last = attempts[attempts.length - 1];
  const recentDrill =
    attempt.kind === "drill" &&
    last?.kind === "drill" &&
    last.classLevel === attempt.classLevel &&
    last.subject === attempt.subject &&
    last.board === attempt.board &&
    Date.now() - new Date(last.finishedAt).getTime() < 15 * 60_000;

  const nextAttempt: QuizAttempt = {
    ...attempt,
    id: recentDrill && last ? last.id : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    finishedAt,
  };

  if (recentDrill) {
    attempts[attempts.length - 1] = nextAttempt;
  } else {
    attempts.push(nextAttempt);
  }
  writeJson(QUIZ_KEY, attempts.slice(-MAX_QUIZZES));
}

export function mapExamClassToGrade(classLevel: string): string {
  if (classLevel === "9" || classLevel === "10" || classLevel === "11" || classLevel === "12") {
    return `${classLevel}th`;
  }
  return classLevel;
}
