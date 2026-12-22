import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { getEntitlementsForUser } from "@/lib/billing/entitlements";
import { fetchSafepayTracker } from "@/lib/billing/safepay";
import { grantPlanEntitlements } from "@/lib/billing/entitlements";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { isPlanId } from "@/lib/billing/plans";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const tracker = new URL(request.url).searchParams.get("tracker");
  if (tracker) {
    try {
      const report = await fetchSafepayTracker(tracker);
      const state = report?.data?.tracker?.state || report?.tracker?.state;
      if (state === "TRACKER_ENDED") {
        const admin = createAdminSupabaseClient();
        const { data: checkout } = await admin
          .from("checkout_sessions")
          .select("id, user_id, plan_id, provider_checkout_id")
          .eq("provider", "safepay")
          .eq("provider_checkout_id", tracker)
          .maybeSingle();

        if (checkout && checkout.user_id === user.id && isPlanId(checkout.plan_id)) {
          const periodEnd = new Date();
          periodEnd.setUTCDate(periodEnd.getUTCDate() + 31);
          await grantPlanEntitlements({
            userId: user.id,
            planId: checkout.plan_id,
            provider: "safepay",
            providerSubscriptionId: tracker,
            status: "active",
            currentPeriodEnd: periodEnd.toISOString(),
            metadata: { tracker, confirmed_via: "status_poll" },
          });
          await admin
            .from("checkout_sessions")
            .update({ status: "completed", updated_at: new Date().toISOString() })
            .eq("id", checkout.id);
        }
      }
    } catch (err) {
      console.error("Safepay tracker poll failed", err);
    }
  }

  const entitlements = await getEntitlementsForUser(user.id);
  return NextResponse.json({ entitlements });
}
