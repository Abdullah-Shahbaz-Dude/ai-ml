import { NextRequest, NextResponse } from "next/server";
import { parseChatImagePayload } from "@/lib/ai/gemini";
import { MAX_CHAT_REQUEST_BYTES } from "@/lib/ai/photoDoubt";
import { getPaperGraderAccess } from "@/lib/paper-grader/access";
import { gradePaperSheet } from "@/lib/paper-grader/grade";
import {
  MAX_QUESTION_PROMPT_CHARS,
  PAPER_GRADER_PRO_REQUIRED_CODE,
  defaultMarksForType,
  isAllowedMarks,
  isPaperGraderBoard,
  isPaperGraderGrade,
  isPaperGraderQuestionType,
  isPaperGraderSubject,
} from "@/lib/paper-grader/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET() {
  const access = await getPaperGraderAccess();
  return NextResponse.json(access);
}

export async function POST(req: NextRequest) {
  try {
    const contentLength = Number(req.headers.get("content-length") || "0");
    if (Number.isFinite(contentLength) && contentLength > MAX_CHAT_REQUEST_BYTES) {
      return NextResponse.json(
        { error: "Request is too large. Compress the photo and try again." },
        { status: 413 },
      );
    }

    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) {
      return NextResponse.json({ error: "A JSON body is required." }, { status: 400 });
    }

    const demo = body.demo === true;
    const board = isPaperGraderBoard(body.board) ? body.board : "punjab";
    const questionType = isPaperGraderQuestionType(body.questionType)
      ? body.questionType
      : "numerical";
    const grade = isPaperGraderGrade(body.grade) ? body.grade : "11th";
    const subject = isPaperGraderSubject(body.subject) ? body.subject : "physics";
    const marks = isAllowedMarks(questionType, body.marks)
      ? body.marks
      : defaultMarksForType(questionType);
    const questionPrompt =
      typeof body.questionPrompt === "string"
        ? body.questionPrompt.trim().slice(0, MAX_QUESTION_PROMPT_CHARS)
        : "";

    const access = await getPaperGraderAccess();
    const wantsDeepRubric = marks === 8 || body.deepRubric === true;
    if (wantsDeepRubric && !demo && !access.isPro) {
      return NextResponse.json(
        {
          error:
            "Full 8-mark long-question deep rubric checks are included with AI Tutor Pro.",
          code: PAPER_GRADER_PRO_REQUIRED_CODE,
          upgrade: true,
        },
        { status: 403 },
      );
    }

    const parsedImage = parseChatImagePayload(body.image);
    if (!parsedImage.ok) {
      return NextResponse.json({ error: parsedImage.error }, { status: 400 });
    }

    if (!demo && !parsedImage.image) {
      return NextResponse.json(
        { error: "Upload or snap a photo of the handwritten answer sheet." },
        { status: 400 },
      );
    }

    const graded = await gradePaperSheet({
      board,
      questionType,
      marks,
      subject,
      grade,
      questionPrompt,
      image: parsedImage.image,
      demo,
      deepRubric: wantsDeepRubric && (access.isPro || demo),
    });

    return NextResponse.json({
      result: graded.result,
      source: graded.source,
      model: graded.model,
      isPro: access.isPro,
      signedIn: access.signedIn,
    });
  } catch (error: unknown) {
    console.error("Error in /api/paper-grader route:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 },
    );
  }
}
