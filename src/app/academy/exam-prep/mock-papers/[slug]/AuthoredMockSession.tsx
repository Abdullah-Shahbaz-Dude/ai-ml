"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import DashboardToolHeading from "@/components/dashboard/DashboardToolHeading";
import type { AuthoredPaper, PaperFigure, PaperGroup } from "@/lib/mock-papers/schema";
import { clampRubricMark, initialPhase, phaseDurationSeconds, remainingSeconds, writtenDeadline, type MockPhase, type AttemptResult, type PaperAttempt } from "@/lib/mock-papers/score";
import { renderMockMath } from "@/lib/mock-papers/math";

const EMPTY: PaperAttempt = { selections: {}, mcqAnswers: {}, writtenAnswers: {} };
const button = "rounded-xl px-4 py-2.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 disabled:opacity-50";
const primary = button + " bg-teal-700 text-white hover:bg-teal-800";
const secondary = button + " border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200";
const panel = "rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-6";
const field = "mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100";
type State = "idle" | "running" | "submitting" | "results" | "failed";

function clock(seconds: number) {
  const h = Math.floor(seconds / 3600), m = Math.floor(seconds % 3600 / 60), s = seconds % 60;
  return h ? [h, m, s].map(x => String(x).padStart(2, "0")).join(":") : [m, s].map(x => String(x).padStart(2, "0")).join(":");
}
function Figure({ figure }: { figure?: PaperFigure }) {
  return figure ? <figure className="my-3"><img src={figure.src} alt={figure.alt} className="max-h-64 max-w-full object-contain" loading="lazy" /></figure> : null;
}
function selectedIds(group: PaperGroup, attempt: PaperAttempt) {
  return group.attempt === group.questions.length ? group.questions.map(q => q.id) : attempt.selections[group.id] ?? [];
}

