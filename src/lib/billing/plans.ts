export const FEATURE_AI_TUTOR_PRO = "ai_tutor_pro";
export const FEATURE_STUDY_PACKS = "study_packs";
export const FEATURE_REVISION_PRO = "revision_pro";
export const FEATURE_PARENT_REPORT = "parent_report";

export type PlanId = "pro_monthly";

export type PlanDefinition = {
  id: PlanId;
  name: string;
  description: string;
  features: string[];
  intervalDays: number;
};

export const PLANS: Record<PlanId, PlanDefinition> = {
  pro_monthly: {
    id: "pro_monthly",
    name: "AI Tutor Pro",
    description:
      "Higher daily and monthly AI Tutor quotas, paid STEM and AI study packs, revision flashcards, and a live parent weekly progress link.",
    features: [
      FEATURE_AI_TUTOR_PRO,
      FEATURE_STUDY_PACKS,
      FEATURE_REVISION_PRO,
      FEATURE_PARENT_REPORT,
    ],
    intervalDays: 31,
  },
};

export function isPlanId(value: string): value is PlanId {
  return value === "pro_monthly";
}

export function getSafepayAmountPaisa(planId: PlanId): number {
  const raw = process.env.SAFEPAY_PRO_MONTHLY_AMOUNT_PAISA?.trim();
  const parsed = raw ? Number.parseInt(raw, 10) : 149900;
  if (!Number.isFinite(parsed) || parsed < 100) {
    throw new Error("SAFEPAY_PRO_MONTHLY_AMOUNT_PAISA is invalid.");
  }
  if (planId !== "pro_monthly") {
    throw new Error("Unknown plan.");
  }
  return parsed;
}

export function getPaddlePriceId(planId: PlanId): string {
  const priceId = process.env.PADDLE_PRICE_ID_PRO_MONTHLY?.trim() ?? "";
  if (!priceId) {
    throw new Error("PADDLE_PRICE_ID_PRO_MONTHLY is not configured.");
  }
  if (planId !== "pro_monthly") {
    throw new Error("Unknown plan.");
  }
  return priceId;
}
