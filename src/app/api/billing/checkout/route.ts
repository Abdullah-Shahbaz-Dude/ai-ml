import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { hasSupabaseAdminConfig } from "@/lib/supabase/env";
import { isPlanId, planSupportsProvider } from "@/lib/billing/plans";
import { createPaddleCheckout } from "@/lib/billing/paddle";
import { createSafepayCheckout } from "@/lib/billing/safepay";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to subscribe." }, { status: 401 });
  }
  if (!hasSupabaseAdminConfig()) {
    return NextResponse.json({ error: "Billing is not configured." }, { status: 503 });
  }

  const body = await request.json().catch(() => null);
  const planId = typeof body?.planId === "string" ? body.planId : "";
  const provider = body?.provider === "safepay" ? "safepay" : body?.provider === "paddle" ? "paddle" : "";

  if (!isPlanId(planId) || !provider) {
    return NextResponse.json({ error: "Invalid plan or payment provider." }, { status: 400 });
  }
  if (!planSupportsProvider(planId, provider)) {
    return NextResponse.json(
      {
        error:
          planId === "pro_exam_pass"
            ? "Exam Season Pass is a one-time Pakistan checkout through Safepay."
            : "This plan is not available with the selected payment provider.",
      },
      { status: 400 },
    );
  }

  const admin = createAdminSupabaseClient();
  const { data: checkout, error } = await admin
    .from("checkout_sessions")
    .insert({
      user_id: user.id,
      provider,
      plan_id: planId,
      status: "pending",
    })
    .select("id")
    .single();

  if (error || !checkout) {
    return NextResponse.json({ error: "Unable to start checkout." }, { status: 500 });
  }

  try {
    if (provider === "paddle") {
      const paddle = await createPaddleCheckout({
        userId: user.id,
        email: user.email,
        planId,
        checkoutSessionId: checkout.id,
      });
      await admin
        .from("checkout_sessions")
        .update({
          provider_checkout_id: paddle.transactionId,
          updated_at: new Date().toISOString(),
        })
        .eq("id", checkout.id);
      return NextResponse.json({ checkoutUrl: paddle.checkoutUrl });
    }

    const safepay = await createSafepayCheckout({
      userId: user.id,
      planId,
      checkoutSessionId: checkout.id,
    });
    await admin
      .from("checkout_sessions")
      .update({
        provider_checkout_id: safepay.tracker,
        amount_minor: safepay.amount,
        currency: "PKR",
        updated_at: new Date().toISOString(),
      })
      .eq("id", checkout.id);
    return NextResponse.json({ checkoutUrl: safepay.checkoutUrl });
  } catch (err) {
    console.error("Checkout creation failed", err);
    await admin
      .from("checkout_sessions")
      .update({ status: "failed", updated_at: new Date().toISOString() })
      .eq("id", checkout.id);
    return NextResponse.json(
      { error: "Payment provider is not configured or checkout failed." },
      { status: 502 },
    );
  }
}
