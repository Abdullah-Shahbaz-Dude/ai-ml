import { remainingAnonymousQuestions } from "@/lib/tutor/anonymousGateStorage";
import { boardLabel, gradeLabel, subjectLabel } from "@/lib/parent-report/labels";
import { buildLocalParentSnapshot } from "@/lib/parent-report/buildSnapshot";
import { getKarachiWeekRange } from "@/lib/parent-report/progressStore";
import {
  computeStreak,
  karachiDateKey,
  normalizeBoard,
  normalizeGrade,
  readActivityDaysSafe,
  readCompletedSafe,
  readFocusSnapshot,
  readMistakeItems,
  readPracticalHistory,
  readProfileSafe,
  readQuizzesSafe,
  readTestSessionHistory,
  readToolCount,
  readTutorSnapshot,
  readVisitsSafe,
  storageKeysPresent,
} from "./storage";
import type {
  DashboardMockAttempt,
  DashboardNextAction,
  DashboardSnapshot,
  DashboardWeakTopic,
  ToolReadiness,
} from "./types";

function average(values: number[]): number | null {
  if (values.length === 0) return null;
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

function projectedLabel(score: number | null): string {
  if (score === null) return "Projected board score unlocks after the first marked attempt";
  if (score >= 80) return `Projected board score ${score}% · A range`;
  if (score >= 70) return `Projected board score ${score}% · B range`;
  if (score >= 60) return `Projected board score ${score}% · C range`;
  return `Projected board score ${score}% · needs a focused recovery week`;
}

function chapterPracticeHref(grade: string): string {
  return `/academy/exam-prep?grade=${grade}`;
}

function collectWeakTopics(grade: string): DashboardWeakTopic[] {
  const quizzes = readQuizzesSafe();
  const mistakes = readMistakeItems();
  const tutor = readTutorSnapshot();
  const visits = readVisitsSafe();
  const chapterMap = new Map<string, { subject: string; correct: number; total: number }>();

  for (const attempt of quizzes) {
    for (const chapter of attempt.chapterScores ?? []) {
      const key = `${attempt.subject}::${chapter.chapter}`;
      const current = chapterMap.get(key) ?? { subject: attempt.subject, correct: 0, total: 0 };
      current.correct += chapter.correct;
      current.total += chapter.total;
      chapterMap.set(key, current);
    }
  }

  const fromQuizzes: DashboardWeakTopic[] = Array.from(chapterMap.entries())
    .map(([key, value]) => {
      const topic = key.split("::")[1] ?? key;
      const percentage = value.total > 0 ? Math.round((value.correct / value.total) * 100) : 0;
      return { topic, subject: value.subject, percentage, total: value.total };
    })
    .filter((item) => item.total > 0 && item.percentage < 70)
    .sort((a, b) => a.percentage - b.percentage)
    .slice(0, 5)
    .map((item) => ({
      id: `quiz-${item.subject}-${item.topic}`,
      topic: item.topic.replace(/-/g, " "),
      subject: subjectLabel(item.subject),
      reason: `Quiz accuracy is ${item.percentage}% on this chapter.`,
      source: "exam-prep" as const,
      href: `/academy/${grade}/${item.subject === "cs" ? "computer" : item.subject}`,
      practiceHref: "/test-session",
    }));

  const fromMocks: DashboardWeakTopic[] = readTestSessionHistory()
    .filter((item) => (item.percentage ?? item.score ?? 100) < 70)
    .slice(0, 3)
    .map((item, index) => ({
      id: `mock-${index}-${item.chapter ?? item.topic ?? item.title ?? "topic"}`,
      topic: (item.chapter || item.topic || item.title || "Recent mock chapter").replace(/-/g, " "),
      subject: subjectLabel(item.subject || "physics"),
      reason: "This chapter lost marks on a recent board mock.",
      source: "test-session" as const,
      href: "/test-session",
      practiceHref: "/test-session",
    }));

  const fromMistakes: DashboardWeakTopic[] = mistakes.slice(0, 3).map((item, index) => ({
    id: `mistake-${index}-${item.topic ?? item.chapter ?? "item"}`,
    topic: (item.topic || item.chapter || item.title || "Unfixed mistake").replace(/-/g, " "),
    subject: subjectLabel(item.subject || "exam prep"),
    reason: "Saved in the Mistake Bank and still waiting for a retry.",
    source: "mistakes" as const,
    href: "/mistakes",
    practiceHref: "/mistakes",
  }));

  const fromTutor: DashboardWeakTopic[] = tutor.lastUserDoubt
    ? [
        {
          id: "tutor-latest",
          topic: tutor.lastUserDoubt,
          subject: "AI Tutor",
          reason: "This is the latest doubt saved on this device.",
          source: "ai-tutor",
          href: "/ai-tutor",
          practiceHref: "/ai-tutor",
        },
      ]
    : [];

  const merged: DashboardWeakTopic[] = [];
  for (const topic of [...fromQuizzes, ...fromMocks, ...fromMistakes, ...fromTutor]) {
    if (merged.some((item) => item.topic.toLowerCase() === topic.topic.toLowerCase())) continue;
    merged.push(topic);
    if (merged.length >= 5) break;
  }

  if (merged.length === 0 && visits[0]) {
    merged.push({
      id: "visit-fallback",
      topic: visits[visits.length - 1].chapter.replace(/-/g, " "),
      subject: subjectLabel(visits[visits.length - 1].subject),
      reason: "This chapter was opened recently, but quiz evidence is still thin.",
      source: "academy",
      href: visits[visits.length - 1].href,
      practiceHref: chapterPracticeHref(grade),
    });
  }

  if (merged.length === 0) {
    merged.push(
      {
        id: "starter-vectors",
        topic: "Chapter 2 Vectors",
        subject: "Mathematics",
        reason: "A high-yield Matric chapter. Start with three MCQs, then one short question.",
        source: "exam-prep",
        href: `/academy/${grade}/math`,
        practiceHref: "/test-session",
      },
      {
        id: "starter-practical",
        topic: "Vernier Calipers readings",
        subject: "Physics practical",
        reason: "Board vivas usually start with least count and zero error.",
        source: "academy",
        href: "/practicals",
        practiceHref: "/practicals",
      },
    );
  }

  return merged.slice(0, 5);
}

function collectMockHistory(): DashboardMockAttempt[] {
  const quizzes = readQuizzesSafe()
    .slice()
    .reverse()
    .map((attempt) => ({
      id: attempt.id,
      title: `${attempt.kind === "mock" ? "Mock" : "Drill"} · ${subjectLabel(attempt.subject)} · ${attempt.chapter.replace(/-/g, " ")}`,
      subject: subjectLabel(attempt.subject),
      percentage: attempt.percentage,
      finishedAt: attempt.finishedAt,
      kind: attempt.kind,
    }));

  const tests = readTestSessionHistory().map((item, index) => ({
    id: `test-${index}-${item.finishedAt ?? index}`,
    title: item.title || item.chapter || "Board test session",
    subject: subjectLabel(item.subject || "physics"),
    percentage: Math.round(item.percentage ?? item.score ?? 0),
    finishedAt: item.finishedAt || new Date().toISOString(),
    kind: "test-session" as const,
  }));

  return [...tests, ...quizzes]
    .sort((a, b) => (a.finishedAt < b.finishedAt ? 1 : -1))
    .slice(0, 8);
}

function pickNextAction(params: {
  weakTopics: DashboardWeakTopic[];
  lastDoubt: string | null;
  practicalCount: number;
  streakDays: number;
}): DashboardNextAction {
  const weakest = params.weakTopics[0];
  if (weakest && (weakest.source === "exam-prep" || weakest.source === "test-session" || weakest.source === "mistakes")) {
    return {
      title: `Fix 3 weak MCQs in ${weakest.topic}`,
      detail: weakest.reason,
      href: weakest.practiceHref,
      cta: "Start 10-min drill",
      minutes: 10,
    };
  }
  if (params.lastDoubt) {
    return {
      title: "Ask AI Tutor about your latest Physics doubt",
      detail: params.lastDoubt,
      href: "/ai-tutor",
      cta: "Open AI Tutor",
      minutes: 10,
    };
  }
  if (params.practicalCount === 0) {
    return {
      title: "Run a 5-min Vernier Calipers Viva",
      detail: "Board practicals reward least count, zero error, and a calm spoken explanation.",
      href: "/practicals",
      cta: "Start mock viva",
      minutes: 5,
    };
  }
  if (params.streakDays === 0) {
    return {
      title: "Open today's chapter and mark one lesson complete",
      detail: "A short sitting is enough to start the streak.",
      href: "/academy",
      cta: "Open STEM Academy",
      minutes: 10,
    };
  }
  return {
    title: "Launch the next timed board mock",
    detail: "A short paper keeps the projected score honest before the next class test.",
    href: "/test-session",
    cta: "Open test session",
    minutes: 10,
  };
}

function buildTools(params: {
  tutorSessions: number;
  remaining: number | null;
  mockCount: number;
  lastMock: number | null;
  practicalCount: number;
  focusMinutes: number;
  flashcards: number;
  derivations: number;
  mistakes: number;
  papers: number;
}): ToolReadiness[] {
  return [
    {
      id: "ai-tutor",
      title: "AI Tutor & Photo Doubt",
      href: "/ai-tutor",
      status: "ready",
      summary:
        params.remaining === null
          ? `${params.tutorSessions} saved conversation${params.tutorSessions === 1 ? "" : "s"}`
          : `${params.remaining} free question${params.remaining === 1 ? "" : "s"} left`,
      metric: `${params.tutorSessions} chats`,
    },
    {
      id: "test-session",
      title: "Board Test Session",
      href: "/test-session",
      status: "ready",
      summary: params.lastMock === null ? "No mock saved on this device yet" : `Last marked attempt ${params.lastMock}%`,
      metric: `${params.mockCount} attempts`,
    },
    {
      id: "practicals",
      title: "Practical & Viva",
      href: "/practicals",
      status: "ready",
      summary:
        params.practicalCount > 0
          ? `${params.practicalCount} viva or practical attempt${params.practicalCount === 1 ? "" : "s"} on this device`
          : "Vernier Calipers and Ohm's Law stay free",
      metric: params.practicalCount > 0 ? `${params.practicalCount} saved` : "Ready",
    },
    {
      id: "study-packs",
      title: "Study Packs",
      href: "/study-packs",
      status: "ready",
      summary: "Paid FSc and board revision packs",
      metric: "Packs",
    },
    {
      id: "academy",
      title: "Academy Notes",
      href: "/academy",
      status: "ready",
      summary: "Open Matric or FSc chapter notes",
      metric: "Notes",
    },
    {
      id: "parent-report",
      title: "Parent Weekly Report",
      href: "/parent-report",
      status: "ready",
      summary: "Weekly study card preview, with a Pro read-only parent link",
      metric: "This week",
    },
    {
      id: "focus",
      title: "Focus Rooms",
      href: "/focus-rooms",
      status: "ready",
      summary:
        params.focusMinutes > 0
          ? `${params.focusMinutes} focus minutes logged today`
          : "Open a Study With Me hall and start today’s streak",
      metric: params.focusMinutes > 0 ? `${params.focusMinutes} min` : "Live",
    },
    {
      id: "flashcards",
      title: "Flashcards",
      href: "/flashcards",
      status: params.flashcards > 0 ? "ready" : "preview",
      summary: params.flashcards > 0 ? `${params.flashcards} cards saved on this device` : "Preview tile until flashcards land",
      metric: params.flashcards > 0 ? `${params.flashcards} cards` : "Preview",
    },
    {
      id: "derivations",
      title: "Derivations",
      href: "/derivations",
      status: "ready",
      summary:
        params.derivations > 0
          ? `${params.derivations} derivation${params.derivations === 1 ? "" : "s"} practised on this device`
          : "Guided BISE step marking for Physics and Math proofs",
      metric: params.derivations > 0 ? `${params.derivations} saved` : "Ready",
    },
    {
      id: "mistakes",
      title: "Mistake Bank",
      href: "/mistakes",
      status: "ready",
      summary:
        params.mistakes > 0
          ? `${params.mistakes} item${params.mistakes === 1 ? "" : "s"} waiting for a retry`
          : "Save missed MCQs and run a 10-minute weak-topic drill",
      metric: params.mistakes > 0 ? `${params.mistakes} open` : "Ready",
    },
    {
      id: "paper-grader",
      title: "Paper Grader",
      href: "/paper-grader",
      status: "ready",
      summary:
        params.papers > 0
          ? `${params.papers} free presentation grade${params.papers === 1 ? "" : "s"} used on this device`
          : "Snap a handwritten answer sheet for BISE presentation marks",
      metric: params.papers > 0 ? `${params.papers} used` : "Ready",
    },
  ];
}

export function buildLiveDashboard(options: {
  signedIn: boolean;
  displayNameFallback?: string;
}): DashboardSnapshot {
  const profile = readProfileSafe();
  const grade = normalizeGrade(profile.grade);
  const board = normalizeBoard(profile.board);
  const today = karachiDateKey();
  const { weekStart, weekEnd } = getKarachiWeekRange();
  const activityDays = readActivityDaysSafe();
  const focus = readFocusSnapshot();
  const tutor = readTutorSnapshot();
  const quizzes = readQuizzesSafe();
  const visits = readVisitsSafe();
  const completed = readCompletedSafe();
  const mocks = collectMockHistory();
  const practicals = readPracticalHistory();
  const mistakes = readMistakeItems();
  const parent = buildLocalParentSnapshot(options.displayNameFallback || "Student");

  const streakDays = Math.max(computeStreak(activityDays, today), focus.streakDays, parent.summary.streakDays);
  const dailyGoalMinutes = focus.dailyTargetMinutes || 45;
  const todayMinutes = focus.todayMinutes;
  const goalPercent = Math.max(0, Math.min(100, Math.round((todayMinutes / dailyGoalMinutes) * 100)));
  const quizAverage = average(quizzes.filter((attempt) => attempt.kind === "drill").map((attempt) => attempt.percentage));
  const mockAverage = average(
    [...quizzes.filter((attempt) => attempt.kind === "mock").map((attempt) => attempt.percentage), ...mocks.filter((item) => item.kind !== "drill").map((item) => item.percentage)],
  );
  const projectedScore = average(
    [quizAverage, mockAverage, parent.summary.overallAveragePercent].filter((value): value is number => value !== null),
  );
  const remaining = options.signedIn ? null : remainingAnonymousQuestions(tutor.questionsUsed);
  const weakTopics = collectWeakTopics(grade);
  const nextAction = pickNextAction({
    weakTopics,
    lastDoubt: tutor.lastUserDoubt,
    practicalCount: practicals.length,
    streakDays,
  });
  const accuracyTrend = mocks
    .slice()
    .reverse()
    .map((item) => item.percentage)
    .slice(-6);

  return {
    displayName: profile.displayName.trim() || options.displayNameFallback || "Student",
    grade,
    board,
    gradeLabel: gradeLabel(grade),
    boardLabel: boardLabel(board),
    streakDays,
    todayMinutes,
    dailyGoalMinutes,
    goalPercent,
    projectedScore,
    projectedLabel: projectedLabel(projectedScore),
    nextAction,
    weakTopics,
    mockHistory: mocks,
    accuracyTrend,
    analytics: {
      tutorSessions: tutor.sessions.length,
      tutorQuestionsUsed: tutor.questionsUsed,
      tutorQuestionsRemaining: remaining,
      photoDoubtAttempts: tutor.photoDoubtAttempts,
      quizAttempts: quizzes.filter((attempt) => attempt.kind === "drill").length,
      quizAveragePercent: quizAverage,
      mockAttempts: mocks.length,
      mockAveragePercent: mockAverage,
      lessonsCompleted: Object.values(completed).filter(Boolean).length,
      academyVisits: visits.length,
      practicalHint:
        practicals.length > 0
          ? `${practicals.length} practical or viva record${practicals.length === 1 ? "" : "s"} saved`
          : "No viva score saved yet · Vernier Calipers is the fastest starter",
      focusMinutesToday: focus.todayMinutes,
      focusSessionsToday: focus.todaySessions,
      activeDaysThisWeek: activityDays.filter((day) => day >= weekStart && day <= weekEnd).length,
    },
    tools: buildTools({
      tutorSessions: tutor.sessions.length,
      remaining,
      mockCount: mocks.length,
      lastMock: mocks[0]?.percentage ?? null,
      practicalCount: practicals.length,
      focusMinutes: focus.todayMinutes,
      flashcards: readToolCount("flashcards"),
      derivations: readToolCount("derivations"),
      mistakes: mistakes.length,
      papers: readToolCount("paper-grader"),
    }),
    parentPreview: {
      activeDays: parent.summary.activeDays,
      lessonsCompleted: parent.summary.lessonsCompleted,
      overallAveragePercent: parent.summary.overallAveragePercent,
      vivaReadinessPercent: parent.summary.practicalViva.readinessPercent,
      vivaReadinessLabel: parent.summary.practicalViva.readinessLabel,
      friendlyNote: parent.summary.friendlyNote,
    },
    hasLocalProgress: storageKeysPresent() || quizzes.length > 0 || visits.length > 0 || tutor.sessions.length > 0,
  };
}
