"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import logo from "@/app/logo.png";
import CustomPracticeBuilder from "./CustomPracticeBuilder";
import DashboardToolHeading from "@/components/dashboard/DashboardToolHeading";
import { dashboardMockPapersHref } from "@/lib/dashboard/toolRoutes";
import { getProStartingPriceLabel, getProUpgradeCtaLabel } from "@/lib/billing/plans";
import {
  BOARD_OPTIONS,
  GRADE_OPTIONS,
  type AcademySubjectSlug,
  type BoardId,
  type GradeId,
  type GradeReport,
  type MockPaper,
  type RadarCatalog,
  type SubjectOption,
} from "@/lib/test-session/types";
import { inferErrorType, logMistake } from "@/lib/mistakeBank";

type ViewMode = "radar" | "paper" | "session" | "print" | "results";

const DASHBOARD_SUBJECTS: SubjectOption[] = [
  {slug:"physics",label:"Physics"},{slug:"math",label:"Mathematics"},{slug:"computer",label:"Computer Science"},{slug:"chemistry",label:"Chemistry"},{slug:"biology",label:"Biology"},
];

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

function badgeClass(badge: string): string {
  if (badge === "High Probability") return "bg-rose-50 text-rose-700 border-rose-200";
  if (badge === "Frequently Repeated") return "bg-amber-50 text-amber-800 border-amber-200";
  if (badge === "Core Exam Topic") return "bg-teal-50 text-teal-800 border-teal-200";
  return "bg-slate-50 text-slate-600 border-slate-200";
}

