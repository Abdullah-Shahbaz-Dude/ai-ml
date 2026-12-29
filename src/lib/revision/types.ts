export const REVISION_GRADES = [
  "9th",
  "10th",
  "11th",
  "12th",
  "o-level",
  "a-level",
] as const;

export type RevisionGrade = (typeof REVISION_GRADES)[number];

export type FlashcardKind =
  | "definition"
  | "formula"
  | "derivation"
  | "si-unit"
  | "concept";

export type RecallRating = "again" | "hard" | "good" | "easy";

export type RecapLanguage = "english" | "mix" | "urdu";

export type DeckSourceKind = "chapter" | "photo";

export type RevisionFlashcard = {
  id: string;
  front: string;
  back: string;
  formula?: string;
  siUnit?: string;
  memoryHook?: string;
  kind: FlashcardKind;
};

export type RevisionRecap = {
  english: string[];
  mix: string[];
  urdu: string[];
};

export type RevisionDeck = {
  id: string;
  title: string;
  sourceKind: DeckSourceKind;
  grade?: string;
  subject?: string;
  chapterId?: string;
  chapterTitle?: string;
  preview: boolean;
  cards: RevisionFlashcard[];
  recap: RevisionRecap;
  createdAt: string;
  updatedAt: string;
};

export type CardReviewState = {
  cardId: string;
  deckId: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  dueAt: string;
  lastRating: RecallRating | null;
  lastReviewedAt: string | null;
  updatedAt: string;
};

export type RevisionCatalogChapter = {
  id: string;
  slug: string;
  title: string;
  numberLabel: string;
  preview: boolean;
};

export type RevisionCatalogSubject = {
  slug: string;
  title: string;
  chapters: RevisionCatalogChapter[];
};

export type RevisionCatalogGrade = {
  id: string;
  title: string;
  subjects: RevisionCatalogSubject[];
};

export type RevisionCatalog = {
  grades: RevisionCatalogGrade[];
  preview: {
    grade: string;
    subject: string;
    chapterId: string;
    title: string;
  };
};

export type RevisionStatus = {
  signedIn: boolean;
  isPro: boolean;
  preview: RevisionCatalog["preview"];
};

export const PREVIEW_CHAPTER = {
  grade: "11th",
  subject: "physics",
  chapterId: "01-measurements",
  title: "Class 11 Physics · Measurements",
} as const;

export function isPreviewChapter(
  grade: string | undefined,
  subject: string | undefined,
  chapterId: string | undefined,
): boolean {
  return (
    grade === PREVIEW_CHAPTER.grade &&
    subject === PREVIEW_CHAPTER.subject &&
    chapterId === PREVIEW_CHAPTER.chapterId
  );
}

export function chapterKey(grade: string, subject: string, chapterId: string): string {
  return `${grade}/${subject}/${chapterId}`;
}
