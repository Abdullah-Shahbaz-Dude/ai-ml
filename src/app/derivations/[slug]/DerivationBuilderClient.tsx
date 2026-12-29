"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Lightbulb, Lock } from "lucide-react";
import type { DerivationRecord } from "@/lib/content/derivationsBank";
import { MathText } from "@/components/derivations/MathText";
import { scoreGuidedDerivation, scoreOrdering } from "@/lib/derivations/scoring";
import type { RecallGrade } from "@/lib/derivations/fallbackGrade";
import {
  consumeLocalRecallQuota,
  FREE_RECALL_DAILY_LIMIT,
  readProgress,
  readRecallQuota,
  upsertProgress,
} from "@/lib/derivations/progress";

type Mode = "guided" | "recall";
type GuidedPhase = "order" | "blank";

function shuffle<T>(items: T[]): T[] {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

export function DerivationBuilderClient({
  derivation,
  locked,
  initialIsPro,
  initialSignedIn,
  initialUserId,
}: {
  derivation: DerivationRecord;
  locked: boolean;
  initialIsPro: boolean;
  initialSignedIn: boolean;
  initialUserId: string | null;
}) {
  const [mode, setMode] = useState<Mode>("guided");
  const [phase, setPhase] = useState<GuidedPhase>("order");
  const [order, setOrder] = useState<string[]>([]);
  const [orderChecked, setOrderChecked] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [recallDrafts, setRecallDrafts] = useState<Record<string, string>>({});
  const [revealedRecall, setRevealedRecall] = useState<Record<string, boolean>>({});
  const [grade, setGrade] = useState<RecallGrade | null>(null);
  const [grading, setGrading] = useState(false);
  const [gradeError, setGradeError] = useState<string | null>(null);
  const [recallRemaining, setRecallRemaining] = useState(FREE_RECALL_DAILY_LIMIT);

  const correctOrder = useMemo(() => derivation.steps.map((step) => step.id), [derivation.steps]);

  useEffect(() => {
    setOrder(shuffle(correctOrder));
    const quota = readRecallQuota();
    setRecallRemaining(Math.max(0, FREE_RECALL_DAILY_LIMIT - quota.count));
    readProgress(initialUserId);
  }, [correctOrder, initialUserId]);

  const liveScore = useMemo(() => scoreGuidedDerivation(derivation, answers), [derivation, answers]);
  const orderScore = useMemo(() => scoreOrdering(correctOrder, order), [correctOrder, order]);

  const moveStep = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= order.length) return;
    const next = [...order];
    [next[index], next[target]] = [next[target], next[index]];
    setOrder(next);
    setOrderChecked(false);
  };

  const checkStep = (stepId: string) => {
    setCheckedSteps((prev) => ({ ...prev, [stepId]: true }));
    upsertProgress(initialUserId, derivation.slug, {
      lastMode: "guided",
      guidedBest: liveScore.awarded,
      completed: liveScore.awarded >= derivation.marks * 0.7,
    });
  };

  const submitRecall = async () => {
    setGradeError(null);
    if (!initialIsPro) {
      const quota = consumeLocalRecallQuota();
      setRecallRemaining(quota.remaining);
      if (!quota.allowed) {
        setGradeError(
          `Free exam-recall marking is limited to ${FREE_RECALL_DAILY_LIMIT} submissions today. Upgrade to AI Tutor Pro for unlimited BISE marking.`,
        );
        return;
      }
    }
    setGrading(true);
    try {
      const res = await fetch("/api/derivations/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: derivation.slug,
          steps: derivation.steps.map((step) => ({
            stepId: step.id,
            text: recallDrafts[step.id] ?? "",
          })),
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.error || "Unable to mark this recall.");
      }
      const report = data.report as RecallGrade;
      setGrade(report);
      upsertProgress(initialUserId, derivation.slug, {
        lastMode: "recall",
        recallBest: report.awarded,
        completed: report.awarded >= derivation.marks * 0.7,
      });
    } catch (error) {
      setGradeError(error instanceof Error ? error.message : "Unable to mark this recall.");
    } finally {
      setGrading(false);
    }
  };

  if (locked) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16">
        <Link href="/derivations" className="text-xs font-mono uppercase tracking-wider text-slate-500 inline-flex items-center gap-1.5">
          <ArrowLeft className="h-3.5 w-3.5 text-[#00D2B4]" /> All derivations
        </Link>
        <div className="mt-8 rounded-3xl border border-slate-200 dark:border-[#222] bg-white dark:bg-[#0D0D0D] p-8">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-slate-500">
            <Lock className="h-4 w-4" /> Pro syllabus bank
          </div>
          <h1 className="mt-3 text-3xl font-black">{derivation.title}</h1>
          <p className="mt-3 text-slate-600 dark:text-slate-300">
            {derivation.classLevel} {derivation.subject} · {derivation.chapter} · {derivation.marks} marks ·{" "}
            {derivation.boards.join(" / ")}
          </p>
          <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">
            Four flagship derivations stay free, including projectile motion, the quadratic formula, Bernoulli&apos;s
            equation, and integration by parts. Unlock this proof with AI Tutor Pro. Pakistan checkout uses Safepay for
            JazzCash, Easypaisa, and local cards.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/pricing" className="rounded-xl bg-[#00D2B4] px-5 py-3 text-sm font-black text-[#0F172A]">
              Upgrade to Pro
            </Link>
            <Link href="/derivations" className="rounded-xl border border-slate-200 dark:border-[#333] px-5 py-3 text-sm font-bold">
              Practise a free derivation
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-[#f7f9fb] dark:bg-black text-[#0F172A] dark:text-slate-100 pb-24">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <Link href="/derivations" className="text-xs font-mono uppercase tracking-wider text-slate-500 inline-flex items-center gap-1.5">
          <ArrowLeft className="h-3.5 w-3.5 text-[#00D2B4]" /> Derivation bank
        </Link>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8">
            <p className="font-mono text-[11px] uppercase tracking-widest text-[#00A890] dark:text-[#00D2B4]">
              {derivation.classLevel} {derivation.subject} · {derivation.chapter}
            </p>
            <h1 className="mt-2 text-3xl sm:text-4xl font-black tracking-tight">{derivation.title}</h1>
            <p className="mt-3 text-slate-600 dark:text-slate-300">
              <MathText text={derivation.statement} />
            </p>
            <p className="mt-3 text-sm text-slate-500">
              <MathText text={derivation.diagramNote} />
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setMode("guided")}
                className={`rounded-xl px-4 py-2 text-sm font-bold ${mode === "guided" ? "bg-[#0F172A] text-white dark:bg-white dark:text-slate-950" : "border border-slate-200 dark:border-[#222]"}`}
              >
                Guided builder
              </button>
              <button
                type="button"
                onClick={() => setMode("recall")}
                className={`rounded-xl px-4 py-2 text-sm font-bold ${mode === "recall" ? "bg-[#0F172A] text-white dark:bg-white dark:text-slate-950" : "border border-slate-200 dark:border-[#222]"}`}
              >
                Exam recall
              </button>
            </div>

            {mode === "guided" && (
              <div className="mt-6 space-y-5">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPhase("order")}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold ${phase === "order" ? "bg-[#00D2B4] text-[#0F172A]" : "bg-white dark:bg-[#121212] border border-slate-200 dark:border-[#222]"}`}
                  >
                    Step ordering
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhase("blank")}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold ${phase === "blank" ? "bg-[#00D2B4] text-[#0F172A]" : "bg-white dark:bg-[#121212] border border-slate-200 dark:border-[#222]"}`}
                  >
                    Fill in the blank
                  </button>
                </div>

                {phase === "order" && (
                  <div className="rounded-3xl border border-slate-200 dark:border-[#1F1F1F] bg-white dark:bg-[#0D0D0D] p-5">
                    <h2 className="font-black">Assemble the board order</h2>
                    <p className="mt-1 text-sm text-slate-500">Move each step until the derivation reads as a marker expects.</p>
                    <ol className="mt-4 space-y-3">
                      {order.map((id, index) => {
                        const step = derivation.steps.find((item) => item.id === id);
                        if (!step) return null;
                        return (
                          <li key={id} className="flex items-start gap-3 rounded-2xl border border-slate-100 dark:border-[#222] p-3">
                            <span className="font-mono text-xs text-slate-400 mt-1">{index + 1}</span>
                            <div className="flex-1">
                              <p className="font-bold text-sm">{step.title}</p>
                              <p className="text-xs text-slate-500 mt-1">
                                <MathText text={step.statement} />
                              </p>
                            </div>
                            <div className="flex flex-col gap-1">
                              <button type="button" onClick={() => moveStep(index, -1)} className="text-xs font-bold px-2 py-1 rounded bg-slate-100 dark:bg-[#1A1A1A]">
                                Up
                              </button>
                              <button type="button" onClick={() => moveStep(index, 1)} className="text-xs font-bold px-2 py-1 rounded bg-slate-100 dark:bg-[#1A1A1A]">
                                Down
                              </button>
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                    <button
                      type="button"
                      onClick={() => setOrderChecked(true)}
                      className="mt-4 rounded-xl bg-[#0F172A] dark:bg-white text-white dark:text-slate-950 px-4 py-2 text-sm font-bold"
                    >
                      Check order
                    </button>
                    {orderChecked && (
                      <p className="mt-3 text-sm font-semibold text-[#0F766E] dark:text-[#00D2B4]">
                        Order score {orderScore.awarded.toFixed(1)} / {orderScore.max}. {orderScore.notes[0]}
                      </p>
                    )}
                  </div>
                )}

                {phase === "blank" &&
                  derivation.steps.map((step, index) => {
                    const feedback = liveScore.steps.find((row) => row.stepId === step.id);
                    const checked = checkedSteps[step.id];
                    return (
                      <div key={step.id} className="rounded-3xl border border-slate-200 dark:border-[#1F1F1F] bg-white dark:bg-[#0D0D0D] p-5">
                        <p className="font-mono text-[11px] text-slate-400">
                          Step {index + 1} · {step.marks} mark{step.marks === 1 ? "" : "s"} · {step.rubric}
                        </p>
                        <h2 className="mt-1 font-black">{step.title}</h2>
                        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                          <MathText text={step.statement} />
                        </p>
                        <p className="mt-3 text-sm font-semibold">
                          <MathText text={step.prompt} />
                        </p>
                        <div className="mt-3 grid gap-2">
                          {step.choices.map((choice) => (
                            <button
                              key={choice}
                              type="button"
                              onClick={() => setAnswers((prev) => ({ ...prev, [step.id]: choice }))}
                              className={`text-left rounded-xl border px-3 py-2 text-sm ${
                                answers[step.id] === choice
                                  ? "border-[#00D2B4] bg-[#E6FAF7] dark:bg-[#00D2B4]/10"
                                  : "border-slate-200 dark:border-[#222]"
                              }`}
                            >
                              <MathText text={choice} />
                            </button>
                          ))}
                        </div>
                        <textarea
                          value={answers[step.id] ?? ""}
                          onChange={(event) => setAnswers((prev) => ({ ...prev, [step.id]: event.target.value }))}
                          placeholder="Or type the equation / justification, including SI units where required"
                          className="mt-3 w-full min-h-20 rounded-xl border border-slate-200 dark:border-[#222] bg-[#f8fafc] dark:bg-[#111] px-3 py-2 text-sm"
                        />
                        <div className="mt-3 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => checkStep(step.id)}
                            className="rounded-xl bg-[#0F172A] dark:bg-white text-white dark:text-slate-950 px-4 py-2 text-xs font-bold"
                          >
                            Check step
                          </button>
                          <button
                            type="button"
                            onClick={() => setRevealedHints((prev) => ({ ...prev, [step.id]: true }))}
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-[#333] px-4 py-2 text-xs font-bold"
                          >
                            <Lightbulb className="h-3.5 w-3.5" /> Hint
                          </button>
                        </div>
                        {revealedHints[step.id] && (
                          <p className="mt-2 text-sm text-amber-700 dark:text-amber-300">
                            <MathText text={step.hint} />
                          </p>
                        )}
                        {checked && feedback && (
                          <div className={`mt-3 rounded-xl p-3 text-sm ${feedback.correct ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200" : "bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-200"}`}>
                            <p className="font-bold">
                              {feedback.awarded.toFixed(1)} / {feedback.max} on this step
                            </p>
                            {feedback.notes.map((note) => (
                              <p key={note} className="mt-1">
                                {note}
                              </p>
                            ))}
                            {!feedback.correct && (
                              <p className="mt-2">
                                Model: <MathText text={step.equation} />
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            )}

            {mode === "recall" && (
              <div className="mt-6 space-y-4">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Write each step from memory, or reveal the model line after you have tried. Submit for BISE-style marking.
                  {!initialIsPro ? ` Free accounts have ${recallRemaining} AI/fallback markings left today.` : " Pro marking is unlimited within fair-use rate limits."}
                </p>
                {derivation.steps.map((step, index) => (
                  <div key={step.id} className="rounded-3xl border border-slate-200 dark:border-[#1F1F1F] bg-white dark:bg-[#0D0D0D] p-5">
                    <p className="font-mono text-[11px] text-slate-400">Recall step {index + 1}</p>
                    <h2 className="font-black">{step.title}</h2>
                    <textarea
                      value={recallDrafts[step.id] ?? ""}
                      onChange={(event) => setRecallDrafts((prev) => ({ ...prev, [step.id]: event.target.value }))}
                      placeholder="Write the equation, justification, and SI unit if this is the boxed result"
                      className="mt-3 w-full min-h-24 rounded-xl border border-slate-200 dark:border-[#222] bg-[#f8fafc] dark:bg-[#111] px-3 py-2 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setRevealedRecall((prev) => ({ ...prev, [step.id]: true }))}
                      className="mt-2 text-xs font-bold text-[#0F766E] dark:text-[#00D2B4]"
                    >
                      Reveal model step
                    </button>
                    {revealedRecall[step.id] && (
                      <div className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                        <MathText text={step.equation} display />
                        <p className="mt-1">
                          <MathText text={step.justification} />
                        </p>
                      </div>
                    )}
                    {grade?.steps.find((row) => row.stepId === step.id) && (
                      <p className="mt-2 text-sm">
                        {grade.steps.find((row) => row.stepId === step.id)?.awarded.toFixed(1)} / {step.marks}:{" "}
                        {grade.steps.find((row) => row.stepId === step.id)?.comment}
                      </p>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  disabled={grading}
                  onClick={() => void submitRecall()}
                  className="rounded-xl bg-[#00D2B4] px-5 py-3 text-sm font-black text-[#0F172A] disabled:opacity-70"
                >
                  {grading ? "Marking..." : "Submit for BISE marking"}
                </button>
                {gradeError && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 dark:bg-amber-950/30 p-3 text-sm text-amber-800 dark:text-amber-200">
                    {gradeError}{" "}
                    <Link href="/pricing" className="font-bold underline">
                      View Pro pricing
                    </Link>
                  </div>
                )}
                {grade && (
                  <div className="rounded-2xl border border-slate-200 dark:border-[#222] p-4">
                    <p className="text-2xl font-black">{grade.display}</p>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{grade.summary}</p>
                    <p className="mt-1 text-xs font-mono text-slate-400">
                      Marker: {grade.source === "gemini" ? "Gemini 3.5 Flash-Lite" : "Local BISE rubric fallback"}
                    </p>
                    {grade.deductions.map((item) => (
                      <p key={item} className="mt-1 text-sm text-rose-600">
                        {item}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <aside className="lg:col-span-4 space-y-4">
            <div className="rounded-3xl border border-slate-200 dark:border-[#1F1F1F] bg-white dark:bg-[#0D0D0D] p-5 sticky top-24">
              <p className="font-mono text-[11px] uppercase tracking-widest text-slate-400">Live BISE score</p>
              <p className="mt-2 text-3xl font-black">{liveScore.display}</p>
              <ul className="mt-4 space-y-2 text-sm">
                <li>Statement / diagram: {liveScore.buckets.statement.awarded.toFixed(1)} / {liveScore.buckets.statement.max}</li>
                <li>Assumptions: {liveScore.buckets.assumptions.awarded.toFixed(1)} / {liveScore.buckets.assumptions.max}</li>
                <li>Core algebra: {liveScore.buckets.algebra.awarded.toFixed(1)} / {liveScore.buckets.algebra.max}</li>
                <li>Boxed formula + SI units: {liveScore.buckets.final.awarded.toFixed(1)} / {liveScore.buckets.final.max}</li>
              </ul>
              <div className="mt-4 text-xs text-slate-500 space-y-1">
                <p>Boards: {derivation.boards.join(" · ")}</p>
                <p>Weightage: {derivation.marks} marks long question</p>
                <p>{derivation.frequency}</p>
                <p>{initialSignedIn ? "Progress synced to this signed-in browser profile." : "Guest progress stays in localStorage."}</p>
              </div>
              <div className="mt-4 rounded-2xl bg-slate-50 dark:bg-[#141414] p-3">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Final boxed result</p>
                <div className="mt-2 overflow-x-auto">
                  <MathText text={derivation.finalFormula} display />
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  <MathText text={derivation.siUnits} />
                </p>
              </div>
              {!initialIsPro && (
                <Link href="/pricing" className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-[#0F172A] dark:bg-white text-white dark:text-slate-950 px-4 py-2.5 text-xs font-bold">
                  Unlock full bank with Pro
                </Link>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
