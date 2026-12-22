import { NextResponse } from "next/server";
import { verifyPaddleSignature } from "@/lib/billing/paddle";
import {
  grantPlanEntitlements,
  markPaymentEventProcessed,
  recordPaymentEvent,
} from "@/lib/billing/entitlements";
import { isPlanId, type PlanId } from "@/lib/billing/plans";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { hasSupabaseAdminConfig } from "@/lib/supabase/env";

export const runtime = "nodejs";

type PaddleEvent = {
  event_id?: string;
  event_type?: string;
  data?: {
    id?: string;
    status?: string;
    customer_id?: string;
    custom_data?: Record<string, unknown> | null;
    current_billing_period?: { starts_at?: string; ends_at?: string } | null;
    scheduled_change?: { action?: string } | null;
    subscription_id?: string;
  };
};

function mapPaddleStatus(status: string | undefined): "active" | "trialing" | "past_due" | "paused" | "canceled" | "expired" {
  switch (status) {
    case "trialing":
      return "trialing";
    case "past_due":
      return "past_due";
    case "paused":
      return "paused";
    case "canceled":
      return "canceled";
    default:
      return status === "active" ? "active" : "expired";
  }
}

async function resolveUserId(customData: Record<string, unknown> | null | undefined, checkoutSessionId?: string) {
  const fromCustom = typeof customData?.user_id === "string" ? customData.user_id : null;
  if (fromCustom) return fromCustom;
  if (!checkoutSessionId) return null;
  const admin = createAdminSupabaseClient();
  const { data } = await admin
    .from("checkout_sessions")
    .select("user_id")
    .eq("id", checkoutSessionId)
    .maybeSingle();
  return data?.user_id ?? null;
}

export async function POST(request: Request) {
  if (!hasSupabaseAdminConfig()) {
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
  }

  const rawBody = await request.text();
  const signature = request.headers.get("paddle-signature");
  if (!verifyPaddleSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const event = JSON.parse(rawBody) as PaddleEvent;
  const eventId = event.event_id || event.data?.id;
  const eventType = event.event_type || "unknown";
  if (!eventId) {
    return NextResponse.json({ error: "Missing event id" }, { status: 400 });
  }

  const recorded = await recordPaymentEvent({
    provider: "paddle",
    providerEventId: eventId,
    eventType,
    payload: event,
  });
  if (recorded === "duplicate") {
    return NextResponse.json({ received: true, duplicate: true });
  }

  try {
    const customData = event.data?.custom_data ?? null;
    const checkoutSessionId =
      typeof customData?.checkout_session_id === "string" ? customData.checkout_session_id : undefined;
    const userId = await resolveUserId(customData, checkoutSessionId);
    const planRaw = typeof customData?.plan_id === "string" ? customData.plan_id : "pro_monthly";
    const planId: PlanId = isPlanId(planRaw) ? planRaw : "pro_monthly";

    if (
      userId &&
      (eventType === "subscription.created" ||
        eventType === "subscription.updated" ||
        eventType === "subscription.activated" ||
        eventType === "subscription.canceled" ||
        eventType === "subscription.past_due")
    ) {
      const subscriptionId = event.data?.id;
      if (subscriptionId) {
        await grantPlanEntitlements({
          userId,
          planId,
          provider: "paddle",
          providerCustomerId: event.data?.customer_id ?? null,
          providerSubscriptionId: subscriptionId,
          status: mapPaddleStatus(event.data?.status),
          currentPeriodStart: event.data?.current_billing_period?.starts_at ?? null,
          currentPeriodEnd: event.data?.current_billing_period?.ends_at ?? null,
          cancelAtPeriodEnd: event.data?.scheduled_change?.action === "cancel",
          metadata: { event_type: eventType },
        });
      }
    }

    if (userId && eventType === "transaction.completed" && checkoutSessionId) {
      const admin = createAdminSupabaseClient();
      await admin
        .from("checkout_sessions")
        .update({ status: "completed", updated_at: new Date().toISOString() })
        .eq("id", checkoutSessionId);
    }

    await markPaymentEventProcessed("paddle", eventId);
    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Paddle webhook processing failed", err);
    await markPaymentEventProcessed(
      "paddle",
      eventId,
      err instanceof Error ? err.message : "processing_failed",
    );
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
