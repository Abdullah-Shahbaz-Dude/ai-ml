"use client";

import SimulationIcon from "./SimulationIcon";
import React, { useState } from "react";

interface Props {
  expression?: string;
  title?: string;
  height?: number;
}

export default function DesmosEmbed({
  expression = "y = x^2 - 1",
  title = "Interactive Graphing Calculator",
  height = 420,
}: Props) {
  const [isLoaded, setIsLoaded] = useState(false);

  // Encode the expression or view into Desmos embed URL
  const embedUrl = `https://www.desmos.com/calculator?embed`;

  return (
    <div className="not-prose my-6 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm overflow-hidden">
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E6FAF7] text-[#00A890]">
            <SimulationIcon name="calculate" className="text-lg"/>
          </div>
          <div>
            <h4 className="text-sm font-bold text-[#0F172A]">{title}</h4>
            <p className="text-[11px] text-slate-500 font-mono">
              Suggested rule: {expression}
            </p>
          </div>
        </div>
        <a
          href="https://www.desmos.com/calculator"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-semibold text-[#00A890] hover:underline flex items-center gap-1"
        >
          <span>Open Full Desmos</span>
          <SimulationIcon name="open_in_new" className="text-[14px]"/>
        </a>
      </div>

      <div className="relative w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-50" style={{ height }}>
        {!isLoaded && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-slate-400">
            <SimulationIcon name="progress_activity" className="text-3xl animate-spin text-[#00D2B4]"/>
            <span className="text-xs font-medium">Loading interactive calculator...</span>
          </div>
        )}
        <iframe
          src={embedUrl}
          title={title}
          width="100%"
          height="100%"
          style={{ border: 0 }}
          onLoad={() => setIsLoaded(true)}
          className={`w-full h-full transition-opacity duration-300 ${isLoaded ? "opacity-100" : "opacity-0"}`}
        />
      </div>
    </div>
  );
}
