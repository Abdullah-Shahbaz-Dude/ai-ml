import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { getPaddlePriceId, type PlanId } from "./plans";
import { getSiteUrl } from "@/lib/siteUrl";

function paddleApiBase(): string {
  return process.env.PADDLE_ENVIRONMENT === "production"
    ? "https://api.paddle.com"
    : "https://sandbox-api.paddle.com";
}

export async function createPaddleCheckout(params: {
  userId: string;
  email: string | null;
  planId: PlanId;
  checkoutSessionId: string;
}): Promise<{ checkoutUrl: string; transactionId: string }> {
  const apiKey = process.env.PADDLE_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("PADDLE_API_KEY is not configured.");
  }

  const response = await fetch(`${paddleApiBase()}/transactions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      items: [{ price_id: getPaddlePriceId(params.planId), quantity: 1 }],
      custom_data: {
        user_id: params.userId,
        plan_id: params.planId,
        checkout_session_id: params.checkoutSessionId,
      },
      checkout: {
        url: `${getSiteUrl()}/pricing?checkout=paddle`,
      },
      ...(params.email ? { customer: { email: params.email } } : {}),
    }),
  });

  const json = (await response.json().catch(() => null)) as
    | {
        data?: {
          id?: string;
          checkout?: { url?: string | null };
        };
        error?: { detail?: string };
      }
    | null;

  if (!response.ok || !json?.data?.id) {
    throw new Error(json?.error?.detail || "Unable to create Paddle checkout.");
  }

  const checkoutUrl =
    json.data.checkout?.url ||
    `${getSiteUrl()}/pricing?_ptxn=${encodeURIComponent(json.data.id)}`;

  return { checkoutUrl, transactionId: json.data.id };
}

export function verifyPaddleSignature(rawBody: string, signatureHeader: string | null): boolean {
  const secret = process.env.PADDLE_WEBHOOK_SECRET?.trim();
  if (!secret || !signatureHeader) return false;

  let ts = "";
  const signatures: string[] = [];
  for (const part of signatureHeader.split(";")) {
    const [key, value] = part.split("=");
    if (key === "ts") ts = value ?? "";
    if (key === "h1" && value) signatures.push(value);
  }
  if (!ts || signatures.length === 0) return false;

  const ageMs = Math.abs(Date.now() - Number(ts) * 1000);
  if (!Number.isFinite(ageMs) || ageMs > 5 * 60 * 1000) return false;

  const expected = createHmac("sha256", secret).update(`${ts}:${rawBody}`).digest("hex");
  const expectedBuf = Buffer.from(expected, "utf8");

  return signatures.some((signature) => {
    const actualBuf = Buffer.from(signature, "utf8");
    return actualBuf.length === expectedBuf.length && timingSafeEqual(actualBuf, expectedBuf);
  });
}
