import "server-only";

import { GoogleGenAI } from "@google/genai";
import { getGeminiApiKey, getGeminiFallbackModels } from "@/lib/ai/gemini";
import { listAcademyChapters } from "./catalog";
import { buildSyllabusPaper } from "./fallbackPaper";
import { getPaperBlueprint, boardDisplayName, paperInstructions } from "./paperFormat";
import { extractJsonObject } from "./parseJson";
import { gradeLabel, subjectLabel } from "./subjects";
import type {
  AcademySubjectSlug,
  BoardId,
  GradeId,
  MockPaper,
  PaperLongQuestion,
  PaperMcq,
  PaperShortQuestion,
} from "./types";

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value.trim() : fallback;
}

function asNumber(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function normalizeMcq(raw: unknown, index: number, marks: number): PaperMcq | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  const options = Array.isArray(row.options)
    ? row.options.map((opt) => asString(opt)).filter(Boolean).slice(0, 4)
    : [];
  const prompt = asString(row.prompt) || asString(row.question);
  if (!prompt || options.length < 2) return null;
  const correctIndex = Math.max(
    0,
    Math.min(options.length - 1, asNumber(row.correctIndex, asNumber(row.correctAnswer, 0))),
  );
  return {
    id: asString(row.id, `A-${index + 1}`),
    number: asNumber(row.number, index + 1),
    chapter: asString(row.chapter, "Syllabus"),
    chapterNo: asNumber(row.chapterNo, 1),
    prompt,
    options,
    correctIndex,
    marks,
    explanation: asString(row.explanation),
  };
}

function normalizeShort(raw: unknown, index: number, marks: number): PaperShortQuestion | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  const prompt = asString(row.prompt) || asString(row.question);
  if (!prompt) return null;
  return {
    id: asString(row.id, `B-${index + 1}`),
    number: asNumber(row.number, index + 1),
    chapter: asString(row.chapter, "Syllabus"),
    chapterNo: asNumber(row.chapterNo, 1),
    prompt,
    marks,
    modelAnswer: asString(row.modelAnswer, "Award marks for the textbook definition and one supporting point."),
  };
}

function normalizeLong(
  raw: unknown,
  index: number,
  marksEach: number,
): PaperLongQuestion | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  const partA = (row.partA ?? row.a) as Record<string, unknown> | undefined;
  const partB = (row.partB ?? row.b) as Record<string, unknown> | undefined;
  const promptA = asString(partA?.prompt) || asString(row.partAPrompt);
  const promptB = asString(partB?.prompt) || asString(row.partBPrompt);
  if (!promptA || !promptB) return null;
  const partAMarks = Math.ceil(marksEach / 2);
  return {
    id: asString(row.id, `C-${index + 1}`),
    number: asNumber(row.number, index + 1),
    chapter: asString(row.chapter, "Syllabus"),
    chapterNo: asNumber(row.chapterNo, 1),
    marks: marksEach,
    partA: {
      prompt: promptA,
      marks: partAMarks,
      modelAnswer: asString(partA?.modelAnswer, "Award marks for a complete board-style explanation."),
    },
    partB: {
      prompt: promptB,
      marks: marksEach - partAMarks,
      modelAnswer: asString(partB?.modelAnswer, "Award step marks for formula, substitution, and units."),
    },
  };
}

function syllabusBrief(grade: GradeId, subject: AcademySubjectSlug): string {
  return listAcademyChapters(grade, subject)
    .map((chapter) => {
      const shorts = chapter.shorts
        .slice(0, 3)
        .map((q) => q.statement)
        .filter(Boolean)
        .join(" | ");
      return `Ch ${chapter.chapterNo}: ${chapter.title}. Sample shorts: ${shorts || "n/a"}`;
    })
    .join("\n");
}

async function generateWithGemini(prompt: string): Promise<string | null> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) return null;
  const ai = new GoogleGenAI({ apiKey });
  for (const model of getGeminiFallbackModels()) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: { temperature: 0.55 },
      });
      if (response?.text) return response.text;
    } catch (error) {
      console.warn(`Gemini model ${model} failed for board paper:`, error);
    }
  }
  return null;
}

