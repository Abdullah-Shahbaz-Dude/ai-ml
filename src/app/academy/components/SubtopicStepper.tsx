"use client";

import React from "react";
import type { SubtopicSection } from "@/lib/content/academySubtopics";
import type { ReaderTheme } from "./AcademyLessonPageLayout";
import { renderMathLabel } from "@/lib/renderMathLabel";

type Props = {
  subtopics: SubtopicSection[];
  currentIndex: number;
  onSelect: (index: number) => void;
  readingMode: "bite-sized" | "continuous";
  onToggleMode: (mode: "bite-sized" | "continuous") => void;
  theme?: ReaderTheme;
};

export default function SubtopicStepper({
  subtopics,
  currentIndex,
  onSelect,
  readingMode,
  onToggleMode,
  theme = "paper",
}: Props) {
  if (subtopics.length <= 1) return null;

  const current = subtopics[currentIndex] ?? subtopics[0];

  const isSepia = theme === "sepia";
  const isMidnight = theme === "midnight";

  return (
    <div
      className={`mb-8 rounded-2xl border p-3 sm:p-4 shadow-xs backdrop-blur-xs transition-all ${
        isSepia
          ? "border-[#e5d8be] bg-[#fbf7ee]/95 text-[#292524]"
          : isMidnight
            ? "border-[#1e293b] bg-[#0b0f19]/95 text-slate-100"
            : "border-slate-200/90 bg-white/95 text-slate-900"
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Left: Subtopic Context & Title */}
        <div className="min-w-0 flex-1">
          <div
            className={`flex items-center gap-2 text-[11px] font-bold tracking-wider uppercase ${
              isSepia ? "text-[#7a6b5c]" : isMidnight ? "text-slate-400" : "text-slate-500"
            }`}
          >
            <span className="flex h-2 w-2 rounded-full bg-[#00D2B4] animate-pulse" />
            <span>
              Subtopic {currentIndex + 1} of {subtopics.length}
            </span>
            <span>•</span>
            <span
              className={`flex items-center gap-1 font-medium lowercase ${
                isSepia ? "text-[#574c43]" : isMidnight ? "text-slate-400" : "text-slate-500"
              }`}
            >
              <span className="material-symbols-outlined text-[13px] text-[#00D2B4]">
                timer
              </span>
              ~{current.readTimeMinutes} min read
            </span>
          </div>

          <h3
            className={`mt-1 truncate text-sm sm:text-base font-bold ${
              isSepia ? "text-[#292524]" : isMidnight ? "text-slate-100" : "text-[#0F172A]"
            }`}
          >
            {renderMathLabel(current.title)}
          </h3>
        </div>

        {/* Right: Reading Mode Toggle Button */}
        <div className="flex items-center gap-1.5 shrink-0 self-start sm:self-auto">
          <button
            type="button"
            onClick={() =>
              onToggleMode(readingMode === "bite-sized" ? "continuous" : "bite-sized")
            }
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
              readingMode === "bite-sized"
                ? isMidnight
                  ? "border-[#00D2B4]/50 bg-[#00D2B4]/15 text-[#00D2B4]"
                  : "border-[#00D2B4]/50 bg-[#00D2B4]/10 text-emerald-800"
                : isSepia
                  ? "border-[#d8cbb1] bg-[#f4ebd9] text-[#574c43] hover:border-[#cbbe9f]"
                  : isMidnight
                    ? "border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:text-[#0F172A]"
            }`}
            title={
              readingMode === "bite-sized"
                ? "Currently in Bite-Sized Focus mode. Click to view continuous full page."
                : "Currently in Continuous scroll mode. Click to view one subtopic at a time."
            }
          >
            <span className="material-symbols-outlined text-[16px] text-[#00D2B4]">
              {readingMode === "bite-sized" ? "view_day" : "view_agenda"}
            </span>
            <span className="hidden xs:inline">
              {readingMode === "bite-sized" ? "Bite-Sized View" : "Continuous View"}
            </span>
            <span className="xs:hidden">
              {readingMode === "bite-sized" ? "Steps" : "Full"}
            </span>
          </button>
        </div>
      </div>

      {/* Stepper Pills Bar */}
      {readingMode === "bite-sized" ? (
        <div
          className={`mt-3.5 pt-3 border-t flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none ${
            isSepia ? "border-[#e5d8be]" : isMidnight ? "border-slate-800" : "border-slate-100"
          }`}
        >
          {subtopics.map((sec, idx) => {
            const active = idx === currentIndex;
            const completed = idx < currentIndex;
            return (
              <button
                key={`${sec.id}-${idx}`}
                type="button"
                onClick={() => onSelect(idx)}
                className={`group flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-all cursor-pointer shrink-0 ${
                  active
                    ? isMidnight
                      ? "bg-[#00D2B4] text-slate-950 font-bold shadow-2xs"
                      : "bg-[#0F172A] text-white shadow-2xs font-bold"
                    : completed
                      ? isSepia
                        ? "bg-[#eae0cb] text-[#423830]"
                        : isMidnight
                          ? "bg-slate-800/80 text-slate-300"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200/80"
                      : isSepia
                        ? "bg-[#f4ebd9]/60 text-[#7a6b5c] hover:bg-[#eae0cb]"
                        : isMidnight
                          ? "bg-slate-900 text-slate-400 hover:bg-slate-800"
                          : "bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
                title={sec.title}
              >
                {completed ? (
                  <span className="material-symbols-outlined text-[14px] text-emerald-600">
                    check
                  </span>
                ) : (
                  <span
                    className={`font-mono text-[11px] ${
                      active ? "opacity-100" : "opacity-60"
                    }`}
                  >
                    {idx + 1}
                  </span>
                )}
                <span className="max-w-[140px] truncate text-left">
                  {renderMathLabel(sec.shortTitle)}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
