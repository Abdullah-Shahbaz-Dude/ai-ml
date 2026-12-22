"use client";

import { useState } from "react";
import { inferErrorType, logMistake } from "@/lib/mistakeBank";

type Props = {
  lessonTitle: string;
  sectionLabel?: string;
  sidebarTitle?: string;
  unitInfo?: string;
  selectedItemId?: string | null;
  onSelectItemId?: (id: string) => void;
};

export type QuizQuestion = {
  id: string;
  title: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

export function getQuizForLesson(title: string): QuizQuestion[] {
  return [
    {
      id: "q1",
      title: "Core Architectural Purpose",
      question: `What is the primary architectural purpose of the structures introduced in ${title}?`,
      options: [
        "To replace standard Python syntax with machine code",
        "To efficiently organize, store, and manipulate data in memory",
        "To prevent any variables from ever being modified",
        "To compile scripts directly into native Android executables",
      ],
      correctIndex: 1,
      explanation:
        "These structures provide the foundational containers for organizing collections of data with predictable time and space characteristics.",
    },
    {
      id: "q2",
      title: "O(1) Time Complexity & Lookups",
      question: `Which operation has an average time complexity of O(1) in this domain?`,
      options: [
        "Linear search across an unsorted list",
        "Inserting into the very beginning of a long list",
        "Key-value lookup in a dictionary or hashing a unique set element",
        "Sorting an array with QuickSort",
      ],
      correctIndex: 2,
      explanation:
        "Dictionary key lookups and set membership tests utilize hashing algorithms to achieve O(1) constant average lookup time.",
    },
    {
      id: "q3",
      title: "Production Best Practices & Types",
      question: `In production Python applications, what is the best practice for ensuring robust code?`,
      options: [
        "Ignore exceptions and let scripts exit quietly",
        "Validate input data types and leverage explicit, descriptive naming conventions (PEP 8)",
        "Write entire programs in a single unbroken function",
        "Store all data in global text files instead of memory",
      ],
      correctIndex: 1,
      explanation:
        "PEP 8 formatting, descriptive variable naming, and validating types are key cornerstones of production-grade Python engineering.",
    },
  ];
}

export default function LessonTabQuizView({
  lessonTitle,
  sectionLabel = "Python",
  sidebarTitle = "Basic Level",
  unitInfo,
  selectedItemId,
  onSelectItemId,
}: Props) {
  const questions = getQuizForLesson(lessonTitle);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  // Derive active index: 0, 1, 2 for questions, 3 for scorecard / quiz-actions
  let activeIndex = 0;
  if (selectedItemId === "quiz-actions" || selectedItemId === "scorecard") {
    activeIndex = questions.length;
  } else if (selectedItemId) {
    const idx = questions.findIndex((q) => q.id === selectedItemId);
    if (idx !== -1) activeIndex = idx;
  }

  const isScorecardView = activeIndex === questions.length;
  const currentQuestion = questions[activeIndex] ?? questions[0];
  const hasPrev = activeIndex > 0;
  const hasNext = activeIndex < questions.length - 1;

  const goToItem = (idx: number) => {
    if (idx >= 0 && idx < questions.length) {
      onSelectItemId?.(questions[idx].id);
    } else if (idx === questions.length) {
      onSelectItemId?.("quiz-actions");
    }
  };

  const handleSelect = (qId: string, optIdx: number) => {
    if (submitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [qId]: optIdx }));
  };

  const calculateScore = () => {
    let correct = 0;
    for (const q of questions) {
      if (selectedAnswers[q.id] === q.correctIndex) {
        correct += 1;
      }
    }
    return correct;
  };

  const handleSubmit = () => {
    setSubmitted(true);
    goToItem(questions.length);
    try {
      questions.forEach((question) => {
        const selected = selectedAnswers[question.id];
        if (selected === undefined || selected === question.correctIndex) return;
        logMistake({
          question: question.question,
          topic: lessonTitle,
          subject: sectionLabel,
          classLevel: "AI/ML",
          board: "Other",
          wrongAnswer: question.options[selected] ?? "",
          correctAnswer: question.options[question.correctIndex] ?? "",
          explanation: question.explanation,
          errorType: inferErrorType(question.question, question.explanation),
          source: "quiz",
          sourceId: `quiz:${lessonTitle}:${question.id}`,
        });
      });
    } catch {
      // Keep quiz scoring independent of Mistake Bank storage.
    }
  };

  const handleReset = () => {
    setSelectedAnswers({});
    setSubmitted(false);
    goToItem(0);
  };

  const score = calculateScore();
  const allAnswered = Object.keys(selectedAnswers).length === questions.length;

  return (
    <div className="space-y-8">
      <header id="quiz-header" className="relative border-b border-slate-200/80 pb-6 mb-6 scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-sans text-3xl sm:text-4xl lg:text-[40px] font-extrabold text-[#0F172A] tracking-tight leading-[1.2]">
              {lessonTitle}
            </h1>
            <p className="mt-3 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl font-normal">
              Answer 3 quick conceptual questions to verify your mastery of this lesson.
            </p>

            <div className="reader-byline mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-500 font-medium">
              <span className="inline-flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[15px] text-slate-400">timer</span>
                <span>3 min quiz</span>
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
                <span>Quiz Discussion</span>
              </a>
            </div>
          </div>

          {submitted ? (
            <div className="flex items-center gap-3 shrink-0">
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                  Score
                </span>
                <span className="text-sm font-bold text-[#0F172A]">
                  {score} / {questions.length}
                </span>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-all shadow-2xs cursor-pointer"
              >
                <span className="material-symbols-outlined text-[14px]">refresh</span>
                <span>Reset</span>
              </button>
            </div>
          ) : null}
        </div>
      </header>

      {/* Stepper Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
          {questions.map((q, idx) => {
            const isCurrent = idx === activeIndex;
            const isAnswered = selectedAnswers[q.id] !== undefined;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => goToItem(idx)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shrink-0 ${
                  isCurrent
                    ? "bg-[#0F172A] text-white shadow-2xs font-bold border border-[#0F172A]"
                    : isAnswered
                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200/80 hover:bg-emerald-100"
                    : "bg-slate-50 text-slate-700 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/60"
                }`}
              >
                <span className={`material-symbols-outlined text-[14px] ${isCurrent ? "text-[#00D2B4]" : isAnswered ? "text-emerald-600 font-bold" : ""}`}>
                  {isAnswered ? "check_circle" : "quiz"}
                </span>
                <span>Question 0{idx + 1}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => goToItem(questions.length)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shrink-0 ${
              isScorecardView
                ? "bg-blue-600 text-white shadow-2xs font-bold"
                : submitted
                ? "bg-emerald-50 text-emerald-900 border border-emerald-200 hover:bg-emerald-100"
                : "bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200/60"
            }`}
          >
            <span className="material-symbols-outlined text-[14px]">
              {submitted ? "verified" : "grade"}
            </span>
            <span>Scorecard</span>
          </button>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 ml-auto">
          <span className="text-xs font-medium text-slate-500">
            {isScorecardView ? "Results" : `Question ${activeIndex + 1} of ${questions.length}`}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={!hasPrev && !isScorecardView}
              onClick={() => goToItem(isScorecardView ? questions.length - 1 : activeIndex - 1)}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              aria-label="Previous question"
            >
              <span className="material-symbols-outlined text-[16px]">chevron_left</span>
            </button>
            <button
              type="button"
              disabled={isScorecardView}
              onClick={() => goToItem(activeIndex + 1)}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              aria-label="Next question"
            >
              <span className="material-symbols-outlined text-[16px]">chevron_right</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Single Card Viewport */}
      {!isScorecardView ? (
        <div
          id={currentQuestion.id}
          className="rounded-xl border border-slate-200 bg-white shadow-2xs overflow-hidden"
        >
          <div className="border-b border-slate-100 bg-slate-50/70 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4 mb-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Question 0{activeIndex + 1} of {questions.length}
              </span>
              <span className="text-xs font-semibold text-slate-400 font-mono">
                {currentQuestion.id.toUpperCase()}
              </span>
            </div>
            <h3 className="font-sans text-xl sm:text-2xl font-bold text-[#0F172A]">
              {currentQuestion.title}
            </h3>
            <p className="mt-2 text-sm sm:text-base text-slate-700 leading-relaxed font-medium">
              {currentQuestion.question}
            </p>
          </div>

          <div className="p-5 sm:p-6 space-y-3">
            {currentQuestion.options.map((opt, optIdx) => {
              const selected = selectedAnswers[currentQuestion.id];
              const isSelected = selected === optIdx;
              const isCorrect = selected === currentQuestion.correctIndex;
              let style =
                "border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100 hover:border-slate-300";

              if (submitted) {
                if (optIdx === currentQuestion.correctIndex) {
                  style = "border-emerald-400 bg-emerald-50 text-emerald-950 font-semibold";
                } else if (isSelected && !isCorrect) {
                  style = "border-red-400 bg-red-50 text-red-950";
                } else {
                  style = "border-slate-100 bg-white text-slate-400 opacity-60";
                }
              } else if (isSelected) {
                style = "border-[#0F172A] bg-slate-100/90 text-[#0F172A] font-semibold shadow-2xs";
              }

              return (
                <button
                  key={optIdx}
                  type="button"
                  disabled={submitted}
                  onClick={() => handleSelect(currentQuestion.id, optIdx)}
                  className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-left text-xs sm:text-sm transition-all ${style}`}
                >
                  <span>{opt}</span>
                  {submitted && optIdx === currentQuestion.correctIndex ? (
                    <span className="material-symbols-outlined text-[20px] text-emerald-600 shrink-0 ml-2">
                      check_circle
                    </span>
                  ) : null}
                  {submitted && isSelected && !isCorrect ? (
                    <span className="material-symbols-outlined text-[20px] text-red-500 shrink-0 ml-2">
                      cancel
                    </span>
                  ) : null}
                </button>
              );
            })}

            {submitted ? (
              <div className="mt-4 rounded-xl bg-slate-50 border border-slate-200/80 p-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <span className="font-bold text-[#0F172A]">Explanation: </span>
                {currentQuestion.explanation}
              </div>
            ) : null}
          </div>

          {/* Bottom Card Navigation */}
          <div className="flex items-center justify-between p-4 sm:p-5 border-t border-slate-100 bg-slate-50/40">
            <button
              type="button"
              disabled={!hasPrev}
              onClick={() => goToItem(activeIndex - 1)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:border-slate-300 transition-all shadow-2xs disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              <span>Previous Question</span>
            </button>

            {hasNext ? (
              <button
                type="button"
                onClick={() => goToItem(activeIndex + 1)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-bold text-white hover:bg-[#1E293B] transition-all shadow-2xs cursor-pointer"
              >
                <span>Next Question</span>
                <span className="material-symbols-outlined text-[16px] text-[#00D2B4]">arrow_forward</span>
              </button>
            ) : !submitted ? (
              <button
                type="button"
                disabled={!allAnswered}
                onClick={handleSubmit}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-5 py-2 text-xs font-bold text-white hover:bg-[#1E293B] transition-all shadow-2xs disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <span>Submit Quiz</span>
                <span className="material-symbols-outlined text-[16px] text-[#00D2B4]">check</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => goToItem(questions.length)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-bold text-white hover:bg-[#1E293B] transition-all shadow-2xs cursor-pointer"
              >
                <span>View Scorecard</span>
                <span className="material-symbols-outlined text-[16px] text-[#00D2B4]">arrow_forward</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Scorecard Screen */
        <div id="quiz-actions" className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xs space-y-6 text-center">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-[#00D2B4] mb-2">
            <span className="material-symbols-outlined text-3xl">
              {score === questions.length ? "emoji_events" : "verified"}
            </span>
          </div>

          <div>
            <h3 className="font-sans text-2xl sm:text-3xl font-bold text-[#0F172A]">
              {submitted ? "Quiz Completed!" : "Ready to Submit?"}
            </h3>
            <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
              {submitted
                ? `You scored ${score} out of ${questions.length} questions correctly.`
                : allAnswered
                ? "You have answered all questions. Submit to grade your performance!"
                : `You have answered ${Object.keys(selectedAnswers).length} of ${questions.length} questions.`}
            </p>
          </div>

          {submitted ? (
            <div className="max-w-xs mx-auto rounded-xl border border-slate-200 bg-slate-50 p-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                Final Grade
              </span>
              <span className="text-3xl font-bold text-[#0F172A] mt-1 block">
                {Math.round((score / questions.length) * 100)}%
              </span>
              <span className="text-xs text-slate-600 mt-1 block">
                {score} / {questions.length} correct
              </span>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
            <button
              type="button"
              onClick={() => goToItem(0)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-all shadow-2xs cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              <span>Review Questions</span>
            </button>

            {!submitted ? (
              <button
                type="button"
                disabled={!allAnswered}
                onClick={handleSubmit}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-6 py-2 text-xs font-bold text-white hover:bg-[#1E293B] transition-all shadow-2xs disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <span>Submit & View Results</span>
                <span className="material-symbols-outlined text-[16px] text-[#00D2B4]">check</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] px-5 py-2 text-xs font-bold text-white hover:bg-[#1E293B] transition-all shadow-2xs cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">refresh</span>
                <span>Retake Quiz</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
