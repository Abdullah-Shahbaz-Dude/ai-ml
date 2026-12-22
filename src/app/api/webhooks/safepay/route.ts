import { NextResponse } from "next/server";
import { verifySafepaySignature } from "@/lib/billing/safepay";
import {
  grantPlanEntitlements,
  markPaymentEventProcessed,
  recordPaymentEvent,
} from "@/lib/billing/entitlements";
import { isPlanId, PLANS, type PlanId } from "@/lib/billing/plans";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { hasSupabaseAdminConfig } from "@/lib/supabase/env";

export const runtime = "nodejs";

type SafepayEvent = {
  token?: string;
  type?: string;
  data?: {
    tracker?: string;
    state?: string;
    amount?: number;
    currency?: string;
    metadata?: Record<string, unknown>;
  };
};

export async function POST(request: Request) {
  if (!hasSupabaseAdminConfig()) {
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
  }

  const rawBody = await request.text();
  const signature =
    request.headers.get("x-sfpy-signature") || request.headers.get("X-SFPY-SIGNATURE");
  if (!verifySafepaySignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const event = JSON.parse(rawBody) as SafepayEvent;
  const eventId = event.token;
  const eventType = event.type || "unknown";
  if (!eventId) {
    return NextResponse.json({ error: "Missing event token" }, { status: 400 });
  }

  const recorded = await recordPaymentEvent({
    provider: "safepay",
    providerEventId: eventId,
    eventType,
    payload: event,
  });
  if (recorded === "duplicate") {
    return NextResponse.json({ received: true, duplicate: true });
  }

  try {
    if (eventType === "payment.succeeded" && event.data?.tracker) {
      const admin = createAdminSupabaseClient();
      const tracker = event.data.tracker;
      const { data: checkout } = await admin
        .from("checkout_sessions")
        .select("id, user_id, plan_id, amount_minor, currency")
        .eq("provider", "safepay")
        .eq("provider_checkout_id", tracker)
        .maybeSingle();

      const metadataUser =
        typeof event.data.metadata?.user_id === "string" ? event.data.metadata.user_id : null;
      const userId = checkout?.user_id || metadataUser;
      const planRaw =
        checkout?.plan_id ||
        (typeof event.data.metadata?.plan_id === "string" ? event.data.metadata.plan_id : "");

      if (checkout?.amount_minor && event.data.amount && checkout.amount_minor !== event.data.amount) {
        throw new Error("Safepay amount mismatch");
      }

      if (userId && isPlanId(planRaw)) {
        const planId: PlanId = planRaw;
        const periodEnd = new Date();
        periodEnd.setUTCDate(periodEnd.getUTCDate() + PLANS[planId].intervalDays);
        await grantPlanEntitlements({
          userId,
          planId,
          provider: "safepay",
          providerSubscriptionId: tracker,
          status: "active",
          currentPeriodEnd: periodEnd.toISOString(),
          metadata: { tracker, event_id: eventId },
        });
        if (checkout) {
          await admin
            .from("checkout_sessions")
            .update({ status: "completed", updated_at: new Date().toISOString() })
            .eq("id", checkout.id);
        }
      }
    }

    await markPaymentEventProcessed("safepay", eventId);
    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Safepay webhook processing failed", err);
    await markPaymentEventProcessed(
      "safepay",
      eventId,
      err instanceof Error ? err.message : "processing_failed",
    );
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
