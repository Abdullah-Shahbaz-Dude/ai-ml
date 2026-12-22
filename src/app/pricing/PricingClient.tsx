"use client";

import { useState } from "react";
import Link from "next/link";

export default function PricingClient() {
  const [loading, setLoading] = useState<"paddle" | "safepay" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startCheckout = async (provider: "paddle" | "safepay") => {
    setError(null);
    setLoading(provider);
    try {
      const sessionRes = await fetch("/api/auth/session");
      const session = await sessionRes.json();
      if (!session?.user) {
        window.location.href = `/login?redirect=${encodeURIComponent("/pricing")}`;
        return;
      }

      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: "pro_monthly", provider }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.checkoutUrl) {
        throw new Error(data?.error || "Unable to start checkout.");
      }
      window.location.href = data.checkoutUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed.");
      setLoading(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#0F766E]">
        Subscriptions
      </p>
      <h1 className="mt-3 text-4xl font-black tracking-tight text-[#0F172A]">
        AI Tutor Pro
      </h1>
      <p className="mt-3 max-w-2xl text-slate-600">
        Paid access is verified on the server from your subscription record. International
        cards go through Paddle. Pakistan checkout uses Safepay for JazzCash, Easypaisa, and
        local cards.
      </p>

      {error && (
        <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-semibold text-rose-700">
          {error}
        </div>
      )}

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <h2 className="text-xl font-black text-[#0F172A]">Free</h2>
          <p className="mt-2 text-sm text-slate-600">
            Public lessons, labs, and a limited daily AI Tutor quota.
          </p>
          <ul className="mt-6 space-y-2 text-sm text-slate-700">
            <li>Academy and AI/ML curriculum</li>
            <li>Limited AI Tutor and math-solver usage</li>
            <li>Preview revision deck: Class 11 Physics Measurements</li>
            <li>Focus rooms with 4 completed sessions per day</li>
            <li>Community comments</li>
            <li>Weekly parent progress card preview</li>
          </ul>
          <Link
            href="/login?tab=signup"
            className="mt-8 inline-flex rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-[#0F172A]"
          >
            Create a free account
          </Link>
        </div>

        <div className="rounded-3xl border border-[#00D2B4]/40 bg-[#0F172A] p-8 text-white shadow-lg">
          <h2 className="text-xl font-black">AI Tutor Pro</h2>
          <p className="mt-2 text-sm text-slate-300">
            Higher AI quotas and paid study packs, billed monthly.
          </p>
          <ul className="mt-6 space-y-2 text-sm text-slate-200">
            <li>AI Tutor Pro daily and monthly quotas</li>
            <li>FSc Physics and Math-for-ML study packs</li>
            <li>Unlimited chapter recaps, photo flashcards, and revision sync</li>
            <li>Unlimited focus sessions, custom targets, and streak badges</li>
            <li>Live parent weekly report and WhatsApp share link</li>
            <li>Server-side entitlement checks</li>
          </ul>
          <div className="mt-8 flex flex-col gap-3">
            <button
              type="button"
              disabled={loading !== null}
              onClick={() => startCheckout("paddle")}
              className="rounded-xl bg-[#00D2B4] px-4 py-3 text-sm font-black text-[#0F172A] disabled:opacity-70"
            >
              {loading === "paddle" ? "Starting Paddle checkout..." : "Pay with international card (Paddle)"}
            </button>
            <button
              type="button"
              disabled={loading !== null}
              onClick={() => startCheckout("safepay")}
              className="rounded-xl border border-white/20 px-4 py-3 text-sm font-black text-white disabled:opacity-70"
            >
              {loading === "safepay"
                ? "Starting Safepay checkout..."
                : "Pay in Pakistan (JazzCash, Easypaisa, cards)"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
