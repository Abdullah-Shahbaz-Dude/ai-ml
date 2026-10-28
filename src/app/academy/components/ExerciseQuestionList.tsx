"use client";

import { useEffect, useMemo, useState } from "react";
import AcademyLessonMarkdownClient from "@/app/academy/components/AcademyLessonMarkdownClient";
import {
  questionPartId,
  type ExerciseQuestion,
  type ExerciseQuestionPart,
} from "@/app/academy/components/exerciseQuestions";

export type { ExerciseQuestion, ExerciseQuestionPart } from "@/app/academy/components/exerciseQuestions";
export { questionPartId } from "@/app/academy/components/exerciseQuestions";

type Props = {
  grade: string;
  subject: string;
  module: string;
  lesson: string;
  exerciseSlug?: string;
  questions: ExerciseQuestion[];
  activeQuestionNumber?: number;
  activePartLabel?: string | null;
  onSelectQuestion?: (questionNumber: number, partLabel: string | null) => void;
  onOpenOutline?: () => void;
};

export default function ExerciseQuestionList({
  questions,
  activeQuestionNumber: controlledQNum,
  activePartLabel: controlledPartLabel,
  onSelectQuestion,
  onOpenOutline,
}: Props) {
  const [internalQNum, setInternalQNum] = useState<number>(() => questions[0]?.number ?? 1);
  const [internalPartLabel, setInternalPartLabel] = useState<string | null>(
    () => questions[0]?.parts?.[0]?.label ?? null,
  );
  const [showTheory, setShowTheory] = useState<boolean>(false);
  const [showExplanation, setShowExplanation] = useState<boolean>(false);

  // Sync with controlled props if supplied
  const currentQNum = controlledQNum !== undefined ? controlledQNum : internalQNum;
  const currentPartLabel = controlledPartLabel !== undefined ? controlledPartLabel : internalPartLabel;

  useEffect(() => {
    setShowExplanation(false);
  }, [currentQNum, currentPartLabel]);

  // Sync with window.location.hash on initial mount and hashchange
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (!hash) return;

      const partMatch = hash.match(/^question-(\d+)-part-(.+)$/);
      if (partMatch) {
        const qNum = parseInt(partMatch[1], 10);
        const pLabel = partMatch[2];
        if (onSelectQuestion) {
          onSelectQuestion(qNum, pLabel);
        } else {
          setInternalQNum(qNum);
          setInternalPartLabel(pLabel);
        }
        return;
      }

      const qMatch = hash.match(/^question-(\d+)$/);
      if (qMatch) {
        const qNum = parseInt(qMatch[1], 10);
        const targetQ = questions.find((q) => q.number === qNum);
        const pLabel = targetQ?.parts?.[0]?.label ?? null;
        if (onSelectQuestion) {
          onSelectQuestion(qNum, pLabel);
        } else {
          setInternalQNum(qNum);
          setInternalPartLabel(pLabel);
        }
      }
    };

    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, [questions, onSelectQuestion]);

  const currentIndex = useMemo(() => {
    const idx = questions.findIndex((q) => q.number === currentQNum);
    return idx >= 0 ? idx : 0;
  }, [questions, currentQNum]);

  const currentQuestion: ExerciseQuestion | undefined = questions[currentIndex] ?? questions[0];
  const parts = currentQuestion?.parts ?? [];

  const currentPartIndex = useMemo(() => {
    if (!parts.length) return -1;
    if (!currentPartLabel) return 0;
    const idx = parts.findIndex(
      (p) => p.label.trim().toLowerCase() === currentPartLabel.trim().toLowerCase(),
    );
    return idx >= 0 ? idx : 0;
  }, [parts, currentPartLabel]);

  const currentPart: ExerciseQuestionPart | undefined =
    parts.length > 0 ? parts[currentPartIndex] ?? parts[0] : undefined;

  const handleSelectQuestion = (qNum: number, pLabel: string | null) => {
    if (onSelectQuestion) {
      onSelectQuestion(qNum, pLabel);
    } else {
      setInternalQNum(qNum);
      setInternalPartLabel(pLabel);
    }
    setShowTheory(false);
    setShowExplanation(false);
  };

  const handleSelectPart = (pLabel: string) => {
    if (currentQuestion) {
      handleSelectQuestion(currentQuestion.number, pLabel);
    }
  };

  const handlePrevQuestion = () => {
    if (currentIndex > 0) {
      const prevQ = questions[currentIndex - 1];
      handleSelectQuestion(prevQ.number, prevQ.parts?.[0]?.label ?? null);
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      const nextQ = questions[currentIndex + 1];
      handleSelectQuestion(nextQ.number, nextQ.parts?.[0]?.label ?? null);
    }
  };

  const handleStepPrevious = () => {
    if (parts.length > 0 && currentPartIndex > 0) {
      handleSelectPart(parts[currentPartIndex - 1].label);
    } else if (currentIndex > 0) {
      const prevQ = questions[currentIndex - 1];
      const prevParts = prevQ.parts ?? [];
      const lastPart = prevParts.length > 0 ? prevParts[prevParts.length - 1].label : null;
      handleSelectQuestion(prevQ.number, lastPart);
    }
  };

  const handleStepNext = () => {
    if (parts.length > 0 && currentPartIndex < parts.length - 1) {
      handleSelectPart(parts[currentPartIndex + 1].label);
    } else if (currentIndex < questions.length - 1) {
      const nextQ = questions[currentIndex + 1];
      handleSelectQuestion(nextQ.number, nextQ.parts?.[0]?.label ?? null);
    }
  };

  if (!questions || questions.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500">
        No questions available for this exercise.
      </div>
    );
  }

  const activeSolution =
    currentPart?.solutionMarkdown ||
    currentQuestion?.solutionMarkdown ||
    null;

  const activeExplanation =
    currentPart?.explanationMarkdown ||
    currentQuestion?.explanationMarkdown ||
    null;

  return (
    <div className="not-prose space-y-6">
      {/* Top Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-xs font-bold text-slate-700">
            <span className="material-symbols-outlined text-[15px] text-[#00A890]">quiz</span>
            <span>
              Question {currentIndex + 1} of {questions.length}
            </span>
          </span>

          {currentQuestion && (
            <span className="hidden sm:inline text-xs text-slate-600 font-medium">
              (Total {questions.length} Questions in Exercise)
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* All Questions Button -> Opens Outline Drawer */}
          {onOpenOutline && (
            <button
              type="button"
              onClick={onOpenOutline}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 shadow-2xs transition-all cursor-pointer hover:border-[#00D2B4]"
              title="Open all questions in outline drawer"
              aria-label="Open all questions outline"
            >
              <span className="material-symbols-outlined text-[15px] text-[#00A890]">toc</span>
              <span>All Questions ({questions.length})</span>
            </button>
          )}

          {/* Quick Prev / Next Question Buttons */}
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              disabled={currentIndex <= 0}
              onClick={handlePrevQuestion}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              title="Previous Question"
              aria-label="Previous Question"
            >
              <span className="material-symbols-outlined text-sm">arrow_back</span>
            </button>
            <button
              type="button"
              disabled={currentIndex >= questions.length - 1}
              onClick={handleNextQuestion}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              title="Next Question"
              aria-label="Next Question"
            >
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
          </div>
        </div>
      </div>

      {/* FOCUSED INTERACTIVE SOLVER VIEW */}
      {currentQuestion ? (
        <div className="space-y-6">
          {/* Question Statement Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0F172A] text-white font-mono text-xs font-bold">
                  Q{currentQuestion.number}
                </span>
                <h3 className="font-bold text-base sm:text-lg text-[#0F172A] leading-snug">
                  Question {currentQuestion.number}
                </h3>
              </div>

              {currentQuestion.theoryMarkdown ? (
                <button
                  type="button"
                  onClick={() => setShowTheory((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                    showTheory
                      ? "border-[#00D2B4] bg-[#E6FAF7] text-[#00A890]"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <span className="material-symbols-outlined text-[15px]">menu_book</span>
                  <span>{showTheory ? "Hide Theory" : "View Theory"}</span>
                </button>
              ) : null}
            </div>

            {/* Question Statement Body */}
            <div className="text-[16px] font-medium text-[#0F172A] leading-relaxed [&_*]:!text-[#0F172A]">
              <AcademyLessonMarkdownClient
                markdown={currentQuestion.statement}
                collapseSimulationsByDefault={true}
              />
            </div>

            {/* Optional Theory Accordion */}
            {showTheory && currentQuestion.theoryMarkdown ? (
              <div className="rounded-xl border border-[#00D2B4]/40 bg-[#F0FDFB] p-5 space-y-2 mt-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#00A890]">
                  <span className="material-symbols-outlined text-base">school</span>
                  <span>Key Concepts & Formula Reference</span>
                </div>
                <div className="text-slate-800 text-sm leading-relaxed">
                  <AcademyLessonMarkdownClient markdown={currentQuestion.theoryMarkdown} />
                </div>
              </div>
            ) : null}

            {/* Sub-parts Selection Tabs (if question has sub-parts) */}
            {parts.length > 0 && (
              <div className="pt-4 border-t border-slate-100 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500">
                      Select Part:
                    </span>
                    <span className="text-[11px] font-mono font-bold text-[#00A890] bg-[#E6FAF7] px-2 py-0.5 rounded-md">
                      Part ({currentPart?.label ?? parts[0].label}) of {parts.length}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 hidden sm:inline font-medium">
                    Click any part to view its equation, graph & steps
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-100/90 border border-slate-200">
                  {parts.map((p) => {
                    const isSelected =
                      p.label.trim().toLowerCase() === (currentPart?.label ?? "").trim().toLowerCase();
                    return (
                      <button
                        key={`q-tab-${p.label}`}
                        type="button"
                        onClick={() => handleSelectPart(p.label)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                          isSelected
                            ? "bg-[#0F172A] text-white shadow-xs"
                            : "bg-white text-slate-700 hover:text-slate-950 hover:bg-slate-50 border border-slate-200/80"
                        }`}
                        title={`Switch to Part (${p.label})`}
                      >
                        <span className={isSelected ? "text-[#00D2B4]" : "text-slate-400"}>●</span>
                        <span>({p.label})</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Active Part Statement (if question has sub-parts) */}
            {parts.length > 0 && currentPart ? (
              <div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex items-baseline gap-3">
                  <span className="font-mono font-bold text-sm text-[#00A890] shrink-0">
                    ({currentPart.label})
                  </span>
                  <div className="text-[15px] font-semibold text-slate-900 [&_p]:m-0 [&_p]:inline">
                    <AcademyLessonMarkdownClient
                      markdown={currentPart.text}
                      collapseSimulationsByDefault={true}
                    />
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          {/* Direct In-Tab Step-by-Step Solution Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#E6FAF7] text-[#00A890]">
                  <span className="material-symbols-outlined text-[17px]">check_circle</span>
                </span>
                <div>
                  <h4 className="font-bold text-base text-[#0F172A] leading-snug">
                    Step-by-Step Solution
                  </h4>
                  <p className="text-[11px] text-slate-600 font-mono">
                    Question {currentQuestion.number}
                    {currentPart ? ` • Part (${currentPart.label})` : ""}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {activeExplanation ? (
                  <button
                    type="button"
                    onClick={() => setShowExplanation((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                      showExplanation
                        ? "border-[#00D2B4] bg-[#E6FAF7] text-[#00A890]"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[15px]">lightbulb</span>
                    <span>{showExplanation ? "Hide Explanation" : "View Explanation"}</span>
                  </button>
                ) : null}

                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 text-[11px] font-bold border border-emerald-200">
                  <span className="material-symbols-outlined text-[13px]">verified</span>
                  <span>Verified Answer</span>
                </span>
              </div>
            </div>


            {/* Optional In-Depth Explanation Panel */}
            {showExplanation && activeExplanation ? (
              <div className="rounded-xl border border-teal-200/80 bg-teal-50/40 p-5 space-y-2 mt-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#00A890]">
                  <span className="material-symbols-outlined text-base">psychology</span>
                  <span>In-Depth Conceptual Walkthrough</span>
                </div>
                <div className="text-slate-800 text-sm leading-relaxed">
                  <AcademyLessonMarkdownClient markdown={activeExplanation} />
                </div>
              </div>
            ) : null}

            {/* Render KaTeX Solution Content */}
            {activeSolution ? (
              <div className="pt-2 text-[#0F172A] leading-relaxed [&_.katex-display]:my-4 overflow-x-auto">
                <AcademyLessonMarkdownClient
                  markdown={activeSolution}
                  collapseSimulationsByDefault={true}
                />
              </div>
            ) : (
              <div className="rounded-xl bg-slate-50 p-6 text-center text-slate-500 text-sm space-y-2">
                <span className="material-symbols-outlined text-2xl text-slate-400">sync</span>
                <p>Detailed steps for this part are synchronizing. Refer to the question theory or main exercise text.</p>
              </div>
            )}
          </div>

          {/* Bottom Stepper: Next / Previous Part or Question */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              disabled={currentIndex === 0 && currentPartIndex <= 0}
              onClick={handleStepPrevious}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-[#0F172A] shadow-2xs transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm">arrow_back</span>
              <span>
                {parts.length > 0 && currentPartIndex > 0
                  ? `Previous: Part (${parts[currentPartIndex - 1].label})`
                  : currentIndex > 0
                    ? `Previous: Question ${questions[currentIndex - 1].number}`
                    : "At First Question"}
              </span>
            </button>

            {onOpenOutline ? (
              <div className="text-xs text-slate-600 font-medium">
                Click{" "}
                <button
                  type="button"
                  onClick={onOpenOutline}
                  className="text-slate-800 font-bold hover:text-[#00A890] underline underline-offset-2 cursor-pointer"
                >
                  All Questions Outline
                </button>{" "}
                to jump directly to any question or sub-part
              </div>
            ) : (
              <div className="text-xs text-slate-600 font-medium">
                Use the right Outline drawer to jump to any question or sub-question
              </div>
            )}

            <button
              type="button"
              disabled={
                currentIndex >= questions.length - 1 &&
                (parts.length === 0 || currentPartIndex >= parts.length - 1)
              }
              onClick={handleStepNext}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-[#0F172A] bg-[#0F172A] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1E293B] shadow-2xs transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <span>
                {parts.length > 0 && currentPartIndex < parts.length - 1
                  ? `Next: Part (${parts[currentPartIndex + 1].label})`
                  : currentIndex < questions.length - 1
                    ? `Next: Question ${questions[currentIndex + 1].number}`
                    : "Finished All Questions"}
              </span>
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
