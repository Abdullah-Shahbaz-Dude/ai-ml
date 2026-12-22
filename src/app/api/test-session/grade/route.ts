import { NextRequest, NextResponse } from "next/server";
import { consumeAiQuota } from "@/lib/ai/quota";
import { getTestSessionAccess } from "@/lib/test-session/access";
import { gradeMockPaper } from "@/lib/test-session/gradePaper";
import type { McqAnswerMap, MockPaper, WrittenAnswerMap } from "@/lib/test-session/types";

export const runtime = "nodejs";
export const maxDuration = 60;

function isPaper(value: unknown): value is MockPaper {
  if (!value || typeof value !== "object") return false;
  const paper = value as MockPaper;
  return Boolean(paper.sectionA?.questions && paper.sectionB?.questions && paper.sectionC?.questions);
}

export async function POST(request: NextRequest) {
  const access = await getTestSessionAccess();
  if (!access.userId) {
    return NextResponse.json(
      { error: "Sign in with AI Tutor Pro to submit a board test session.", upgrade: true },
      { status: 401 },
    );
  }
  if (!access.isPro) {
    return NextResponse.json(
      { error: "AI grading of full mock papers is included with AI Tutor Pro.", upgrade: true },
      { status: 403 },
    );
  }

  const quota = await consumeAiQuota(request, "test-session");
  if (!quota.ok) {
    return NextResponse.json({ error: quota.error }, { status: quota.status });
  }

  const body = (await request.json().catch(() => null)) as
    | {
        paper?: unknown;
        mcqAnswers?: McqAnswerMap;
        shortAnswers?: WrittenAnswerMap;
        longAnswers?: WrittenAnswerMap;
      }
    | null;

  if (!isPaper(body?.paper)) {
    return NextResponse.json({ error: "A generated mock paper is required." }, { status: 400 });
  }

  try {
    const report = await gradeMockPaper({
      paper: body.paper,
      mcqAnswers: body.mcqAnswers ?? {},
      shortAnswers: body.shortAnswers ?? {},
      longAnswers: body.longAnswers ?? {},
    });
    return NextResponse.json({ report });
  } catch (error) {
    console.error("Mock paper grading failed", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to grade this paper." },
      { status: 500 },
    );
  }
}
