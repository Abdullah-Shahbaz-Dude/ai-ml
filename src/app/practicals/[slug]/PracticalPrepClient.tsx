"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { parseMathMarkdown } from "@/lib/katexHelper";
import {
  BOARD_LABELS,
  GRADE_LABELS,
  SUBJECT_LABELS,
  type Practical,
  type PracticalBoard,
} from "@/lib/content/practicals";
import { PracticalLabEmbed } from "../PracticalLabEmbed";
import { MockVivaPanel } from "../MockVivaPanel";
import { getProUpgradeCtaLabel } from "@/lib/billing/plans";

export function PracticalPrepClient({
  practical,
  locked,
  isAuthenticated,
}: {
  practical: Practical;
  locked: boolean;
  isAuthenticated: boolean;
}) {
  const defaultBoard = practical.boards[0] ?? "punjab";
  const [board, setBoard] = useState<PracticalBoard>(defaultBoard);

  const boardNote = useMemo(() => {
    if (board === "fbise") {
      return "FBISE external examiners usually press SLO wording: define the quantity, state the condition, then apply the formula with SI units.";
    }
    return "Punjab BISE examiners usually check the notebook table, least count, zero correction, and then fire short viva traps from the same practical.";
  }, [board]);

  if (locked) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <Link href="/practicals" className="text-xs font-bold text-[#00A890]">
          ← All practicals
        </Link>
        <div className="mt-6 rounded-3xl border border-amber-200 bg-white p-8 shadow-xs dark:border-amber-900/40 dark:bg-[#0D0D0D]">
          <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-amber-700">
            AI Tutor Pro
          </p>
          <h1 className="mt-2 text-3xl font-black text-[#0F172A] dark:text-white">
            {practical.shortTitle} is in the Pro catalog
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Vernier Calipers and Ohm&apos;s Law stay free, including the mock viva. Unlock every
            Matric and FSc practical sheet, STEM lab pairing, and unlimited mock vivas with AI
            Tutor Pro.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/pricing"
              className="rounded-xl bg-[#0F172A] px-5 py-3 text-sm font-bold text-white"
            >
              {getProUpgradeCtaLabel()}
            </Link>
            {!isAuthenticated && (
              <Link
                href={`/login?redirect=/practicals/${practical.slug}`}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700"
              >
                Sign in
              </Link>
            )}
            <Link
              href="/practicals/vernier-calipers"
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700"
            >
              Try free Vernier practical
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link href="/practicals" className="text-xs font-bold text-[#00A890]">
        ← All practicals
      </Link>

      <header className="mt-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-[#1F1F1F] dark:bg-[#0D0D0D]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-teal-50 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-teal-700">
            {SUBJECT_LABELS[practical.subject]}
          </span>
          {practical.isFree && (
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-emerald-700">
              Free flagship
            </span>
          )}
          {practical.grades.map((grade) => (
            <span
              key={grade}
              className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold text-slate-600"
            >
              {GRADE_LABELS[grade]}
            </span>
          ))}
        </div>
        <h1 className="mt-3 text-3xl font-black text-[#0F172A] dark:text-white">{practical.title}</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-600 dark:text-slate-400">{practical.summary}</p>
        <p className="mt-2 text-xs font-semibold text-slate-500">{practical.marksHint}</p>

        <div className="mt-4 flex flex-wrap gap-2">
          {practical.boards.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setBoard(id)}
              className={`rounded-xl px-3 py-2 text-xs font-bold ${
                board === id
                  ? "bg-[#0F172A] text-white"
                  : "border border-slate-200 bg-white text-slate-600"
              }`}
            >
              {BOARD_LABELS[id]}
            </button>
          ))}
        </div>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">{boardNote}</p>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-[#1F1F1F] dark:bg-[#0D0D0D]">
          <h2 className="text-lg font-black text-[#0F172A] dark:text-white">
            Apparatus & setup checklist
          </h2>
          <p className="mt-1 text-xs text-slate-500">What the examiner checks on the lab table.</p>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-300">
            {practical.apparatus.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-slate-700 dark:text-slate-300">
            {practical.setupChecklist.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-[#1F1F1F] dark:bg-[#0D0D0D]">
          <h2 className="text-lg font-black text-[#0F172A] dark:text-white">
            Formula & calculation guide
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-300">
            {practical.formulaGuide.map((item) => (
              <li
                key={item}
                className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-[#121212]"
                dangerouslySetInnerHTML={{ __html: parseMathMarkdown(item) }}
              />
            ))}
          </ul>
          <h3 className="mt-4 text-sm font-black text-[#0F172A] dark:text-white">
            Least count, zero error, SI units, percent error
          </h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-300">
            {practical.leastCountTips.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-6 overflow-x-auto rounded-3xl border border-slate-200 bg-white p-5 dark:border-[#1F1F1F] dark:bg-[#0D0D0D]">
        <h2 className="text-lg font-black text-[#0F172A] dark:text-white">
          {practical.observation.title}
        </h2>
        <table className="mt-4 min-w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
              {practical.observation.columns.map((column) => (
                <th key={column} className="px-3 py-2 font-bold">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {practical.observation.sampleRows.map((row, index) => (
              <tr key={index} className="border-b border-slate-100 dark:border-[#1A1A1A]">
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex} className="px-3 py-2 text-slate-700 dark:text-slate-300">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-400">
          {practical.observation.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </section>

      <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 dark:border-[#1F1F1F] dark:bg-[#0D0D0D]">
        <h2 className="text-lg font-black text-[#0F172A] dark:text-white">
          Common viva traps & examiner favourites
        </h2>
        <div className="mt-4 grid gap-3">
          {practical.vivaTraps.map((trap) => (
            <article key={trap.question} className="rounded-2xl bg-slate-50 p-4 dark:bg-[#121212]">
              <p className="text-sm font-black text-[#0F172A] dark:text-white">{trap.question}</p>
              <p className="mt-1 text-xs font-semibold text-rose-700">Trap: {trap.trap}</p>
              <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">{trap.modelAnswer}</p>
            </article>
          ))}
        </div>
        <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-300">
          {practical.examinerFavorites.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      {practical.lab && (
        <div className="mt-6">
          <PracticalLabEmbed lab={practical.lab} />
        </div>
      )}

      <div className="mt-6">
        <MockVivaPanel slug={practical.slug} board={board} />
      </div>
    </div>
  );
}
