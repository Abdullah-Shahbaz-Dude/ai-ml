import "server-only";

import { getAuthenticatedUser } from "@/lib/auth/session";
import { getEntitlementsForUser } from "@/lib/billing/entitlements";
import { FEATURE_AI_TUTOR_PRO } from "@/lib/billing/plans";

export async function getTestSessionAccess(): Promise<{
  userId: string | null;
  isPro: boolean;
}> {
  const user = await getAuthenticatedUser();
  if (!user) return { userId: null, isPro: false };
  const entitlements = await getEntitlementsForUser(user.id);
  const isPro =
    entitlements.isPaid || entitlements.features.includes(FEATURE_AI_TUTOR_PRO);
  return { userId: user.id, isPro };
}
