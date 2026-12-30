"use client";

import React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { resolvedTheme, toggleTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 hover:border-[#00D2B4] text-[#0F172A] transition-all shadow-2xs hover:shadow-xs active:scale-95 cursor-pointer dark:bg-[#121212] dark:border-[#27272A] dark:text-[#F3F4F6] dark:hover:bg-[#1C1C1C] dark:hover:border-[#00D2B4] group ${className}`}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Night Mode active (Click for Light Mode)" : "Light Mode active (Click for Night Mode)"}
    >
      {isDark ? <Moon aria-hidden="true" className="h-5 w-5 shrink-0 text-[#00D2B4] transition-transform group-hover:scale-110" /> : <Sun aria-hidden="true" className="h-5 w-5 shrink-0 text-slate-700 transition-transform group-hover:scale-110" />}
    </button>
  );
}

export function MobileThemeToggle() {
  const { resolvedTheme, toggleTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#121212] border border-slate-200/60 dark:border-[#222222] transition-colors hover:bg-slate-100 dark:hover:bg-[#181818] cursor-pointer"
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      <div className="flex items-center gap-2.5">
        <span className="material-symbols-outlined text-[19px] text-[#00A890] dark:text-[#00D2B4]">
          {isDark ? "dark_mode" : "light_mode"}
        </span>
        <span className="text-xs font-bold text-slate-800 dark:text-neutral-200">
          {isDark ? "Night Mode" : "Light Mode"}
        </span>
      </div>
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-neutral-400">
        <span>{isDark ? "Night" : "Light"}</span>
        <span className="material-symbols-outlined text-[16px] text-[#00D2B4]">
          swap_horiz
        </span>
      </div>
    </button>
  );
}
