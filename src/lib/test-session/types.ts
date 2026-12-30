export type BoardId = "punjab" | "fbise";
export type GradeId = "9th" | "10th" | "11th" | "12th";
export type AcademySubjectSlug =
  | "physics"
  | "math"
  | "computer"
  | "chemistry"
  | "biology";

export type FrequencyBadge =
  | "High Probability"
  | "Frequently Repeated"
  | "Core Exam Topic"
  | "Supporting Topic";

export type HighYieldQuestion = {
  id: string;
  type: "mcq" | "short" | "long" | "numerical";
  prompt: string;
  options?: string[];
  source: string;
};

export type RadarChapter = {
  chapterNo: number;
  folder: string;
  slug: string;
  title: string;
  academyHref: string;
  lessonHref: string | null;
  badge: FrequencyBadge;
  frequencyScore: number;
  pairingHint: string;
  unlocked: boolean;
  highYieldQuestions: HighYieldQuestion[];
  questionCount: number;
  lockedQuestionCount: number;
};

export type SubjectOption = {
  slug: AcademySubjectSlug;
  label: string;
};

export type GradeOption = {
  id: GradeId;
  label: string;
  shortLabel: string;
};

export type RadarCatalog = {
  board: BoardId;
  grade: GradeId;
  subject: AcademySubjectSlug;
  subjectLabel: string;
  boardLabel: string;
  gradeLabel: string;
  pairingTitle: string | null;
  totalMarks: number;
  timeAllowed: string;
  freeChapterCount: number;
  isPro: boolean;
  chapters: RadarChapter[];
  practiceQuestionCount: number;
};

export type PaperMcq = {
  id: string;
  number: number;
  chapter: string;
  chapterNo: number;
  prompt: string;
  options: string[];
  correctIndex: number;
  marks: number;
  explanation?: string;
};

export type PaperShortQuestion = {
  id: string;
  number: number;
  chapter: string;
  chapterNo: number;
  prompt: string;
  marks: number;
  modelAnswer: string;
};

export type PaperLongQuestion = {
  id: string;
  number: number;
  chapter: string;
  chapterNo: number;
  marks: number;
  partA: { prompt: string; marks: number; modelAnswer: string };
  partB: { prompt: string; marks: number; modelAnswer: string };
};

export type MockPaper = {
  id: string;
  source: "gemini" | "syllabus-bank";
  board: BoardId;
  grade: GradeId;
  subject: AcademySubjectSlug;
  title: string;
  boardName: string;
  subjectLabel: string;
  gradeLabel: string;
  timeMinutes: number;
  totalMarks: number;
  instructions: string[];
  sectionA: {
    title: string;
    rule: string;
    marks: number;
    questions: PaperMcq[];
  };
  sectionB: {
    title: string;
    rule: string;
    attempt: number;
    given: number;
    marksEach: number;
    marks: number;
    questions: PaperShortQuestion[];
  };
  sectionC: {
    title: string;
    rule: string;
    attempt: number;
    given: number;
    marks: number;
    questions: PaperLongQuestion[];
  };
};

export type WrittenAnswerMap = Record<string, string>;
export type McqAnswerMap = Record<string, number>;

export type SectionScore = {
  awarded: number;
  max: number;
  attempted: number;
  detail: string;
};

export type WeakTopic = {
  chapter: string;
  chapterNo: number;
  marksLost: number;
  advice: string;
  academyHref: string | null;
  tutorHref: string;
};

export type GradeReport = {
  awarded: number;
  totalMarks: number;
  percentage: number;
  projectedLabel: string;
  sections: {
    A: SectionScore;
    B: SectionScore;
    C: SectionScore;
  };
  mcqResults: Array<{
    id: string;
    correct: boolean;
    selected: number | null;
    correctIndex: number;
  }>;
  writtenFeedback: Array<{
    id: string;
    awarded: number;
    max: number;
    comment: string;
  }>;
  weakTopics: WeakTopic[];
  grader: "gemini" | "rubric-fallback";
};

export const FREE_CHAPTER_COUNT = 2;

export const BOARD_OPTIONS: Array<{ id: BoardId; label: string; hint: string }> = [
  { id: "punjab", label: "Punjab Board (BISE)", hint: "Lahore, Rawalpindi, Faisalabad, Multan & sister boards" },
  { id: "fbise", label: "Federal Board (FBISE)", hint: "Islamabad SLO / SSC & HSSC papers" },
];

export const GRADE_OPTIONS: GradeOption[] = [
  { id: "9th", label: "9th (Matric Part I)", shortLabel: "9th" },
  { id: "10th", label: "10th (Matric Part II)", shortLabel: "10th" },
  { id: "11th", label: "1st Year / FSc Part 1", shortLabel: "1st Year" },
  { id: "12th", label: "2nd Year / FSc Part 2", shortLabel: "2nd Year" },
];


export type PracticeQuestion = {
  id: string;
  chapterNo: number;
  chapterTitle: string;
  statement: string;
  parts: Array<{ label: string; text: string }>;
  multipleChoice: boolean;
};
export type PracticePaper = {
  board: BoardId;
  grade: GradeId;
  subject: AcademySubjectSlug;
  subjectLabel: string;
  questions: PracticeQuestion[];
};


export type PracticeMark = {
  id: string;
  status: "correct" | "incorrect" | "unanswered" | "needs-marking";
  correctIndex: number | null;
  explanation: string | null;
  earned: number | null;
  possible: number | null;
};
export type PracticeReview = {
  marks: PracticeMark[];
  earned: number;
  possible: number;
  needsMarking: number;
};
