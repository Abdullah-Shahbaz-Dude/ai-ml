"use client";

import { useEffect } from "react";
import AcademyLessonMarkdownClient from "./AcademyLessonMarkdownClient";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  markdown: string;
};

export default function AcademyTextbookPanel({
  isOpen,
  onClose,
  title = "Textbook",
  markdown,
}: Props) {
  useEffect(() => {
    if (!isOpen) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Close textbook panel"
        className="absolute inset-0 bg-slate-900/20 backdrop-blur-[1px]"
        onClick={onClose}
      />

      <aside className="relative flex h-full w-full max-w-3xl flex-col border-l border-slate-200 bg-white shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-3">
          <div className="flex items-center gap-2.5">
            <span
              className="material-symbols-outlined text-indigo-700"
              style={{ fontVariationSettings: '"FILL" 1' }}
            >
              book_2
            </span>
            <h2 className="text-sm font-bold uppercase tracking-[0.08em] text-slate-700">
              {title}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close textbook panel"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:bg-slate-100 hover:text-indigo-700"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-8 sm:py-8">
          <article className="prose prose-slate max-w-none break-words prose-base prose-h2:text-2xl prose-h2:leading-tight prose-h3:text-xl">
            <AcademyLessonMarkdownClient markdown={markdown} />
          </article>
        </div>
      </aside>
    </div>
  );
}
