"use client";

import React, { useState } from "react";

export type RealBookLayoutMode = "side" | "popup";

type RealBookScanPanelProps = {
  pdfUrl?: string | null;
  scanImages?: string[];
  folderHint?: string;
  layout: RealBookLayoutMode;
  onChangeLayout: (layout: RealBookLayoutMode) => void;
  onClose: () => void;
  isDark?: boolean;
  onHeaderPointerDown?: (e: React.PointerEvent<HTMLDivElement>) => void;
  isInteracting?: boolean;
};

export default function RealBookScanPanel({
  pdfUrl,
  scanImages = [],
  folderHint,
  layout,
  onChangeLayout,
  onClose,
  isDark = false,
  onHeaderPointerDown,
  isInteracting = false,
}: RealBookScanPanelProps) {
  const [pageIdx, setPageIdx] = useState(0);
  const [zoom, setZoom] = useState(100);
  const [viewKind, setViewKind] = useState<"auto" | "pdf" | "images">("auto");

  const effectivePdf = pdfUrl || null;
  const effectiveImages = scanImages;

  const hasPdf = Boolean(effectivePdf);
  const hasImages = effectiveImages.length > 0;
  const showPdf =
    viewKind === "pdf"
      ? hasPdf
      : viewKind === "images"
        ? false
        : hasPdf || !hasImages;

  const safeIdx = Math.min(pageIdx, Math.max(0, effectiveImages.length - 1));
  const pdfPageNum = effectivePdf?.match(/#page=(\d+)/)?.[1] ?? null;

  return (
    <div
      className={`flex flex-col h-full min-h-0 w-full overflow-hidden ${
        isDark ? "bg-[#0b0f19] text-slate-100" : "bg-[#f8fafc] text-slate-900"
      }`}
    >
      {/* Toolbar (drag handle in Pop-Up mode) */}
      <div
        onPointerDown={(e) => {
          if (
            onHeaderPointerDown &&
            !(e.target as HTMLElement).closest("button")
          ) {
            onHeaderPointerDown(e);
          }
        }}
        className={`flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b shrink-0 ${
          onHeaderPointerDown ? "cursor-move select-none" : ""
        } ${
          isDark
            ? "bg-[#111827] border-neutral-800"
            : "bg-white border-slate-200"
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {onHeaderPointerDown ? (
            <span
              className="material-symbols-outlined text-[15px] text-slate-400"
              title="Drag window"
            >
              drag_indicator
            </span>
          ) : null}
          <span className="material-symbols-outlined text-[17px] text-[#00A890]">
            document_scanner
          </span>
          <span className="text-xs font-bold uppercase tracking-wider truncate">
            Real Book Scan
          </span>
          {showPdf && pdfPageNum ? (
            <span className="px-1.5 py-0.5 rounded bg-[#E6FAF7] dark:bg-teal-950/50 text-[#007a69] dark:text-[#00D2B4] text-[10px] font-mono font-bold shrink-0">
              PDF p.{pdfPageNum}
            </span>
          ) : null}
          {hasPdf && hasImages ? (
            <div className="flex items-center rounded-md border border-slate-200 dark:border-neutral-700 overflow-hidden text-[10px] font-semibold">
              <button
                type="button"
                onClick={() => setViewKind("pdf")}
                className={`px-2 py-0.5 cursor-pointer ${
                  showPdf
                    ? "bg-[#0F172A] text-white"
                    : "bg-white dark:bg-neutral-900 text-slate-600 dark:text-slate-300"
                }`}
              >
                PDF
              </button>
              <button
                type="button"
                onClick={() => setViewKind("images")}
                className={`px-2 py-0.5 cursor-pointer ${
                  !showPdf
                    ? "bg-[#0F172A] text-white"
                    : "bg-white dark:bg-neutral-900 text-slate-600 dark:text-slate-300"
                }`}
              >
                Scans ({effectiveImages.length})
              </button>
            </div>
          ) : null}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Layout Switcher: 3-Pane Side-by-Side | Pop-Up Floating Window */}
          <div
            className={`flex items-center rounded-lg p-0.5 border text-[10px] font-semibold ${
              isDark
                ? "bg-neutral-900 border-neutral-800"
                : "bg-slate-100 border-slate-200"
            }`}
            title="Switch Real Book Scan Layout"
          >
            <button
              type="button"
              onClick={() => onChangeLayout("side")}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md cursor-pointer transition-colors ${
                layout === "side"
                  ? "bg-[#0F172A] text-white shadow-2xs"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
              }`}
              title="3-Column Side-by-Side Split"
            >
              <span className="material-symbols-outlined text-[13px]">view_column</span>
              <span className="hidden sm:inline">3-Split</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeLayout("popup")}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md cursor-pointer transition-colors ${
                layout === "popup"
                  ? "bg-[#0F172A] text-white shadow-2xs"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
              }`}
              title="Floating Pop-Up Window"
            >
              <span className="material-symbols-outlined text-[13px]">open_in_new</span>
              <span className="hidden sm:inline">Pop-Up</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="h-7 w-7 flex items-center justify-center rounded hover:bg-slate-200/70 dark:hover:bg-neutral-800 text-slate-500 cursor-pointer"
            title="Close Real Book Scan"
          >
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>
      </div>

      {/* Viewer Body */}
      <div className="relative flex-1 min-h-0 flex flex-col overflow-hidden">
        {isInteracting ? (
          <div className="absolute inset-0 z-30 bg-transparent select-none" />
        ) : null}
        {showPdf && effectivePdf ? (
          <iframe
            key={effectivePdf}
            src={effectivePdf}
            title="Original Book PDF Viewer"
            className="w-full h-full flex-1 border-0 bg-white"
          />
        ) : hasImages ? (
          <>
            {/* Image Page & Zoom Controls */}
            <div
              className={`flex items-center justify-between px-3 py-1.5 border-b text-xs shrink-0 ${
                isDark
                  ? "bg-neutral-900 border-neutral-800"
                  : "bg-white/90 border-slate-200"
              }`}
            >
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safeIdx <= 0}
                  onClick={() => setPageIdx((p) => Math.max(0, p - 1))}
                  className="px-2 py-0.5 rounded border border-slate-200 dark:border-neutral-700 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed hover:bg-slate-100"
                >
                  ← Prev
                </button>
                <span className="font-mono text-[11px] font-semibold px-1.5 tabular-nums">
                  Page {safeIdx + 1} / {effectiveImages.length}
                </span>
                <button
                  type="button"
                  disabled={safeIdx >= effectiveImages.length - 1}
                  onClick={() =>
                    setPageIdx((p) => Math.min(effectiveImages.length - 1, p + 1))
                  }
                  className="px-2 py-0.5 rounded border border-slate-200 dark:border-neutral-700 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed hover:bg-slate-100"
                >
                  Next →
                </button>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(50, z - 15))}
                  className="h-6 w-6 rounded border border-slate-200 dark:border-neutral-700 flex items-center justify-center cursor-pointer"
                  title="Zoom out"
                >
                  −
                </button>
                <span className="font-mono text-[11px] w-10 text-center tabular-nums">
                  {zoom}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(250, z + 15))}
                  className="h-6 w-6 rounded border border-slate-200 dark:border-neutral-700 flex items-center justify-center cursor-pointer"
                  title="Zoom in"
                >
                  +
                </button>
                {zoom !== 100 ? (
                  <button
                    type="button"
                    onClick={() => setZoom(100)}
                    className="px-1.5 py-0.5 text-[10px] text-[#2780e3] font-semibold cursor-pointer"
                  >
                    100%
                  </button>
                ) : null}
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-auto p-3 flex items-start justify-center bg-slate-100/70 dark:bg-black/40">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={effectiveImages[safeIdx]}
                alt={`Textbook page ${safeIdx + 1}`}
                style={{ width: `${zoom}%`, maxWidth: "none" }}
                className="rounded shadow-md border border-slate-200 dark:border-neutral-800 object-contain"
              />
            </div>

            {effectiveImages.length > 1 ? (
              <div
                className={`flex items-center gap-1.5 px-3 py-2 border-t overflow-x-auto shrink-0 ${
                  isDark
                    ? "bg-neutral-900 border-neutral-800"
                    : "bg-white border-slate-200"
                }`}
              >
                {effectiveImages.map((src, idx) => (
                  <button
                    key={`${src}-${idx}`}
                    type="button"
                    onClick={() => setPageIdx(idx)}
                    className={`px-2 py-1 rounded text-[11px] font-mono font-semibold shrink-0 cursor-pointer border ${
                      idx === safeIdx
                        ? "bg-[#0F172A] text-white border-[#0F172A]"
                        : "bg-slate-50 dark:bg-neutral-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-neutral-700"
                    }`}
                  >
                    P.{idx + 1}
                  </button>
                ))}
              </div>
            ) : null}
          </>
        ) : (
          /* Clean notice when no book PDF/scans are configured on disk */
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E6FAF7] dark:bg-teal-950/40 text-[#00A890]">
              <span className="material-symbols-outlined text-3xl">
                auto_stories
              </span>
            </div>
            <div className="space-y-1.5 max-w-sm">
              <h4 className="text-sm font-bold">
                Book PDF Not Added Yet
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                No textbook PDF or scanned pages were found for this subject yet.
              </p>
            </div>
            {folderHint ? (
              <div className="rounded-lg border border-dashed border-slate-300 dark:border-neutral-700 bg-white/70 dark:bg-neutral-900/60 px-3 py-2 text-[11px] text-slate-600 dark:text-slate-400 max-w-md">
                Save the textbook PDF at:{" "}
                <code className="font-mono font-semibold text-[#2780e3] break-all">
                  {folderHint}
                </code>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
