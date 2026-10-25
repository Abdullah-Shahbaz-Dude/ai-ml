"use client";

import React from "react";
import { SeminalBook } from "@/lib/content/papersData";

interface BookCoverPreviewProps {
  book: SeminalBook;
  size?: "sm" | "md" | "lg";
}

export function BookCoverPreview({ book, size = "md" }: BookCoverPreviewProps) {
  // Dimension tokens
  const sizeClasses = {
    sm: "w-24 h-36 text-[9px]",
    md: "w-28 sm:w-32 h-40 sm:h-48 text-[10px]",
    lg: "w-36 sm:w-44 h-52 sm:h-64 text-xs",
  }[size];

  // Unique visual styling for each seminal book cover to match real editions
  const coverTheme: Record<
    string,
    {
      gradient: string;
      accent: string;
      badgeText: string;
      pattern: string;
      pubBadge: string;
    }
  > = {
    "deep-learning-goodfellow": {
      gradient: "from-slate-900 via-blue-950 to-indigo-950",
      accent: "text-sky-300",
      badgeText: "DEEP LEARNING",
      pattern: "radial-gradient(circle at 50% 40%, rgba(56, 189, 248, 0.25) 0%, transparent 60%)",
      pubBadge: "MIT PRESS",
    },
    "prml-bishop": {
      gradient: "from-stone-900 via-emerald-950 to-teal-950",
      accent: "text-emerald-300",
      badgeText: "PATTERN RECOGNITION",
      pattern: "radial-gradient(circle at 30% 70%, rgba(52, 211, 153, 0.2) 0%, transparent 60%)",
      pubBadge: "SPRINGER",
    },
    "reinforcement-learning-sutton-barto": {
      gradient: "from-stone-900 via-amber-950 to-yellow-950",
      accent: "text-amber-300",
      badgeText: "REINFORCEMENT LEARNING",
      pattern: "radial-gradient(circle at 70% 30%, rgba(251, 191, 36, 0.25) 0%, transparent 60%)",
      pubBadge: "MIT PRESS",
    },
    "designing-data-intensive-applications": {
      gradient: "from-slate-950 via-rose-950 to-red-950",
      accent: "text-rose-300",
      badgeText: "DATA-INTENSIVE APPS",
      pattern: "radial-gradient(circle at 50% 50%, rgba(244, 63, 94, 0.2) 0%, transparent 60%)",
      pubBadge: "O'REILLY",
    },
    "understanding-deep-learning-prince": {
      gradient: "from-slate-950 via-purple-950 to-violet-950",
      accent: "text-purple-300",
      badgeText: "UNDERSTANDING DL",
      pattern: "radial-gradient(circle at 50% 30%, rgba(168, 85, 247, 0.25) 0%, transparent 60%)",
      pubBadge: "MIT PRESS",
    },
    "math-for-machine-learning": {
      gradient: "from-slate-950 via-cyan-950 to-blue-950",
      accent: "text-cyan-300",
      badgeText: "MATH FOR ML",
      pattern: "radial-gradient(circle at 50% 60%, rgba(6, 182, 212, 0.25) 0%, transparent 60%)",
      pubBadge: "CAMBRIDGE",
    },
  };

  const theme = coverTheme[book.id] || {
    gradient: "from-slate-900 to-slate-950",
    accent: "text-teal-300",
    badgeText: "THEORY & PRACTICE",
    pattern: "none",
    pubBadge: "CANON TECH",
  };

  return (
    <div
      className={`relative shrink-0 select-none rounded-r-md rounded-l-xs overflow-hidden bg-gradient-to-br ${theme.gradient} shadow-md group-hover:shadow-xl group-hover:-translate-y-1 transition-all duration-300 border-t border-r border-b border-white/10 ${sizeClasses}`}
      style={{ backgroundImage: theme.pattern }}
      title={`${book.title} by ${book.author}`}
    >
      {/* 3D Physical Spine Lighting Effect */}
      <div className="absolute inset-y-0 left-0 w-2.5 bg-gradient-to-r from-black/60 via-white/15 to-transparent z-10 pointer-events-none" />
      <div className="absolute inset-y-0 left-2.5 w-[1px] bg-black/40 z-10 pointer-events-none" />
      {/* Book Cover Gloss Sheen */}
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/15 pointer-events-none z-10" />

      {/* Book Cover Content */}
      <div className="relative z-20 h-full flex flex-col justify-between p-2.5 sm:p-3 text-white pl-4">
        {/* Top Header & Publisher */}
        <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
          <span className="font-mono text-[8px] uppercase tracking-wider text-slate-400 font-bold">
            {theme.pubBadge}
          </span>
          <span className="font-mono text-[8px] text-slate-400">
            {book.year}
          </span>
        </div>

        {/* Center Title & Graphic Representation */}
        <div className="my-auto py-1">
          <div className="text-[7px] font-mono tracking-widest uppercase font-bold text-slate-400 mb-0.5">
            {theme.badgeText}
          </div>
          <h4 className="font-serif font-black tracking-tight leading-tight text-white line-clamp-3 text-xs sm:text-sm">
            {book.title}
          </h4>
          <p className={`mt-1 font-sans text-[8px] sm:text-[9px] font-medium leading-tight ${theme.accent} line-clamp-1`}>
            {book.author}
          </p>
        </div>

        {/* Bottom Spine Bar */}
        <div className="pt-1.5 border-t border-white/10 flex items-center justify-between text-[7px] font-mono text-slate-400">
          <span>{book.pages} PAGES</span>
          <span className="text-[#00D2B4] font-bold">CANON</span>
        </div>
      </div>
    </div>
  );
}
