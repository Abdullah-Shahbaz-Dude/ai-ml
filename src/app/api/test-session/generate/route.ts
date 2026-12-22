import { NextRequest, NextResponse } from "next/server";
import { consumeAiQuota } from "@/lib/ai/quota";
import { getTestSessionAccess } from "@/lib/test-session/access";
import { generateMockPaper } from "@/lib/test-session/geminiPaper";
import { isAcademySubjectSlug, isGradeId } from "@/lib/test-session/subjects";
import type { BoardId } from "@/lib/test-session/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  const access = await getTestSessionAccess();
  if (!access.userId) {
    return NextResponse.json(
      { error: "Sign in and upgrade to AI Tutor Pro to generate a full board mock paper.", upgrade: true },
      { status: 401 },
    );
  }
  if (!access.isPro) {
    return NextResponse.json(
      { error: "Full-length AI board mock papers are included with AI Tutor Pro.", upgrade: true },
      { status: 403 },
    );
  }

  const quota = await consumeAiQuota(request, "test-session");
  if (!quota.ok) {
    return NextResponse.json({ error: quota.error }, { status: quota.status });
  }

  const body = (await request.json().catch(() => null)) as
    | { board?: string; grade?: string; subject?: string }
    | null;
  const board: BoardId = body?.board === "fbise" ? "fbise" : "punjab";
  const grade = body?.grade ?? "";
  const subject = body?.subject ?? "";

  if (!isGradeId(grade) || !isAcademySubjectSlug(subject)) {
    return NextResponse.json({ error: "Select a valid board, grade, and subject." }, { status: 400 });
  }

  try {
    const paper = await generateMockPaper({ board, grade, subject });
    return NextResponse.json({ paper });
  } catch (error) {
    console.error("Mock paper generation failed", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to generate the mock paper." },
      { status: 500 },
    );
  }
}
