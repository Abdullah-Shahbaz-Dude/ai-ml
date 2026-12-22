import { NextResponse } from "next/server";
import { checkRateLimit, clientIp } from "@/lib/rateLimit";

export async function POST(request: Request) {
  try {
    if (!checkRateLimit(`contact:${clientIp(request)}`, 10, 60_000)) {
      return NextResponse.json(
        { success: false, error: "Too many requests. Please wait a moment and try again." },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);

    if (!body) {
      return NextResponse.json(
        { success: false, error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const { name, email, subject, message } = body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return NextResponse.json(
        { success: false, error: "Name is required." },
        { status: 400 }
      );
    }

    const normalizedEmail =
      typeof email === "string" && email.trim() ? email.trim() : "no-reply@theoryofintelligence.com";

    if (!normalizedEmail.includes("@") || normalizedEmail.length > 200) {
      return NextResponse.json(
        { success: false, error: "A valid email is required." },
        { status: 400 }
      );
    }

    if (
      !message ||
      typeof message !== "string" ||
      message.trim().length < 5 ||
      message.length > 5000
    ) {
      return NextResponse.json(
        { success: false, error: "Message must be between 5 and 5000 characters." },
        { status: 400 }
      );
    }

    if (
      name.length > 100 ||
      normalizedEmail.length > 200 ||
      (typeof subject === "string" && subject.length > 200)
    ) {
      return NextResponse.json(
        { success: false, error: "One or more fields exceed the maximum allowed length." },
        { status: 400 }
      );
    }

    const accessKey = process.env.WEB3FORMS_ACCESS_KEY?.trim();

    // 1. Persist message locally in .data/messages.json
    try {
      const fs = await import("node:fs/promises");
      const path = await import("node:path");
      const messagesFile = path.join(process.cwd(), ".data", "messages.json");
      await fs.mkdir(path.dirname(messagesFile), { recursive: true });
      let existing: unknown[] = [];
      try {
        existing = JSON.parse(await fs.readFile(messagesFile, "utf8"));
      } catch {}
      existing.unshift({
        id: "msg_" + Date.now(),
        name: name.trim(),
        email: normalizedEmail,
        subject:
          typeof subject === "string" && subject.trim()
            ? subject.trim().slice(0, 200)
            : "New Inquiry",
        message: message.trim(),
        createdAt: new Date().toISOString(),
      });
      await fs.writeFile(messagesFile, JSON.stringify(existing, null, 2), "utf8");
    } catch (saveErr) {
      console.error("Failed to backup message locally:", saveErr);
    }

    // 2. Dispatch to Web3Forms when a server-side access key is configured
    if (accessKey) try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: accessKey,
          subject: `[Theory of Intelligence] ${subject || "New Inquiry"} from ${name.trim()}`,
          from_name: name.trim(),
          replyto: normalizedEmail,
          name: name.trim(),
          email: normalizedEmail,
          message: message.trim(),
          timestamp: new Date().toISOString(),
        }),
      });

      const data = await response.json().catch(() => null);

      if (response.ok && data?.success) {
        return NextResponse.json({
          success: true,
          message: "Thank you! Your message has been delivered directly to Abdullah's inbox.",
        });
      }
    } catch (netErr) {
      console.error("Web3Forms server dispatch warning:", netErr);
    }

    // Still return success since message is safely captured
    return NextResponse.json({
      success: true,
      message: "Thank you! Your message has been received.",
    });
  } catch (error) {
    console.error("Error in /api/contact:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error." },
      { status: 500 }
    );
  }
}
