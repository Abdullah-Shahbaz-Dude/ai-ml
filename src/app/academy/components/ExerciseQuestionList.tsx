"use client";

import { memo, useEffect } from "react";
import AcademyLessonMarkdownClient from "@/app/academy/components/AcademyLessonMarkdownClient";
import { isNationalBoardReader } from "@/lib/content/academicReader";
import { renderMathLabel } from "@/lib/renderMathLabel";
import type {
  ExerciseQuestion,
  ExerciseQuestionPart,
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

function cleanInlineLabel(raw: string): string {
  return raw
    .replace(/\r?\n+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const ExerciseQuestionList = memo(function ExerciseQuestionList({
  questions, grade, subject, module,
}: Props) {
  const academic = isNationalBoardReader(grade, subject, module);
  // Sync with window.location.hash on mount or hash change to scroll to target
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (!hash) return;
      const el = document.getElementById(hash);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };

    handleHash();
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, [questions]);

  return (
    <div className="space-y-4">
      {questions.map((q) => {
        const parts = q.parts ?? [];
        const hasRealTheory =
          !!q.theoryMarkdown && !/content coming soon/i.test(q.theoryMarkdown);

        if (parts.length > 0) {
          return (
            <div
              key={`question-${q.number}`}
              id={`question-${q.number}`}
              className="scroll-mt-24 space-y-2.5"
            >
              <div className="text-[0.95rem] font-semibold text-[#373a3c] dark:text-white leading-snug pt-2">
                <span className="font-bold mr-1.5">Q{q.number}.</span>
                <span>{renderMathLabel(cleanInlineLabel(q.statement))}</span>
              </div>

              {hasRealTheory && q.theoryMarkdown ? (
                <div className="rounded-[0.375rem] border border-[#e1e1e2] border-l-[5px] border-l-[#2780e3] bg-[#e9f2fc]/40 dark:bg-sky-950/20 px-3.5 py-2 text-[0.9rem] text-[#373a3c] dark:text-neutral-200">
                  <AcademyLessonMarkdownClient variant={academic ? "academic" : "classic"} markdown={q.theoryMarkdown} />
                </div>
              ) : null}

              <div className="space-y-2.5">
                {parts.map((part) => (
                  <details
                    key={`q-${q.number}-p-${part.label}`}
                    id={`question-${q.number}-part-${part.label}`}
                    className="scroll-mt-24 my-2.5 rounded-[0.375rem] border border-[#e1e1e2] dark:border-neutral-800 border-l-[5px] border-l-[#3fb618] dark:border-l-[#3fb618] bg-white dark:bg-[#16181c] overflow-hidden group"
                  >
                    <summary className="flex items-center justify-between cursor-pointer list-none [&::-webkit-details-marker]:hidden select-none px-3 py-1.5 text-[0.9rem] font-semibold opacity-90 bg-[#ecf8e8] dark:bg-emerald-950/50 text-[#373a3c] dark:text-emerald-100 hover:opacity-100 transition-opacity">
                      <div className="flex items-center gap-2 min-w-0 pr-2">
                        <span className="material-symbols-outlined text-[18px] shrink-0 text-[#38a416] dark:text-emerald-400">
                          check_circle
                        </span>
                        <span className="font-semibold leading-snug">
                          {renderMathLabel(
                            `Q${q.number} (${part.label}): ${cleanInlineLabel(part.text)}`,
                          )}
                        </span>
                      </div>
                      <span className="material-symbols-outlined text-[#373a3c]/70 dark:text-neutral-400 text-[18px] group-open:rotate-180 transition-transform duration-200 shrink-0">
                        expand_more
                      </span>
                    </summary>
                    <div className="px-3.5 py-2.5 text-[0.9rem] leading-[1.55] text-[#373a3c] dark:text-slate-200 [&>:first-child]:mt-0 [&>:last-child]:mb-0 bg-white dark:bg-transparent">
                      {part.solutionMarkdown ? (
                        <AcademyLessonMarkdownClient variant={academic ? "academic" : "classic"} markdown={part.solutionMarkdown} />
                      ) : (
                        <div className="text-slate-500 dark:text-neutral-400 italic text-sm">
                          Detailed working steps are available in the solution reference.
                        </div>
                      )}
                    </div>
                  </details>
                ))}
              </div>
            </div>
          );
        }

        return (
          <details
            key={`question-${q.number}`}
            id={`question-${q.number}`}
            className="scroll-mt-24 my-3 rounded-[0.375rem] border border-[#e1e1e2] dark:border-neutral-800 border-l-[5px] border-l-[#3fb618] dark:border-l-[#3fb618] bg-white dark:bg-[#16181c] overflow-hidden group"
          >
            <summary className="flex items-center justify-between cursor-pointer list-none [&::-webkit-details-marker]:hidden select-none px-3 py-1.5 text-[0.9rem] font-semibold opacity-90 bg-[#ecf8e8] dark:bg-emerald-950/50 text-[#373a3c] dark:text-emerald-100 hover:opacity-100 transition-opacity">
              <div className="flex items-center gap-2 min-w-0 pr-2">
                <span className="material-symbols-outlined text-[18px] shrink-0 text-[#38a416] dark:text-emerald-400">
                  check_circle
                </span>
                <span className="font-semibold leading-snug">
                  {renderMathLabel(
                    `Q${q.number}: ${cleanInlineLabel(q.statement)}`,
                  )}
                </span>
              </div>
              <span className="material-symbols-outlined text-[#373a3c]/70 dark:text-neutral-400 text-[18px] group-open:rotate-180 transition-transform duration-200 shrink-0">
                expand_more
              </span>
            </summary>
            <div className="px-3.5 py-2.5 text-[0.9rem] leading-[1.55] text-[#373a3c] dark:text-slate-200 [&>:first-child]:mt-0 [&>:last-child]:mb-0 bg-white dark:bg-transparent">
              {q.solutionMarkdown ? (
                <AcademyLessonMarkdownClient variant={academic ? "academic" : "classic"} markdown={q.solutionMarkdown} />
              ) : (
                <div className="text-slate-500 dark:text-neutral-400 italic text-sm">
                  Detailed working steps are available in the solution reference.
                </div>
              )}
            </div>
          </details>
        );
      })}
    </div>
  );
});

export default ExerciseQuestionList;
