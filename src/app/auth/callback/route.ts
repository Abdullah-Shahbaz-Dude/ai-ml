import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { safeDashboardRedirect } from "@/lib/dashboard/roles";
import { getAccountDashboardRole } from "@/lib/auth/dashboardRole";
import { getSiteUrl } from "@/lib/siteUrl";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const safeNext = safeDashboardRedirect(url.searchParams.get("next"));

  if (code) {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && data.user) {
      const { role } = await getAccountDashboardRole(data.user.id);
      const destination = role ? safeNext : "/dashboard";
      return NextResponse.redirect(`${getSiteUrl()}${destination}`);
    }
  }

  return NextResponse.redirect(`${getSiteUrl()}/login?error=auth_callback`);
}
