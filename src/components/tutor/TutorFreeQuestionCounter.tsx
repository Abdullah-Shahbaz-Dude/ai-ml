"use client";

import { formatAnonymousQuestionsLeft } from "@/lib/ai/anonymousLimits";

export function TutorFreeQuestionCounter({ remaining }: { remaining: number }) {
  return (
    <p
      className="px-1 text-[11px] font-medium text-slate-500"
      aria-live="polite"
    >
      {formatAnonymousQuestionsLeft(remaining)}
    </p>
  );
}
