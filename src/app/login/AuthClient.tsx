"use client";

import Link from "next/link";
import WhatsAppSupportLink from "@/components/WhatsAppSupportLink";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import React, { useState } from "react";
import logo from "../logo.png";
import { ROLE_OPTIONS, isDashboardRole, safeDashboardRedirect } from "@/lib/dashboard/roles";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

function callbackUrl(next: string): string {
  // Keep redirectTo an exact allowlisted path. The return destination is stored
  // on this origin, not embedded in Supabase's redirect URL.
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `toi_auth_next=${encodeURIComponent(safeDashboardRedirect(next))}; Path=/; Max-Age=3600; SameSite=Lax${secure}`;
  return `${window.location.origin}/auth/callback`;
}

export default function AuthClient() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") === "signup" ? "signup" : "signin";

  const [mode, setMode] = useState<"signin" | "signup">(initialTab);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(searchParams.get("error") === "auth_callback" ? "Sign-in could not be completed. Please try again." : null);
  const [success, setSuccess] = useState<string | null>(null);

  const redirectUrl = safeDashboardRedirect(searchParams.get("redirect"));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!email || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (mode === "signup" && !fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (mode === "signup" && !isDashboardRole(role)) {
      setError("Please select your account role.");
      return;
    }
    setLoading(true);

    try {
      const supabase = createBrowserSupabaseClient();

      if (mode === "signup") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              signup_dashboard_role: role,
            },
            emailRedirectTo: callbackUrl(redirectUrl),
          },
        });
        if (signUpError) throw signUpError;

        if (!data.session) {
          setSuccess("Account created. Check your email to confirm your address, then sign in.");
          setLoading(false);
          return;
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) throw signInError;
      }

      const res = await fetch("/api/auth/session", { cache: "no-store", credentials: "same-origin" });
      const session = await res.json().catch(() => null);
      if (!res.ok || !session?.user) {
        throw new Error("Sign-in succeeded, but the website could not verify your session. Please check that cookies are enabled and try again on the same website address.");
      }
      setSuccess(mode === "signup" ? "Account created successfully! Redirecting..." : "Signed in successfully! Redirecting...");
      window.dispatchEvent(new Event("aiml_auth_changed"));
      // A full same-origin navigation reloads the header from the verified cookie
      // rather than carrying an unauthenticated client layout across the login.
      window.location.assign(session.user.role ? redirectUrl : "/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = async (provider: "google" | "github") => {
    setLoading(true);
    setError(null);
    try {
      const supabase = createBrowserSupabaseClient();
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: callbackUrl(redirectUrl),
        },
      });
      if (oauthError) throw oauthError;
    } catch (err) {
      setLoading(false);
      setError(
        err instanceof Error
          ? err.message
          : "Social sign-in is not configured. Enable the provider in the Supabase dashboard.",
      );
    }
  };

  const handleForgotPassword = async () => {
    setError(null);
    setSuccess(null);
    if (!email || !email.includes("@")) {
      setError("Enter your email address first, then request a reset link.");
      return;
    }
    setLoading(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: callbackUrl("/login"),
      });
      if (resetError) throw resetError;
      setSuccess("If that email is registered, a password reset link has been sent.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to send reset email.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#f7f9fb] flex flex-col justify-center py-12 sm:px-6 lg:px-8 text-[#0F172A] selection:bg-[#CCFBF1] selection:text-[#0F766E]">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex flex-col items-center text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-3 group transition-transform hover:scale-105"
            aria-label="Home"
          >
            <Image
              src={logo}
              alt="Theory of Intelligence"
              width={52}
              height={52}
              className="h-12 w-12 object-contain"
              priority
            />
            <div className="text-left">
              <span className="block text-xl font-black tracking-tight text-[#0F172A] leading-none">
                Theory of <span className="text-[#00D2B4]">Intelligence</span>
              </span>
              <span className="block font-mono text-[10px] uppercase tracking-widest text-slate-400 mt-1">
                First Principles AI &amp; STEM
              </span>
            </div>
          </Link>

          <h2 className="mt-8 text-3xl font-black tracking-tight text-[#0F172A] uppercase">
            {mode === "signin" ? "Welcome Back" : "Join The Movement"}
          </h2>
          <p className="mt-2 text-sm text-slate-600 max-w-sm">
            {mode === "signin"
              ? "Access your first-principles lesson progress, interactive simulations, and AI Tutor."
              : "Create your free account to track lessons, save derivations, and access 33+ GPU workstations."}
          </p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-white py-8 px-6 sm:px-10 shadow-xl shadow-slate-200/50 rounded-3xl border border-slate-200/80">
          <div className="grid grid-cols-2 p-1 mb-6 bg-slate-100 rounded-xl border border-slate-200/60 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setMode("signin");
                setError(null);
              }}
              className={`py-2 rounded-lg transition-all cursor-pointer ${
                mode === "signin"
                  ? "bg-[#0F172A] text-white shadow-xs"
                  : "text-slate-600 hover:text-[#0F172A]"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setError(null);
              }}
              className={`py-2 rounded-lg transition-all cursor-pointer ${
                mode === "signup"
                  ? "bg-[#0F172A] text-white shadow-xs"
                  : "text-slate-600 hover:text-[#0F172A]"
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div className="mb-5 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-semibold text-rose-700 flex items-center gap-2">
              <span className="material-symbols-outlined text-base">error</span>
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-5 rounded-xl bg-teal-50 border border-teal-200 p-3 text-xs font-semibold text-[#0F766E] flex items-center gap-2">
              <span className="material-symbols-outlined text-base text-[#00D2B4]">
                check_circle
              </span>
              <span>{success}</span>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            {mode === "signup" && (
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Abdullah Shahbaz"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-[#0F172A] placeholder-slate-400 focus:bg-white focus:border-[#00D2B4] focus:outline-none focus:ring-2 focus:ring-[#00D2B4]/20 transition-all"
                  />
                  <span className="material-symbols-outlined absolute right-3 top-2.5 text-slate-400 text-lg pointer-events-none">
                    person
                  </span>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-[#0F172A] placeholder-slate-400 focus:bg-white focus:border-[#00D2B4] focus:outline-none focus:ring-2 focus:ring-[#00D2B4]/20 transition-all"
                  autoComplete="email"
                />
                <span className="material-symbols-outlined absolute right-3 top-2.5 text-slate-400 text-lg pointer-events-none">
                  mail
                </span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Password
                </label>
                {mode === "signin" && (
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-xs font-semibold text-[#00A890] hover:text-[#0F766E] transition-colors cursor-pointer"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-[#0F172A] placeholder-slate-400 focus:bg-white focus:border-[#00D2B4] focus:outline-none focus:ring-2 focus:ring-[#00D2B4]/20 transition-all pr-10"
                  autoComplete={mode === "signin" ? "current-password" : "new-password"}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 transition-colors"
                  aria-label="Toggle password visibility"
                >
                  <span className="material-symbols-outlined text-lg">
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </div>

            {mode === "signup" && (
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Account role (chosen once)
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-[#0F172A] focus:bg-white focus:border-[#00D2B4] focus:outline-none focus:ring-2 focus:ring-[#00D2B4]/20 transition-all"
                >
                  <option value="" disabled>Select your role</option>
                  {ROLE_OPTIONS.map((option) => <option key={option.id} value={option.id}>{option.label} — {option.hint}</option>)}
                </select>
                <p className="mt-1.5 text-xs text-slate-500">Your role is permanent. Google and GitHub users choose after signing in.</p>
              </div>
            )}

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white py-3.5 px-6 font-bold text-sm tracking-tight transition-all shadow-md hover:shadow-lg active:scale-[0.99] cursor-pointer disabled:opacity-70"
              >
                {loading ? (
                  <div className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                ) : (
                  <>
                    <span>
                      {mode === "signin"
                        ? "Sign In to Theory of Intelligence"
                        : "Create Free Account"}
                    </span>
                    <span className="text-[#00D2B4] font-mono text-sm">→</span>
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200/80" />
              </div>
              <div className="relative flex justify-center text-xs uppercase font-mono font-semibold">
                <span className="bg-white px-3 text-slate-400">Or continue with</span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleSocialLogin("google")}
                disabled={loading}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-200/80 bg-white py-2.5 px-4 text-xs font-bold text-slate-700 shadow-2xs hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-70"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24">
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
                <span>Google</span>
              </button>

              <button
                type="button"
                onClick={() => handleSocialLogin("github")}
                disabled={loading}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-200/80 bg-white py-2.5 px-4 text-xs font-bold text-slate-700 shadow-2xs hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-70"
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                  />
                </svg>
                <span>GitHub</span>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-col items-center gap-2 text-center text-sm text-slate-600 dark:text-slate-400">
          <span>Need help signing in or creating an account?</span>
          <WhatsAppSupportLink className="inline-flex border border-emerald-200 bg-emerald-50 px-3 py-2 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300" />
        </div>

        <p className="mt-8 text-center text-xs text-slate-500 font-sans">
          By signing in, you agree to our{" "}
          <Link href="/terms" className="underline hover:text-slate-800">
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline hover:text-slate-800">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
