import { extractJsonObject } from "@/lib/test-session/parseJson";
import type { DeductionSeverity, MarkDeduction, PaperGradeResult } from "./types";
import { clampHalfMark, formatScore } from "./types";

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value.trim() : fallback;
}

function asNumber(value: unknown, fallback: number): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number.parseFloat(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function asSeverity(value: unknown): DeductionSeverity {
  if (value === "high" || value === "medium" || value === "low") return value;
  return "medium";
}

function normalizeDeduction(raw: unknown, index: number): MarkDeduction | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  const category = asString(row.category) || asString(row.title);
  const detail = asString(row.detail) || asString(row.reason) || asString(row.comment);
  if (!category && !detail) return null;
  return {
    id: asString(row.id, `deduction-${index + 1}`),
    category: category || "Presentation deduction",
    marksLost: Math.max(0, asNumber(row.marksLost, asNumber(row.marks, 0))),
    detail: detail || "The checker deducted marks for this presentation issue.",
    severity: asSeverity(row.severity),
  };
}

export function parsePaperGradeResult(
  raw: string,
  maxScore: number,
  deepRubric: boolean,
): PaperGradeResult {
  const parsed = extractJsonObject(raw) as Record<string, unknown>;
  const estimatedScore = clampHalfMark(asNumber(parsed.estimatedScore, 0), maxScore);
  const potentialScore = clampHalfMark(
    asNumber(parsed.potentialScore, maxScore),
    maxScore,
  );
  const deductions = Array.isArray(parsed.deductions)
    ? parsed.deductions
        .map((row, index) => normalizeDeduction(row, index))
        .filter((row): row is MarkDeduction => Boolean(row))
    : [];
  const examinerNotes = Array.isArray(parsed.examinerNotes)
    ? parsed.examinerNotes.map((note) => asString(note)).filter(Boolean).slice(0, 6)
    : [];

  const topperRewrite = asString(parsed.topperRewrite) || asString(parsed.rewrite);
  if (!topperRewrite) {
    throw new Error("Model response did not include a Topper Format rewrite.");
  }

  const scoreLabel = asString(parsed.scoreLabel, formatScore(estimatedScore, maxScore));
  const potentialLabel = asString(
    parsed.potentialLabel,
    formatScore(Math.max(potentialScore, estimatedScore), maxScore),
  );

  return {
    estimatedScore,
    maxScore,
    potentialScore: Math.max(potentialScore, estimatedScore),
    scoreLabel,
    potentialLabel,
    transcription: asString(parsed.transcription, "Handwriting could not be transcribed cleanly."),
    questionIdentified:
      asString(parsed.questionIdentified) || asString(parsed.question, "Question identified from the answer sheet."),
    deductions,
    topperRewrite,
    examinerNotes:
      examinerNotes.length > 0
        ? examinerNotes
        : ["Rewrite the same content with board headings, SI units, and a boxed Result."],
    shareSummary:
      asString(parsed.shareSummary) ||
      `BISE Paper Grader · Theory of Intelligence\nDraft: ${scoreLabel} → Topper Format: ${potentialLabel}`,
    deepRubric,
  };
}
