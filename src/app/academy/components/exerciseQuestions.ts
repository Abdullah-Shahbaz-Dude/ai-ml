export type ExerciseQuestionPart = {
  label: string;
  text: string;
  solutionMarkdown?: string;
  explanationMarkdown?: string;
};

export type ExerciseQuestion = {
  number: number;
  statement: string;
  parts?: ExerciseQuestionPart[];
  solutionMarkdown?: string;
  theoryMarkdown?: string;
  explanationMarkdown?: string;
};

export function questionPartId(questionNumber: number, label: string) {
  const slug = String(label ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `question-${questionNumber}-part-${slug || "item"}`;
}
