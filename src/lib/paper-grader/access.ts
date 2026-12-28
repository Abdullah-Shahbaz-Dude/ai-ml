import "server-only";

import { getAuthenticatedUser } from "@/lib/auth/session";
import { getEntitlementsForUser } from "@/lib/billing/entitlements";
import { FEATURE_AI_TUTOR_PRO } from "@/lib/billing/plans";
import type { PaperGraderAccess } from "./types";

export async function getPaperGraderAccess(): Promise<PaperGraderAccess> {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return { signedIn: false, isPro: false };
    const entitlements = await getEntitlementsForUser(user.id);
    const isPro =
      entitlements.isPaid || entitlements.features.includes(FEATURE_AI_TUTOR_PRO);
    return { signedIn: true, isPro };
  } catch {
    return { signedIn: false, isPro: false };
  }
}
