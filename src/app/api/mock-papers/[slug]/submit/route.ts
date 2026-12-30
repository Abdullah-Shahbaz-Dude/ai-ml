import { NextRequest, NextResponse } from "next/server";
import { getReviewableMockPaper } from "@/lib/mock-papers/catalog";
import { scoreAuthoredAttempt } from "@/lib/mock-papers/score";

export const runtime = "nodejs";

export async function POST(request: NextRequest, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const record = getReviewableMockPaper(slug);
  if (!record) return NextResponse.json({ error: "Paper not found." }, { status: 404 });
  try {
    // Bound requests; no file uploads, external AI, credentials or account changes.
    const length = Number(request.headers.get("content-length") ?? 0);
    if (length > 500000) return NextResponse.json({ error: "Attempt is too large." }, { status: 413 });
    const raw = await request.text();
    if (raw.length > 500000) return NextResponse.json({ error: "Attempt is too large." }, { status: 413 });
    const result = scoreAuthoredAttempt(record.paper, record.key, JSON.parse(raw));
    return NextResponse.json({ result }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid attempt." }, { status: 400 });
  }
}
