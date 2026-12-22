import type { ParentReportSnapshot, ParentWeeklySummary, WeakTopic } from "./types";

const EMAIL_LIKE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;

function clampText(value: unknown, fallback: string, max: number): string {
  const text = typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";
  const cleaned = EMAIL_LIKE.test(text) ? fallback : text;
  return (cleaned || fallback).slice(0, max);
}

function clampInt(value: unknown, min: number, max: number): number {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return min;
  return Math.min(max, Math.max(min, Math.round(num)));
}

function clampPercent(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  return clampInt(value, 0, 100);
}

function sanitizeWeakTopics(value: unknown): WeakTopic[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 3).map((item) => {
    const row = item && typeof item === "object" ? (item as Record<string, unknown>) : {};
    return {
      topic: clampText(row.topic, "Revision topic", 120),
      subject: clampText(row.subject, "Academy", 60),
      reason: clampText(row.reason, "Needs another pass this week.", 180),
      nextStep: clampText(row.nextStep, "Revise the chapter and retry a short quiz.", 180),
    };
  });
}

export function sanitizeParentSnapshot(input: unknown): ParentReportSnapshot {
  const row = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
  const summaryIn =
    row.summary && typeof row.summary === "object" ? (row.summary as Record<string, unknown>) : {};
  const practicalIn =
    summaryIn.practicalViva && typeof summaryIn.practicalViva === "object"
      ? (summaryIn.practicalViva as Record<string, unknown>)
      : {};

  const summary: ParentWeeklySummary = {
    activeDays: clampInt(summaryIn.activeDays, 0, 7),
    streakDays: clampInt(summaryIn.streakDays, 0, 365),
    lessonsCompleted: clampInt(summaryIn.lessonsCompleted, 0, 500),
    chaptersCompleted: clampInt(summaryIn.chaptersCompleted, 0, 200),
    lessonsStudiedThisWeek: clampInt(summaryIn.lessonsStudiedThisWeek, 0, 500),
    quizAttempts: clampInt(summaryIn.quizAttempts, 0, 100),
    quizAveragePercent: clampPercent(summaryIn.quizAveragePercent),
    mockAttempts: clampInt(summaryIn.mockAttempts, 0, 50),
    mockAveragePercent: clampPercent(summaryIn.mockAveragePercent),
    overallAveragePercent: clampPercent(summaryIn.overallAveragePercent),
    practicalViva: {
      readinessLabel: clampText(practicalIn.readinessLabel, "Needs practice", 40),
      readinessPercent: clampInt(practicalIn.readinessPercent, 0, 100),
      scienceLessonsStudied: clampInt(practicalIn.scienceLessonsStudied, 0, 200),
      applicationAccuracy: clampPercent(practicalIn.applicationAccuracy),
      summary: clampText(
        practicalIn.summary,
        "Practical and viva readiness will appear after science lessons and quizzes.",
        280,
      ),
      nextSteps: Array.isArray(practicalIn.nextSteps)
        ? practicalIn.nextSteps
            .slice(0, 3)
            .map((step) => clampText(step, "Revise diagrams and definitions.", 160))
        : [],
    },
    weakTopics: sanitizeWeakTopics(summaryIn.weakTopics),
    friendlyNote: clampText(
      summaryIn.friendlyNote,
      "This weekly card shows study consistency, quiz scores, and topics to revise.",
      240,
    ),
  };

  return {
    displayName: clampText(row.displayName, "Student", 80),
    gradeLabel: clampText(row.gradeLabel, "Board student", 80),
    boardLabel: clampText(row.boardLabel, "Pakistani board", 80),
    weekStart: clampText(row.weekStart, "", 10),
    weekEnd: clampText(row.weekEnd, "", 10),
    summary,
    updatedAt: typeof row.updatedAt === "string" ? row.updatedAt : undefined,
  };
}

export function isSafeParentToken(token: string): boolean {
  return /^[A-Za-z0-9_-]{24,128}$/.test(token);
}
