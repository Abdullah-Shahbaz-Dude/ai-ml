export const PAPER_GRADER_BOARDS = ["punjab", "federal"] as const;
export type PaperGraderBoard = (typeof PAPER_GRADER_BOARDS)[number];

export const PAPER_GRADER_QUESTION_TYPES = ["numerical", "short", "long"] as const;
export type PaperGraderQuestionType = (typeof PAPER_GRADER_QUESTION_TYPES)[number];

export const PAPER_GRADER_GRADES = ["9th", "10th", "11th", "12th"] as const;
export type PaperGraderGrade = (typeof PAPER_GRADER_GRADES)[number];

export const PAPER_GRADER_SUBJECTS = [
  "physics",
  "math",
  "chemistry",
  "biology",
  "computer",
] as const;
export type PaperGraderSubject = (typeof PAPER_GRADER_SUBJECTS)[number];

export const FREE_PAPER_GRADES = 2;
export const PAPER_GRADER_FREE_LIMIT_CODE = "PAPER_GRADER_FREE_LIMIT";
export const PAPER_GRADER_PRO_REQUIRED_CODE = "PAPER_GRADER_PRO_REQUIRED";

export const MAX_QUESTION_PROMPT_CHARS = 2000;

export type DeductionSeverity = "high" | "medium" | "low";

export type MarkDeduction = {
  id: string;
  category: string;
  marksLost: number;
  detail: string;
  severity: DeductionSeverity;
};

export type PaperGradeResult = {
  estimatedScore: number;
  maxScore: number;
  potentialScore: number;
  scoreLabel: string;
  potentialLabel: string;
  transcription: string;
  questionIdentified: string;
  deductions: MarkDeduction[];
  topperRewrite: string;
  examinerNotes: string[];
  shareSummary: string;
  deepRubric: boolean;
};

export type PaperGradeSource = "gemini" | "fallback" | "demo";

export type PaperGraderAccess = {
  signedIn: boolean;
  isPro: boolean;
};

export const BOARD_OPTIONS: Array<{
  id: PaperGraderBoard;
  label: string;
  shortLabel: string;
  hint: string;
}> = [
  {
    id: "punjab",
    label: "Punjab BISE",
    shortLabel: "Punjab",
    hint: "Lahore, Rawalpindi, Multan, Faisalabad and other Punjab boards. Strict step-wise headings.",
  },
  {
    id: "federal",
    label: "FBISE",
    shortLabel: "FBISE",
    hint: "Federal Board. SLO-style concept marks plus method, units, and presentation.",
  },
];

export const QUESTION_TYPE_OPTIONS: Array<{
  id: PaperGraderQuestionType;
  label: string;
  hint: string;
  marks: number[];
}> = [
  {
    id: "numerical",
    label: "Numerical (3 or 5 Marks)",
    hint: "Given / To Find / Formula / Solution / Result with SI units.",
    marks: [3, 5],
  },
  {
    id: "short",
    label: "Short Question (2 Marks)",
    hint: "Definition, key terms, and a concise board-length answer.",
    marks: [2],
  },
  {
    id: "long",
    label: "Long Question / Derivation (4, 5, or 8 Marks)",
    hint: "Headings, labelled diagram, derivation steps, and a closing statement.",
    marks: [4, 5, 8],
  },
];

export const GRADE_OPTIONS: Array<{ id: PaperGraderGrade; label: string }> = [
  { id: "9th", label: "9th" },
  { id: "10th", label: "10th" },
  { id: "11th", label: "11th" },
  { id: "12th", label: "12th" },
];

export const SUBJECT_OPTIONS: Array<{
  id: PaperGraderSubject;
  label: string;
}> = [
  { id: "physics", label: "Physics" },
  { id: "math", label: "Mathematics" },
  { id: "chemistry", label: "Chemistry" },
  { id: "biology", label: "Biology" },
  { id: "computer", label: "Computer Science" },
];

export function isPaperGraderBoard(value: unknown): value is PaperGraderBoard {
  return typeof value === "string" && (PAPER_GRADER_BOARDS as readonly string[]).includes(value);
}

export function isPaperGraderQuestionType(value: unknown): value is PaperGraderQuestionType {
  return (
    typeof value === "string" &&
    (PAPER_GRADER_QUESTION_TYPES as readonly string[]).includes(value)
  );
}

export function isPaperGraderGrade(value: unknown): value is PaperGraderGrade {
  return typeof value === "string" && (PAPER_GRADER_GRADES as readonly string[]).includes(value);
}

export function isPaperGraderSubject(value: unknown): value is PaperGraderSubject {
  return typeof value === "string" && (PAPER_GRADER_SUBJECTS as readonly string[]).includes(value);
}

export function allowedMarksForType(questionType: PaperGraderQuestionType): number[] {
  return QUESTION_TYPE_OPTIONS.find((option) => option.id === questionType)?.marks ?? [5];
}

export function defaultMarksForType(questionType: PaperGraderQuestionType): number {
  return allowedMarksForType(questionType)[0] ?? 5;
}

export function isAllowedMarks(questionType: PaperGraderQuestionType, marks: unknown): marks is number {
  return typeof marks === "number" && allowedMarksForType(questionType).includes(marks);
}

export function boardLabel(board: PaperGraderBoard): string {
  return BOARD_OPTIONS.find((option) => option.id === board)?.label ?? "Punjab BISE";
}

export function subjectLabel(subject: PaperGraderSubject): string {
  return SUBJECT_OPTIONS.find((option) => option.id === subject)?.label ?? "Physics";
}

export function gradeLabel(grade: PaperGraderGrade): string {
  switch (grade) {
    case "9th":
      return "Class 9th (Matric Part I)";
    case "10th":
      return "Class 10th (Matric Part II)";
    case "11th":
      return "1st Year / FSc Part I";
    case "12th":
      return "2nd Year / FSc Part II";
  }
}

export function questionTypeLabel(questionType: PaperGraderQuestionType): string {
  return QUESTION_TYPE_OPTIONS.find((option) => option.id === questionType)?.label ?? questionType;
}

export function formatScore(score: number, maxScore: number): string {
  const rounded = Math.round(score * 2) / 2;
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  return `${text} / ${maxScore}`;
}

export function clampHalfMark(value: number, maxScore: number): number {
  if (!Number.isFinite(value)) return 0;
  const clamped = Math.max(0, Math.min(maxScore, value));
  return Math.round(clamped * 2) / 2;
}
