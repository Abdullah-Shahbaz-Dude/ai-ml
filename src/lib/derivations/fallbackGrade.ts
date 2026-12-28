import type { DerivationRecord } from "@/lib/content/derivationsBank";
import { answersMatch, hasSiUnit, hasVectorNotation } from "./normalize";

export type RecallStepInput = {
  stepId: string;
  text: string;
};

export type RecallGrade = {
  awarded: number;
  max: number;
  display: string;
  source: "gemini" | "fallback";
  summary: string;
  steps: Array<{
    stepId: string;
    awarded: number;
    max: number;
    comment: string;
  }>;
  deductions: string[];
};

function roundHalf(value: number): number {
  return Math.round(value * 2) / 2;
}

export function fallbackGradeRecall(derivation: DerivationRecord, answers: RecallStepInput[]): RecallGrade {
  const byId = new Map(answers.map((row) => [row.stepId, row.text]));
  const deductions: string[] = [];
  const steps = derivation.steps.map((step) => {
    const text = (byId.get(step.id) ?? "").trim();
    if (!text) {
      return { stepId: step.id, awarded: 0, max: step.marks, comment: "Blank step. Write the equation and a short justification." };
    }
    const matched = answersMatch(text, step.equation, step.accept);
    let awarded = matched ? step.marks : text.split(/\s+/).length >= 6 ? roundHalf(step.marks * 0.4) : roundHalf(step.marks * 0.2);
    if (step.requireSiUnit && !hasSiUnit(text)) {
      awarded = Math.max(0, awarded - 0.5);
      deductions.push(`Missing SI unit on “${step.title}”.`);
    }
    if (step.requireVector && !hasVectorNotation(text)) {
      awarded = Math.max(0, awarded - 0.5);
      deductions.push(`Missing vector notation on “${step.title}”.`);
    }
    return {
      stepId: step.id,
      awarded: Math.min(step.marks, roundHalf(awarded)),
      max: step.marks,
      comment: matched
        ? "Matches the textbook step."
        : "Partial recall. Include the governing equation and the reason for the step.",
    };
  });

  const rawAwarded = steps.reduce((sum, row) => sum + row.awarded, 0);
  const rawMax = steps.reduce((sum, row) => sum + row.max, 0) || 1;
  const awarded = roundHalf((rawAwarded / rawMax) * derivation.marks);
  return {
    awarded,
    max: derivation.marks,
    display: `${awarded.toFixed(1)} / ${derivation.marks} marks`,
    source: "fallback",
    summary:
      "Graded with the local BISE rubric because the AI marker was unavailable. Compare each step with the model derivation and restore missing units, vectors, or assumptions.",
    steps,
    deductions: Array.from(new Set(deductions)),
  };
}
