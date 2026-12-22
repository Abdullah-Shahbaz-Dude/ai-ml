import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { userHasFeature } from "@/lib/billing/entitlements";
import { FEATURE_STUDY_PACKS } from "@/lib/billing/plans";
import { getStudyPack } from "@/lib/content/studyPacks";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const pack = getStudyPack(slug);
  if (!pack) {
    return NextResponse.json({ error: "Study pack not found." }, { status: 404 });
  }

  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to open paid study packs." }, { status: 401 });
  }

  const allowed = await userHasFeature(user.id, FEATURE_STUDY_PACKS);
  if (!allowed) {
    return NextResponse.json(
      { error: "An active AI Tutor Pro subscription is required.", upgradeUrl: "/pricing" },
      { status: 402 },
    );
  }

  return NextResponse.json({ pack });
}
