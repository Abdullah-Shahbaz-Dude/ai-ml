import type {
  PaperGradeResult,
  PaperGraderBoard,
  PaperGraderGrade,
  PaperGraderQuestionType,
  PaperGraderSubject,
} from "./types";
import {
  boardLabel,
  formatScore,
  gradeLabel,
  questionTypeLabel,
  subjectLabel,
} from "./types";
import { SAMPLE_GRADE_RESULT } from "./samples";

export function buildFallbackGrade(params: {
  board: PaperGraderBoard;
  questionType: PaperGraderQuestionType;
  marks: number;
  subject: PaperGraderSubject;
  grade: PaperGraderGrade;
  questionPrompt: string;
  demo: boolean;
  reason: string;
}): PaperGradeResult {
  if (params.demo && params.questionType === "numerical" && params.marks === 5) {
    return {
      ...SAMPLE_GRADE_RESULT,
      questionIdentified: params.questionPrompt || SAMPLE_GRADE_RESULT.questionIdentified,
    };
  }

  const maxScore = params.marks;
  const estimatedScore = Math.max(0, Math.round((maxScore * 0.6) * 2) / 2);
  const potentialScore = maxScore;
  const structureHint =
    params.questionType === "numerical"
      ? "Given Data, To Find, Formula, Solution, and Result with SI units"
      : params.questionType === "short"
        ? "a textbook definition, underlined key terms, and a one-line concluding statement"
        : "bold headings, a labelled diagram where required, derivation steps, and a closing statement";

  return {
    estimatedScore,
    maxScore,
    potentialScore,
    scoreLabel: formatScore(estimatedScore, maxScore),
    potentialLabel: formatScore(potentialScore, maxScore),
    transcription:
      "Live handwriting transcription needs GEMINI_API_KEY on the server. The sample demo still shows a full presentation mark-up.",
    questionIdentified:
      params.questionPrompt ||
      `${questionTypeLabel(params.questionType)} · ${subjectLabel(params.subject)} · ${gradeLabel(params.grade)}`,
    deductions: [
      {
        id: "structure",
        category:
          params.questionType === "numerical"
            ? "Missing Given / To Find / Formula / Solution / Result structure"
            : "Missing board headings and answer structure",
        marksLost: Math.min(1, maxScore),
        detail: `${boardLabel(params.board)} checkers award step marks for ${structureHint}.`,
        severity: "high",
      },
      {
        id: "units",
        category: "Missing or incorrect SI units / boxed final answer",
        marksLost: params.questionType === "numerical" ? 0.5 : 0,
        detail:
          params.questionType === "numerical"
            ? "A correct number without an SI unit or boxed Result usually loses the last mark."
            : "Close the answer with the textbook term the marking scheme expects.",
        severity: "high",
      },
      {
        id: "headings",
        category: "Missing bold headings / subheadings / underlined key terms",
        marksLost: 0.5,
        detail: "Underline or bold the key term a checker looks for in the first two lines.",
        severity: "medium",
      },
      {
        id: "diagram",
        category: "Missing or unlabeled diagram / vector arrows",
        marksLost: params.questionType === "long" ? 0.5 : 0,
        detail:
          params.questionType === "long"
            ? "Long questions and derivations often carry a diagram or labelled figure mark."
            : "No diagram mark is typical for this question type unless the prompt asks for one.",
        severity: params.questionType === "long" ? "medium" : "low",
      },
      {
        id: "presentation",
        category: "Length or neatness / margin / cut-mark presentation issues",
        marksLost: 0,
        detail: "Keep a left margin, number the question, and avoid crossing the cut-mark line.",
        severity: "low",
      },
    ],
    topperRewrite: `**${questionTypeLabel(params.questionType)} · ${boardLabel(params.board)}**

${params.questionPrompt || "Restate the question in one line."}

**Presentation checklist**
- ${structureHint}
- SI units on every quantity
- Boxed or underlined final statement

_${params.reason}_`,
    examinerNotes: [
      params.reason,
      "Use the sample handwritten demo to preview a full Topper Format rewrite without using a free grading.",
      "Upgrade to AI Tutor Pro for unlimited live photo checks and printable Topper Format sheets.",
    ],
    shareSummary: `BISE Paper Grader · Theory of Intelligence\nDraft: ${formatScore(estimatedScore, maxScore)} → Topper Format: ${formatScore(potentialScore, maxScore)}\n${params.reason}`,
    deepRubric: false,
  };
}