export default function AuthoredMockSession({ paper, paperPdfHref, keyPdfHref, dashboardBackHref }: {
  paper: AuthoredPaper; paperPdfHref: string; keyPdfHref: string; dashboardBackHref?: string;
}) {
  const [state, setState] = useState<State>("idle");
  const [phase, setPhase] = useState<MockPhase>(() => initialPhase(paper));
  const [deadline, setDeadline] = useState(0);
  const [remaining, setRemaining] = useState(() => phaseDurationSeconds(paper, initialPhase(paper)));
  const [attempt, setAttempt] = useState<PaperAttempt>(EMPTY);
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rubricMarks, setRubricMarks] = useState<Record<string, number>>({});
  const busy = useRef(false);
  const canEdit = state === "running" && remaining > 0;

  const finish = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setState("submitting"); setError(null);
    try {
      const res = await fetch("/api/mock-papers/" + encodeURIComponent(paper.slug) + "/submit", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(attempt),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to score the mock.");
      setResult(data.result as AttemptResult);
      setState("results");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to score the mock.");
      setState("failed");
    } finally { busy.current = false; }
  }, [attempt, paper.slug]);

  const beginWritten = useCallback(() => {
    if (phase !== "objective") return;
    const nextDeadline = writtenDeadline(paper, deadline);
    setPhase("written"); setRemaining(remainingSeconds(nextDeadline)); setDeadline(nextDeadline);
  }, [paper, phase, deadline]);

  useEffect(() => {
    if (state !== "running") return;
    const tick = () => {
      const next = remainingSeconds(deadline);
      setRemaining(next);
      if (next === 0) {
        if (phase === "objective") beginWritten();
        else void finish();
      }
    };
    tick();
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [state, deadline, finish, phase, beginWritten]);

  function start() {
    setAttempt(EMPTY); setResult(null); setRubricMarks({}); setError(null);
    const first = initialPhase(paper), seconds = phaseDurationSeconds(paper, first);
    setPhase(first); setRemaining(seconds); setDeadline(Date.now() + seconds * 1000);
    setState("running");
  }
  const choose = (group: PaperGroup, id: string) => {
    setAttempt(prev => {
      const current = prev.selections[group.id] ?? [];
      if (!current.includes(id) && current.length >= group.attempt) return prev;
      return { ...prev, selections: { ...prev.selections, [group.id]: current.includes(id) ? current.filter(x => x !== id) : [...current, id] } };
    });
  };
  const writtenAwarded = useMemo(() => Object.values(rubricMarks).reduce((a, b) => a + b, 0), [rubricMarks]);
  const selectedTotal = paper.sections.flatMap(s => s.groups).reduce((n, g) => n + selectedIds(g, attempt).length, 0);
  const paperDescription = `Class ${paper.grade} · ${paper.timeMinutes} minutes · ${paper.totalMarks} marks${paper.objectiveMinutes ? ` · Objective ${paper.objectiveMinutes} min + written ${paper.timeMinutes - paper.objectiveMinutes} min` : ""}`;
  return <>
    {dashboardBackHref && <DashboardToolHeading inFlow title={paper.title} description={paperDescription} actions={state === "idle" || state === "results" ? <Link href={dashboardBackHref} prefetch={false} className={secondary}>← Back to papers</Link> : undefined} />}
    <header className={dashboardBackHref ? panel : "rounded-lg border border-slate-200 bg-white p-5 text-slate-900 dark:border-slate-800 dark:bg-[#0F172A] dark:text-white sm:p-7"}>
      <p className={dashboardBackHref ? "text-xs font-bold uppercase tracking-widest text-teal-700 dark:text-teal-300" : "text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-[#00D2B4]"}>Original practice paper · Punjab BISE · {paper.year}</p>
      {!dashboardBackHref && <>
        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">{paper.title}</h1>
        <p className="mt-2 text-sm font-semibold text-teal-700 dark:text-[#00D2B4]">{paperDescription}</p>
      </>}
      {dashboardBackHref && state === "running" && <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Keep this page open until you finish; leaving during an attempt will discard its unsaved answers.</p>}
      <p className={dashboardBackHref ? "mt-3 text-sm text-slate-600 dark:text-slate-300" : "mt-3 max-w-4xl text-sm leading-relaxed text-slate-600 dark:text-slate-300"}>Independently authored by Theory of Intelligence for revision, not an official board paper or predicted questions. <a className={dashboardBackHref ? "underline text-teal-700 dark:text-teal-300" : "underline text-teal-700 dark:text-[#00D2B4]"} href={paper.patternSource.url} target="_blank" rel="noreferrer">{paper.patternSource.title}</a> (pattern checked {paper.patternSource.verifiedDate}).</p>
      {state === "idle" && <div className="mt-4 flex flex-wrap gap-2">
        <a href={paperPdfHref} download className={dashboardBackHref ? secondary : "rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-100"}>Download question paper (PDF)</a>
        <a href={keyPdfHref} download className={dashboardBackHref ? secondary : "rounded-md border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-50 dark:border-slate-500 dark:text-white dark:hover:bg-slate-800"}>Separate worked marking key (PDF)</a>
      </div>}
    </header>

    {state === "idle" && <section className={dashboardBackHref ? panel : "rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#171b23] sm:p-6"}>
      <h2 className="text-xl font-bold">Instructions</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-700 dark:text-slate-300">{paper.instructions.map((line, i) => <li key={i}>{renderMockMath(line)}</li>)}</ul>
      <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">The timer runs in this browser. {paper.objectiveMinutes ? "The objective section is timed separately; once time expires or you continue, its answers lock and the written timer begins. " : "One continuous timer covers the whole paper; move between objective and written questions at your own pace. "}Multiple-choice answers are marked automatically; written answers are self-marked with the worked rubric after finishing. No AI grading is used.</p>
      <button type="button" onClick={start} className={dashboardBackHref ? primary + " mt-5" : "mt-5 rounded-md bg-[#0F172A] px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"}>Start timed mock</button>
    </section>}

    {(state === "running" || state === "submitting" || state === "failed") && <>
      <div className={`sticky ${dashboardBackHref ? "top-0" : "top-16"} z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white/95 p-3 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/95`}>
        <div><p className="text-xs font-semibold text-slate-500 dark:text-slate-300">{phase === "objective" ? "Objective" : phase === "written" ? "Written" : "Paper"} time remaining</p><p role="timer" className="font-mono text-xl font-bold">{clock(remaining)}</p></div>
        <span className="text-sm text-slate-600 dark:text-slate-300">{selectedTotal} question(s) selected</span>
        {phase === "all" && state === "running" && <a href="#mock-written" className={secondary}>Go to written questions</a>}
        <button type="button" disabled={state === "submitting"} onClick={() => phase === "objective" && state === "running" ? beginWritten() : void finish()} className={primary}>{state === "submitting" ? "Marking…" : state === "failed" ? "Retry marking" : phase === "objective" ? "Finish objective & continue" : "Finish attempt"}</button>
      </div>
      {error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{error} Your answers are retained; retry marking.</p>}
      {paper.sections.filter(s => phase === "all" || s.groups.some(g => g.questions.some(q => Boolean(q.options)) === (phase === "objective"))).map(s => <section key={s.id} id={phase === "all" && s.id === "B" ? "mock-written" : undefined} className={panel + " scroll-mt-44"}>
        <h2 className="text-xl font-bold">{s.title}</h2><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{s.rule}</p>
        <div className="mt-5 space-y-6">{s.groups.filter(g => phase === "all" || g.questions.some(q => Boolean(q.options)) === (phase === "objective")).map(g => {
          const chosen = selectedIds(g, attempt), optional = g.attempt < g.questions.length;
          return <fieldset key={g.id} className="min-w-0 space-y-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700 sm:p-4" disabled={!canEdit}>
            <legend className="px-1 text-sm font-bold">{g.label} · {g.marks} marks · {optional ? "Choose " + g.attempt + " of " + g.questions.length : "Compulsory"}</legend>
            {optional && <p className="text-xs text-slate-500 dark:text-slate-300">{chosen.length} / {g.attempt} selected</p>}
            {g.questions.map(q => {
              const isSelected = chosen.includes(q.id);
              return <div key={q.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-950/40">
                {optional && <label className="mb-2 flex items-center gap-2 text-sm font-semibold">
                  <input type="checkbox" checked={isSelected} disabled={!canEdit || (!isSelected && chosen.length >= g.attempt)} onChange={() => choose(g, q.id)} /> Select question {q.number}
                </label>}
                <p className="whitespace-pre-wrap text-sm font-semibold">{q.number}. {renderMockMath(q.prompt)} <span className="font-normal text-slate-500">({q.marks} marks)</span></p>
                <Figure figure={q.figure} />
                {q.options ? <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {q.options.map((option, index) => <label key={index} className="flex items-start gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900">
                    <input type="radio" name={q.id} checked={attempt.mcqAnswers[q.id] === index} onChange={() => setAttempt(prev => ({ ...prev, mcqAnswers: { ...prev.mcqAnswers, [q.id]: index } }))} />
                    <span>{String.fromCharCode(65 + index)}. {renderMockMath(option)}</span>
                  </label>)}
                </div> : (
                  <div className="mt-2 space-y-3">
                    {(q.parts ?? [{ id: q.id, label: "", prompt: "", marks: q.marks }]).map(p => <div key={p.id}>
                      {p.prompt && <p className="text-sm whitespace-pre-wrap">({p.label}) {renderMockMath(p.prompt)} <span className="text-slate-500">({p.marks} marks)</span></p>}
                      <Figure figure={"figure" in p ? p.figure : undefined} />
                      <label className="sr-only" htmlFor={"response-" + p.id}>Answer {q.number} {p.label}</label>
                      <textarea id={"response-" + p.id} disabled={!canEdit || !isSelected} value={attempt.writtenAnswers[p.id] ?? ""} maxLength={20000} rows={4} className={field} placeholder={isSelected ? "Write your answer or working…" : "Select this question to answer"} onChange={event => setAttempt(prev => ({ ...prev, writtenAnswers: { ...prev.writtenAnswers, [p.id]: event.target.value } }))} />
                    </div>)}
                  </div>
                )}
              </div>;
            })}
          </fieldset>;
        })}</div>
      </section>)}
    </>}

    {state === "results" && result && <>
      <section className={panel}>
        <h2 className="text-2xl font-bold">Practice result</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-teal-50 p-4 dark:bg-teal-950/30"><p className="text-sm">Automatically marked MCQs</p><p className="text-2xl font-extrabold">{result.objectiveAwarded} / {result.objectiveMax}</p></div>
          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800"><p className="text-sm">Written self-marking</p><p className="text-2xl font-extrabold">{writtenAwarded} / {result.writtenMax}</p></div>
          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800"><p className="text-sm">Self-marked total</p><p className="text-2xl font-extrabold">{result.objectiveAwarded + writtenAwarded} / {paper.totalMarks}</p></div>
        </div>
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-300">This is practice feedback, not a board examination result. Unselected written questions are worth zero.</p>
        <div className="mt-4 flex flex-wrap gap-2"><a href={keyPdfHref} download className={secondary}>Download worked marking key</a><button type="button" onClick={start} className={primary}>Try again</button></div>
      </section>
      <section className={panel}><h2 className="text-xl font-bold">Multiple-choice review</h2>
        <div className="mt-3 space-y-3">{result.objective.map(row => <div key={row.id} className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
          <p className="text-sm font-bold">{row.questionNumber}. {renderMockMath(row.prompt)} · {row.awarded ? "Correct" : row.selected === null ? "Unanswered" : "Incorrect"} · {row.awarded}/{row.marks}</p>
          <p className="mt-1 text-sm">Selected: {row.selected === null ? "None" : renderMockMath(row.options[row.selected])} · Correct: {renderMockMath(row.options[row.correctIndex])}</p>
          <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600 dark:text-slate-300">{renderMockMath(row.explanation)}</p>
        </div>)}</div>
      </section>
      <section className={panel}><h2 className="text-xl font-bold">Written answers · self-mark with rubric</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Award only the criteria your response actually meets. This is not automatic written grading.</p>
        {!result.written.length && <p className="mt-3 text-sm">No written questions were selected.</p>}
        <div className="mt-4 space-y-4">{result.written.map(row => <article key={row.id} className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
          <h3 className="font-bold">{row.questionNumber}. {renderMockMath(row.prompt)} ({row.marks} marks)</h3>
          <div className="mt-3 rounded-lg bg-slate-50 p-3 dark:bg-slate-800"><p className="text-xs font-semibold uppercase">Your response</p><p className="whitespace-pre-wrap text-sm">{row.response || "No response"}</p></div>
          <p className="mt-3 text-xs font-semibold uppercase text-teal-700 dark:text-teal-300">Worked answer</p>
          <p className="mt-1 whitespace-pre-wrap text-sm">{renderMockMath(row.key.workedAnswer)}</p>
          <div className="mt-3 space-y-2">{row.key.rubric.map((criterion, index) => {
            const id = row.id + ":" + index;
            return <label key={id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span>{renderMockMath(criterion.label)} (max {criterion.marks})</span>
              <input type="number" aria-label={"Award marks for " + criterion.label} min={0} max={criterion.marks} step={0.5} disabled={!row.response.trim()} value={rubricMarks[id] ?? 0} onChange={event => {
                const value = Number(event.target.value);
                setRubricMarks(prev => ({ ...prev, [id]: clampRubricMark(value, criterion.marks) }));
              }} className="w-24 rounded border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-950" />
            </label>;
          })}</div>
        </article>)}</div>
      </section>
    </>}
  </>;
}
