/**
 * Client-side Personal Mistake Bank.
 * Other features can call `logMistake()` after a wrong MCQ, quiz item, or tutor doubt.
 * Persistence is localStorage-first so the bank works without a live database.
 */

export const MISTAKE_BANK_STORAGE_KEY = "toi_mistake_bank_v1";
export const MISTAKE_BANK_META_KEY = "toi_mistake_bank_meta_v1";
export const FREE_MISTAKE_LIMIT = 15;

export const ERROR_TYPES = [
  "Concept Gap",
  "Formula Slip",
  "Sign / Algebra Error",
  "SI Unit / Conversion Mistake",
  "Misread Question",
  "Paper Presentation",
] as const;

export type ErrorType = (typeof ERROR_TYPES)[number];

export const MASTERY_STATUSES = ["Needs Review", "Improving", "Mastered"] as const;
export type MasteryStatus = (typeof MASTERY_STATUSES)[number];

export const CLASS_LEVELS = ["9th", "10th", "11th", "12th"] as const;
export type MistakeClassLevel = (typeof CLASS_LEVELS)[number];

export const BOARD_OPTIONS = ["FBISE", "Punjab BISE", "Sindh", "KPK", "Other"] as const;
export type MistakeBoard = (typeof BOARD_OPTIONS)[number];

export const SUBJECT_OPTIONS = [
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "Computer Science",
] as const;
export type MistakeSubject = (typeof SUBJECT_OPTIONS)[number] | string;

export type MistakeSource =
  | "manual"
  | "demo"
  | "exam-prep"
  | "test-session"
  | "quiz"
  | "tutor";

export type MistakeRecord = {
  id: string;
  question: string;
  topic: string;
  subject: string;
  classLevel: string;
  board: string;
  wrongAnswer: string;
  correctAnswer: string;
  explanation: string;
  errorType: ErrorType;
  status: MasteryStatus;
  reviewCount: number;
  correctStreak: number;
  nextReviewAt: string;
  lastReviewedAt: string | null;
  createdAt: string;
  source: MistakeSource;
  sourceId?: string;
  attachmentId?: string;
  isDemo?: boolean;
};

export type MistakeBankMeta = {
  demoMode: boolean;
  drillStreak: number;
  lastDrillDate: string | null;
  totalDrillsCompleted: number;
};

export type LogMistakeInput = {
  question: string;
  topic?: string;
  subject?: string;
  classLevel?: string;
  board?: string;
  wrongAnswer?: string;
  correctAnswer?: string;
  explanation?: string;
  errorType?: ErrorType;
  source?: MistakeSource;
  sourceId?: string;
  attachmentId?: string;
};

export type LogMistakeResult =
  | { ok: true; mistake: MistakeRecord; created: boolean }
  | { ok: false; reason: "limit" | "invalid" | "unavailable"; message: string };

export type WeakTopicRow = {
  key: string;
  label: string;
  count: number;
  unmastered: number;
};

export type MistakeAnalytics = {
  total: number;
  dueToday: number;
  needsReview: number;
  improving: number;
  mastered: number;
  bySubject: WeakTopicRow[];
  byChapter: WeakTopicRow[];
  byErrorType: WeakTopicRow[];
  heatmap: Array<{ subject: string; chapter: string; count: number }>;
};

const SRS_INTERVAL_DAYS: Record<MasteryStatus, number> = {
  "Needs Review": 1,
  Improving: 3,
  Mastered: 7,
};

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function nowIso(): string {
  return new Date().toISOString();
}

function addDaysIso(days: number, from = new Date()): string {
  const next = new Date(from);
  next.setDate(next.getDate() + days);
  return next.toISOString();
}

function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function todayKey(): string {
  return startOfToday().toISOString().slice(0, 10);
}

