import { NextResponse } from "next/server";
import { checkRateLimit, clientIp } from "@/lib/rateLimit";

const deliveryError = "We couldn't confirm your request was sent. Please try again or contact us directly by email or WhatsApp.";

function failure(error: string, status: number) {
  return NextResponse.json({ success: false, error }, { status });
}

export async function POST(request: Request) {
  try {
    if (!checkRateLimit(`contact:${clientIp(request)}`, 10, 60_000)) {
      return failure("Too many requests. Please wait a moment and try again.", 429);
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return failure("Invalid JSON request body.", 400);
    }

    const { name, email, subject, message } = body;
    if (typeof name !== "string" || !name.trim()) {
      return failure("Name is required.", 400);
    }

    // Live Classes permits an optional email and requires a phone number.
    const normalizedEmail = typeof email === "string" ? email.trim() : "";
    if ((email != null && typeof email !== "string") ||
        (normalizedEmail && (!/^[^\s@]+@[^\s@]+$/.test(normalizedEmail) || normalizedEmail.length > 200))) {
      return failure("A valid email is required.", 400);
    }

    if (typeof message !== "string" || message.trim().length < 5 || message.length > 5000) {
      return failure("Message must be between 5 and 5000 characters.", 400);
    }

    if (name.length > 100 || (typeof subject === "string" && subject.length > 200)) {
      return failure("One or more fields exceed the maximum allowed length.", 400);
    }

    const accessKey = process.env.WEB3FORMS_ACCESS_KEY?.trim();
    if (!accessKey) {
      return failure("The contact service is temporarily unavailable. Please contact us directly by email or WhatsApp.", 503);
    }

    // Vercel's runtime filesystem is not a durable inbox. Don't write personal
    // information to .data files or logs; only a confirmed provider acceptance
    // is a success. No automatic retry: a timed-out request may have arrived.
    const signal = AbortSignal.timeout(10_000);
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        signal,
        body: JSON.stringify({
          access_key: accessKey,
          subject: `[Theory of Intelligence] ${typeof subject === "string" && subject.trim() ? subject.trim().replace(/[\r\n]+/g, " ") : "New Inquiry"} from ${name.trim().replace(/[\r\n]+/g, " ")}`,
          from_name: name.trim(),
          ...(normalizedEmail ? { replyto: normalizedEmail, email: normalizedEmail } : {}),
          name: name.trim(),
          message: message.trim(),
          timestamp: new Date().toISOString(),
        }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok || data?.success !== true) {
        return failure(deliveryError, signal.aborted ? 504 : 502);
      }

      return NextResponse.json({
        success: true,
        delivery: "accepted",
        message: "Your request was accepted for delivery. Thank you.",
      });
    } catch {
      return failure(deliveryError, signal.aborted ? 504 : 502);
    }
  } catch {
    return failure(deliveryError, 500);
  }
}
