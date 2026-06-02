"use client";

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
      window.setTimeout(() => setCopied(false), 1200);
    } catch {
      // ignore
    }
  }, [code]);

  const label = title ?? (language ? language.toUpperCase() : "CODE");

  return (
    <div className="not-prose my-8 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-[0_10px_24px_rgba(15,23,42,0.06)]">
      <div className="flex items-center justify-between gap-4 border-b border-slate-200 bg-transparent px-4 py-2">
        <div className="min-w-0 truncate font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-500">
          {label}
        </div>
        <button
          type="button"
          onClick={onCopy}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition-colors hover:bg-slate-50"
          aria-label="Copy code"
        >
          <span className="material-symbols-outlined text-[16px]">
            content_copy
          </span>
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <pre className="!m-0 !rounded-none !border-0 !bg-transparent !shadow-none overflow-x-auto px-5 py-4 font-mono text-[13px] leading-relaxed text-slate-900">
        <code className="!bg-transparent p-0">{code}</code>
      </pre>
    </div>
  );
}
