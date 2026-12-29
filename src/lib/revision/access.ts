import "server-only";

import { getAuthenticatedUser } from "@/lib/auth/session";
import { getEntitlementsForUser } from "@/lib/billing/entitlements";
import { FEATURE_AI_TUTOR_PRO, FEATURE_REVISION_PRO } from "@/lib/billing/plans";
import { hasSupabaseAdminConfig } from "@/lib/supabase/env";
import { checkRateLimit, clientIp } from "@/lib/rateLimit";
import { consumeAiQuota } from "@/lib/ai/quota";

export type RevisionAccess = {
  userId: string | null;
  signedIn: boolean;
  isPro: boolean;
  tier: "anonymous" | "free" | "pro";
};

export async function getRevisionAccess(): Promise<RevisionAccess> {
  const user = await getAuthenticatedUser();
  const entitlements = await getEntitlementsForUser(user?.id);
  const isPro =
    entitlements.isPaid ||
    entitlements.features.includes(FEATURE_AI_TUTOR_PRO) ||
    entitlements.features.includes(FEATURE_REVISION_PRO);
  return {
    userId: user?.id ?? null,
    signedIn: Boolean(user),
    isPro,
    tier: isPro ? "pro" : user ? "free" : "anonymous",
  };
}

export async function consumeRevisionQuota(request: Request): Promise<
  | { ok: true; access: RevisionAccess }
  | { ok: false; status: number; error: string }
> {
  const access = await getRevisionAccess();

  if (hasSupabaseAdminConfig()) {
    const quota = await consumeAiQuota(request, "revision");
    if (!quota.ok) {
      return { ok: false, status: quota.status, error: quota.error };
    }
    return { ok: true, access };
  }

  const ip = clientIp(request);
  if (!checkRateLimit(`revision:${access.userId ?? ip}`, access.isPro ? 40 : 8, 60 * 60 * 1000)) {
    return {
      ok: false,
      status: 429,
      error: "Revision generation is cooling down. Try again later or upgrade to AI Tutor Pro.",
    };
  }

  return { ok: true, access };
}
