"use client";

import React, { useState, useRef, useEffect } from "react";
import { useTheme, type Theme } from "./ThemeProvider";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, resolvedTheme, setTheme, toggleTheme } = useTheme();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const options: Array<{ id: Theme; label: string; icon: string; desc: string }> = [
    {
      id: "light",
      label: "Light Mode",
      icon: "light_mode",
      desc: "Clean crisp slate",
    },
    {
      id: "dark",
      label: "Night Mode",
      icon: "dark_mode",
      desc: "Grok AI obsidian black",
    },
    {
      id: "system",
      label: "System Sync",
      icon: "desktop_windows",
      desc: "Auto-match OS setting",
    },
  ];

  return (
    <div className={`relative inline-block ${className}`} ref={containerRef}>
      <button
        type="button"
        onClick={() => setDropdownOpen((prev) => !prev)}
        className="inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 hover:border-[#00D2B4] text-[#0F172A] transition-all shadow-2xs hover:shadow-xs active:scale-95 cursor-pointer dark:bg-[#121212] dark:border-[#27272A] dark:text-[#F3F4F6] dark:hover:bg-[#1C1C1C] dark:hover:border-[#00D2B4] group"
        aria-label={`Toggle theme (Current: ${theme})`}
        title={`Theme: ${theme.toUpperCase()} (Click to change)`}
      >
        <span className="material-symbols-outlined text-[19px] transition-transform duration-300 group-hover:scale-110 text-slate-700 dark:text-[#00D2B4]">
          {resolvedTheme === "dark" ? "dark_mode" : "light_mode"}
        </span>
      </button>

      {dropdownOpen && (
        <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl z-50 animate-in fade-in slide-in-from-top-1 duration-150 dark:bg-[#0D0D0D] dark:border-[#262626] dark:shadow-[0_10px_30px_rgba(0,0,0,0.8)]">
          <div className="px-3 py-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 dark:text-neutral-500 border-b border-slate-100 dark:border-[#1F1F1F] mb-1">
            Display Theme
          </div>
          <div className="space-y-0.5">
            {options.map((opt) => {
              const isSelected = theme === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setTheme(opt.id);
                    setDropdownOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs font-bold transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#0F172A] text-white shadow-xs dark:bg-[#1F1F1F] dark:text-[#00D2B4]"
                      : "text-slate-700 hover:bg-slate-100 hover:text-[#0F172A] dark:text-neutral-300 dark:hover:bg-[#161616] dark:hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`material-symbols-outlined text-[17px] ${
                        isSelected
                          ? "text-[#00D2B4]"
                          : "text-slate-500 dark:text-neutral-400"
                      }`}
                    >
                      {opt.icon}
                    </span>
                    <div>
                      <div>{opt.label}</div>
                      <div className="text-[10px] font-normal opacity-70">
                        {opt.desc}
                      </div>
                    </div>
                  </div>
                  {isSelected && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#00D2B4]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export function MobileThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#121212] border border-slate-200/60 dark:border-[#222222]">
      <div className="flex items-center gap-2">
        <span className="material-symbols-outlined text-[18px] text-[#00A890]">
          palette
        </span>
        <span className="text-xs font-bold text-slate-800 dark:text-neutral-200">
          Night Mode
        </span>
      </div>
      <div className="flex items-center gap-1 p-0.5 bg-slate-200/60 dark:bg-[#1E1E1E] rounded-lg border border-slate-200/60 dark:border-[#2A2A2A]">
        {(["light", "dark", "system"] as Theme[]).map((t) => {
          const isSelected = theme === t;
          const icon =
            t === "light"
              ? "light_mode"
              : t === "dark"
                ? "dark_mode"
                : "desktop_windows";
          return (
            <button
              key={t}
              type="button"
              onClick={() => setTheme(t)}
              className={`p-1.5 rounded-md transition-all cursor-pointer ${
                isSelected
                  ? "bg-white text-[#0F172A] shadow-xs dark:bg-black dark:text-[#00D2B4]"
                  : "text-slate-500 hover:text-slate-900 dark:text-neutral-400 dark:hover:text-white"
              }`}
              title={`Switch to ${t}`}
              aria-label={`Switch to ${t}`}
            >
              <span className="material-symbols-outlined text-[16px]">
                {icon}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
