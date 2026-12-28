export type DashboardBoardId = "punjab" | "fbise";
export type DashboardGradeId = "9th" | "10th" | "11th" | "12th";

export type WeakTopicSource = "test-session" | "exam-prep" | "ai-tutor" | "mistakes" | "academy";

export type DashboardWeakTopic = {
  id: string;
  topic: string;
  subject: string;
  reason: string;
  source: WeakTopicSource;
  href: string;
  practiceHref: string;
};

export type DashboardMockAttempt = {
  id: string;
  title: string;
  subject: string;
  percentage: number;
  finishedAt: string;
  kind: "mock" | "drill" | "test-session";
};

export type DashboardNextAction = {
  title: string;
  detail: string;
  href: string;
  cta: string;
  minutes: number;
};

export type ToolReadiness = {
  id: string;
  title: string;
  href: string;
  status: "ready" | "preview";
  summary: string;
  metric: string | null;
};

export type FeatureAnalytics = {
  tutorSessions: number;
  tutorQuestionsUsed: number;
  tutorQuestionsRemaining: number | null;
  photoDoubtAttempts: number;
  quizAttempts: number;
  quizAveragePercent: number | null;
  mockAttempts: number;
  mockAveragePercent: number | null;
  lessonsCompleted: number;
  academyVisits: number;
  practicalHint: string;
  focusMinutesToday: number;
  focusSessionsToday: number;
  activeDaysThisWeek: number;
};

export type DashboardSnapshot = {
  displayName: string;
  grade: DashboardGradeId;
  board: DashboardBoardId;
  gradeLabel: string;
  boardLabel: string;
  streakDays: number;
  todayMinutes: number;
  dailyGoalMinutes: number;
  goalPercent: number;
  projectedScore: number | null;
  projectedLabel: string;
  nextAction: DashboardNextAction;
  weakTopics: DashboardWeakTopic[];
  mockHistory: DashboardMockAttempt[];
  accuracyTrend: number[];
  weeklyActivity: boolean[];
  analytics: FeatureAnalytics;
  tools: ToolReadiness[];
  parentPreview: {
    activeDays: number;
    lessonsCompleted: number;
    overallAveragePercent: number | null;
    vivaReadinessPercent: number;
    vivaReadinessLabel: string;
    friendlyNote: string;
  };
  hasLocalProgress: boolean;
};
