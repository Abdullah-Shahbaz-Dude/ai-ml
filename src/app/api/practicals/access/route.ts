import { NextResponse } from "next/server";
import { getPracticalAccessSnapshot } from "@/lib/practicals/access";
import { FREE_PRACTICAL_SLUGS } from "@/lib/content/practicals";

export const runtime = "nodejs";

export async function GET() {
  const snapshot = await getPracticalAccessSnapshot();
  return NextResponse.json({
    isAuthenticated: snapshot.isAuthenticated,
    isPro: snapshot.isPro,
    freePracticalSlugs: FREE_PRACTICAL_SLUGS,
  });
}
