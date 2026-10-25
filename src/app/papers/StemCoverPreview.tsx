"use client";

import React from "react";
import { StemTextbook } from "@/lib/content/papersData";

interface StemCoverPreviewProps {
  textbook: StemTextbook;
  size?: "sm" | "md" | "lg";
}

export function StemCoverPreview({ textbook, size = "md" }: StemCoverPreviewProps) {
  const sizeClasses = {
    sm: "w-24 h-36 text-[9px]",
    md: "w-28 sm:w-32 h-40 sm:h-48 text-[10px]",
    lg: "w-36 sm:w-44 h-52 sm:h-64 text-xs",
  }[size];

  // Subject-specific visual themes matching official Pakistani board textbook palettes
  const subjectThemes: Record<
    string,
    {
      gradient: string;
      accent: string;
      badgeText: string;
      sealText: string;
      pattern: string;
    }
  > = {
    Physics: {
      gradient: "from-slate-950 via-blue-950 to-indigo-950",
      accent: "text-sky-300",
      badgeText: "PHYSICAL SCIENCES",
      sealText: "PUNJAB & FEDERAL BOARD",
      pattern: "radial-gradient(circle at 70% 30%, rgba(56, 189, 248, 0.25) 0%, transparent 60%)",
    },
    Mathematics: {
      gradient: "from-stone-950 via-emerald-950 to-teal-950",
      accent: "text-emerald-300",
      badgeText: "PURE & APPLIED MATH",
      sealText: "NATIONAL CURRICULUM",
      pattern: "radial-gradient(circle at 30% 70%, rgba(52, 211, 153, 0.2) 0%, transparent 60%)",
    },
    "Computer Science": {
      gradient: "from-slate-950 via-teal-950 to-cyan-950",
      accent: "text-teal-300",
      badgeText: "COMPUTING & SYSTEMS",
      sealText: "OFFICIAL TEXTBOOK",
      pattern: "radial-gradient(circle at 50% 40%, rgba(20, 184, 166, 0.25) 0%, transparent 60%)",
    },
    Chemistry: {
      gradient: "from-stone-950 via-amber-950 to-orange-950",
      accent: "text-amber-300",
      badgeText: "CHEMICAL SCIENCES",
      sealText: "BOARD CURRICULUM",
      pattern: "radial-gradient(circle at 50% 60%, rgba(245, 158, 11, 0.2) 0%, transparent 60%)",
    },
  };

  const theme = subjectThemes[textbook.subject] || {
    gradient: "from-slate-900 to-slate-950",
    accent: "text-teal-300",
    badgeText: "STEM CURRICULUM",
    sealText: "BOARD TEXTBOOK",
    pattern: "none",
  };

  return (
    <div
      className={`relative shrink-0 select-none rounded-r-md rounded-l-xs overflow-hidden bg-gradient-to-br ${theme.gradient} shadow-md group-hover:shadow-xl group-hover:-translate-y-1 transition-all duration-300 border-t border-r border-b border-white/10 ${sizeClasses}`}
      style={{ backgroundImage: theme.pattern }}
      title={`${textbook.title} (${textbook.board})`}
    >
      {/* 3D Physical Book Spine Lighting */}
      <div className="absolute inset-y-0 left-0 w-2.5 bg-gradient-to-r from-black/60 via-white/15 to-transparent z-10 pointer-events-none" />
      <div className="absolute inset-y-0 left-2.5 w-[1px] bg-black/40 z-10 pointer-events-none" />
      {/* Gloss Sheen */}
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/15 pointer-events-none z-10" />

      {/* Book Cover Content */}
      <div className="relative z-20 h-full flex flex-col justify-between p-2.5 sm:p-3 text-white pl-4">
        {/* Top Header & Official Board Seal */}
        <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
          <span className="font-mono text-[7px] uppercase tracking-wider text-slate-400 font-bold truncate max-w-[70px]">
            {theme.sealText}
          </span>
          <span className="font-mono text-[8px] font-bold text-[#00D2B4]">
            {textbook.grade}
          </span>
        </div>

        {/* Center Title & Subject */}
        <div className="my-auto py-1">
          <div className="text-[7px] font-mono tracking-widest uppercase font-bold text-slate-400 mb-0.5">
            {theme.badgeText}
          </div>
          <h4 className="font-serif font-black tracking-tight leading-tight text-white line-clamp-3 text-xs sm:text-sm">
            {textbook.subject}
          </h4>
          <p className={`mt-1 font-sans text-[8px] sm:text-[9px] font-medium leading-tight ${theme.accent} line-clamp-1`}>
            Class {textbook.grade}
          </p>
        </div>

        {/* Bottom Spine Bar */}
        <div className="pt-1.5 border-t border-white/10 flex items-center justify-between text-[7px] font-mono text-slate-400">
          <span>{textbook.chaptersCount} UNITS</span>
          <span className="text-white font-bold">PCTB/NBF</span>
        </div>
      </div>
    </div>
  );
}
