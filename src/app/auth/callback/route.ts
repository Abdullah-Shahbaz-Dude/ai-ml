import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { safeDashboardRedirect } from "@/lib/dashboard/roles";
import { getAccountDashboardRole } from "@/lib/auth/dashboardRole";

// A relative Location keeps the OAuth session cookie on the exact origin that
// received the callback (localhost, preview, or canonical production host).
function redirectWithinOrigin(path: string) {
  return new NextResponse(null, {
    status: 303,
    headers: { Location: safeDashboardRedirect(path), "Cache-Control": "no-store" },
  });
}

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
      return redirectWithinOrigin(destination);
    }
  }

  return redirectWithinOrigin("/login?error=auth_callback");
}
