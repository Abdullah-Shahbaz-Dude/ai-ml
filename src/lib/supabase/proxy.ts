import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseAnonKey, getSupabaseUrl, hasSupabasePublicConfig } from "./env";

const PROTECTED_PREFIXES = ["/account", "/dashboard"];

function isDashboardPreview(pathname: string): boolean {
  return process.env.NODE_ENV === "development" &&
    process.env.TOI_DEV_ROLE_PREVIEW === "1" &&
    (pathname === "/dashboard" || pathname.startsWith("/dashboard/"));
}

function redirectToSignIn(request: NextRequest, response: NextResponse) {
  const loginUrl = request.nextUrl.clone();
  const destination = request.nextUrl.pathname + request.nextUrl.search;
  loginUrl.pathname = "/login";
  loginUrl.search = "";
  loginUrl.searchParams.set("redirect", destination);
  const redirectResponse = NextResponse.redirect(loginUrl);
  copySessionCookies(response, redirectResponse);
  redirectResponse.headers.set("Cache-Control", "private, no-store");
  return redirectResponse;
}

function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function copySessionCookies(from: NextResponse, to: NextResponse) {
  from.cookies.getAll().forEach((cookie) => {
    to.cookies.set(cookie);
  });
  for (const header of ["cache-control", "expires", "pragma"]) {
    const value = from.headers.get(header);
    if (value) to.headers.set(header, value);
  }
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const protect = isProtectedPath(request.nextUrl.pathname) && !isDashboardPreview(request.nextUrl.pathname);
  if (!hasSupabasePublicConfig()) {
    return protect ? redirectToSignIn(request, supabaseResponse) : supabaseResponse;
  }

  const supabase = createServerClient(getSupabaseUrl(), getSupabaseAnonKey(), {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
        });
        Object.entries(headers).forEach(([key, value]) => {
          supabaseResponse.headers.set(key, value);
        });
      },
    },
  });

  // Verify the JWT; the cookie contents or client state alone are not proof of identity.
  let isAuthenticated = false;
  try {
    const { data, error } = await supabase.auth.getClaims();
    isAuthenticated = !error && Boolean(data?.claims?.sub) && data?.claims?.is_anonymous !== true;
  } catch {
    // A failed session verification must never expose a private workspace.
  }

  if (!isAuthenticated && protect) {
    return redirectToSignIn(request, supabaseResponse);
  }

  return supabaseResponse;
}
