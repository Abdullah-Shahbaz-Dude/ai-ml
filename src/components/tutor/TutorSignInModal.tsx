"use client";

import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import { TutorSignInActions } from "@/components/tutor/TutorSignInActions";

type TutorSignInModalProps = {
  open: boolean;
  redirectPath: string;
  onBeforeSignIn: () => void;
  onClose: () => void;
};

export function TutorSignInModal({
  open,
  redirectPath,
  onBeforeSignIn,
  onClose,
}: TutorSignInModalProps) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    previouslyFocused.current = document.activeElement as HTMLElement | null;
    const dialog = dialogRef.current;
    const focusable = dialog?.querySelector<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    );
    focusable?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !dialog) return;

      const nodes = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((node) => !node.hasAttribute("disabled"));
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = originalOverflow;
      previouslyFocused.current?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center p-4 sm:items-center">
      <button
        type="button"
        className="absolute inset-0 bg-slate-900/45 cursor-pointer"
        aria-label="Close sign-in dialog"
        onClick={onClose}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="relative z-10 w-full max-w-md rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>
        <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#0F766E]">
          Keep learning
        </p>
        <h2 id={titleId} className="mt-1 pr-8 text-xl font-extrabold tracking-tight text-[#0F172A]">
          Sign in free to save your solutions and unlock more daily questions
        </h2>
        <p id={descriptionId} className="mt-2 text-sm leading-relaxed text-slate-600">
          You have used your 3 free questions. Sign in to keep this conversation and
          continue with a daily AI Tutor allowance.
        </p>
        <div className="mt-5">
          <TutorSignInActions
            redirectPath={redirectPath}
            onBeforeSignIn={onBeforeSignIn}
          />
        </div>
      </div>
    </div>
  );
}
