import { NextResponse } from "next/server";
import { isIsoDate, loadFocusState } from "@/lib/focus/persist";
import { localStudyDate } from "@/lib/focus/clock";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const studyDate =
    new URL(request.url).searchParams.get("studyDate") ?? localStudyDate();
  if (!isIsoDate(studyDate)) {
    return NextResponse.json({ error: "studyDate must be YYYY-MM-DD." }, { status: 400 });
  }

  const result = await loadFocusState(studyDate);
  if (!result.ok) {
    return NextResponse.json({ fallback: true });
  }
  return NextResponse.json({ fallback: false, state: result.state });
}
