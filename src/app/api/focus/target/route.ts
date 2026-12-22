import { NextResponse } from "next/server";
import { saveDailyTarget } from "@/lib/focus/persist";

export const runtime = "nodejs";

export async function PATCH(request: Request) {
  const body = (await request.json().catch(() => null)) as
    | { dailyTargetMinutes?: number }
    | null;
  const minutes = Number(body?.dailyTargetMinutes);
  if (!Number.isFinite(minutes)) {
    return NextResponse.json({ error: "dailyTargetMinutes is required." }, { status: 400 });
  }

  const result = await saveDailyTarget({
    dailyTargetMinutes: minutes,
    isCustom: ![60, 90, 120].includes(minutes),
  });

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error, fallback: result.fallback ?? false },
      { status: result.status },
    );
  }

  return NextResponse.json({ ok: true });
}
