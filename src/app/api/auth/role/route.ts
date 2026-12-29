import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isDashboardRole } from "@/lib/dashboard/roles";

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json") || request.headers.get("sec-fetch-site") === "cross-site") {
    return NextResponse.json({ error: "Invalid role selection request." }, { status: 400 });
  }
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: "Sign in to select your role." }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!isDashboardRole(body?.role)) return NextResponse.json({ error: "Choose Student, Parent, or Teacher." }, { status: 400 });

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.rpc("choose_dashboard_role", { chosen_role: body.role });
  if (error || !isDashboardRole(data)) {
    return NextResponse.json({ error: "Role selection is temporarily unavailable. Please try again later." }, { status: 503 });
  }
  if (data !== body.role) {
    return NextResponse.json({ error: "Your account already has a locked role.", role: data }, { status: 409 });
  }
  return NextResponse.json({ role: data });
}