export function TestSessionClient({
  initialCatalog,
  initialSubjects,
  initialIsPro,
  initialSignedIn,
  originalMockScopes = [],
  scopeLocked = false,
  practicePreview = false,
}: {
  initialCatalog: RadarCatalog;
  initialSubjects: SubjectOption[];
  initialIsPro: boolean;
  initialSignedIn: boolean;
  originalMockScopes?: Array<{ board: BoardId; grade: GradeId; subject: AcademySubjectSlug }>;
  scopeLocked?: boolean;
  practicePreview?: boolean;
}) {
  const [board, setBoard] = useState<BoardId>(initialCatalog.board);
  const [grade, setGrade] = useState<GradeId>(initialCatalog.grade);
  const [subject, setSubject] = useState<AcademySubjectSlug>(initialCatalog.subject);
  const [subjects, setSubjects] = useState<SubjectOption[]>(initialSubjects);
  const [catalog, setCatalog] = useState<RadarCatalog>(initialCatalog);
  const [isPro, setIsPro] = useState(initialIsPro);
  const [signedIn, setSignedIn] = useState(initialSignedIn);
  const [loadingCatalog, setLoadingCatalog] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [view, setView] = useState<ViewMode>("radar");
  const [practiceOpen,setPracticeOpen] = useState(false);
  const [testMode,setTestMode] = useState<"mock"|"practice">("mock");
  const [paper, setPaper] = useState<MockPaper | null>(null);
  const [generating, setGenerating] = useState(false);
  const [showAnswerKey, setShowAnswerKey] = useState(false);

  const [sessionStarted, setSessionStarted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [shortAnswers, setShortAnswers] = useState<Record<string, string>>({});
  const [longAnswers, setLongAnswers] = useState<Record<string, string>>({});
  const [grading, setGrading] = useState(false);
  const [report, setReport] = useState<GradeReport | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (scopeLocked && !initialSubjects.some(item=>item.slug===subject)) {
        setLoadingCatalog(false); setError(null); return;
      }
      setLoadingCatalog(true);
      setError(null);
      try {
        const res = await fetch(
          `/api/test-session/catalog?board=${board}&grade=${grade}&subject=${subject}`,
        );
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "Unable to load the frequency radar.");
        if (cancelled) return;
        setCatalog(data.catalog);
        setSubjects(data.subjects);
        setIsPro(Boolean(data.isPro));
        setSignedIn(Boolean(data.signedIn));
        if (!data.subjects.some((item: SubjectOption) => item.slug === subject) && data.subjects[0]) {
          setSubject(data.subjects[0].slug);
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Unable to load catalog.");
      } finally {
        if (!cancelled) setLoadingCatalog(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [board, grade, subject, scopeLocked, initialSubjects]);

  useEffect(() => {
    if (view !== "session" || !sessionStarted) return;
    if (secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [view, sessionStarted, secondsLeft]);

  useEffect(() => {
    if (view === "session" && sessionStarted && secondsLeft === 0 && paper && !report && !grading) {
      void submitSession();
    }
    // Auto-submit when the board timer expires.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, view, sessionStarted]);

  const selectedAvailable = !scopeLocked || initialSubjects.some(item=>item.slug===subject);
  const catalogMatches = catalog.subject===subject && catalog.grade===grade && catalog.board===board;
  const dashboardContentReady = !scopeLocked || (selectedAvailable && catalogMatches && catalog.chapters.length>0);
  const availableQuestionCount = catalog.chapters.reduce((sum,chapter)=>sum+chapter.questionCount,0);
  const lockedCount = useMemo(
    () => catalog.chapters.filter((chapter) => !chapter.unlocked).length,
    [catalog.chapters],
  );

  async function generatePaper() {
    setGenerating(true);
    setError(null);
    try {
      const res = await fetch("/api/test-session/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ board, grade, subject }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Unable to generate the mock paper.");
      setPaper(data.paper);
      setView("paper");
      setReport(null);
      setMcqAnswers({});
      setShortAnswers({});
      setLongAnswers({});
      setSessionStarted(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed.");
    } finally {
      setGenerating(false);
    }
  }

  function startTimedSession() {
    if (!paper) return;
    setSecondsLeft(paper.timeMinutes * 60);
    setSessionStarted(true);
    setView("session");
  }

  async function submitSession() {
    if (!paper || grading) return;
    setGrading(true);
    setError(null);
    try {
      const res = await fetch("/api/test-session/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paper, mcqAnswers, shortAnswers, longAnswers }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Unable to grade this paper.");
      setReport(data.report);
      setView("results");
      setSessionStarted(false);
      try {
        const report = data.report as GradeReport;
        paper.sectionA.questions.forEach((question) => {
          const result = report.mcqResults.find((row) => row.id === question.id);
          if (!result || result.correct || result.selected === null) return;
          logMistake({
            question: question.prompt,
            topic: question.chapter,
            subject: paper.subjectLabel,
            classLevel: paper.grade,
            board: paper.board === "fbise" ? "FBISE" : "Punjab BISE",
            wrongAnswer: question.options[result.selected] ?? "",
            correctAnswer: question.options[question.correctIndex] ?? "",
            explanation: question.explanation ?? "",
            errorType: inferErrorType(question.prompt, question.explanation ?? ""),
            source: "test-session",
            sourceId: `test-session:${paper.id}:${question.id}`,
          });
        });
      } catch {
        // Mistake Bank capture must never block grading results.
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Grading failed.");
    } finally {
      setGrading(false);
    }
  }

  return (
    <div className={scopeLocked ? "w-full" : "w-full bg-[#f7f9fb] text-[#0F172A] pb-24"}>
      {scopeLocked ? <DashboardToolHeading title="Board Test Session" description="Class-specific practice, exam radar and timed mock papers." /> : <section className="no-print border-b border-slate-200/70 bg-[#f7f9fb] px-6 pt-10 pb-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-4 flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-slate-500">
            <Link href="/academy" className="hover:text-[#0F172A]">
              STEM Academy
            </Link>
            <span>/</span>
            <span className="font-bold text-[#0F172A]">Board Test Session</span>
          </div>
          <h1 className="max-w-4xl text-4xl font-black tracking-tight sm:text-6xl">
            Past-paper frequency radar{" "}
            <span className="font-serif italic font-normal text-[#00D2B4]">and AI mock papers.</span>
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-600">
            Choose Punjab BISE or Federal FBISE, then preview the first two academy chapters free.
            AI Tutor Pro unlocks a full BISE-format paper, timed marking, and a printable exam PDF,
            starting from {getProStartingPriceLabel()}.
          </p>
        </div>
      </section>}

      <div className={scopeLocked ? "space-y-5" : "mx-auto max-w-7xl space-y-6 px-4 pt-6 sm:px-6"}>
        {view === "radar" && originalMockScopes.some(item => item.board === board && item.grade === grade && (scopeLocked || item.subject === subject)) && <Link href={scopeLocked ? dashboardMockPapersHref({grade,board}) : "/academy/exam-prep/mock-papers"} prefetch={false} className="no-print flex flex-wrap items-center justify-between gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-semibold text-teal-900 dark:border-teal-800 dark:bg-teal-950/40 dark:text-teal-100"><span>Original printable and timed practice papers available</span><span>Browse papers →</span></Link>}
        {error && (
          <div className="no-print rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
            {error}
          </div>
        )}

        {scopeLocked && <div className="no-print flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1 w-fit dark:bg-slate-800" role="group" aria-label="Test mode">{(["mock","practice"] as const).map(mode=><button key={mode} type="button" aria-pressed={testMode===mode} disabled={view!=="radar"||generating||practiceOpen} onClick={()=>setTestMode(mode)} className={`rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-60 ${testMode===mode?"bg-white text-teal-800 shadow-sm dark:bg-[#14212b] dark:text-teal-200":"text-slate-600 dark:text-slate-300"}`}>{mode==="mock"?"Board Mock":"Custom Practice"}</button>)}</div>}
        {scopeLocked ? <div className="no-print border-b border-slate-200 pb-3 dark:border-slate-700">
          <div role="group" aria-label="Select subject" className="flex flex-wrap items-center gap-2">
            {DASHBOARD_SUBJECTS.map(item=><button key={item.slug} type="button" onClick={()=>{setSubject(item.slug);setError(null);}} aria-pressed={subject===item.slug} disabled={view !== "radar" || generating || practiceOpen} className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition disabled:opacity-60 ${subject===item.slug?"bg-[#0F172A] text-white dark:bg-teal-700":"border border-slate-200 bg-white text-slate-700 hover:border-teal-500 hover:text-teal-700 dark:border-slate-700 dark:bg-[#14212b] dark:text-slate-200"}`}>{item.label}</button>)}
          </div>
          {dashboardContentReady && <p className="mt-3 text-xs text-slate-500" aria-live="polite">{loadingCatalog ? "Updating exam radar…" : `${availableQuestionCount} textbook questions · ${catalog.chapters.length} chapters · ${catalog.totalMarks} marks · ${catalog.timeAllowed}`}</p>}
        </div> : <div className="no-print rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="grid gap-4 lg:grid-cols-3">
            <SelectorGroup
              label="Board"
              options={BOARD_OPTIONS.filter(item => !scopeLocked || item.id === board).map((item) => ({ id: item.id, label: item.label }))}
              value={board}
              onChange={(value) => setBoard(value as BoardId)}
            />
            <SelectorGroup
              label="Grade"
              options={GRADE_OPTIONS.filter(item => !scopeLocked || item.id === grade).map((item) => ({ id: item.id, label: item.shortLabel }))}
              value={grade}
              onChange={(value) => {
                const nextGrade = value as GradeId;
                setGrade(nextGrade);
                setSubject("physics");
              }}
            />
            <SelectorGroup
              label="Subject"
              options={subjects.map((item) => ({ id: item.slug, label: item.label }))}
              value={subject}
              onChange={(value) => setSubject(value as AcademySubjectSlug)}
            />
          </div>
          <p className="mt-3 text-xs text-slate-500">
            {catalog.boardLabel} · {catalog.gradeLabel} · {catalog.subjectLabel}
            {catalog.pairingTitle ? ` · ${catalog.pairingTitle}` : ""} · {catalog.totalMarks} marks ·{" "}
            {catalog.timeAllowed}
            {loadingCatalog ? " · updating radar…" : ""}
          </p>
        </div>}

        {scopeLocked && view==="radar" && !dashboardContentReady && <section aria-live="polite" className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-[#14212b]">
          {selectedAvailable && (!catalogMatches || loadingCatalog) && !error ? <p className="text-sm text-slate-500">Loading {DASHBOARD_SUBJECTS.find(item=>item.slug===subject)?.label}…</p> : error && selectedAvailable && !catalogMatches ? <p className="text-sm text-slate-500">Could not load this subject. Choose another tab and try again.</p> : <><h2 className="text-lg font-bold">{DASHBOARD_SUBJECTS.find(item=>item.slug===subject)?.label}</h2><p className="mt-2 text-sm text-slate-500">Chapter practice and mock-paper content for this class is not available yet.</p></>}
        </section>}
        {scopeLocked && testMode === "practice" && view === "radar" && dashboardContentReady && <CustomPracticeBuilder key={catalog.subject+catalog.grade+catalog.board} catalog={catalog} isPro={isPro} preview={practicePreview} onPracticeOpen={setPracticeOpen}/> }
        {view === "radar" && dashboardContentReady && !practiceOpen && (!scopeLocked || testMode==="mock") && (
          <>
            <div className="no-print grid gap-4 md:grid-cols-2">
              {catalog.chapters.map((chapter) => (
                <article
                  key={chapter.folder}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Chapter {chapter.chapterNo}
                      </p>
                      <h2 className="mt-1 text-lg font-black">{chapter.title}</h2>
                      <p className="mt-1 text-sm font-bold text-teal-700 dark:text-teal-300">{chapter.questionCount} textbook question{chapter.questionCount===1?"":"s"}</p>
                    </div>
                    <span
                      className={`rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${badgeClass(chapter.badge)}`}
                    >
                      {chapter.badge}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-slate-500">{chapter.pairingHint}</p>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#00D2B4]"
                      style={{ width: `${chapter.frequencyScore}%` }}
                    />
                  </div>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    Frequency score {chapter.frequencyScore}
                  </p>

                  {chapter.unlocked ? (
                    <div className="mt-4 space-y-3">
                      {chapter.highYieldQuestions.map((question,index) => (
                        <div key={question.id} className="rounded-xl bg-slate-50 p-3">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#0F766E]">
                            Q{index+1} · {question.type} · {question.source}
                          </p>
                          <p className="mt-1 text-sm text-slate-700">{question.prompt}</p>
                          {question.options && question.options.length > 0 && (
                            <ul className="mt-2 grid gap-1 text-xs text-slate-600 sm:grid-cols-2">
                              {question.options.map((option, index) => (
                                <li key={`${question.id}-${index}`}>
                                  {String.fromCharCode(65 + index)}. {option}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                      {chapter.lessonHref && (
                        <Link
                          href={chapter.lessonHref}
                          className="inline-flex text-xs font-bold text-[#0F766E] hover:underline"
                        >
                          Open academy lesson →
                        </Link>
                      )}
                    </div>
                  ) : (
                    <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
                      <p className="text-sm font-bold">Locked preview</p>
                      <p className="mt-1 text-xs text-slate-600">
                        {chapter.lockedQuestionCount} high-yield preview prompts from this chapter unlock
                        with AI Tutor Pro, along with the full mock paper generator.
                      </p>
                      <Link
                        href="/pricing"
                        className="mt-3 inline-flex rounded-lg bg-[#0F172A] px-3 py-2 text-xs font-bold text-white"
                      >
                        {getProUpgradeCtaLabel()}
                      </Link>
                    </div>
                  )}
                </article>
              ))}
            </div>

            <section className="no-print rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#0F766E]">
                    Pro · Full-length mock
                  </p>
                  <h2 className="mt-1 text-2xl font-black">AI Board Mock Paper Generator</h2>
                  <p className="mt-2 max-w-2xl text-sm text-slate-600">
                    Generates a fresh paper in BISE format: Section A MCQs, Section B short questions
                    with attempt-X-of-Y choice, and Section C long questions with parts (a) and (b).
                    {lockedCount > 0
                      ? ` ${lockedCount} later chapters stay locked on the free radar.`
                      : " All chapters are unlocked on your Pro plan."}
                  </p>
                </div>
                {isPro ? (
                  <button
                    type="button"
                    onClick={() => void generatePaper()}
                    disabled={generating || (scopeLocked && (loadingCatalog || !dashboardContentReady))}
                    className="rounded-xl bg-[#0F172A] px-5 py-3 text-sm font-bold text-white disabled:opacity-60"
                  >
                    {generating ? "Generating paper…" : "Generate full mock paper"}
                  </button>
                ) : (
                  <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                    <p className="font-bold">Preview the locked Pro generator</p>
                    <p className="mt-1 text-xs">
                      {signedIn
                        ? `Your account is on the free plan. Upgrade from ${getProStartingPriceLabel()} to sit a timed paper or print a BISE PDF.`
                        : `Sign in, then upgrade to AI Tutor Pro from ${getProStartingPriceLabel()} to generate and mark a full paper.`}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {!signedIn && (
                        <Link
                          href={scopeLocked ? "/login?redirect="+encodeURIComponent("/dashboard/tools/test-session?"+new URLSearchParams({grade,board}).toString()) : "/login?redirect=/test-session"}
                          className="rounded-lg border border-amber-300 bg-white px-3 py-2 text-xs font-bold"
                        >
                          Sign in
                        </Link>
                      )}
                      <Link
                        href="/pricing"
                        className="rounded-lg bg-[#0F172A] px-3 py-2 text-xs font-bold text-white"
                      >
                        View pricing from {getProStartingPriceLabel()}
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </>
        )}

        {paper && (view === "paper" || view === "print") && (
          <div className="space-y-4">
            <div className="no-print flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setView("radar")}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold"
              >
                Back to radar
              </button>
              <button
                type="button"
                onClick={startTimedSession}
                className="rounded-lg bg-[#0F172A] px-3 py-2 text-xs font-bold text-white"
              >
                Start timed online test
              </button>
              <button
                type="button"
                onClick={() => setView("print")}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold"
              >
                Print / Save PDF
              </button>
              {view === "print" && (
                <>
                  <button
                    type="button"
                    onClick={() => setShowAnswerKey((prev) => !prev)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold"
                  >
                    {showAnswerKey ? "Hide answer key" : "Show answer key"}
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="rounded-lg bg-[#00D2B4] px-3 py-2 text-xs font-bold text-[#0F172A]"
                  >
                    Print / Save as PDF
                  </button>
                </>
              )}
            </div>
            <PrintablePaper paper={paper} showAnswerKey={showAnswerKey && view === "print"} />
          </div>
        )}

        {paper && view === "session" && (
          <div className="no-print space-y-5">
            <div className="sticky top-16 z-30 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-sm backdrop-blur">
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-slate-400">Timed session</p>
                <p className="text-lg font-black">{paper.title}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="rounded-xl bg-[#0F172A] px-3 py-2 font-mono text-sm font-bold text-white">
                  {formatClock(secondsLeft)}
                </span>
                <button
                  type="button"
                  onClick={() => void submitSession()}
                  disabled={grading}
                  className="rounded-xl bg-[#00D2B4] px-4 py-2 text-xs font-bold text-[#0F172A] disabled:opacity-60"
                >
                  {grading ? "Marking…" : "Submit to grade"}
                </button>
              </div>
            </div>

            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-lg font-black">{paper.sectionA.title}</h2>
              <p className="text-xs text-slate-500">{paper.sectionA.rule}</p>
              <div className="mt-4 space-y-4">
                {paper.sectionA.questions.map((question) => (
                  <div key={question.id} className="rounded-xl bg-slate-50 p-4">
                    <p className="text-sm font-bold">
                      Q{question.number}. {question.prompt}
                    </p>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      {question.options.map((option, index) => (
                        <label
                          key={`${question.id}-${index}`}
                          className={`flex cursor-pointer items-start gap-2 rounded-lg border px-3 py-2 text-sm ${
                            mcqAnswers[question.id] === index
                              ? "border-[#00D2B4] bg-white"
                              : "border-slate-200 bg-white"
                          }`}
                        >
                          <input
                            type="radio"
                            name={question.id}
                            checked={mcqAnswers[question.id] === index}
                            onChange={() =>
                              setMcqAnswers((prev) => ({ ...prev, [question.id]: index }))
                            }
                          />
                          <span>
                            {String.fromCharCode(65 + index)}. {option}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-lg font-black">{paper.sectionB.title}</h2>
              <p className="text-xs text-slate-500">{paper.sectionB.rule}</p>
              <div className="mt-4 space-y-4">
                {paper.sectionB.questions.map((question) => (
                  <div key={question.id}>
                    <p className="text-sm font-bold">
                      Q{question.number}. {question.prompt}{" "}
                      <span className="font-mono text-xs text-slate-400">({question.marks})</span>
                    </p>
                    <textarea
                      value={shortAnswers[question.id] ?? ""}
                      onChange={(event) =>
                        setShortAnswers((prev) => ({ ...prev, [question.id]: event.target.value }))
                      }
                      rows={3}
                      className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      placeholder="Write your short answer"
                    />
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-lg font-black">{paper.sectionC.title}</h2>
              <p className="text-xs text-slate-500">{paper.sectionC.rule}</p>
              <div className="mt-4 space-y-5">
                {paper.sectionC.questions.map((question) => (
                  <div key={question.id} className="rounded-xl bg-slate-50 p-4">
                    <p className="text-sm font-black">
                      Q{question.number}. ({question.marks} marks) · {question.chapter}
                    </p>
                    <p className="mt-2 text-sm">
                      (a) {question.partA.prompt}{" "}
                      <span className="font-mono text-xs text-slate-400">({question.partA.marks})</span>
                    </p>
                    <textarea
                      value={longAnswers[`${question.id}-a`] ?? ""}
                      onChange={(event) =>
                        setLongAnswers((prev) => ({
                          ...prev,
                          [`${question.id}-a`]: event.target.value,
                        }))
                      }
                      rows={4}
                      className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                    />
                    <p className="mt-3 text-sm">
                      (b) {question.partB.prompt}{" "}
                      <span className="font-mono text-xs text-slate-400">({question.partB.marks})</span>
                    </p>
                    <textarea
                      value={longAnswers[`${question.id}-b`] ?? ""}
                      onChange={(event) =>
                        setLongAnswers((prev) => ({
                          ...prev,
                          [`${question.id}-b`]: event.target.value,
                        }))
                      }
                      rows={4}
                      className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                    />
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {report && view === "results" && (
          <section className="no-print space-y-5">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#0F766E]">
                Projected board result
              </p>
              <h2 className="mt-2 text-4xl font-black">{report.projectedLabel}</h2>
              <p className="mt-2 text-sm text-slate-600">
                Marked with {report.grader === "gemini" ? "Gemini board-style AI grading" : "the local BISE rubric fallback"}.
              </p>
              <div className="mt-5 grid gap-3 md:grid-cols-3">
                {(["A", "B", "C"] as const).map((section) => (
                  <div key={section} className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Section {section}
                    </p>
                    <p className="mt-1 text-2xl font-black">
                      {report.sections[section].awarded} / {report.sections[section].max}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">{report.sections[section].detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-xl font-black">Top 3 weak topics costing marks</h3>
              <div className="mt-4 grid gap-3 md:grid-cols-3">
                {report.weakTopics.map((topic) => (
                  <div key={topic.chapterNo} className="rounded-2xl border border-slate-200 p-4">
                    <p className="text-xs font-mono uppercase text-slate-400">Chapter {topic.chapterNo}</p>
                    <p className="mt-1 font-black">{topic.chapter}</p>
                    <p className="mt-1 text-sm text-rose-700">{topic.marksLost} marks at risk</p>
                    <p className="mt-2 text-xs text-slate-600">{topic.advice}</p>
                    <div className="mt-3 flex flex-col gap-1 text-xs font-bold">
                      {topic.academyHref && (
                        <Link href={topic.academyHref} className="text-[#0F766E] hover:underline">
                          Open academy lesson →
                        </Link>
                      )}
                      <Link href={topic.tutorHref} className="text-[#0F766E] hover:underline">
                        Ask AI Tutor →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setView("radar")}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold"
                >
                  Back to frequency radar
                </button>
                <Link
                  href="/mistakes"
                  className="rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-bold text-white"
                >
                  Review in Mistake Bank
                </Link>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function SelectorGroup({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Array<{ id: string; label: string }>;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <p className="mb-2 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => onChange(option.id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
              value === option.id ? "bg-[#0F172A] text-white" : "bg-slate-100 text-slate-700"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function PrintablePaper({
  paper,
  showAnswerKey,
}: {
  paper: MockPaper;
  showAnswerKey: boolean;
}) {
  return (
    <article className="exam-print-sheet rounded-2xl border-2 border-slate-900 bg-white p-6 text-slate-900 sm:p-10">
      <div className="print-box border-2 border-slate-900 p-4 text-center">
        <div className="mb-3 flex items-center justify-center gap-2"><Image src={logo} alt="Theory of Intelligence logo" width={44} height={44} unoptimized/><div><p className="text-lg font-black">Theory of Intelligence Academy</p><p className="text-xs">theoryofintelligence.com</p></div></div>
        <p className="text-xs font-bold uppercase tracking-[0.2em]">{paper.boardName}</p>
        <h2 className="mt-2 font-serif text-2xl font-bold uppercase">{paper.subjectLabel}</h2>
        <p className="text-sm font-semibold">{paper.gradeLabel}</p>
        <div className="mt-3 grid gap-2 text-left text-xs sm:grid-cols-3">
          <p>Time allowed: {paper.timeMinutes} minutes</p>
          <p>Maximum marks: {paper.totalMarks}</p>
          <p>Roll No: _______________</p>
        </div>
      </div>

      <ol className="mt-4 list-decimal space-y-1 pl-5 text-xs">
        {paper.instructions.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ol>

      <section className="mt-6">
        <h3 className="border-b border-slate-900 pb-1 text-sm font-black uppercase">
          {paper.sectionA.title} [{paper.sectionA.marks} marks]
        </h3>
        <p className="mt-1 text-xs italic">{paper.sectionA.rule}</p>
        <div className="mt-3 space-y-3">
          {paper.sectionA.questions.map((question) => (
            <div key={question.id}>
              <p className="text-sm font-semibold">
                {question.number}. {question.prompt}
              </p>
              <div className="mt-1 grid gap-1 text-sm sm:grid-cols-2">
                {question.options.map((option, index) => (
                  <p key={`${question.id}-opt-${index}`}>
                    ({String.fromCharCode(97 + index)}) {option}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h3 className="border-b border-slate-900 pb-1 text-sm font-black uppercase">
          {paper.sectionB.title} [{paper.sectionB.marks} marks]
        </h3>
        <p className="mt-1 text-xs italic">{paper.sectionB.rule}</p>
        <div className="mt-3 space-y-3">
          {paper.sectionB.questions.map((question) => (
            <p key={question.id} className="text-sm">
              {question.number}. {question.prompt}{" "}
              <span className="font-semibold">({question.marks})</span>
            </p>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h3 className="border-b border-slate-900 pb-1 text-sm font-black uppercase">
          {paper.sectionC.title} [{paper.sectionC.marks} marks]
        </h3>
        <p className="mt-1 text-xs italic">{paper.sectionC.rule}</p>
        <div className="mt-3 space-y-4">
          {paper.sectionC.questions.map((question) => (
            <div key={question.id} className="text-sm">
              <p className="font-semibold">
                {question.number}. ({question.marks} marks)
              </p>
              <p className="mt-1">
                (a) {question.partA.prompt} ({question.partA.marks})
              </p>
              <p className="mt-1">
                (b) {question.partB.prompt} ({question.partB.marks})
              </p>
            </div>
          ))}
        </div>
      </section>

      {showAnswerKey && (
        <section className="answer-key mt-10 border-t-2 border-slate-900 pt-4">
          <h3 className="text-sm font-black uppercase">Answer key (examiner copy)</h3>
          <div className="mt-3 space-y-2 text-xs">
            {paper.sectionA.questions.map((question) => (
              <p key={`key-${question.id}`}>
                A{question.number}. {String.fromCharCode(65 + question.correctIndex)}
                {question.explanation ? ` — ${question.explanation}` : ""}
              </p>
            ))}
            {paper.sectionB.questions.map((question) => (
              <p key={`key-${question.id}`}>
                B{question.number}. {question.modelAnswer}
              </p>
            ))}
            {paper.sectionC.questions.map((question) => (
              <p key={`key-${question.id}`}>
                C{question.number}. (a) {question.partA.modelAnswer} (b) {question.partB.modelAnswer}
              </p>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
