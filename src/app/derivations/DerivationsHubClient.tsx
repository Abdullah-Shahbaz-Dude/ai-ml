"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Lock, Sparkles } from "lucide-react";
import type { DerivationClass, DerivationSubject, DerivationSummary } from "@/lib/content/derivationsBank";
import { readProgress, type DerivationProgressState } from "@/lib/derivations/progress";

const CLASSES: Array<DerivationClass | "all"> = ["all", "9th", "10th", "11th", "12th"];
const SUBJECTS: Array<DerivationSubject | "all"> = ["all", "Physics", "Mathematics"];

export function DerivationsHubClient({
  items,
  initialIsPro,
  initialSignedIn,
  initialUserId,
}: {
  items: DerivationSummary[];
  initialIsPro: boolean;
  initialSignedIn: boolean;
  initialUserId: string | null;
}) {
  const [classFilter, setClassFilter] = useState<(typeof CLASSES)[number]>("all");
  const [subjectFilter, setSubjectFilter] = useState<(typeof SUBJECTS)[number]>("all");
  const [query, setQuery] = useState("");
  const [progress, setProgress] = useState<DerivationProgressState | null>(null);

  useEffect(() => {
    setProgress(readProgress(initialUserId));
  }, [initialUserId]);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (classFilter !== "all" && item.classLevel !== classFilter) return false;
      if (subjectFilter !== "all" && item.subject !== subjectFilter) return false;
      const hay = `${item.title} ${item.chapter} ${item.subject} ${item.classLevel}`.toLowerCase();
      return hay.includes(query.trim().toLowerCase());
    });
  }, [items, classFilter, subjectFilter, query]);

  const freeCount = items.filter((item) => item.isFree).length;

  return (
    <div className="w-full bg-[#f7f9fb] dark:bg-black text-[#0F172A] dark:text-slate-100 pb-24">
      <section className="border-b border-slate-200/60 dark:border-[#1F1F1F] px-6 pt-10 pb-12 sm:pt-16">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-slate-500 mb-5">
            <Link href="/academy" className="hover:text-[#0F172A] dark:hover:text-white transition-colors flex items-center gap-1.5">
              <ArrowLeft className="h-3.5 w-3.5 text-[#00D2B4]" />
              <span>STEM Academy</span>
            </Link>
            <span className="text-slate-300 dark:text-slate-700">/</span>
            <span className="font-bold text-[#0F172A] dark:text-white">Derivation Builder</span>
          </div>
          <h1 className="text-4xl sm:text-6xl font-black tracking-tighter uppercase leading-[0.95] max-w-4xl">
            Build the{" "}
            <span className="font-serif italic font-normal text-[#00D2B4] lowercase tracking-normal">derivation</span>
            , then sit the board.
          </h1>
          <p className="mt-4 max-w-2xl text-base sm:text-lg text-slate-600 dark:text-slate-300">
            High-yield Punjab BISE and FBISE long-question derivations for Matric 9th/10th and FSc 11th/12th Physics
            and Mathematics. Guided blanks award live step marks. Exam recall marks your own write-up against the BISE rubric.
          </p>
          <div className="mt-6 flex flex-wrap gap-3 text-xs font-mono">
            <span className="rounded-full border border-slate-200 dark:border-[#222] bg-white dark:bg-[#111] px-3 py-1">
              {items.length} derivations
            </span>
            <span className="rounded-full border border-[#00D2B4]/40 bg-[#E6FAF7] dark:bg-[#00D2B4]/10 px-3 py-1 text-[#0F766E] dark:text-[#00D2B4]">
              {freeCount} free flagship proofs
            </span>
            <span className="rounded-full border border-slate-200 dark:border-[#222] bg-white dark:bg-[#111] px-3 py-1">
              {initialIsPro ? "Pro bank unlocked" : initialSignedIn ? "Free account" : "Guest progress in this browser"}
            </span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between mb-8">
          <div className="flex flex-wrap gap-2">
            {CLASSES.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setClassFilter(value)}
                className={`rounded-xl px-3 py-2 text-xs font-bold ${
                  classFilter === value
                    ? "bg-[#0F172A] text-white dark:bg-white dark:text-slate-950"
                    : "bg-white dark:bg-[#121212] border border-slate-200 dark:border-[#222] text-slate-600 dark:text-slate-300"
                }`}
              >
                {value === "all" ? "All classes" : `Class ${value}`}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {SUBJECTS.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setSubjectFilter(value)}
                className={`rounded-xl px-3 py-2 text-xs font-bold ${
                  subjectFilter === value
                    ? "bg-[#0F172A] text-white dark:bg-white dark:text-slate-950"
                    : "bg-white dark:bg-[#121212] border border-slate-200 dark:border-[#222] text-slate-600 dark:text-slate-300"
                }`}
              >
                {value === "all" ? "All subjects" : value}
              </button>
            ))}
          </div>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search chapter or title"
            className="w-full lg:w-72 rounded-xl border border-slate-200 dark:border-[#222] bg-white dark:bg-[#111] px-4 py-2.5 text-sm"
          />
        </div>

        {!initialIsPro && (
          <div className="mb-8 rounded-3xl border border-[#00D2B4]/40 bg-[#0F172A] p-6 text-white flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-[#00D2B4]">AI Tutor Pro</p>
              <h2 className="mt-1 text-xl font-black">Unlock the full syllabus bank and unlimited exam-recall marking</h2>
              <p className="mt-2 text-sm text-slate-300">
                Four flagship derivations stay free. Pro opens every chapter proof. Pay in Pakistan with Safepay
                (JazzCash, Easypaisa, local cards) or with an international card.
              </p>
            </div>
            <Link
              href="/pricing"
              className="inline-flex items-center justify-center rounded-xl bg-[#00D2B4] px-5 py-3 text-sm font-black text-[#0F172A] shrink-0"
            >
              View Pro pricing
            </Link>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((item) => {
            const locked = !item.isFree && !initialIsPro;
            const entry = progress?.entries[item.slug];
            return (
              <Link
                key={item.slug}
                href={`/derivations/${item.slug}`}
                className="rounded-3xl border border-slate-200/80 dark:border-[#1F1F1F] bg-white dark:bg-[#0D0D0D] p-6 shadow-xs hover:border-[#00D2B4] transition-colors flex flex-col"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#00A890] dark:text-[#00D2B4]">
                    {item.classLevel} · {item.subject}
                  </span>
                  {item.isFree ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#E6FAF7] dark:bg-[#00D2B4]/15 px-2 py-0.5 text-[10px] font-bold text-[#0F766E] dark:text-[#00D2B4]">
                      <Sparkles className="h-3 w-3" /> Free
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-[#1A1A1A] px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                      {locked ? <Lock className="h-3 w-3" /> : null}
                      Pro
                    </span>
                  )}
                </div>
                <h2 className="mt-3 text-lg font-black leading-snug">{item.title}</h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{item.chapter}</p>
                <p className="mt-3 text-xs text-slate-500">{item.frequency}</p>
                <div className="mt-auto pt-4 flex items-center justify-between text-[11px] font-mono text-slate-500">
                  <span>
                    {item.marks} marks · {item.boards.join(" · ")}
                  </span>
                  <span>
                    {entry
                      ? `Best ${Math.max(entry.guidedBest, entry.recallBest).toFixed(1)}/${item.marks}`
                      : `${item.stepCount} steps`}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
