import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { getSafepayAmountPaisa, type PlanId } from "./plans";
import { getSiteUrl } from "@/lib/siteUrl";

export function getSafepayEnvironment(): "sandbox" | "production" {
  return process.env.SAFEPAY_ENVIRONMENT === "production" ? "production" : "sandbox";
}

export function getSafepayApiHost(): string {
  return getSafepayEnvironment() === "production"
    ? "https://api.getsafepay.com"
    : "https://sandbox.api.getsafepay.com";
}

function getSafepayCheckoutBase(): string {
  return getSafepayEnvironment() === "production"
    ? "https://getsafepay.com/embedded/"
    : "https://sandbox.api.getsafepay.com/embedded/";
}

async function safepayFetch(path: string, init: RequestInit = {}) {
  const secret = process.env.SAFEPAY_SECRET_KEY?.trim();
  if (!secret) {
    throw new Error("SAFEPAY_SECRET_KEY is not configured.");
  }

  const response = await fetch(`${getSafepayApiHost()}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      "X-SFPY-MERCHANT-SECRET": secret,
      ...(init.headers ?? {}),
    },
  });

  const json = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error("Safepay request failed.");
  }
  return json;
}

export async function createSafepayCheckout(params: {
  userId: string;
  planId: PlanId;
  checkoutSessionId: string;
}): Promise<{ checkoutUrl: string; tracker: string; amount: number }> {
  const merchantApiKey = process.env.SAFEPAY_API_KEY?.trim();
  if (!merchantApiKey) {
    throw new Error("SAFEPAY_API_KEY is not configured.");
  }

  const amount = getSafepayAmountPaisa(params.planId);
  const intent = process.env.SAFEPAY_INTENT?.trim() || "CYBERSOURCE";

  const session = await safepayFetch("/order/payments/v3/", {
    method: "POST",
    body: JSON.stringify({
      merchant_api_key: merchantApiKey,
      intent,
      mode: "payment",
      entry_mode: "raw",
      currency: "PKR",
      amount,
      metadata: {
        source: "hosted",
        user_id: params.userId,
        plan_id: params.planId,
        checkout_session_id: params.checkoutSessionId,
        order_id: params.checkoutSessionId,
      },
    }),
  });

  const tracker =
    session?.data?.tracker?.token ||
    session?.tracker?.token ||
    session?.data?.token;
  if (!tracker || typeof tracker !== "string") {
    throw new Error("Safepay did not return a tracker token.");
  }

  const passport = await safepayFetch("/client/passport/v1/token", {
    method: "POST",
    body: JSON.stringify({}),
  });
  const tbt = typeof passport?.data === "string" ? passport.data : passport?.data?.token;
  if (!tbt || typeof tbt !== "string") {
    throw new Error("Safepay did not return a checkout token.");
  }

  const redirectUrl = `${getSiteUrl()}/account?checkout=success&tracker=${encodeURIComponent(tracker)}`;
  const cancelUrl = `${getSiteUrl()}/pricing?checkout=canceled`;
  const query = new URLSearchParams({
    environment: getSafepayEnvironment(),
    tracker,
    tbt,
    source: "hosted",
    redirect_url: redirectUrl,
    cancel_url: cancelUrl,
  });

  return {
    checkoutUrl: `${getSafepayCheckoutBase()}?${query.toString()}`,
    tracker,
    amount,
  };
}

export async function fetchSafepayTracker(tracker: string) {
  return safepayFetch(`/reporter/api/v1/payments/${encodeURIComponent(tracker)}`, {
    method: "GET",
  });
}

export function verifySafepaySignature(rawBody: string, signatureHeader: string | null): boolean {
  const secret = process.env.SAFEPAY_WEBHOOK_SECRET?.trim();
  if (!secret || !signatureHeader) return false;

  const expected = createHmac("sha512", secret).update(rawBody).digest("hex");
  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(signatureHeader.trim(), "utf8");
  if (actualBuf.length !== expectedBuf.length) return false;
  return timingSafeEqual(actualBuf, expectedBuf);
}
