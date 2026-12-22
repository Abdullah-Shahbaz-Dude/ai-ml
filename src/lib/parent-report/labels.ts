export const GRADE_OPTIONS = [
  { id: "9th", label: "Class 9 (Matric Part I)" },
  { id: "10th", label: "Class 10 (Matric Part II)" },
  { id: "11th", label: "Class 11 (FSc Part I)" },
  { id: "12th", label: "Class 12 (FSc Part II)" },
  { id: "o-level", label: "O-Level / IGCSE" },
  { id: "a-level", label: "AS & A-Level" },
] as const;

export const BOARD_OPTIONS = [
  { id: "fbise", label: "Federal Board (FBISE)" },
  { id: "punjab", label: "Punjab Boards (BISE)" },
  { id: "sindh", label: "Sindh Boards" },
  { id: "kpk", label: "KPK Boards" },
  { id: "cambridge", label: "Cambridge International" },
] as const;

export const SUBJECT_LABELS: Record<string, string> = {
  math: "Mathematics",
  physics: "Physics",
  chemistry: "Chemistry",
  biology: "Biology",
  computer: "Computer Science",
  cs: "Computer Science",
  "further-math": "Further Mathematics",
};

export function gradeLabel(grade: string): string {
  return GRADE_OPTIONS.find((item) => item.id === grade)?.label ?? "Board student";
}

export function boardLabel(board: string): string {
  return BOARD_OPTIONS.find((item) => item.id === board)?.label ?? "Pakistani board";
}

export function subjectLabel(subject: string): string {
  return SUBJECT_LABELS[subject] ?? subject.replace(/-/g, " ");
}

export function isScienceSubject(subject: string): boolean {
  return subject === "physics" || subject === "chemistry" || subject === "biology";
}
