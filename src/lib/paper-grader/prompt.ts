import "server-only";

import type {
  PaperGraderBoard,
  PaperGraderGrade,
  PaperGraderQuestionType,
  PaperGraderSubject,
} from "./types";
import {
  boardLabel,
  gradeLabel,
  questionTypeLabel,
  subjectLabel,
} from "./types";

function boardGuidance(board: PaperGraderBoard): string {
  if (board === "punjab") {
    return `Punjab BISE checker rules (Lahore, Rawalpindi, Multan, Faisalabad, Gujranwala, Sargodha, Bahawalpur, DG Khan):
- Award method marks only when the formula or definition is written, even if the final number is correct.
- Numericals must show Given / To Find / Formula / Solution / Result.
- Missing SI units on the final answer typically costs the last ½ to 1 mark.
- Deduct for missing headings, unlabeled diagrams, cramped working, and answers that ignore the left margin or cut-mark.`;
  }
  return `FBISE checker rules:
- Check conceptual clarity as well as arithmetic. A memorized formula with no SLO idea can lose the concept mark.
- Still deduct for missing formula, skipped substitution, missing SI units, and unlabeled diagrams.
- Prefer FBISE textbook language. Keep the script examiner-friendly with the same five-part numerical headings.`;
}

function typeGuidance(questionType: PaperGraderQuestionType, marks: number, deepRubric: boolean): string {
  if (questionType === "numerical") {
    return `This is a ${marks}-mark numerical.
Checklist:
- Missing Given / To Find / Formula / Solution / Result structure
- Missing or incorrect SI units / boxed final answer
- Missing bold headings / underlined symbols
- Diagram or vector arrows if the question needs a figure
- Neatness, margin, and length`;
  }
  if (questionType === "short") {
    return `This is a 2-mark short question.
Checklist:
- Textbook definition or first marking point missing
- Key term not underlined or named
- Answer too thin, too long, or missing the second marking point
- Diagram if the short question asks for one
- Neatness and question numbering`;
  }
  const deep = deepRubric
    ? `This is an 8-mark long question. Apply a deep rubric: definition, labelled diagram, derivation or explanation steps, examples, and concluding statement. Itemize every lost half-mark.`
    : `This is a ${marks}-mark long question or derivation.`;
  return `${deep}
Checklist:
- Missing bold headings / subheadings
- Missing or unlabeled diagram / vector arrows
- Skipped derivation steps or missing labelled parts
- Length far below or above the expected board answer
- Margin, neatness, and cut-mark presentation`;
}

export function buildPaperGraderPrompt(params: {
  board: PaperGraderBoard;
  questionType: PaperGraderQuestionType;
  marks: number;
  subject: PaperGraderSubject;
  grade: PaperGraderGrade;
  questionPrompt: string;
  deepRubric: boolean;
}): string {
  const promptLine = params.questionPrompt
    ? `Student-supplied question prompt:\n${params.questionPrompt}`
    : "The photo may show only the handwritten answer. Infer the question if possible; otherwise grade presentation against the selected question type.";

  return `You are a strict ${boardLabel(params.board)} paper checker for Pakistani ${gradeLabel(params.grade)} ${subjectLabel(params.subject)}.
Grade the handwritten answer sheet in the attached photo for presentation AND content.

Board: ${boardLabel(params.board)}
Class: ${gradeLabel(params.grade)}
Subject: ${subjectLabel(params.subject)}
Question type: ${questionTypeLabel(params.questionType)}
Maximum marks: ${params.marks}

${promptLine}

${boardGuidance(params.board)}

${typeGuidance(params.questionType, params.marks, params.deepRubric)}

Return STRICT JSON only, no markdown fence:
{
  "estimatedScore": 0,
  "maxScore": ${params.marks},
  "potentialScore": ${params.marks},
  "scoreLabel": "0 / ${params.marks}",
  "potentialLabel": "${params.marks} / ${params.marks}",
  "transcription": "faithful transcription of the handwriting",
  "questionIdentified": "the question being attempted",
  "deductions": [
    {
      "id": "structure",
      "category": "Missing Given / To Find / Formula / Solution / Result structure",
      "marksLost": 0,
      "detail": "exact penalty in examiner language",
      "severity": "high"
    }
  ],
  "topperRewrite": "board-ready rewrite of THIS student's answer with headings, spacing, formula, units, and boxed Result. Use LaTeX with $...$ and $$...$$.",
  "examinerNotes": ["2 to 4 concise tips"],
  "shareSummary": "short WhatsApp-ready before/after score summary"
}

Rules:
- estimatedScore and potentialScore must be between 0 and ${params.marks}, in steps of 0.5.
- potentialScore is the mark the same content would earn with Topper presentation, never below estimatedScore.
- Always include deduction rows for: structure, SI units/boxed answer, headings, diagram, and neatness/margin. Use marksLost 0 when a row does not apply.
- The Topper Format rewrite must keep the student's own method and numbers. Do not invent a different solution unless the student's method is wrong; then correct it and say so.
- If the photo is blank, unreadable, or not an answer sheet, set estimatedScore to 0 and explain in deductions.
- Be specific: "½ mark lost: SI unit missing on final answer" rather than a vague comment.`;
}
