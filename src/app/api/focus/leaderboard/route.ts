import { NextResponse } from "next/server";
import { isFocusStudyDate } from "@/lib/focus/idempotency";
import { localStudyDate } from "@/lib/focus/clock";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const studyDate = url.searchParams.get("studyDate") ?? localStudyDate();
  if (!isFocusStudyDate(studyDate)) {
    return NextResponse.json({ error: "studyDate must be YYYY-MM-DD." }, { status: 400 });
  }

  // Legacy clients receive an empty list. Personal progress is never public.
  return NextResponse.json(
    { persisted: false, entries: [] },
    { headers: { "Cache-Control": "no-store" } },
  );
}
