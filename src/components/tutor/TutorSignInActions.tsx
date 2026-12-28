"use client";

import { useState } from "react";
import Link from "next/link";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { friendlyAuthError, hasSupabasePublicConfig, SUPABASE_NOT_CONFIGURED_MESSAGE } from "@/lib/supabase/env";

type TutorSignInActionsProps = {
  redirectPath: string;
  onBeforeSignIn: () => void;
  compact?: boolean;
};

function GoogleMark() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  );
}

export function TutorSignInActions({
  redirectPath,
  onBeforeSignIn,
  compact = false,
}: TutorSignInActionsProps) {
  const [loading, setLoading] = useState<"google" | "github" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const loginHref = `/login?redirect=${encodeURIComponent(redirectPath)}`;

  const startOAuth = async (provider: "google" | "github") => {
    setError(null);
    if (!hasSupabasePublicConfig()) {
      setError(SUPABASE_NOT_CONFIGURED_MESSAGE);
      return;
    }
    setLoading(provider);
    onBeforeSignIn();
    try {
      const supabase = createBrowserSupabaseClient();
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(redirectPath)}`,
        },
      });
      if (oauthError) throw oauthError;
    } catch (err) {
      setLoading(null);
      setError(friendlyAuthError(err, "Sign-in is not configured. Continue with email instead."));
    }
  };

  return (
    <div className="space-y-2.5">
      {error && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
          {error}{" "}
          <Link href={loginHref} className="underline" onClick={onBeforeSignIn}>
            Use email sign-in
          </Link>
        </p>
      )}

      <button
        type="button"
        onClick={() => void startOAuth("google")}
        disabled={loading !== null}
        className={`flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F172A] font-bold text-white shadow-sm transition hover:bg-[#1E293B] disabled:opacity-70 cursor-pointer ${
          compact ? "px-3 py-2.5 text-xs" : "px-4 py-3 text-sm"
        }`}
      >
        <GoogleMark />
        <span>{loading === "google" ? "Redirecting to Google..." : "Continue with Google"}</span>
      </button>

      <button
        type="button"
        onClick={() => void startOAuth("github")}
        disabled={loading !== null}
        className={`flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-70 cursor-pointer ${
          compact ? "px-3 py-2 text-xs" : "px-4 py-2.5 text-sm"
        }`}
      >
        <span>{loading === "github" ? "Redirecting to GitHub..." : "Continue with GitHub"}</span>
      </button>

      <p className={`text-center text-slate-500 ${compact ? "text-[11px]" : "text-xs"}`}>
        Prefer email?{" "}
        <Link
          href={loginHref}
          onClick={onBeforeSignIn}
          className="font-semibold text-[#0F766E] underline-offset-2 hover:underline"
        >
          Sign in with email
        </Link>
      </p>
    </div>
  );
}
