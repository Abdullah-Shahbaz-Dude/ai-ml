import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { getAccountDashboardRole } from "@/lib/auth/dashboardRole";
import { getEntitlementsForUser } from "@/lib/billing/entitlements";

export const runtime = "nodejs";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ user: null, entitlements: null }, { headers: { "Cache-Control": "private, no-store" } });
  }

  const [entitlements, roleState] = await Promise.all([getEntitlementsForUser(user.id).catch(() => null), getAccountDashboardRole(user.id)]);
  return NextResponse.json({ user: { ...user, ...roleState }, entitlements }, { headers: { "Cache-Control": "private, no-store" } });
}
