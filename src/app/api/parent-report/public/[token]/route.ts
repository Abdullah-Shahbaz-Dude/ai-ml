import { NextResponse } from "next/server";
import { checkRateLimit, clientIp } from "@/lib/rateLimit";
import { isSafeParentToken } from "@/lib/parent-report/sanitize";
import { getPublicParentReport } from "@/lib/parent-report/store";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  context: { params: Promise<{ token: string }> },
) {
  const { token } = await context.params;
  if (!isSafeParentToken(token)) {
    return NextResponse.json({ error: "This parent link is invalid or has expired." }, { status: 404 });
  }

  if (!checkRateLimit(`parent-report-public:${clientIp(request)}`, 40, 60_000)) {
    return NextResponse.json({ error: "Please wait a moment and try again." }, { status: 429 });
  }

  try {
    const result = await getPublicParentReport(token);
    if (result.status === "ok") {
      return NextResponse.json(
        { status: "ok", snapshot: result.snapshot },
        { headers: { "cache-control": "private, max-age=30" } },
      );
    }
    if (result.status === "unconfigured") {
      return NextResponse.json(
        {
          status: "unconfigured",
          error: "This parent report is not available right now. Please ask the student to share an updated link.",
        },
        { status: 503 },
      );
    }
    if (result.status === "paused") {
      return NextResponse.json(
        {
          status: "paused",
          error: "This weekly report is paused. Please ask the student to renew AI Tutor Pro.",
        },
        { status: 402 },
      );
    }
    if (result.status === "pending") {
      return NextResponse.json(
        {
          status: "pending",
          error: "This week's summary has not been published yet. Please check again later.",
        },
        { status: 404 },
      );
    }
    return NextResponse.json(
      { status: "unavailable", error: "This parent link is invalid or has expired." },
      { status: 404 },
    );
  } catch (error) {
    console.error("GET /api/parent-report/public failed:", error);
    return NextResponse.json({ error: "Unable to load this parent report." }, { status: 500 });
  }
}