export async function generateMockPaper(params: {
  board: BoardId;
  grade: GradeId;
  subject: AcademySubjectSlug;
}): Promise<MockPaper> {
  const fallback = buildSyllabusPaper(params);
  const blueprint = getPaperBlueprint(params.grade, params.subject);
  const prompt = `You are a senior paper setter for Pakistani boards.
Create ONE full-length mock exam as strict JSON (no markdown) for:
Board: ${boardDisplayName(params.board)}
Grade: ${gradeLabel(params.grade)}
Subject: ${subjectLabel(params.subject)}
Time: ${blueprint.timeAllowed}
Total marks: ${blueprint.totalMarks}

Ground every item in this academy syllabus:
${syllabusBrief(params.grade, params.subject)}

Paper format:
- Section A: exactly ${blueprint.mcqCount} MCQs, 4 options each, one correctIndex 0-3, 1 mark each.
- Section B: exactly ${blueprint.shortGiven} short questions, student attempts ${blueprint.shortAttempt}, ${blueprint.shortMarksEach} marks each.
- Section C: exactly ${blueprint.longGiven} long questions, student attempts ${blueprint.longAttempt}. Each has partA (theory/derivation) and partB (numerical or application).

Use authentic BISE/FBISE wording. Prefer textbook exercise language. Do not copy copyrighted board papers verbatim; write fresh aligned items.

Return JSON:
{
  "sectionA": [{ "chapter": "", "chapterNo": 1, "prompt": "", "options": ["", "", "", ""], "correctIndex": 0, "explanation": "" }],
  "sectionB": [{ "chapter": "", "chapterNo": 1, "prompt": "", "modelAnswer": "" }],
  "sectionC": [{ "chapter": "", "chapterNo": 1, "partA": { "prompt": "", "modelAnswer": "" }, "partB": { "prompt": "", "modelAnswer": "" } }]
}`;

  const raw = await generateWithGemini(prompt);
  if (!raw) return fallback;

  try {
    const parsed = extractJsonObject(raw) as Record<string, unknown>;
    const sectionA = Array.isArray(parsed.sectionA)
      ? parsed.sectionA
          .map((row, index) => normalizeMcq(row, index, blueprint.mcqMarksEach))
          .filter((row): row is PaperMcq => Boolean(row))
      : [];
    const sectionB = Array.isArray(parsed.sectionB)
      ? parsed.sectionB
          .map((row, index) => normalizeShort(row, index, blueprint.shortMarksEach))
          .filter((row): row is PaperShortQuestion => Boolean(row))
      : [];
    const sectionC = Array.isArray(parsed.sectionC)
      ? parsed.sectionC
          .map((row, index) => normalizeLong(row, index, blueprint.longMarksEach))
          .filter((row): row is PaperLongQuestion => Boolean(row))
      : [];

    if (
      sectionA.length < Math.min(8, blueprint.mcqCount) ||
      sectionB.length < Math.min(6, blueprint.shortGiven) ||
      sectionC.length < Math.min(3, blueprint.longGiven)
    ) {
      return fallback;
    }

    return {
      ...fallback,
      id: `paper-gemini-${Date.now()}`,
      source: "gemini",
      instructions: paperInstructions(params.board, blueprint),
      sectionA: { ...fallback.sectionA, questions: sectionA.slice(0, blueprint.mcqCount) },
      sectionB: { ...fallback.sectionB, questions: sectionB.slice(0, blueprint.shortGiven) },
      sectionC: { ...fallback.sectionC, questions: sectionC.slice(0, blueprint.longGiven) },
    };
  } catch (error) {
    console.warn("Failed to parse Gemini paper JSON, using syllabus fallback.", error);
    return fallback;
  }
}

export async function gradeWrittenAnswersWithGemini(params: {
  paper: MockPaper;
  shorts: Array<{ id: string; prompt: string; modelAnswer: string; answer: string; marks: number }>;
  longs: Array<{
    id: string;
    prompt: string;
    modelAnswer: string;
    answer: string;
    marks: number;
  }>;
}): Promise<Array<{ id: string; awarded: number; max: number; comment: string }> | null> {
  const items = [...params.shorts, ...params.longs].filter((item) => item.answer.trim());
  if (items.length === 0) return [];

  const prompt = `You are a BISE/FBISE board examiner. Grade each student answer using step marks.
Return strict JSON only:
{ "results": [{ "id": "", "awarded": 0, "comment": "" }] }

Rules:
- awarded must be between 0 and max marks for that item.
- Give credit for correct formula, definition, units, and labelled reasoning.
- Empty or irrelevant answers score 0.
- Keep comments to one sentence.

Items:
${items
  .map(
    (item) =>
      `ID ${item.id} (max ${item.marks}): Q: ${item.prompt}\nModel: ${item.modelAnswer}\nStudent: ${item.answer}`,
  )
  .join("\n\n")}`;

  const raw = await generateWithGemini(prompt);
  if (!raw) return null;
  try {
    const parsed = extractJsonObject(raw) as { results?: unknown };
    if (!Array.isArray(parsed.results)) return null;
    return parsed.results
      .map((row) => {
        if (!row || typeof row !== "object") return null;
        const item = row as Record<string, unknown>;
        const id = asString(item.id);
        const match = items.find((entry) => entry.id === id);
        if (!match) return null;
        const awarded = Math.max(0, Math.min(match.marks, asNumber(item.awarded, 0)));
        return {
          id,
          awarded,
          max: match.marks,
          comment: asString(item.comment, "Marked against the board rubric."),
        };
      })
      .filter((row): row is { id: string; awarded: number; max: number; comment: string } =>
        Boolean(row),
      );
  } catch {
    return null;
  }
}
