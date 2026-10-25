"use client";

import { useEffect, useId, useState } from "react";

type Props = {
  chart: string;
};

let mermaidReady: Promise<typeof import("mermaid").default> | null = null;

function loadMermaid() {
  if (!mermaidReady) {
    mermaidReady = import("mermaid").then((mod) => {
      mod.default.initialize({
        startOnLoad: false,
        theme: "neutral",
        securityLevel: "loose",
        fontFamily: "inherit",
      });
      return mod.default;
    });
  }
  return mermaidReady;
}

export default function MermaidDiagram({ chart }: Props) {
  const reactId = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [svg, setSvg] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const source = chart.trim();
    if (!source) return;

    loadMermaid()
      .then((mermaid) => mermaid.render(`mermaid-${reactId}`, source))
      .then(({ svg: rendered }) => {
        if (!cancelled) {
          setError(null);
          setSvg(rendered);
          if (typeof document !== "undefined") {
            document.querySelectorAll('div[id^="dmermaid"]').forEach((el) => el.remove());
          }
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setSvg("");
          setError(err instanceof Error ? err.message : "Could not render diagram");
          if (typeof document !== "undefined") {
            document.querySelectorAll('div[id^="dmermaid"]').forEach((el) => el.remove());
          }
        }
      });

    return () => {
      cancelled = true;
      if (typeof document !== "undefined") {
        document.querySelectorAll('div[id^="dmermaid"]').forEach((el) => el.remove());
      }
    };
  }, [chart, reactId]);

  if (error) {
    return (
      <div className="not-prose my-8 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800">
        {error}
      </div>
    );
  }

  if (!svg) {
    return (
      <div className="not-prose my-8 h-40 animate-pulse rounded-2xl border border-slate-200 bg-slate-50" />
    );
  }

  return (
    <div
      className="not-prose mermaid-diagram my-8 overflow-x-auto rounded-2xl border border-slate-200 bg-white px-6 py-6 shadow-[0_10px_24px_rgba(15,23,42,0.06)] [&_svg]:mx-auto [&_svg]:max-w-full"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
