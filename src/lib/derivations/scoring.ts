import type { DerivationRecord, DerivationStep, RubricBucket } from "@/lib/content/derivationsBank";
import {
  answersMatch,
  hasAssumptionLanguage,
  hasSiUnit,
  hasVectorNotation,
  normalizeAnswer,
} from "./normalize";

export type StepFeedback = {
  stepId: string;
  correct: boolean;
  awarded: number;
  max: number;
  notes: string[];
};

export type ScoreReport = {
  awarded: number;
  max: number;
  display: string;
  buckets: Record<RubricBucket, { awarded: number; max: number }>;
  steps: StepFeedback[];
};

function roundHalf(value: number): number {
  return Math.round(value * 2) / 2;
}

export function scoreGuidedStep(step: DerivationStep, answer: string): StepFeedback {
  const notes: string[] = [];
  const matched = answersMatch(answer, step.choices[0] ?? step.equation, step.accept);
  let awarded = matched ? step.marks : 0;

  if (!matched && answer.trim()) {
    awarded = roundHalf(step.marks * 0.25);
    notes.push("Partial credit: the board marker looks for the textbook equation or justification.");
  }
  if (!answer.trim()) {
    notes.push("No response. This step scores zero until it is completed.");
  }
  if (matched) {
    notes.push("Step accepted against the BISE model answer.");
  }

  const pickedOfficialChoice = step.choices.some(
    (choice) => normalizeAnswer(choice) === normalizeAnswer(answer),
  );

  if (!pickedOfficialChoice && step.requireVector && answer.trim() && !hasVectorNotation(answer)) {
    awarded = Math.max(0, awarded - 0.5);
    notes.push("Deducted 0.5: write the vector form used in the textbook, e.g. $\\vec{v}_0$.");
  }

  if (!pickedOfficialChoice && step.requireSiUnit && matched && !hasSiUnit(answer)) {
    awarded = Math.max(0, awarded - 0.5);
    notes.push("Deducted 0.5: add the SI unit (for example m, s, N, T, J, Pa, or F).");
  }

  if (!pickedOfficialChoice && step.requireAssumption && matched && !hasAssumptionLanguage(answer)) {
    awarded = Math.max(0, awarded - 0.5);
    notes.push("Deducted 0.5: state the assumption explicitly.");
  }

  awarded = Math.max(0, Math.min(step.marks, roundHalf(awarded)));
  return { stepId: step.id, correct: matched && awarded >= step.marks - 0.01, awarded, max: step.marks, notes };
}

export function scoreOrdering(correctIds: string[], studentIds: string[]): { awarded: number; max: number; notes: string[] } {
  const max = correctIds.length;
  if (studentIds.length !== correctIds.length) {
    return { awarded: 0, max, notes: ["Place every step before checking the order."] };
  }
  let matches = 0;
  for (let i = 0; i < correctIds.length; i += 1) {
    if (studentIds[i] === correctIds[i]) matches += 1;
  }
  const awarded = matches;
  const notes =
    matches === correctIds.length
      ? ["Step order matches the board presentation."]
      : [`${matches} of ${correctIds.length} steps are in the official order.`];
  return { awarded, max, notes };
}

export function scoreGuidedDerivation(
  derivation: DerivationRecord,
  answers: Record<string, string>,
): ScoreReport {
  const steps = derivation.steps.map((step) => scoreGuidedStep(step, answers[step.id] ?? ""));
  const buckets: ScoreReport["buckets"] = {
    statement: { awarded: 0, max: derivation.rubric.statement },
    assumptions: { awarded: 0, max: derivation.rubric.assumptions },
    algebra: { awarded: 0, max: derivation.rubric.algebra },
    final: { awarded: 0, max: derivation.rubric.final },
  };

  const rawByBucket: Record<RubricBucket, { awarded: number; max: number }> = {
    statement: { awarded: 0, max: 0 },
    assumptions: { awarded: 0, max: 0 },
    algebra: { awarded: 0, max: 0 },
    final: { awarded: 0, max: 0 },
  };

  derivation.steps.forEach((step, index) => {
    rawByBucket[step.rubric].awarded += steps[index].awarded;
    rawByBucket[step.rubric].max += step.marks;
  });

  (Object.keys(buckets) as RubricBucket[]).forEach((bucket) => {
    const raw = rawByBucket[bucket];
    const scaled = raw.max > 0 ? (raw.awarded / raw.max) * buckets[bucket].max : 0;
    buckets[bucket].awarded = roundHalf(scaled);
  });

  const awarded = roundHalf(
    buckets.statement.awarded + buckets.assumptions.awarded + buckets.algebra.awarded + buckets.final.awarded,
  );
  const max = derivation.marks;
  return {
    awarded: Math.min(max, awarded),
    max,
    display: `${Math.min(max, awarded).toFixed(1)} / ${max} marks`,
    buckets,
    steps,
  };
}
