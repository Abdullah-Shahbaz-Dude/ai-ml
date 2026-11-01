"use client";

import React from "react";

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalItems?: number;
  pageSize?: number;
  itemName?: string;
  className?: string;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  totalItems,
  pageSize,
  itemName = "items",
  className = "",
}: PaginationProps) {
  if (totalPages <= 1 && !totalItems) {
    return null;
  }

  // Calculate start and end indices for display
  const startIdx = pageSize ? (currentPage - 1) * pageSize + 1 : undefined;
  const endIdx =
    pageSize && totalItems
      ? Math.min(currentPage * pageSize, totalItems)
      : pageSize
        ? currentPage * pageSize
        : undefined;

  // Generate pagination range with ellipses
  const getPageNumbers = (): (number | "...")[] => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const pages: (number | "...")[] = [];
    pages.push(1);

    if (currentPage > 3) {
      pages.push("...");
    }

    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    if (currentPage < totalPages - 2) {
      pages.push("...");
    }

    pages.push(totalPages);
    return pages;
  };

  const pages = getPageNumbers();

  return (
    <nav
      aria-label="Pagination Navigation"
      className={`flex flex-col sm:flex-row items-center justify-between gap-4 py-4 px-1 ${className}`}
    >
      {/* Results Count Summary */}
      {totalItems !== undefined && (
        <div className="text-xs font-mono text-slate-500 dark:text-slate-400 order-2 sm:order-1">
          Showing{" "}
          <span className="font-bold text-[#0F172A] dark:text-white">
            {startIdx}–{endIdx}
          </span>{" "}
          of <span className="font-bold text-[#0F172A] dark:text-white">{totalItems}</span>{" "}
          {itemName}
        </div>
      )}

      {/* Page Navigation Controls */}
      {totalPages > 1 && (
        <div className="flex items-center gap-1.5 order-1 sm:order-2">
          {/* Previous Button */}
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => onPageChange(currentPage - 1)}
            aria-label="Previous page"
            className={`inline-flex items-center justify-center gap-1 h-9 px-3 rounded-xl border text-xs font-semibold transition cursor-pointer ${
              currentPage <= 1
                ? "border-slate-200/60 bg-slate-50 text-slate-300 dark:border-[#1F1F1F] dark:bg-[#0A0A0A] dark:text-slate-600 cursor-not-allowed"
                : "border-slate-200/90 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300 dark:border-[#1F1F1F] dark:bg-[#0D0D0D] dark:text-slate-300 dark:hover:bg-[#161616] dark:hover:text-white shadow-2xs"
            }`}
          >
            <span>←</span>
            <span className="hidden sm:inline">Prev</span>
          </button>

          {/* Numbered Page Buttons */}
          <div className="flex items-center gap-1">
            {pages.map((p, idx) => {
              if (p === "...") {
                return (
                  <span
                    key={`ellipsis-${idx}`}
                    className="flex h-9 w-8 items-center justify-center font-mono text-xs text-slate-400 dark:text-slate-600 select-none"
                  >
                    …
                  </span>
                );
              }

              const isCurrent = p === currentPage;
              return (
                <button
                  key={`page-${p}`}
                  type="button"
                  aria-current={isCurrent ? "page" : undefined}
                  aria-label={`Page ${p}`}
                  onClick={() => onPageChange(p)}
                  className={`flex h-9 min-w-9 items-center justify-center rounded-xl px-2.5 font-mono text-xs font-bold transition cursor-pointer ${
                    isCurrent
                      ? "bg-[#0F172A] text-white shadow-xs border border-[#0F172A] dark:bg-[#161616] dark:border-[#00D2B4]/60 dark:text-[#00D2B4]"
                      : "border border-slate-200/80 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300 dark:border-[#1F1F1F] dark:bg-[#0D0D0D] dark:text-slate-400 dark:hover:bg-[#161616] dark:hover:text-white"
                  }`}
                >
                  {p}
                </button>
              );
            })}
          </div>

          {/* Next Button */}
          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => onPageChange(currentPage + 1)}
            aria-label="Next page"
            className={`inline-flex items-center justify-center gap-1 h-9 px-3 rounded-xl border text-xs font-semibold transition cursor-pointer ${
              currentPage >= totalPages
                ? "border-slate-200/60 bg-slate-50 text-slate-300 dark:border-[#1F1F1F] dark:bg-[#0A0A0A] dark:text-slate-600 cursor-not-allowed"
                : "border-slate-200/90 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300 dark:border-[#1F1F1F] dark:bg-[#0D0D0D] dark:text-slate-300 dark:hover:bg-[#161616] dark:hover:text-white shadow-2xs"
            }`}
          >
            <span className="hidden sm:inline">Next</span>
            <span>→</span>
          </button>
        </div>
      )}
    </nav>
  );
}
