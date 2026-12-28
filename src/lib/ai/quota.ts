import "server-only";

import { createHash } from "node:crypto";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { hasSupabaseAdminConfig } from "@/lib/supabase/env";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { getEntitlementsForUser } from "@/lib/billing/entitlements";
import { FEATURE_AI_TUTOR_PRO, getProStartingPriceLabel } from "@/lib/billing/plans";
import { clientIp } from "@/lib/rateLimit";
import {
  ANONYMOUS_CHAT_FREE_QUESTIONS,
  ANONYMOUS_CHAT_LIMIT_CODE,
} from "@/lib/ai/anonymousLimits";

export type AiFeature = "chat" | "math" | "revision" | "viva" | "test-session";

type QuotaLimits = { daily: number; monthly: number };

const LIMITS: Record<"anonymous" | "free" | "pro", Record<AiFeature, QuotaLimits>> = {
  anonymous: {
    chat: { daily: ANONYMOUS_CHAT_FREE_QUESTIONS, monthly: ANONYMOUS_CHAT_FREE_QUESTIONS },
    math: { daily: 8, monthly: 60 },
    revision: { daily: 3, monthly: 12 },
    viva: { daily: 8, monthly: 40 },
    "test-session": { daily: 0, monthly: 0 },
  },
  free: {
    chat: { daily: 20, monthly: 200 },
    math: { daily: 30, monthly: 300 },
    revision: { daily: 6, monthly: 40 },
    viva: { daily: 24, monthly: 160 },
    "test-session": { daily: 0, monthly: 0 },
  },
  pro: {
    chat: { daily: 200, monthly: 3000 },
    math: { daily: 250, monthly: 4000 },
    revision: { daily: 80, monthly: 800 },
    viva: { daily: 400, monthly: 6000 },
    "test-session": { daily: 24, monthly: 240 },
  },
};

function hashIp(ip: string): string {
  return createHash("sha256").update(ip).digest("hex").slice(0, 32);
}

export async function consumeAiQuota(
  request: Request,
  feature: AiFeature,
): Promise<
  | {
      ok: true;
      userId: string | null;
      tier: "anonymous" | "free" | "pro";
      dailyCount: number;
      dailyLimit: number;
      remainingDaily: number;
    }
  | {
      ok: false;
      status: number;
      error: string;
      code?: string;
      tier?: "anonymous" | "free" | "pro";
    }
> {
  if (!hasSupabaseAdminConfig()) {
    return {
      ok: false,
      status: 503,
      error: "Usage controls are not configured. Set Supabase environment variables.",
    };
  }

  const user = await getAuthenticatedUser();
  const entitlements = await getEntitlementsForUser(user?.id);
  const tier: "anonymous" | "free" | "pro" = entitlements.features.includes(FEATURE_AI_TUTOR_PRO)
    ? "pro"
    : user
      ? "free"
      : "anonymous";

  const limits = LIMITS[tier][feature];
  const subjectKey = user ? `user:${user.id}` : `ip:${hashIp(clientIp(request))}`;

  const admin = createAdminSupabaseClient();
  const { data, error } = await admin.rpc("consume_ai_quota", {
    p_subject_key: subjectKey,
    p_feature: feature,
    p_daily_limit: limits.daily,
    p_monthly_limit: limits.monthly,
  });

  if (error) {
    console.error("consume_ai_quota failed", error);
    return { ok: false, status: 503, error: "Unable to check usage quota." };
  }

  const result = data as {
    allowed?: boolean;
    reason?: string;
    day_count?: number;
    daily_limit?: number;
  } | null;
  if (!result?.allowed) {
    const upgradeHint =
      tier === "anonymous" && feature === "chat"
        ? "You've used your 3 free AI Tutor questions. Sign in free to save your solutions and unlock more daily questions."
        : tier === "pro"
          ? "You have reached this period's AI usage limit."
          : `You have reached the free AI usage limit. Sign in or upgrade to AI Tutor Pro from ${getProStartingPriceLabel()} at /pricing.`;
    return {
      ok: false,
      status: 429,
      error: upgradeHint,
      code: tier === "anonymous" && feature === "chat" ? ANONYMOUS_CHAT_LIMIT_CODE : "QUOTA_EXCEEDED",
      tier,
    };
  }

  const dailyCount = typeof result.day_count === "number" ? result.day_count : 0;
  return {
    ok: true,
    userId: user?.id ?? null,
    tier,
    dailyCount,
    dailyLimit: limits.daily,
    remainingDaily: Math.max(0, limits.daily - dailyCount),
  };
}
