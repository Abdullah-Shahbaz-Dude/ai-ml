"use client";

import { TutorSignInActions } from "@/components/tutor/TutorSignInActions";

type TutorSignInCardProps = {
  redirectPath: string;
  onBeforeSignIn: () => void;
  onAskAnother?: () => void;
  compact?: boolean;
};

export function TutorSignInCard({
  redirectPath,
  onBeforeSignIn,
  onAskAnother,
  compact = false,
}: TutorSignInCardProps) {
  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-white shadow-sm ${
        compact ? "p-3.5" : "p-5"
      }`}
    >
      <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F766E]">
        Free questions used
      </p>
      <h2
        className={`mt-1 font-extrabold tracking-tight text-[#0F172A] ${
          compact ? "text-sm" : "text-lg"
        }`}
      >
        Sign in free to save your solutions and unlock more daily questions
      </h2>
      <p className={`mt-1.5 text-slate-600 ${compact ? "text-xs" : "text-sm"}`}>
        Your last answer stays above so you can read, scroll, and copy it. Create a free
        account to keep this conversation and continue learning.
      </p>
      <div className="mt-3">
        <TutorSignInActions
          redirectPath={redirectPath}
          onBeforeSignIn={onBeforeSignIn}
          compact={compact}
        />
      </div>
      {onAskAnother && (
        <button
          type="button"
          onClick={onAskAnother}
          className={`mt-3 w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-left text-slate-500 transition hover:border-[#00D2B4] hover:text-slate-700 cursor-pointer ${
            compact ? "text-xs" : "text-sm"
          }`}
        >
          Ask another question...
        </button>
      )}
    </div>
  );
}
