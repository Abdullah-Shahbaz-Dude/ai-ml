import "server-only";

import { getAuthenticatedUser } from "@/lib/auth/session";
import { getEntitlementsForUser } from "@/lib/billing/entitlements";
import { FEATURE_AI_TUTOR_PRO } from "@/lib/billing/plans";
import { isFreePractical } from "@/lib/content/practicals";

export type PracticalAccessSnapshot = {
  userId: string | null;
  isAuthenticated: boolean;
  isPro: boolean;
};

export async function getPracticalAccessSnapshot(): Promise<PracticalAccessSnapshot> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { userId: null, isAuthenticated: false, isPro: false };
  }

  const entitlements = await getEntitlementsForUser(user.id);
  const isPro =
    entitlements.isPaid || entitlements.features.includes(FEATURE_AI_TUTOR_PRO);

  return { userId: user.id, isAuthenticated: true, isPro };
}

export async function canAccessPractical(slug: string): Promise<{
  allowed: boolean;
  snapshot: PracticalAccessSnapshot;
}> {
  const snapshot = await getPracticalAccessSnapshot();
  if (isFreePractical(slug) || snapshot.isPro) {
    return { allowed: true, snapshot };
  }
  return { allowed: false, snapshot };
}
