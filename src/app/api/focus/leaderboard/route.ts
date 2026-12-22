import { NextResponse } from "next/server";
import { isIsoDate, loadLeaderboard } from "@/lib/focus/persist";
import { localStudyDate } from "@/lib/focus/clock";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const studyDate = url.searchParams.get("studyDate") ?? localStudyDate();
  const gradeGroup = url.searchParams.get("grade") ?? "overall";
  if (!isIsoDate(studyDate)) {
    return NextResponse.json({ error: "studyDate must be YYYY-MM-DD." }, { status: 400 });
  }

  const result = await loadLeaderboard({ gradeGroup, studyDate });
  return NextResponse.json(result);
}
