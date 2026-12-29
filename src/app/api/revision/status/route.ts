import { NextResponse } from "next/server";
import { getRevisionAccess } from "@/lib/revision/access";
import { PREVIEW_CHAPTER } from "@/lib/revision/types";

export const runtime = "nodejs";

export async function GET() {
  const access = await getRevisionAccess();
  return NextResponse.json({
    signedIn: access.signedIn,
    isPro: access.isPro,
    preview: { ...PREVIEW_CHAPTER },
  });
}
