"use client";

import React from "react";
import type { SubtopicSection } from "@/lib/content/academySubtopics";
import type { ReaderTheme } from "./AcademyLessonPageLayout";
import { renderMathLabel } from "@/lib/renderMathLabel";

type Props = {
  subtopics: SubtopicSection[];
  currentIndex: number;
  onSelect: (index: number) => void;
  hasExercises?: boolean;
  exerciseCount?: number;
  onGoToExercises?: () => void;
  theme?: ReaderTheme;
};

export default function SubtopicBottomNav({
  subtopics,
  currentIndex,
  onSelect,
  hasExercises,
  exerciseCount,
  onGoToExercises,
  theme = "paper",
}: Props) {
  if (subtopics.length <= 1) return null;

  const prev = currentIndex > 0 ? subtopics[currentIndex - 1] : null;
  const next =
    currentIndex < subtopics.length - 1 ? subtopics[currentIndex + 1] : null;

  const isSepia = theme === "sepia";
  const isMidnight = theme === "midnight";

  return (
    <div
      className={`mt-14 pt-8 border-t flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between transition-colors ${
        isSepia
          ? "border-[#e5d8be]"
          : isMidnight
            ? "border-slate-800"
            : "border-slate-200"
      }`}
    >
      {/* Previous Subtopic */}
      {prev ? (
        <button
          type="button"
          onClick={() => onSelect(currentIndex - 1)}
          className={`group flex items-center gap-3 text-left p-3 -ml-3 rounded-xl transition-all cursor-pointer ${
            isSepia
              ? "hover:bg-[#eae0cb]/60"
              : isMidnight
                ? "hover:bg-slate-850"
                : "hover:bg-slate-50"
          }`}
        >
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors shadow-2xs ${
              isSepia
                ? "border-[#d8cbb1] bg-[#fbf7ee] text-[#574c43] group-hover:border-[#00D2B4] group-hover:text-[#00D2B4]"
                : isMidnight
                  ? "border-slate-700 bg-slate-800 text-slate-300 group-hover:border-[#00D2B4] group-hover:text-[#00D2B4]"
                  : "border-slate-200 bg-white text-slate-600 group-hover:border-[#00D2B4] group-hover:text-[#00D2B4]"
            }`}
          >
            <span className="material-symbols-outlined text-lg">arrow_back</span>
          </div>
          <div className="min-w-0">
            <div
              className={`text-[10px] uppercase font-bold tracking-widest ${
                isSepia ? "text-[#7a6b5c]" : isMidnight ? "text-slate-400" : "text-slate-400"
              }`}
            >
              Previous Subtopic
            </div>
            <div
              className={`font-semibold text-sm truncate max-w-[220px] ${
                isSepia ? "text-[#292524]" : isMidnight ? "text-slate-200" : "text-slate-800"
              }`}
            >
              {renderMathLabel(prev.shortTitle)}
            </div>
          </div>
        </button>
      ) : (
        <div />
      )}

      {/* Next Subtopic OR Proceed to Exercises */}
      {next ? (
        <button
          type="button"
          onClick={() => onSelect(currentIndex + 1)}
          className={`group flex items-center gap-3 text-right p-3 -mr-3 rounded-xl transition-all cursor-pointer sm:justify-end ml-auto ${
            isSepia
              ? "hover:bg-[#eae0cb]/60"
              : isMidnight
                ? "hover:bg-slate-850"
                : "hover:bg-slate-50"
          }`}
        >
          <div className="min-w-0 text-right">
            <div
              className={`text-[10px] uppercase font-bold tracking-widest ${
                isSepia ? "text-[#7a6b5c]" : isMidnight ? "text-slate-400" : "text-slate-400"
              }`}
            >
              Next Subtopic ({currentIndex + 2} of {subtopics.length})
            </div>
            <div
              className={`font-semibold text-sm transition-colors truncate max-w-[240px] ${
                isSepia
                  ? "text-[#292524] group-hover:text-[#00D2B4]"
                  : isMidnight
                    ? "text-slate-100 group-hover:text-[#00D2B4]"
                    : "text-[#0F172A] group-hover:text-[#00D2B4]"
              }`}
            >
              {renderMathLabel(next.shortTitle)}
            </div>
          </div>
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors shadow-xs ${
              isMidnight
                ? "bg-[#00D2B4] text-slate-950 group-hover:bg-[#00D2B4]/90"
                : "bg-[#0F172A] text-white group-hover:bg-[#00D2B4] group-hover:text-slate-950"
            }`}
          >
            <span className="material-symbols-outlined text-lg">arrow_forward</span>
          </div>
        </button>
      ) : hasExercises && onGoToExercises ? (
        <button
          type="button"
          onClick={onGoToExercises}
          className={`group flex items-center gap-3 text-right p-3 -mr-3 rounded-xl border transition-all cursor-pointer sm:justify-end ml-auto ${
            isMidnight
              ? "bg-emerald-950/30 hover:bg-emerald-950/50 border-emerald-800/60"
              : "bg-emerald-50/70 hover:bg-emerald-50 border-emerald-200/80"
          }`}
        >
          <div className="min-w-0 text-right">
            <div
              className={`text-[10px] uppercase font-bold tracking-widest ${
                isMidnight ? "text-emerald-400" : "text-emerald-600"
              }`}
            >
              Unit Theory Complete!
            </div>
            <div
              className={`font-bold text-sm ${
                isMidnight ? "text-emerald-200" : "text-emerald-900"
              }`}
            >
              Practice Exercises {exerciseCount ? `(${exerciseCount})` : ""}
            </div>
          </div>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white shadow-xs">
            <span className="material-symbols-outlined text-lg">edit_note</span>
          </div>
        </button>
      ) : null}
    </div>
  );
}
