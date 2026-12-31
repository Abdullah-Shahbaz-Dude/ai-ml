"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  PLAN_IDS,
  PLANS,
  getGumroadProUrl,
  getPublicPlanPrice,
  isProLaunchDiscountActive,
  type PlanId,
} from "@/lib/billing/plans";

type Region = "pakistan" | "overseas";

const FREE_FEATURES = [
  "3 free AI Tutor questions",
  "Past-paper frequency badges and preview questions for Chapters 1–2",
  "Unlimited private personal focus sessions, custom goals and history",
  "Weekly parent progress card preview",
  "Student Dashboard preview: streak, weak topics, and one next action",
];

const PRO_FEATURES = [
  "Unlimited AI Tutor and Photo Doubt Solver",
  "Full BISE-format Board Test Session mock papers and printable exam PDFs",
  "AI Practical and Viva Examiner",
  "Live Parent Weekly Progress Report and WhatsApp share link",
  "Create private group Focus Rooms and invite friends (free for invitees)",
  "Smart Flashcards and Audio Recaps",
  "Interactive Derivation Builder",
  "Personal Mistake Bank",
  "Handwritten Answer-Sheet Grader",
  "Full Student Dashboard analytics",
];

export default function PricingClient() {
  const [region, setRegion] = useState<Region>("pakistan");
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const launchActive = isProLaunchDiscountActive();
  const gumroadUrl = getGumroadProUrl();

  const visiblePlans = useMemo(
    () =>
      PLAN_IDS.filter((planId) => region === "pakistan" || planId !== "pro_exam_pass"),
    [region],
  );

  const startCheckout = async (planId: PlanId) => {
    const provider = region === "pakistan" ? "safepay" : "paddle";
    setError(null);
    setLoading(planId);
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
        body: JSON.stringify({ planId, provider }),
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
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#0F766E]">
        Matric & FSc Pro
      </p>
      <h1 className="mt-3 text-4xl font-black tracking-tight text-[#0F172A]">
        Board-year prep for less than one tuition class
      </h1>
      <p className="mt-3 max-w-3xl text-slate-600">
        Free keeps the first steps open. Pro unlocks unlimited AI Tutor, Photo Doubt Solver,
        BISE mock papers, practical vivas, focus rooms, and a live parent report. Pakistan
        checkout uses Safepay for JazzCash, Easypaisa, and local cards. Overseas checkout uses
        Paddle.
      </p>

      <div className="mt-6 rounded-2xl border border-[#00D2B4]/30 bg-[#F0FDFA] p-4 text-sm text-slate-700">
        <p className="font-bold text-[#0F172A]">For parents</p>
        <p className="mt-1">
          Pro is less than 1/10th the cost of a single FSc home-tutor subject (PKR 4,500–8,000/mo)
          and cheaper than physical academies (PKR 20,000–60,000). One plan covers the tutor,
          mocks, practicals, and a weekly parent progress link.
        </p>
      </div>

      {launchActive && (
        <p className="mt-4 inline-flex rounded-full bg-[#0F172A] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#00D2B4]">
          Launch discount active
        </p>
      )}

      <div className="mt-8 flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-1 shadow-sm sm:inline-flex sm:flex-row">
        <button
          type="button"
          onClick={() => setRegion("pakistan")}
          className={`rounded-xl px-4 py-2 text-left text-sm font-bold sm:text-center ${
            region === "pakistan" ? "bg-[#0F172A] text-white" : "text-slate-600"
          }`}
        >
          Pakistan (PKR — JazzCash, Easypaisa & Local Cards)
        </button>
        <button
          type="button"
          onClick={() => setRegion("overseas")}
          className={`rounded-xl px-4 py-2 text-left text-sm font-bold sm:text-center ${
            region === "overseas" ? "bg-[#0F172A] text-white" : "text-slate-600"
          }`}
        >
          Overseas (USD — Card via Paddle/Gumroad)
        </button>
      </div>

      {error && (
        <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-semibold text-rose-700">
          {error}
        </div>
      )}

      <div className="mt-10 grid gap-6 lg:grid-cols-4">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-black text-[#0F172A]">Free</h2>
          <p className="mt-2 text-3xl font-black text-[#0F172A]">
            {region === "pakistan" ? "PKR 0" : "$0"}
          </p>
          <p className="mt-2 text-sm text-slate-600">
            Start with academy lessons, a short AI Tutor trial, and a parent card preview.
          </p>
          <ul className="mt-6 space-y-2 text-sm text-slate-700">
            {FREE_FEATURES.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
          <Link
            href="/login?tab=signup"
            className="mt-8 inline-flex rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-[#0F172A]"
          >
            Create a free account
          </Link>
        </div>

        {visiblePlans.map((planId) => {
          const plan = PLANS[planId];
          const price = getPublicPlanPrice(planId, region);
          const highlighted = planId === "pro_exam_pass" || planId === "pro_annual";
          const badge =
            planId === "pro_exam_pass"
              ? "One-time board crunch"
              : planId === "pro_annual"
                ? "Best Value"
                : "Flexible";

          return (
            <div
              key={planId}
              className={`rounded-3xl p-6 shadow-sm ${
                highlighted
                  ? "border border-[#00D2B4]/40 bg-[#0F172A] text-white shadow-lg"
                  : "border border-slate-200 bg-white"
              }`}
            >
              <p
                className={`font-mono text-[11px] font-bold uppercase tracking-widest ${
                  highlighted ? "text-[#00D2B4]" : "text-[#0F766E]"
                }`}
              >
                {badge}
              </p>
              <h2 className={`mt-2 text-xl font-black ${highlighted ? "text-white" : "text-[#0F172A]"}`}>
                {plan.name}
              </h2>
              {price && (
                <p className="mt-3 flex flex-wrap items-end gap-2">
                  <span className={`text-3xl font-black ${highlighted ? "text-white" : "text-[#0F172A]"}`}>
                    {price.label}
                  </span>
                  {price.compareAtLabel && (
                    <span
                      className={`text-sm font-semibold line-through ${
                        highlighted ? "text-slate-400" : "text-slate-400"
                      }`}
                    >
                      {price.compareAtLabel}
                    </span>
                  )}
                </p>
              )}
              <p className={`mt-2 text-sm ${highlighted ? "text-slate-300" : "text-slate-600"}`}>
                {plan.description}
              </p>
              <ul className={`mt-6 space-y-2 text-sm ${highlighted ? "text-slate-200" : "text-slate-700"}`}>
                {PRO_FEATURES.slice(0, 5).map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
              <button
                type="button"
                disabled={loading !== null}
                onClick={() => void startCheckout(planId)}
                className={`mt-8 w-full rounded-xl px-4 py-3 text-sm font-black disabled:opacity-70 ${
                  highlighted
                    ? "bg-[#00D2B4] text-[#0F172A]"
                    : "bg-[#0F172A] text-white"
                }`}
              >
                {loading === planId
                  ? "Starting checkout..."
                  : region === "pakistan"
                    ? "Pay with JazzCash, Easypaisa, or card"
                    : "Pay with card via Paddle"}
              </button>
            </div>
          );
        })}
      </div>

      {region === "overseas" && gumroadUrl && (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
          Prefer Gumroad?{" "}
          <a href={gumroadUrl} className="font-bold text-[#0F766E] underline" target="_blank" rel="noreferrer">
            Continue with the overseas Gumroad checkout
          </a>
          . Paddle remains the primary card checkout.
        </div>
      )}

      <section className="mt-12 grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-black text-[#0F172A]">Free tier</h2>
          <ul className="mt-4 space-y-2 text-sm text-slate-700">
            {FREE_FEATURES.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-black text-[#0F172A]">Every Pro plan</h2>
          <p className="mt-2 text-sm text-slate-600">
            {region === "pakistan"
              ? "Monthly, Exam Season Pass, and Annual all unlock the same Pro features for 31, 93, or 365 days."
              : "Monthly and Annual both unlock the same Pro features for 31 or 365 days."}
          </p>
          <ul className="mt-4 space-y-2 text-sm text-slate-700">
            {PRO_FEATURES.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
