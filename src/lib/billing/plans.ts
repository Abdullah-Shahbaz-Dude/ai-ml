export const FEATURE_AI_TUTOR_PRO = "ai_tutor_pro";
export const FEATURE_STUDY_PACKS = "study_packs";
export const FEATURE_PARENT_REPORT = "parent_report";
export const FEATURE_REVISION_PRO = "revision_pro";

export const PRO_FEATURES = [
  FEATURE_AI_TUTOR_PRO,
  FEATURE_STUDY_PACKS,
  FEATURE_PARENT_REPORT,
  FEATURE_REVISION_PRO,
] as const;

export type PlanId = "pro_monthly" | "pro_exam_pass" | "pro_annual";

export type BillingProvider = "paddle" | "safepay";

export type PlanDefinition = {
  id: PlanId;
  name: string;
  shortName: string;
  description: string;
  features: string[];
  intervalDays: number;
  billing: "recurring" | "one_time";
  providers: BillingProvider[];
};

export const PLAN_IDS: PlanId[] = ["pro_monthly", "pro_exam_pass", "pro_annual"];

export const PLANS: Record<PlanId, PlanDefinition> = {
  pro_monthly: {
    id: "pro_monthly",
    name: "Monthly Pro",
    shortName: "Monthly",
    description:
      "Full Pro access for 31 days: unlimited AI Tutor, board mocks, practicals, focus rooms, and parent reports.",
    features: [...PRO_FEATURES],
    intervalDays: 31,
    billing: "recurring",
    providers: ["safepay", "paddle"],
  },
  pro_exam_pass: {
    id: "pro_exam_pass",
    name: "Exam Season Pass",
    shortName: "3-Month Pass",
    description:
      "One-time 93-day board-crunch pass for Matric and FSc exam season. No recurring auto-debit.",
    features: [...PRO_FEATURES],
    intervalDays: 93,
    billing: "one_time",
    providers: ["safepay"],
  },
  pro_annual: {
    id: "pro_annual",
    name: "Full Board Year",
    shortName: "Annual",
    description:
      "One-time 365-day Pro access covering the full board year, mocks, practicals, and parent reports.",
    features: [...PRO_FEATURES],
    intervalDays: 365,
    billing: "one_time",
    providers: ["safepay", "paddle"],
  },
};

const SAFEPAY_AMOUNT_ENV: Record<PlanId, string> = {
  pro_monthly: "SAFEPAY_PRO_MONTHLY_AMOUNT_PAISA",
  pro_exam_pass: "SAFEPAY_PRO_EXAM_PASS_AMOUNT_PAISA",
  pro_annual: "SAFEPAY_PRO_ANNUAL_AMOUNT_PAISA",
};

const SAFEPAY_STANDARD_PAISA: Record<PlanId, number> = {
  pro_monthly: 79900,
  pro_exam_pass: 199900,
  pro_annual: 499900,
};

const SAFEPAY_LAUNCH_PAISA: Record<PlanId, number> = {
  pro_monthly: 49900,
  pro_exam_pass: 149900,
  pro_annual: 399900,
};

export type PublicPlanPrice = {
  currency: "PKR" | "USD";
  amount: number;
  compareAt: number | null;
  suffix: string;
  label: string;
  compareAtLabel: string | null;
};

export function isPlanId(value: string): value is PlanId {
  return PLAN_IDS.includes(value as PlanId);
}

export function isProLaunchDiscountActive(): boolean {
  return process.env.NEXT_PUBLIC_PRO_LAUNCH_DISCOUNT?.trim().toLowerCase() !== "false";
}

export function planSupportsProvider(planId: PlanId, provider: BillingProvider): boolean {
  return PLANS[planId].providers.includes(provider);
}

export function addPlanIntervalDays(planId: PlanId, from: Date = new Date()): Date {
  const periodEnd = new Date(from);
  periodEnd.setUTCDate(periodEnd.getUTCDate() + PLANS[planId].intervalDays);
  return periodEnd;
}

export function formatPkr(amount: number): string {
  return `PKR ${amount.toLocaleString("en-PK")}`;
}

