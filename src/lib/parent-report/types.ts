export type WeakTopic = {
  topic: string;
  subject: string;
  reason: string;
  nextStep: string;
};

export type PracticalVivaSummary = {
  readinessLabel: string;
  readinessPercent: number;
  scienceLessonsStudied: number;
  applicationAccuracy: number | null;
  summary: string;
  nextSteps: string[];
};

export type ParentWeeklySummary = {
  activeDays: number;
  streakDays: number;
  lessonsCompleted: number;
  chaptersCompleted: number;
  lessonsStudiedThisWeek: number;
  quizAttempts: number;
  quizAveragePercent: number | null;
  mockAttempts: number;
  mockAveragePercent: number | null;
  overallAveragePercent: number | null;
  practicalViva: PracticalVivaSummary;
  weakTopics: WeakTopic[];
  friendlyNote: string;
};

export type ParentReportSnapshot = {
  displayName: string;
  gradeLabel: string;
  boardLabel: string;
  weekStart: string;
  weekEnd: string;
  summary: ParentWeeklySummary;
  updatedAt?: string;
};

export type StudentProgressProfile = {
  displayName: string;
  grade: string;
  board: string;
};

export type AcademyVisit = {
  href: string;
  grade: string;
  subject: string;
  chapter: string;
  lesson: string;
  visitedAt: string;
  completed: boolean;
};

export type QuizAttempt = {
  id: string;
  kind: "drill" | "mock";
  classLevel: string;
  subject: string;
  board: string;
  chapter: string;
  correct: number;
  attempted: number;
  total: number;
  percentage: number;
  applicationCorrect: number;
  applicationTotal: number;
  chapterScores: { chapter: string; correct: number; total: number; percentage: number }[];
  finishedAt: string;
};
