"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BOARD_LABELS,
  GRADE_LABELS,
  PRACTICALS,
  SUBJECT_LABELS,
  filterPracticals,
  type PracticalBoard,
  type PracticalGrade,
  type PracticalSubject,
} from "@/lib/content/practicals";
import { getProStartingPriceLabel } from "@/lib/billing/plans";

type AccessState = {
  isAuthenticated: boolean;
  isPro: boolean;
};

export function PracticalsCatalogClient() {
  const [board, setBoard] = useState<PracticalBoard | "all">("all");
  const [grade, setGrade] = useState<PracticalGrade | "all">("all");
  const [subject, setSubject] = useState<PracticalSubject | "all">("all");
  const [access, setAccess] = useState<AccessState>({ isAuthenticated: false, isPro: false });

  useEffect(() => {
    let cancelled = false;
    fetch("/api/practicals/access", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) {
          setAccess({
            isAuthenticated: Boolean(data?.isAuthenticated),
            isPro: Boolean(data?.isPro),
          });
        }
      })
      .catch(() => {
        if (!cancelled) setAccess({ isAuthenticated: false, isPro: false });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const visible = useMemo(
    () => filterPracticals({ board, grade, subject }),
    [board, grade, subject],
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-[#1F1F1F] dark:bg-[#0D0D0D] sm:p-8">
        <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#00A890]">
          Matric & FSc Board Practicals
        </p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-[#0F172A] dark:text-white sm:text-4xl">
          AI Board Practical & Viva Examiner
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Prepare for Punjab BISE and Federal FBISE practicals with apparatus checklists,
          observation tables, viva traps, interactive STEM labs, and a strict 5-minute mock viva
          scored out of 30.
        </p>
        <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold">
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-700">
            Free: Vernier Calipers & Ohm&apos;s Law
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">
            {access.isPro ? "Pro catalog unlocked" : "Full catalog & unlimited vivas on Pro"}
          </span>
        </div>
      </div>

      <div className="mt-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-[#1F1F1F] dark:bg-[#0D0D0D] md:grid-cols-3">
        <label className="text-xs font-bold text-slate-500">
          Board
          <select
            value={board}
            onChange={(e) => setBoard(e.target.value as PracticalBoard | "all")}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-800 dark:border-[#222] dark:bg-[#121212] dark:text-white"
          >
            <option value="all">All boards</option>
            <option value="punjab">{BOARD_LABELS.punjab}</option>
            <option value="fbise">{BOARD_LABELS.fbise}</option>
          </select>
        </label>
        <label className="text-xs font-bold text-slate-500">
          Grade
          <select
            value={grade}
            onChange={(e) => setGrade(e.target.value as PracticalGrade | "all")}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-800 dark:border-[#222] dark:bg-[#121212] dark:text-white"
          >
            <option value="all">All grades</option>
            {(Object.keys(GRADE_LABELS) as PracticalGrade[]).map((id) => (
              <option key={id} value={id}>
                {GRADE_LABELS[id]}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-bold text-slate-500">
          Subject
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value as PracticalSubject | "all")}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-800 dark:border-[#222] dark:bg-[#121212] dark:text-white"
          >
            <option value="all">All subjects</option>
            {(Object.keys(SUBJECT_LABELS) as PracticalSubject[]).map((id) => (
              <option key={id} value={id}>
                {SUBJECT_LABELS[id]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {!access.isPro && (
        <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Two flagship practicals are free to explore, including a mock viva. Unlock the full
          catalog and unlimited mock vivas with{" "}
          <Link href="/pricing" className="font-bold underline">
            AI Tutor Pro from {getProStartingPriceLabel()}
          </Link>
          {!access.isAuthenticated && (
            <>
              {" "}
              or{" "}
              <Link href="/login?redirect=/practicals" className="font-bold underline">
                sign in
              </Link>
            </>
          )}
          .
        </div>
      )}

      <p className="mt-6 text-xs font-mono uppercase tracking-wider text-slate-400">
        {visible.length} practical{visible.length === 1 ? "" : "s"} · {PRACTICALS.length} in catalog
      </p>

      {visible.length === 0 && (
        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600 dark:border-[#1F1F1F] dark:bg-[#0D0D0D] dark:text-slate-400">
          No practicals match this board, grade, and subject combination. Reset one filter to see the catalog again.
        </div>
      )}

      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visible.map((practical) => {
          const locked = !practical.isFree && !access.isPro;
          return (
            <article
              key={practical.slug}
              className="flex flex-col rounded-3xl border border-slate-200 bg-white p-5 shadow-xs dark:border-[#1F1F1F] dark:bg-[#0D0D0D]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#00A890]">
                    {SUBJECT_LABELS[practical.subject]}
                  </p>
                  <h2 className="mt-1 text-lg font-black text-[#0F172A] dark:text-white">
                    {practical.shortTitle}
                  </h2>
                </div>
                <span
                  className={`rounded-full px-2 py-1 text-[10px] font-black uppercase tracking-wider ${
                    practical.isFree
                      ? "bg-emerald-50 text-emerald-700"
                      : locked
                        ? "bg-amber-50 text-amber-700"
                        : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {practical.isFree ? "Free" : locked ? "Pro" : "Unlocked"}
                </span>
              </div>
              <p className="mt-2 flex-1 text-sm text-slate-600 dark:text-slate-400">
                {practical.summary}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {practical.grades.map((g) => (
                  <span
                    key={g}
                    className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-[#161616] dark:text-slate-300"
                  >
                    {GRADE_LABELS[g]}
                  </span>
                ))}
                {practical.lab && (
                  <span className="rounded-md bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-700">
                    STEM lab
                  </span>
                )}
              </div>
              <Link
                href={`/practicals/${practical.slug}`}
                className="mt-4 inline-flex items-center justify-between rounded-xl bg-[#0F172A] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1E293B]"
              >
                <span>{locked ? "View Pro practical" : "Open practical sheet"}</span>
                <span className="text-[#00D2B4]">→</span>
              </Link>
            </article>
          );
        })}
      </div>
    </div>
  );
}
