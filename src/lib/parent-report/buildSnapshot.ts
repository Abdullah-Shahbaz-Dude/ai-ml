import { classMatches, boardMatches, type StudyScope } from "@/lib/dashboard/toolRoutes";
import {
  boardLabel,
  gradeLabel,
  isScienceSubject,
  subjectLabel,
} from "./labels";
import {
  getKarachiWeekRange,
  karachiDateKey,
  readAcademyVisits,
  readActivityDays,
  readCompletedLessons,
  readQuizAttempts,
  readStudentProfile,
} from "./progressStore";
import type {
  ParentReportSnapshot,
  ParentWeeklySummary,
  PracticalVivaSummary,
  WeakTopic,
} from "./types";

function inWeek(iso: string, weekStart: string, weekEnd: string): boolean {
  const key = karachiDateKey(new Date(iso));
  return key >= weekStart && key <= weekEnd;
}

function average(values: number[]): number | null {
  if (values.length === 0) return null;
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

function computeStreak(days: string[], today: string): number {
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

function shiftDate(key: string, delta: number): string {
  const [year, month, day] = key.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + delta, 12));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

function practicalVivaSummary(params: {
  scienceLessonsStudied: number;
  applicationAccuracy: number | null;
  scienceQuizAverage: number | null;
}): PracticalVivaSummary {
  const lessonScore = Math.min(100, params.scienceLessonsStudied * 12);
  const quizScore = params.scienceQuizAverage ?? params.applicationAccuracy ?? 40;
  const applicationScore = params.applicationAccuracy ?? quizScore;
  const readinessPercent = Math.round(lessonScore * 0.4 + quizScore * 0.35 + applicationScore * 0.25);
  const readinessLabel =
    readinessPercent >= 75 ? "Exam-ready" : readinessPercent >= 50 ? "Developing" : "Needs practice";

  const nextSteps = [
    "Revise labelled diagrams and definitions for this week's science chapters.",
    "Practise one numerical or observation question aloud, as in a viva.",
    "Re-attempt Application-level MCQs before the next practical class.",
  ];

  return {
    readinessLabel,
    readinessPercent,
    scienceLessonsStudied: params.scienceLessonsStudied,
    applicationAccuracy: params.applicationAccuracy,
    summary:
      params.scienceLessonsStudied === 0
        ? "No science lessons were opened this week. Practical and viva confidence grows fastest with regular Physics, Chemistry, or Biology revision."
        : `${params.scienceLessonsStudied} science lesson${params.scienceLessonsStudied === 1 ? "" : "s"} studied this week. Practical and viva readiness is ${readinessLabel.toLowerCase()}.`,
    nextSteps,
  };
}

function buildWeakTopics(
  attemptsThisWeek: ReturnType<typeof readQuizAttempts>,
  visitsThisWeek: ReturnType<typeof readAcademyVisits>,
): WeakTopic[] {
  const chapterMap = new Map<string, { subject: string; correct: number; total: number }>();

  for (const attempt of attemptsThisWeek) {
    for (const chapter of attempt.chapterScores) {
      const key = `${attempt.subject}::${chapter.chapter}`;
      const current = chapterMap.get(key) ?? { subject: attempt.subject, correct: 0, total: 0 };
      current.correct += chapter.correct;
      current.total += chapter.total;
      chapterMap.set(key, current);
    }
  }

  const fromQuizzes = Array.from(chapterMap.entries())
    .map(([key, value]) => {
      const topic = key.split("::")[1] ?? key;
      const percentage = value.total > 0 ? Math.round((value.correct / value.total) * 100) : 0;
      return { topic, subject: value.subject, percentage, total: value.total };
    })
    .filter((item) => item.total > 0 && item.percentage < 70)
    .sort((a, b) => a.percentage - b.percentage)
    .slice(0, 3)
    .map((item) => ({
      topic: item.topic,
      subject: subjectLabel(item.subject),
      reason: `Quiz accuracy is ${item.percentage}% on this chapter.`,
      nextStep: `Revise ${item.topic}, then retry a 10-question drill in Board Exam Prep.`,
    }));

  if (fromQuizzes.length >= 3) return fromQuizzes;

  const studiedChapters = new Set(visitsThisWeek.map((visit) => `${visit.subject}:${visit.chapter}`));
  const fallback: WeakTopic[] = [];
  if (visitsThisWeek.length === 0) {
    fallback.push({
      topic: "This week's core chapter",
      subject: "Academy",
      reason: "No academy lessons were opened this week.",
      nextStep: "Open today's chapter, finish the explanation, and mark the lesson complete.",
    });
  }
  if (attemptsThisWeek.length === 0) {
    fallback.push({
      topic: "Board MCQ practice",
      subject: "Exam Prep",
      reason: "No quiz or mock exam was attempted this week.",
      nextStep: "Take one 10-question drill and one timed mock before the weekend.",
    });
  }
  if (studiedChapters.size > 0 && fromQuizzes.length === 0) {
    const first = visitsThisWeek[0];
    fallback.push({
      topic: first.chapter.replace(/-/g, " "),
      subject: subjectLabel(first.subject),
      reason: "The chapter was opened, but quiz evidence is still thin.",
      nextStep: "Solve the chapter exercise questions, then take a short MCQ drill.",
    });
  }

  const topics = [...fromQuizzes, ...fallback];
  const fillers: WeakTopic[] = [
    {
      topic: "Practical diagrams and viva answers",
      subject: "Science practical",
      reason: "Parents and teachers usually ask for labelled diagrams and short spoken explanations.",
      nextStep: "Revise one diagram and explain it aloud for two minutes.",
    },
    {
      topic: "Daily revision habit",
      subject: "Study routine",
      reason: "A short daily sitting keeps board chapters fresh.",
      nextStep: "Study one chapter for 25 minutes, then write three key points.",
    },
    {
      topic: "Formula and definition recall",
      subject: "Exam Prep",
      reason: "Board papers reward quick recall of formulas, definitions, and SI units.",
      nextStep: "Revise the formula sheet, then attempt five mixed MCQs.",
    },
  ];
  for (const filler of fillers) {
    if (topics.length >= 3) break;
    if (!topics.some((topic) => topic.topic === filler.topic)) topics.push(filler);
  }
  return topics.slice(0, 3);
}

export function buildLocalParentSnapshot(displayNameFallback = "Student", scope?: StudyScope): ParentReportSnapshot {
  const profile = readStudentProfile();
  const { weekStart, weekEnd } = getKarachiWeekRange();
  const today = karachiDateKey();
  const activityDays = readActivityDays();
  const visits = readAcademyVisits().filter(item => !scope || classMatches(item.grade,scope.grade));
  const quizzes = readQuizAttempts().filter(item => !scope || (classMatches(item.classLevel,scope.grade) && boardMatches(item.board,scope.board)));
  const completed = readCompletedLessons();

  const visitsThisWeek = visits.filter((visit) => inWeek(visit.visitedAt, weekStart, weekEnd));
  const quizzesThisWeek = quizzes.filter((attempt) => inWeek(attempt.finishedAt, weekStart, weekEnd));
  const activeDays = activityDays.filter((day) => day >= weekStart && day <= weekEnd).length;
  const completedThisWeek = visitsThisWeek.filter(
    (visit) => visit.completed || completed[visit.lesson] || completed[visit.href],
  );
  const chaptersCompleted = new Set(completedThisWeek.map((visit) => `${visit.grade}:${visit.subject}:${visit.chapter}`)).size;

  const drillAttempts = quizzesThisWeek.filter((attempt) => attempt.kind === "drill");
  const mockAttempts = quizzesThisWeek.filter((attempt) => attempt.kind === "mock");
  const quizAveragePercent = average(drillAttempts.map((attempt) => attempt.percentage));
  const mockAveragePercent = average(mockAttempts.map((attempt) => attempt.percentage));
  const overallAveragePercent = average(quizzesThisWeek.map((attempt) => attempt.percentage));

  const scienceVisits = visitsThisWeek.filter((visit) => isScienceSubject(visit.subject));
  const scienceQuizzes = quizzesThisWeek.filter((attempt) => isScienceSubject(attempt.subject) || attempt.subject === "physics" || attempt.subject === "chemistry");
  const applicationCorrect = quizzesThisWeek.reduce((sum, attempt) => sum + attempt.applicationCorrect, 0);
  const applicationTotal = quizzesThisWeek.reduce((sum, attempt) => sum + attempt.applicationTotal, 0);
  const applicationAccuracy =
    applicationTotal > 0 ? Math.round((applicationCorrect / applicationTotal) * 100) : null;

  const summary: ParentWeeklySummary = {
    activeDays,
    streakDays: computeStreak(activityDays, today),
    lessonsCompleted: completedThisWeek.length,
    chaptersCompleted,
    lessonsStudiedThisWeek: visitsThisWeek.length,
    quizAttempts: drillAttempts.length,
    quizAveragePercent,
    mockAttempts: mockAttempts.length,
    mockAveragePercent,
    overallAveragePercent,
    practicalViva: practicalVivaSummary({
      scienceLessonsStudied: scienceVisits.length,
      applicationAccuracy,
      scienceQuizAverage: average(scienceQuizzes.map((attempt) => attempt.percentage)),
    }),
    weakTopics: buildWeakTopics(quizzesThisWeek, visitsThisWeek),
    friendlyNote:
      activeDays >= 5
        ? "MashaAllah — steady study this week. Keep the same routine for board preparation."
        : activeDays >= 3
          ? "A good start. Two more focused study days will make this week stronger."
          : "A short daily sitting is enough to rebuild momentum. Parents can encourage one chapter and one quiz.",
  };

  return {
    displayName: profile.displayName.trim() || displayNameFallback,
    gradeLabel: gradeLabel(scope?.grade ?? profile.grade),
    boardLabel: boardLabel(scope?.board ?? profile.board),
    weekStart,
    weekEnd,
    summary,
  };
}