export function formatUsd(amount: number): string {
  return `$${amount}`;
}

export function getProStartingPriceLabel(): string {
  return isProLaunchDiscountActive() ? "PKR 499/mo" : "PKR 799/mo";
}

export function getProUpgradeCtaLabel(): string {
  return `Upgrade to Pro from ${getProStartingPriceLabel()}`;
}

function pakistanPrice(planId: PlanId): PublicPlanPrice {
  const launch = isProLaunchDiscountActive();
  const amountPaisa = launch ? SAFEPAY_LAUNCH_PAISA[planId] : SAFEPAY_STANDARD_PAISA[planId];
  const compareAtPaisa = launch ? SAFEPAY_STANDARD_PAISA[planId] : null;
  const amount = amountPaisa / 100;
  const compareAt = compareAtPaisa ? compareAtPaisa / 100 : null;
  const suffix = planId === "pro_monthly" ? "/mo" : planId === "pro_annual" ? "/yr" : "";
  return {
    currency: "PKR",
    amount,
    compareAt,
    suffix,
    label: `${formatPkr(amount)}${suffix}`,
    compareAtLabel: compareAt ? `${formatPkr(compareAt)}${suffix}` : null,
  };
}

function overseasPrice(planId: PlanId): PublicPlanPrice | null {
  if (planId === "pro_exam_pass") return null;
  const launch = isProLaunchDiscountActive();
  if (planId === "pro_monthly") {
    const amount = launch ? 7 : 9;
    const compareAt = launch ? 9 : null;
    return {
      currency: "USD",
      amount,
      compareAt,
      suffix: "/mo",
      label: `${formatUsd(amount)}/mo`,
      compareAtLabel: compareAt ? `${formatUsd(compareAt)}/mo` : null,
    };
  }
  return {
    currency: "USD",
    amount: 59,
    compareAt: null,
    suffix: "/yr",
    label: `${formatUsd(59)}/yr`,
    compareAtLabel: null,
  };
}

export function getPublicPlanPrice(
  planId: PlanId,
  region: "pakistan" | "overseas",
): PublicPlanPrice | null {
  return region === "pakistan" ? pakistanPrice(planId) : overseasPrice(planId);
}

export function getSafepayAmountPaisa(planId: PlanId): number {
  const envName = SAFEPAY_AMOUNT_ENV[planId];
  const raw = process.env[envName]?.trim();
  const fallback = isProLaunchDiscountActive()
    ? SAFEPAY_LAUNCH_PAISA[planId]
    : SAFEPAY_STANDARD_PAISA[planId];
  const parsed = raw ? Number.parseInt(raw, 10) : fallback;
  if (!Number.isFinite(parsed) || parsed < 100) {
    throw new Error(`${envName} is invalid.`);
  }
  return parsed;
}

export function getPaddlePriceId(planId: PlanId): string {
  if (planId === "pro_exam_pass") {
    throw new Error("Exam Season Pass is available through Safepay checkout in Pakistan.");
  }

  if (planId === "pro_annual") {
    const priceId = process.env.PADDLE_PRICE_ID_PRO_ANNUAL?.trim() ?? "";
    if (!priceId) {
      throw new Error("PADDLE_PRICE_ID_PRO_ANNUAL is not configured.");
    }
    return priceId;
  }

  const launchPriceId = process.env.PADDLE_PRICE_ID_PRO_MONTHLY_LAUNCH?.trim() ?? "";
  const standardPriceId = process.env.PADDLE_PRICE_ID_PRO_MONTHLY?.trim() ?? "";
  const priceId =
    isProLaunchDiscountActive() && launchPriceId ? launchPriceId : standardPriceId;
  if (!priceId) {
    throw new Error("PADDLE_PRICE_ID_PRO_MONTHLY is not configured.");
  }
  return priceId;
}

export function getGumroadProUrl(): string | null {
  const url = process.env.NEXT_PUBLIC_GUMROAD_PRO_URL?.trim() ?? "";
  return url || null;
}
