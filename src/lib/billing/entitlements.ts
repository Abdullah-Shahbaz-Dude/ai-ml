import "server-only";

import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { hasSupabaseAdminConfig } from "@/lib/supabase/env";
import {
  FEATURE_AI_TUTOR_PRO,
  PLANS,
  PRO_FEATURES,
  addPlanIntervalDays,
  isPlanId,
  type PlanId,
} from "./plans";

export type EntitlementSnapshot = {
  isPaid: boolean;
  features: string[];
  planId: string | null;
  status: string | null;
  currentPeriodEnd: string | null;
};

const EMPTY: EntitlementSnapshot = {
  isPaid: false,
  features: [],
  planId: null,
  status: null,
  currentPeriodEnd: null,
};

function isActiveStatus(status: string | null | undefined): boolean {
  return status === "active" || status === "trialing";
}

export async function getEntitlementsForUser(
  userId: string | null | undefined,
): Promise<EntitlementSnapshot> {
  if (!userId || !hasSupabaseAdminConfig()) return EMPTY;

  const admin = createAdminSupabaseClient();
  const nowIso = new Date().toISOString();

  const { data: entitlementRows } = await admin
    .from("entitlements")
    .select("feature_key, expires_at")
    .eq("user_id", userId);

  const features = (entitlementRows ?? [])
    .filter((row) => !row.expires_at || row.expires_at > nowIso)
    .map((row) => row.feature_key as string);

  const { data: subscription } = await admin
    .from("subscriptions")
    .select("plan_id, status, current_period_end")
    .eq("user_id", userId)
    .in("status", ["active", "trialing"])
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const periodOk =
    !subscription?.current_period_end || subscription.current_period_end > nowIso;
  const paid = Boolean(
    subscription &&
      isActiveStatus(subscription.status) &&
      periodOk &&
      typeof subscription.plan_id === "string" &&
      isPlanId(subscription.plan_id),
  );

  return {
    isPaid: paid || features.includes(FEATURE_AI_TUTOR_PRO),
    features: paid ? Array.from(new Set([...features, ...PRO_FEATURES])) : features,
    planId: subscription?.plan_id ?? null,
    status: subscription?.status ?? null,
    currentPeriodEnd: subscription?.current_period_end ?? null,
  };
}

export async function userHasFeature(
  userId: string | null | undefined,
  featureKey: string,
): Promise<boolean> {
  const snapshot = await getEntitlementsForUser(userId);
  return snapshot.features.includes(featureKey);
}

export async function grantPlanEntitlements(params: {
  userId: string;
  planId: PlanId;
  provider: "paddle" | "safepay";
  providerCustomerId?: string | null;
  providerSubscriptionId: string;
  status: "active" | "trialing" | "past_due" | "paused" | "canceled" | "expired";
  currentPeriodStart?: string | null;
  currentPeriodEnd?: string | null;
  cancelAtPeriodEnd?: boolean;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  const admin = createAdminSupabaseClient();
  const plan = PLANS[params.planId];

  const { data: subscription, error } = await admin
    .from("subscriptions")
    .upsert(
      {
        user_id: params.userId,
        provider: params.provider,
        provider_customer_id: params.providerCustomerId ?? null,
        provider_subscription_id: params.providerSubscriptionId,
        plan_id: params.planId,
        status: params.status,
        current_period_start: params.currentPeriodStart ?? new Date().toISOString(),
        current_period_end:
          params.currentPeriodEnd ??
          (params.status === "active" || params.status === "trialing"
            ? addPlanIntervalDays(params.planId).toISOString()
            : null),
        cancel_at_period_end: params.cancelAtPeriodEnd ?? false,
        metadata: params.metadata ?? {},
        updated_at: new Date().toISOString(),
      },
      { onConflict: "provider,provider_subscription_id" },
    )
    .select("id")
    .single();

  if (error) {
    throw error;
  }

  const active = params.status === "active" || params.status === "trialing";
  if (!active) {
    await admin.from("entitlements").delete().eq("user_id", params.userId).in(
      "feature_key",
      plan.features,
    );
    return;
  }

  for (const feature of plan.features) {
    const { error: entitlementError } = await admin.from("entitlements").upsert(
      {
        user_id: params.userId,
        feature_key: feature,
        source: params.provider,
        subscription_id: subscription.id,
        expires_at:
          params.currentPeriodEnd ?? addPlanIntervalDays(params.planId).toISOString(),
      },
      { onConflict: "user_id,feature_key" },
    );
    if (entitlementError) throw entitlementError;
  }
}

export async function recordPaymentEvent(params: {
  provider: "paddle" | "safepay";
  providerEventId: string;
  eventType: string;
  payload: unknown;
}): Promise<"inserted" | "duplicate"> {
  const admin = createAdminSupabaseClient();
  const { error } = await admin.from("payment_events").insert({
    provider: params.provider,
    provider_event_id: params.providerEventId,
    event_type: params.eventType,
    payload: params.payload,
  });

  if (error) {
    if (error.code === "23505") return "duplicate";
    throw error;
  }
  return "inserted";
}

export async function markPaymentEventProcessed(
  provider: "paddle" | "safepay",
  providerEventId: string,
  processingError?: string,
): Promise<void> {
  const admin = createAdminSupabaseClient();
  await admin
    .from("payment_events")
    .update({
      processed_at: new Date().toISOString(),
      processing_error: processingError ?? null,
    })
    .eq("provider", provider)
    .eq("provider_event_id", providerEventId);
}
