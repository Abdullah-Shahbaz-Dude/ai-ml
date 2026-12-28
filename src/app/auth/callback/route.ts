import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { hasSupabasePublicConfig } from "@/lib/supabase/env";
import { getSiteUrl } from "@/lib/siteUrl";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") || "/ai-ml";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/ai-ml";

  if (!hasSupabasePublicConfig()) {
    return NextResponse.redirect(`${getSiteUrl()}/login?error=auth_unconfigured`);
  }

  if (code) {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${getSiteUrl()}${safeNext}`);
    }
  }

  return NextResponse.redirect(`${getSiteUrl()}/login?error=auth_callback`);
}
