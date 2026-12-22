import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { getEntitlementsForUser } from "@/lib/billing/entitlements";

export const runtime = "nodejs";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ user: null, entitlements: null });
  }

  const entitlements = await getEntitlementsForUser(user.id);
  return NextResponse.json({ user, entitlements });
}