function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `mb_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function isErrorType(value: unknown): value is ErrorType {
  return typeof value === "string" && (ERROR_TYPES as readonly string[]).includes(value);
}

export function inferErrorType(question: string, explanation = ""): ErrorType {
  const text = `${question} ${explanation}`.toLowerCase();
  if (/\b(si unit|convert|conversion|cm|mm|km\/h|ms-1|metre|meter|kelvin)\b/.test(text)) {
    return "SI Unit / Conversion Mistake";
  }
  if (/\b(sign error|negative sign|plus or minus|algebraic slip|factoris(?:e|ing)|rearrang(?:e|ing))\b/.test(text)) {
    return "Sign / Algebra Error";
  }
  if (/\b(formula|v\s*=|f\s*=\s*ma|e\s*=\s*mc)\b/.test(text)) {
    return "Formula Slip";
  }
  if (/\b(not true|incorrect statement|except|which of the following is not)\b/.test(text)) {
    return "Misread Question";
  }
  if (/\b(diagram|label|heading|presentation|step)\b/.test(text)) {
    return "Paper Presentation";
  }
  return "Concept Gap";
}

export function mapExamPrepSubject(subject: string): string {
  if (subject === "math") return "Mathematics";
  if (subject === "physics") return "Physics";
  if (subject === "chemistry") return "Chemistry";
  if (subject === "cs" || subject === "computer") return "Computer Science";
  if (subject === "biology") return "Biology";
  return subject;
}

export function mapExamPrepClass(classLevel: string): string {
  if (classLevel === "9" || classLevel === "9th") return "9th";
  if (classLevel === "10" || classLevel === "10th") return "10th";
  if (classLevel === "11" || classLevel === "11th") return "11th";
  if (classLevel === "12" || classLevel === "12th") return "12th";
  return classLevel;
}

export function mapExamPrepBoard(board: string): string {
  if (board === "fbise") return "FBISE";
  if (board === "punjab") return "Punjab BISE";
  if (board === "sindh") return "Sindh";
  if (board === "kpk") return "KPK";
  return board || "FBISE";
}

function defaultMeta(): MistakeBankMeta {
  return {
    demoMode: true,
    drillStreak: 0,
    lastDrillDate: null,
    totalDrillsCompleted: 0,
  };
}

function readJson<T>(key: string, fallback: T): T {
  if (!canUseStorage()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage may be disabled or full; keep the UI usable.
  }
}

function sanitizeMistake(raw: unknown): MistakeRecord | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Partial<MistakeRecord>;
  if (typeof row.question !== "string" || !row.question.trim()) return null;
  const errorType = isErrorType(row.errorType) ? row.errorType : "Concept Gap";
  const status: MasteryStatus =
    row.status === "Improving" || row.status === "Mastered" ? row.status : "Needs Review";
  return {
    id: typeof row.id === "string" && row.id ? row.id : createId(),
    question: row.question.trim(),
    topic: typeof row.topic === "string" && row.topic.trim() ? row.topic.trim() : "General",
    subject: typeof row.subject === "string" && row.subject.trim() ? row.subject.trim() : "Mathematics",
    classLevel: typeof row.classLevel === "string" && row.classLevel.trim() ? row.classLevel.trim() : "9th",
    board: typeof row.board === "string" && row.board.trim() ? row.board.trim() : "FBISE",
    wrongAnswer: typeof row.wrongAnswer === "string" ? row.wrongAnswer : "",
    correctAnswer: typeof row.correctAnswer === "string" ? row.correctAnswer : "",
    explanation: typeof row.explanation === "string" ? row.explanation : "",
    errorType,
    status,
    reviewCount: typeof row.reviewCount === "number" ? row.reviewCount : 0,
    correctStreak: typeof row.correctStreak === "number" ? row.correctStreak : 0,
    nextReviewAt: typeof row.nextReviewAt === "string" ? row.nextReviewAt : nowIso(),
    lastReviewedAt: typeof row.lastReviewedAt === "string" ? row.lastReviewedAt : null,
    createdAt: typeof row.createdAt === "string" ? row.createdAt : nowIso(),
    source: row.source ?? "manual",
    sourceId: typeof row.sourceId === "string" ? row.sourceId : undefined,
    attachmentId: typeof row.attachmentId === "string" && /^[a-zA-Z0-9_-]{1,100}$/.test(row.attachmentId) ? row.attachmentId : undefined,
    isDemo: Boolean(row.isDemo),
  };
}

export function getDemoMistakes(): MistakeRecord[] {
  const createdAt = nowIso();
  const dueNow = addDaysIso(0);
  const samples: Array<Omit<MistakeRecord, "id" | "createdAt" | "nextReviewAt" | "lastReviewedAt" | "reviewCount" | "correctStreak" | "status" | "source" | "isDemo">> = [
    {
      question: "A 2 kg trolley speeds up from 0 to 10 m/s in 4 s. The unbalanced force is:",
      topic: "Unit 3: Dynamics",
      subject: "Physics",
      classLevel: "9th",
      board: "Punjab BISE",
      wrongAnswer: "20 N",
      correctAnswer: "5 N",
      explanation: "Use F = ma with a = (v − u)/t = 10/4 = 2.5 m/s², so F = 2 × 2.5 = 5 N. Students often multiply mass by final speed.",
      errorType: "Formula Slip",
    },
    {
      question: "Convert 72 km/h into SI units.",
      topic: "Unit 1: Physical Quantities & Measurement",
      subject: "Physics",
      classLevel: "9th",
      board: "FBISE",
      wrongAnswer: "72 m/s",
      correctAnswer: "20 m/s",
      explanation: "Multiply by 5/18: 72 × 5/18 = 20 m/s. Board papers deduct the mark if the SI unit is missing.",
      errorType: "SI Unit / Conversion Mistake",
    },
    {
      question: "If A is a 2×3 matrix, the order of Aᵀ is:",
      topic: "Unit 1: Matrices & Determinants",
      subject: "Mathematics",
      classLevel: "9th",
      board: "FBISE",
      wrongAnswer: "2×3",
      correctAnswer: "3×2",
      explanation: "Transpose swaps rows and columns. A 2×3 matrix becomes 3×2.",
      errorType: "Concept Gap",
    },
    {
      question: "Solve 2x − 5 = 9. The value of x is:",
      topic: "Unit 7: Linear Equations & Inequalities",
      subject: "Mathematics",
      classLevel: "9th",
      board: "Punjab BISE",
      wrongAnswer: "2",
      correctAnswer: "7",
      explanation: "2x = 9 + 5 = 14, so x = 7. A common slip is moving −5 without changing the sign.",
      errorType: "Sign / Algebra Error",
    },
    {
      question: "Which of the following is NOT a vector quantity?",
      topic: "Unit 2: Kinematics",
      subject: "Physics",
      classLevel: "9th",
      board: "FBISE",
      wrongAnswer: "Velocity",
      correctAnswer: "Speed",
      explanation: "The question asks for the exception. Speed has magnitude only, so it is a scalar.",
      errorType: "Misread Question",
    },
    {
      question: "Write the balanced equation for photosynthesis and label the products.",
      topic: "Unit 6: Enzymes / Plant physiology crossover",
      subject: "Biology",
      classLevel: "9th",
      board: "Punjab BISE",
      wrongAnswer: "CO2 + H2O → sugar (no labels, unbalanced)",
      correctAnswer: "6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂, with sunlight and chlorophyll indicated",
      explanation: "BISE markers award presentation marks for a balanced equation, state symbols or conditions, and labelled products.",
      errorType: "Paper Presentation",
    },
    {
      question: "The pH of a 0.001 M HCl solution is:",
      topic: "Unit 8: Chemical Reactivity / Acids",
      subject: "Chemistry",
      classLevel: "10th",
      board: "FBISE",
      wrongAnswer: "0.001",
      correctAnswer: "3",
      explanation: "pH = −log[H⁺] = −log(10⁻³) = 3. Students often write the concentration instead of pH.",
      errorType: "Concept Gap",
    },
    {
      question: "In a series circuit, if one bulb fuses, the other bulbs:",
      topic: "Current Electricity",
      subject: "Physics",
      classLevel: "10th",
      board: "Punjab BISE",
      wrongAnswer: "Glow brighter",
      correctAnswer: "Stop glowing because the circuit is broken",
      explanation: "Series components share one path. An open fuse stops current everywhere.",
      errorType: "Concept Gap",
    },
  ];

  return samples.map((sample, index) => ({
    ...sample,
    id: `demo-${index + 1}`,
    status: index < 5 ? "Needs Review" : index < 7 ? "Improving" : "Mastered",
    reviewCount: index,
    correctStreak: index >= 7 ? 2 : index >= 5 ? 1 : 0,
    nextReviewAt: dueNow,
    lastReviewedAt: null,
    createdAt,
    source: "demo",
    isDemo: true,
  }));
}

export function loadMistakeBankMeta(): MistakeBankMeta {
  const stored = readJson<Partial<MistakeBankMeta>>(MISTAKE_BANK_META_KEY, {});
  return {
    ...defaultMeta(),
    ...stored,
    demoMode: stored.demoMode !== false,
  };
}

export function saveMistakeBankMeta(meta: MistakeBankMeta): void {
  writeJson(MISTAKE_BANK_META_KEY, meta);
}

export function loadMistakes(): MistakeRecord[] {
  const rows = readJson<unknown[]>(MISTAKE_BANK_STORAGE_KEY, []);
  if (!Array.isArray(rows)) return [];
  return rows.map(sanitizeMistake).filter((row): row is MistakeRecord => Boolean(row));
}

export function saveMistakes(mistakes: MistakeRecord[]): void {
  writeJson(MISTAKE_BANK_STORAGE_KEY, mistakes);
}

export function getVisibleMistakes(options?: { includeDemo?: boolean }): MistakeRecord[] {
  const meta = loadMistakeBankMeta();
  const stored = loadMistakes().filter((item) => !item.isDemo);
  if (options?.includeDemo === false) return stored;
  if (meta.demoMode && stored.length === 0) return getDemoMistakes();
  return stored;
}

export function countSavedMistakes(): number {
  return loadMistakes().filter((item) => !item.isDemo).length;
}

export function canAddMistake(isPro: boolean): boolean {
  return isPro || countSavedMistakes() < FREE_MISTAKE_LIMIT;
}

export function logMistake(input: LogMistakeInput, options?: { isPro?: boolean }): LogMistakeResult {
  if (!canUseStorage()) {
    return { ok: false, reason: "unavailable", message: "Mistake Bank storage is unavailable." };
  }

  const question = input.question?.trim();
  if (!question) {
    return { ok: false, reason: "invalid", message: "A question or topic is required." };
  }

  try {
    const meta = loadMistakeBankMeta();
    const existing = loadMistakes().filter((item) => !item.isDemo);
    const sourceId = input.sourceId?.trim();
    if (sourceId) {
      const duplicate = existing.find((item) => item.sourceId === sourceId);
      if (duplicate) {
        return { ok: true, mistake: duplicate, created: false };
      }
    }

    const isPro = Boolean(options?.isPro);
    if (!isPro && existing.length >= FREE_MISTAKE_LIMIT) {
      return {
        ok: false,
        reason: "limit",
        message: `Free Mistake Bank holds ${FREE_MISTAKE_LIMIT} mistakes. Upgrade to AI Tutor Pro for unlimited capacity.`,
      };
    }

    const mistake: MistakeRecord = {
      id: createId(),
      question,
      topic: input.topic?.trim() || "General",
      subject: input.subject?.trim() || "Mathematics",
      classLevel: input.classLevel?.trim() || "9th",
      board: input.board?.trim() || "FBISE",
      wrongAnswer: input.wrongAnswer?.trim() || "",
      correctAnswer: input.correctAnswer?.trim() || "",
      explanation: input.explanation?.trim() || "",
      errorType: input.errorType && isErrorType(input.errorType)
        ? input.errorType
        : inferErrorType(question, input.explanation),
      status: "Needs Review",
      reviewCount: 0,
      correctStreak: 0,
      nextReviewAt: nowIso(),
      lastReviewedAt: null,
      createdAt: nowIso(),
      source: input.source ?? "manual",
      sourceId,
      attachmentId: input.attachmentId,
      isDemo: false,
    };

    saveMistakes([mistake, ...existing]);
    if (meta.demoMode) {
      saveMistakeBankMeta({ ...meta, demoMode: false });
    }
    return { ok: true, mistake, created: true };
  } catch {
    return { ok: false, reason: "unavailable", message: "Could not save this mistake." };
  }
}

export function updateMistake(id: string, patch: Partial<MistakeRecord>): MistakeRecord | null {
  const mistakes = loadMistakes().filter((item) => !item.isDemo);
  const index = mistakes.findIndex((item) => item.id === id);
  if (index < 0) return null;
  const next = sanitizeMistake({ ...mistakes[index], ...patch, id, isDemo: false });
  if (!next) return null;
  mistakes[index] = next;
  saveMistakes(mistakes);
  return next;
}

export function deleteMistake(id: string): void {
  saveMistakes(loadMistakes().filter((item) => item.id !== id && !item.isDemo));
}

export function isDueToday(mistake: MistakeRecord, now = new Date()): boolean {
  if (mistake.status === "Mastered") {
    return new Date(mistake.nextReviewAt).getTime() <= now.getTime();
  }
  return new Date(mistake.nextReviewAt).getTime() <= now.getTime() || mistake.status === "Needs Review";
}

export function getDueMistakes(mistakes: MistakeRecord[], now = new Date()): MistakeRecord[] {
  return mistakes.filter((item) => isDueToday(item, now));
}

export function applyReviewResult(mistake: MistakeRecord, correct: boolean): MistakeRecord {
  const reviewedAt = nowIso();
  if (!correct) {
    return {
      ...mistake,
      status: "Needs Review",
      reviewCount: mistake.reviewCount + 1,
      correctStreak: 0,
      lastReviewedAt: reviewedAt,
      nextReviewAt: addDaysIso(SRS_INTERVAL_DAYS["Needs Review"]),
    };
  }

  const nextStreak = mistake.correctStreak + 1;
  const status: MasteryStatus = nextStreak >= 2 ? "Mastered" : "Improving";
  return {
    ...mistake,
    status,
    reviewCount: mistake.reviewCount + 1,
    correctStreak: nextStreak,
    lastReviewedAt: reviewedAt,
    nextReviewAt: addDaysIso(SRS_INTERVAL_DAYS[status]),
  };
}

export function recordDrillCompletion(meta: MistakeBankMeta): MistakeBankMeta {
  const today = todayKey();
  let drillStreak = meta.drillStreak;
  if (meta.lastDrillDate === today) {
    drillStreak = Math.max(1, drillStreak);
  } else if (meta.lastDrillDate) {
    const previous = new Date(`${meta.lastDrillDate}T00:00:00`);
    const diffDays = Math.round((startOfToday().getTime() - previous.getTime()) / 86_400_000);
    drillStreak = diffDays === 1 ? drillStreak + 1 : 1;
  } else {
    drillStreak = 1;
  }
  return {
    ...meta,
    drillStreak,
    lastDrillDate: today,
    totalDrillsCompleted: meta.totalDrillsCompleted + 1,
  };
}

function tally(
  mistakes: MistakeRecord[],
  keyFn: (item: MistakeRecord) => string,
): WeakTopicRow[] {
  const map = new Map<string, WeakTopicRow>();
  for (const item of mistakes) {
    const key = keyFn(item) || "General";
    const current = map.get(key) ?? { key, label: key, count: 0, unmastered: 0 };
    current.count += 1;
    if (item.status !== "Mastered") current.unmastered += 1;
    map.set(key, current);
  }
  return Array.from(map.values()).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

export function buildMistakeAnalytics(mistakes: MistakeRecord[]): MistakeAnalytics {
  const dueToday = getDueMistakes(mistakes).length;
  const heatmapMap = new Map<string, { subject: string; chapter: string; count: number }>();
  for (const item of mistakes) {
    const key = `${item.subject}::${item.topic}`;
    const current = heatmapMap.get(key) ?? { subject: item.subject, chapter: item.topic, count: 0 };
    current.count += 1;
    heatmapMap.set(key, current);
  }

  return {
    total: mistakes.length,
    dueToday,
    needsReview: mistakes.filter((item) => item.status === "Needs Review").length,
    improving: mistakes.filter((item) => item.status === "Improving").length,
    mastered: mistakes.filter((item) => item.status === "Mastered").length,
    bySubject: tally(mistakes, (item) => item.subject),
    byChapter: tally(mistakes, (item) => item.topic),
    byErrorType: tally(mistakes, (item) => item.errorType),
    heatmap: Array.from(heatmapMap.values()).sort((a, b) => b.count - a.count),
  };
}

export function pickDrillQueue(mistakes: MistakeRecord[], limit = 8): MistakeRecord[] {
  const due = getDueMistakes(mistakes);
  const unmastered = mistakes.filter(
    (item) => item.status !== "Mastered" && !due.some((dueItem) => dueItem.id === item.id),
  );
  return [...due, ...unmastered].slice(0, limit);
}

export function buildLocalFixPlan(mistakes: MistakeRecord[]): string {
  const analytics = buildMistakeAnalytics(mistakes);
  const topSubject = analytics.bySubject[0]?.label ?? "your weakest subject";
  const topChapter = analytics.byChapter[0]?.label ?? "the chapter with the most misses";
  const topError = analytics.byErrorType[0]?.label ?? "Concept Gap";
  return [
    `7-day board-exam fix plan (offline fallback)`,
    ``,
    `Pattern: most lost marks currently come from ${topError} in ${topSubject}, especially ${topChapter}.`,
    ``,
    `Day 1 — Re-read the textbook definition and SLO for ${topChapter}. Write the formula or law from memory.`,
    `Day 2 — Redo every Needs Review item in ${topSubject} without looking at the solution.`,
    `Day 3 — Drill SI units, signs, and formula rearrangement for 10 minutes. Circle the unit on every numerical.`,
    `Day 4 — Attempt 8 mixed MCQs from ${topChapter}. Log every miss with an error-type tag.`,
    `Day 5 — Practise one short question and one numerical, showing Given / Required / Formula / Substitution / Answer with unit.`,
    `Day 6 — Spaced review of Improving items. Only mark Mastered after two clean recalls.`,
    `Day 7 — Timed 20-minute mixed paper. Compare new misses with this week's error tags and update the bank.`,
    ``,
    `Keep the Mistake Bank open after every quiz so the same slip does not cost marks twice.`,
  ].join("\n");
}
