import { NextResponse } from "next/server";
import { logFocusSession } from "@/lib/focus/persist";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as
    | {
        roomId?: string;
        cycleKind?: string;
        studyDate?: string;
        goals?: unknown;
        sessionId?: unknown;
      }
    | null;

  if (!body?.roomId || !body.cycleKind || !body.studyDate) {
    return NextResponse.json({ error: "Missing session fields." }, { status: 400 });
  }

  const result = await logFocusSession({
    roomId: body.roomId,
    cycleKind: body.cycleKind,
    studyDate: body.studyDate,
    goals: body.goals,
    sessionId: body.sessionId,
  });

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error, fallback: result.fallback ?? false },
      { status: result.status },
    );
  }

  return NextResponse.json({ state: result.state, created: result.created });
}
