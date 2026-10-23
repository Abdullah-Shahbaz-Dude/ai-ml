"use client";

import Link from "next/link";
import { useCallback, useState } from "react";

type Props = {
  code: string;
  language?: string;
  title?: string;
};

export default function CodeBlock({ code, language, title }: Props) {
  const [copied, setCopied] = useState(false);

  const onCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore
    }
  }, [code]);

  const label = title ?? (language ? language.toUpperCase() : "CODE");
  const isPython =
    language?.toLowerCase() === "python" ||
    language?.toLowerCase() === "py" ||
    label.toLowerCase().includes("python");

  return (
    <div className="not-prose group my-8 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/80 px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex shrink-0 gap-1.5">
            <span className="h-3 w-3 rounded-full bg-red-400/80" />
            <span className="h-3 w-3 rounded-full bg-amber-400/80" />
            <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
          </div>
          <div className="h-4 w-px shrink-0 bg-slate-200" />
          <span className="truncate font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-500">
            {label}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {isPython ? (
            <Link
              href="/practice"
              className="inline-flex shrink-0 items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50/80 px-2 py-1 font-mono text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 hover:border-indigo-300 transition-all"
            >
              <span className="material-symbols-outlined !text-[13px] leading-none text-indigo-600">
                play_arrow
              </span>
              <span>Run Code</span>
            </Link>
          ) : null}

          <button
            type="button"
            onClick={onCopy}
            aria-label="Copy code"
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-[11px] font-semibold transition-all ${
              copied
                ? "border-emerald-200 bg-emerald-50 text-emerald-600"
                : "border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-700"
            }`}
          >
            <span className="material-symbols-outlined !text-[14px] leading-none">
              {copied ? "check" : "content_copy"}
            </span>
            <span>{copied ? "Copied!" : "Copy"}</span>
          </button>
        </div>
      </div>

      <pre className="!m-0 !rounded-none !border-0 !bg-transparent !p-4 !shadow-none overflow-x-auto font-mono text-[13px] leading-relaxed text-slate-800">
        <code className="!border-0 !bg-transparent !p-0">{code}</code>
      </pre>
    </div>
  );
}
