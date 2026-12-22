import "server-only";

import { createHash } from "node:crypto";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { hasSupabaseAdminConfig } from "@/lib/supabase/env";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { getEntitlementsForUser } from "@/lib/billing/entitlements";
import { FEATURE_AI_TUTOR_PRO } from "@/lib/billing/plans";
import { clientIp } from "@/lib/rateLimit";

export type AiFeature = "chat" | "math" | "test-session";

type QuotaLimits = { daily: number; monthly: number };

const LIMITS: Record<"anonymous" | "free" | "pro", Record<AiFeature, QuotaLimits>> = {
  anonymous: {
    chat: { daily: 5, monthly: 40 },
    math: { daily: 8, monthly: 60 },
    "test-session": { daily: 0, monthly: 0 },
  },
  free: {
    chat: { daily: 20, monthly: 200 },
    math: { daily: 30, monthly: 300 },
    "test-session": { daily: 0, monthly: 0 },
  },
  pro: {
    chat: { daily: 200, monthly: 3000 },
    math: { daily: 250, monthly: 4000 },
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
  | { ok: true; userId: string | null; tier: "anonymous" | "free" | "pro" }
  | { ok: false; status: number; error: string }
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

  const result = data as { allowed?: boolean; reason?: string } | null;
  if (!result?.allowed) {
    const upgradeHint =
      tier === "pro"
        ? "You have reached this period's AI usage limit."
        : "You have reached the free AI usage limit. Sign in or upgrade to AI Tutor Pro for higher quotas.";
    return { ok: false, status: 429, error: upgradeHint };
  }

  return { ok: true, userId: user?.id ?? null, tier };
}
