"use client";

import { useState } from "react";
import Link from "next/link";
import { inferErrorType, logMistake } from "@/lib/mistakeBank";

type Props = {
  lessonTitle: string;
  categorySlug: string;
  sectionLabel?: string;
  sidebarTitle?: string;
  unitInfo?: string;
  selectedItemId?: string | null;
  onSelectItemId?: (id: string) => void;
};

export type McqQuestion = {
  id: string;
  title: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

export type ConceptualQuestion = {
  id: string;
  title: string;
  question: string;
  modelAnswer: string;
};

export type ExerciseData = {
  mcqs: McqQuestion[];
  conceptual: ConceptualQuestion[];
  codingChallenge: { title: string; prompt: string; starterCode: string };
};

// Curriculum-aligned exercise questions generated contextually for the lesson
export function getExercisesForLesson(title: string): ExerciseData {
  return {
    mcqs: [
      {
        id: "mcq-1",
        title: "Clean Architecture & PEP 8",
        question: `In the context of ${title}, which principle is most critical for writing clean, efficient Python code?`,
        options: [
          "Always using global variables for ease of access",
          "Selecting the appropriate data structure and adhering to idiom/PEP 8 standards",
          "Avoiding comments to keep file size minimal",
          "Converting all integers to floating point numbers immediately",
        ],
        correctIndex: 1,
        explanation:
          "In Python, clean architecture relies on appropriate built-in data structure selection and idiomatic readability (PEP 8).",
      },
      {
        id: "mcq-2",
        title: "Time Complexity & Hash Lookups",
        question: `What is the expected time complexity for key lookups or direct indexing in Python's standard core structures for this topic?`,
        options: [
          "O(n) linear search across all elements",
          "O(1) average time via hash tables / direct pointer offset",
          "O(n²) nested loop traversal",
          "O(log n) strictly requiring binary trees",
        ],
        correctIndex: 1,
        explanation:
          "Python's dictionaries, sets (via hash tables), and lists/tuples (via contiguous pointer arrays) provide O(1) average-time lookups.",
      },
      {
        id: "mcq-3",
        title: "Mutability & TypeError Exceptions",
        question: `What happens if you attempt to mutate an immutable object in Python?`,
        options: [
          "Python silently modifies it in memory",
          "Python automatically converts it to a mutable list",
          "Python raises a TypeError exception",
          "The program crashes without an exception traceback",
        ],
        correctIndex: 2,
        explanation:
          "Immutable types (such as tuples, strings, and frozensets) strictly raise a TypeError if modification is attempted in-place.",
      },
    ],
    conceptual: [
      {
        id: "concept-1",
        title: "Memory Representation & Pointers",
        question: `How does Python store elements under the hood for this topic, and why does this matter for performance?`,
        modelAnswer:
          "Python objects are represented as PyObject pointers. In arrays/lists, Python allocates a contiguous buffer of pointers rather than storing raw values inline. This allows heterogeneous elements but requires dereferencing, which is why specialized libraries like NumPy use contiguous C-level memory buffers.",
      },
      {
        id: "concept-2",
        title: "Production Patterns & Trade-offs",
        question: `What are the trade-offs when choosing between different variations of this concept in production?`,
        modelAnswer:
          "Consider mutability (thread safety and hashability), lookup speed (hash-based O(1) vs sequential O(n)), and memory footprint. For read-only configurations, immutable structures are preferred; for dynamic data accumulation, mutable collections with append amortized O(1) are best.",
      },
    ],
    codingChallenge: {
      title: "Hands-on Practice Challenge",
      prompt: `Write a Python function to demonstrate the concepts learned in ${title}. Validate the output with at least two test cases.`,
      starterCode: `# Practice Challenge: ${title}
def solution(data):
    # Your code here
    pass

# Test cases
print(solution([1, 2, 3]))
`,
    },
  };
}

export default function LessonTabExerciseView({
  lessonTitle,
  sectionLabel = "Python",
  sidebarTitle = "Basic Level",
  unitInfo,
  selectedItemId,
  onSelectItemId,
}: Props) {
  const data = getExercisesForLesson(lessonTitle);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [revealedSolutions, setRevealedSolutions] = useState<Record<string, boolean>>({});

  const allItems = [
    ...data.mcqs.map((m, idx) => ({
      type: "mcq" as const,
      id: m.id,
      tag: "Multiple-Choice",
      label: `MCQ 0${idx + 1}`,
      fullTitle: m.title,
      item: m,
      isCompleted: selectedAnswers[m.id] !== undefined,
    })),
    ...data.conceptual.map((c, idx) => ({
      type: "conceptual" as const,
      id: c.id,
      tag: "Conceptual SLO",
      label: `SLO 0${idx + 1}`,
      fullTitle: c.title,
      item: c,
      isCompleted: !!revealedSolutions[c.id],
    })),
    {
      type: "challenge" as const,
      id: "sec-coding-challenge",
      tag: "Hands-on Practice",
      label: "Challenge",
      fullTitle: data.codingChallenge.title,
      item: data.codingChallenge,
      isCompleted: false,
    },
  ];

  let activeIndex = 0;
  if (selectedItemId) {
    if (selectedItemId === "sec-mcqs") activeIndex = 0;
    else if (selectedItemId === "sec-conceptual") activeIndex = data.mcqs.length;
    else {
      const idx = allItems.findIndex((it) => it.id === selectedItemId);
      if (idx !== -1) activeIndex = idx;
    }
  }

  const current = allItems[activeIndex] ?? allItems[0];
  const hasPrev = activeIndex > 0;
  const hasNext = activeIndex < allItems.length - 1;

  const goToItem = (idx: number) => {
    if (idx >= 0 && idx < allItems.length) {
      onSelectItemId?.(allItems[idx].id);
    }
  };

  const handleSelect = (questionId: string, optionIdx: number) => {
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
    const currentItem = allItems[activeIndex];
    if (currentItem?.type !== "mcq") return;
    const mcq = currentItem.item as McqQuestion;
    if (mcq.id !== questionId || optionIdx === mcq.correctIndex) return;
    try {
      logMistake({
        question: mcq.question,
        topic: lessonTitle,
        subject: sectionLabel,
        classLevel: "AI/ML",
        board: "Other",
        wrongAnswer: mcq.options[optionIdx] ?? "",
        correctAnswer: mcq.options[mcq.correctIndex] ?? "",
        explanation: mcq.explanation,
        errorType: inferErrorType(mcq.question, mcq.explanation),
        source: "quiz",
        sourceId: `exercise:${lessonTitle}:${mcq.id}`,
      });
    } catch {
      // Keep exercise answering independent of Mistake Bank storage.
    }
  };

  const toggleSolution = (conceptId: string) => {
    setRevealedSolutions((prev) => ({ ...prev, [conceptId]: !prev[conceptId] }));
  };

  return (
    <div className="space-y-8">
      <header id="exercises-header" className="relative border-b border-slate-200/80 pb-6 mb-6 scroll-mt-24">
        <h1 className="font-sans text-3xl sm:text-4xl lg:text-[40px] font-extrabold text-[#0F172A] tracking-tight leading-[1.2]">
          {lessonTitle}
        </h1>
        <p className="mt-3 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl font-normal">
          Reinforce your understanding with multiple-choice questions, conceptual derivations, and hands-on coding challenges.
        </p>

        <div className="reader-byline mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-500 font-medium">
          <span className="inline-flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[15px] text-slate-400">timer</span>
            <span>10 min practice</span>
          </span>
          {unitInfo ? (
            <>
              <span className="byline-sep text-slate-300">•</span>
              <span className="inline-flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[15px] text-slate-400">bookmark</span>
                <span>{unitInfo}</span>
              </span>
            </>
          ) : null}
          <span className="byline-sep text-slate-300">•</span>
          <a
            href="#lesson-discussion"
            onClick={() => {
              if (typeof window !== "undefined") {
                window.dispatchEvent(new CustomEvent("aiml:open-discussion"));
              }
            }}
            className="byline-comments inline-flex items-center gap-1.5 text-slate-700 hover:text-[#0F172A] hover:underline transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[15px] text-[#00D2B4]">forum</span>
            <span>Exercises Discussion</span>
          </a>
        </div>
      </header>

      {/* Stepper Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none max-w-full">
          {allItems.map((it, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <button
                key={it.id}
                type="button"
                onClick={() => goToItem(idx)}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shrink-0 ${
                  isCurrent
                    ? "bg-[#0F172A] text-white shadow-2xs font-bold border border-[#0F172A]"
                    : it.isCompleted
                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200/80 hover:bg-emerald-100"
                    : "bg-slate-50 text-slate-700 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/60"
                }`}
              >
                {it.isCompleted ? (
                  <span className="material-symbols-outlined text-[14px] text-emerald-600 font-bold">
                    check_circle
                  </span>
                ) : (
                  <span className={`material-symbols-outlined text-[14px] ${isCurrent ? "text-[#00D2B4]" : ""}`}>
                    {it.type === "mcq" ? "quiz" : it.type === "conceptual" ? "lightbulb" : "code"}
                  </span>
                )}
                <span>{it.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5 shrink-0 ml-auto">
          <span className="text-xs font-medium text-slate-500">
            Item {activeIndex + 1} of {allItems.length}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={!hasPrev}
              onClick={() => goToItem(activeIndex - 1)}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              aria-label="Previous exercise item"
            >
              <span className="material-symbols-outlined text-[16px]">chevron_left</span>
            </button>
            <button
              type="button"
              disabled={!hasNext}
              onClick={() => goToItem(activeIndex + 1)}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              aria-label="Next exercise item"
            >
              <span className="material-symbols-outlined text-[16px]">chevron_right</span>
            </button>
          </div>
        </div>
      </div>

      {/* Focused Single Exercise Card Viewport */}
      <div id={current.id} className="rounded-xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
        {/* MCQ Card */}
        {current.type === "mcq" ? (() => {
          const mcq = current.item as McqQuestion;
          const selected = selectedAnswers[mcq.id];
          const isAnswered = selected !== undefined;
          const isCorrect = selected === mcq.correctIndex;

          return (
            <div>
              <div className="border-b border-slate-100 bg-slate-50/70 p-5 sm:p-6">
                <div className="flex items-center justify-between gap-4 mb-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                    {current.tag} • Item {activeIndex + 1} of {allItems.length}
                  </span>
                  <span className="text-xs font-semibold text-slate-400 font-mono">
                    {current.label}
                  </span>
                </div>
                <h3 className="font-sans text-xl sm:text-2xl font-bold text-[#0F172A]">
                  {mcq.title}
                </h3>
                <p className="mt-2 text-sm sm:text-base text-slate-700 leading-relaxed font-medium">
                  {mcq.question}
                </p>
              </div>

              <div className="p-5 sm:p-6 space-y-3">
                {mcq.options.map((option, optIdx) => {
                  const isOptionSelected = selected === optIdx;
                  let optionStyle =
                    "border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100 hover:border-slate-300";

                  if (isAnswered) {
                    if (optIdx === mcq.correctIndex) {
                      optionStyle = "border-emerald-300 bg-emerald-50 text-emerald-950 font-semibold";
                    } else if (isOptionSelected && !isCorrect) {
                      optionStyle = "border-red-300 bg-red-50 text-red-950";
                    } else {
                      optionStyle = "border-slate-100 bg-white text-slate-400 opacity-60";
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => handleSelect(mcq.id, optIdx)}
                      className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-left text-xs sm:text-sm transition-all ${optionStyle}`}
                    >
                      <span>{option}</span>
                      {isAnswered && optIdx === mcq.correctIndex ? (
                        <span className="material-symbols-outlined text-[20px] text-emerald-600 font-bold shrink-0 ml-2">
                          check_circle
                        </span>
                      ) : null}
                      {isAnswered && isOptionSelected && !isCorrect ? (
                        <span className="material-symbols-outlined text-[20px] text-red-500 shrink-0 ml-2">
                          cancel
                        </span>
                      ) : null}
                    </button>
                  );
                })}

                {isAnswered ? (
                  <div className="mt-4 rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
                    <span className="font-bold text-[#0F172A]">Explanation: </span>
                    {mcq.explanation}
                  </div>
                ) : null}
              </div>
            </div>
          );
        })() : null}

        {/* Conceptual SLO Card */}
        {current.type === "conceptual" ? (() => {
          const item = current.item as ConceptualQuestion;
          const isRevealed = !!revealedSolutions[item.id];

          return (
            <div>
              <div className="border-b border-slate-100 bg-slate-50/70 p-5 sm:p-6">
                <div className="flex items-center justify-between gap-4 mb-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    {current.tag} • Item {activeIndex + 1} of {allItems.length}
                  </span>
                  <span className="text-xs font-semibold text-slate-400 font-mono">
                    {current.label}
                  </span>
                </div>
                <h3 className="font-sans text-xl sm:text-2xl font-bold text-[#0F172A]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm sm:text-base text-slate-700 leading-relaxed font-medium">
                  {item.question}
                </p>
              </div>

              <div className="p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500 font-medium">
                    Try answering on your own before revealing the rubric.
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleSolution(item.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 hover:text-[#0F172A] transition-all shadow-2xs cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px] text-[#00D2B4]">
                      {isRevealed ? "visibility_off" : "visibility"}
                    </span>
                    <span>{isRevealed ? "Hide Rubric & Answer" : "Reveal Answer & Rubric"}</span>
                  </button>
                </div>

                {isRevealed ? (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-xs sm:text-sm leading-relaxed text-slate-800 space-y-2">
                    <span className="font-bold text-[#0F172A] block text-xs uppercase tracking-wider">
                      Model Answer & Evaluation Rubric:
                    </span>
                    <p>{item.modelAnswer}</p>
                  </div>
                ) : null}
              </div>
            </div>
          );
        })() : null}

        {/* Coding Challenge Card */}
        {current.type === "challenge" ? (() => {
          const challenge = current.item as ExerciseData["codingChallenge"];

          return (
            <div>
              <div className="border-b border-slate-100 bg-slate-50/70 p-5 sm:p-6">
                <div className="flex items-center justify-between gap-4 mb-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    {current.tag} • Item {activeIndex + 1} of {allItems.length}
                  </span>
                  <Link
                    href="/practice"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-3.5 py-1.5 text-xs font-bold text-white shadow-2xs hover:bg-[#1E293B] transition-all"
                  >
                    <span>Open in Full IDE</span>
                    <span className="material-symbols-outlined text-[14px] text-[#00D2B4]">open_in_new</span>
                  </Link>
                </div>
                <h3 className="font-sans text-xl sm:text-2xl font-bold text-[#0F172A]">
                  {challenge.title}
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed max-w-2xl">
                  {challenge.prompt}
                </p>
              </div>

              <div className="p-5 sm:p-6 space-y-4">
                <div className="rounded-xl border border-slate-200 bg-slate-900 p-4 font-mono text-xs text-slate-200 overflow-x-auto leading-relaxed shadow-sm">
                  <code>{challenge.starterCode}</code>
                </div>
              </div>
            </div>
          );
        })() : null}

        {/* Bottom Navigation Footer */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-t border-slate-100 bg-slate-50/40">
          <button
            type="button"
            disabled={!hasPrev}
            onClick={() => goToItem(activeIndex - 1)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:border-slate-300 transition-all shadow-2xs disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            <span>Previous Item</span>
          </button>

          <span className="text-xs font-medium text-slate-500 hidden sm:inline-block">
            Item {activeIndex + 1} of {allItems.length}
          </span>

          <button
            type="button"
            disabled={!hasNext}
            onClick={() => goToItem(activeIndex + 1)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-bold text-white hover:bg-[#1E293B] transition-all shadow-2xs disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <span>Next Item</span>
            <span className="material-symbols-outlined text-[16px] text-[#00D2B4]">arrow_forward</span>
          </button>
        </div>
      </div>
    </div>
  );
}
