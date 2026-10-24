"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";

type Props = {
  code: string;
  language?: string;
  title?: string;
};

type Token = {
  type:
    | "comment"
    | "string"
    | "keyword"
    | "boolean"
    | "builtin"
    | "number"
    | "decorator"
    | "function"
    | "plain";
  text: string;
};

const PYTHON_TOKEN_REGEX =
  /(#[^\n]*)|("""[\s\S]*?"""|'''[\s\S]*?'''|[rfbRFB]{0,2}"(?:[^"\\]|\\.)*"|[rfbRFB]{0,2}'(?:[^'\\]|\\.)*')|(\b(?:def|class|return|if|elif|else|for|while|try|except|finally|with|as|import|from|in|is|not|and|or|lambda|yield|break|continue|pass|raise|assert|global|nonlocal|async|await)\b)|(\b(?:True|False|None)\b)|(\b(?:print|len|range|type|int|float|str|bool|list|dict|set|tuple|enumerate|zip|map|filter|sum|min|max|sorted|reversed|open|super|isinstance|issubclass|input|abs|round|id|dir|help|any|all)\b)|(\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b)|(@[a-zA-Z_]\w*)|([a-zA-Z_]\w*(?=\s*\())/g;

function tokenizePython(code: string): Token[] {
  const tokens: Token[] = [];
  let match: RegExpExecArray | null;
  let lastIndex = 0;
  PYTHON_TOKEN_REGEX.lastIndex = 0;

  while ((match = PYTHON_TOKEN_REGEX.exec(code)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({
        type: "plain",
        text: code.slice(lastIndex, match.index),
      });
    }

    const [, comment, str, kw, bool, builtin, num, decorator, fnCall] = match;
    if (comment) {
      tokens.push({ type: "comment", text: comment });
    } else if (str) {
      tokens.push({ type: "string", text: str });
    } else if (kw) {
      tokens.push({ type: "keyword", text: kw });
    } else if (bool) {
      tokens.push({ type: "boolean", text: bool });
    } else if (builtin) {
      tokens.push({ type: "builtin", text: builtin });
    } else if (num) {
      tokens.push({ type: "number", text: num });
    } else if (decorator) {
      tokens.push({ type: "decorator", text: decorator });
    } else if (fnCall) {
      tokens.push({ type: "function", text: fnCall });
    }

    lastIndex = PYTHON_TOKEN_REGEX.lastIndex;
  }

  if (lastIndex < code.length) {
    tokens.push({
      type: "plain",
      text: code.slice(lastIndex),
    });
  }

  return tokens;
}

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

  const label = title ?? (language ? language.toUpperCase() : "PYTHON");
  const isPython =
    !language ||
    language.toLowerCase() === "python" ||
    language.toLowerCase() === "py" ||
    label.toLowerCase().includes("python");

  const tokens = useMemo(() => {
    if (!isPython) return null;
    return tokenizePython(code);
  }, [code, isPython]);

  return (
    <div className="not-prose group my-8 overflow-hidden rounded-xl border border-slate-200 reader-bg-surface bg-white shadow-sm transition-all hover:shadow-md">
      <div className="flex items-center justify-between gap-3 border-b border-slate-200 reader-bg-card bg-slate-50/80 px-4 py-2.5">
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
            <button
              type="button"
              onClick={() => {
                if (typeof window !== "undefined") {
                  window.dispatchEvent(
                    new CustomEvent("aiml:run-in-lab", { detail: { code } })
                  );
                }
              }}
              title="Transfer snippet directly into interactive Lab tab"
              className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 font-mono text-[11px] font-semibold text-slate-700 hover:border-slate-300 hover:bg-slate-50 hover:text-[#0F172A] transition-all shadow-2xs cursor-pointer"
            >
              <span className="material-symbols-outlined !text-[13px] leading-none text-[#00D2B4]">
                play_arrow
              </span>
              <span>Run in Lab</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={onCopy}
            aria-label="Copy code"
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-[11px] font-semibold transition-all shadow-2xs ${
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
        <code className="!border-0 !bg-transparent !p-0">
          {tokens ? (
            tokens.map((tok, idx) => (
              <span key={idx} className={`hl-${tok.type}`}>
                {tok.text}
              </span>
            ))
          ) : (
            code
          )}
        </code>
      </pre>
    </div>
  );
}

