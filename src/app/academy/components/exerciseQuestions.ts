export type ExerciseQuestionPart = {
  label: string;
  text: string;
  solutionMarkdown?: string;
  /** Build-only proof that this exact solution is published at a canonical SSR page. */
  canonicalSolutionSsr?: boolean;
  explanationMarkdown?: string;
};

/** Original, local diagram that illustrates the given question (not its solution). */
export type QuestionVisual = { src: string; alt: string };

export function isQuestionVisual(value: unknown): value is QuestionVisual {
  if (!value || typeof value !== "object") return false;
  const { src, alt } = value as Partial<QuestionVisual>;
  return typeof src === "string" &&
    /^\/(?:academy\/|images\/ai-ml\/)(?:[a-zA-Z0-9_-]+\/)+[a-zA-Z0-9_-]+\.(?:svg|webp|png|jpe?g)$/i.test(src) &&
    typeof alt === "string" && alt.trim().length > 0;
}

/** Opt-in author marker for a question-setup visual in a worked example.
 * It separates the plain prompt from the solution body without changing unmarked examples. */
export function splitExampleQuestionVisual(markdown: string): {
  before: string; after: string; questionVisual: QuestionVisual;
} | null {
  const marker = markdown.match(/^:::question-visual\{src="([^"\r\n]+)" alt="([^"\r\n]+)"\}\s*$/m);
  if (!marker || marker.index === undefined) return null;
  const questionVisual = { src: marker[1], alt: marker[2] };
  if (!isQuestionVisual(questionVisual)) return null;
  return {
    before: markdown.slice(0, marker.index).trim(),
    after: markdown.slice(marker.index + marker[0].length).trim(),
    questionVisual,
  };
}

/** Preserve the manifest verbatim, but do not reveal a textbook's appended key in a numerical prompt. */
export function splitNumericalTextbookAnswer(statement: string): { prompt: string; answer?: string } {
  const match = statement.match(/\s*\[Ans:\s*([^\]\r\n]+)\]\s*$/i);
  return match && match.index !== undefined
    ? { prompt: statement.slice(0, match.index).trimEnd(), answer: match[1].trim() }
    : { prompt: statement };
}

export type ExerciseQuestion = {
  number: number;
  statement: string;
  questionVisual?: QuestionVisual;
  parts?: ExerciseQuestionPart[];
  solutionMarkdown?: string;
  /** Build-only proof that this exact solution is published at a canonical SSR page. */
  canonicalSolutionSsr?: boolean;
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
