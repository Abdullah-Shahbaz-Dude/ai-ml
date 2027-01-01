"use client";

import { useState } from "react";

export default function PiecewiseFunctionSim() {
  const [valX, setValX] = useState<number>(1);

  // Function definition:
  // f(x) = 2x + 1 if x < 0
  // f(x) = x^2 - 1 if x >= 0
  const isBranch1 = valX < 0;
  const resultY = isBranch1 ? 2 * valX + 1 : Math.pow(valX, 2) - 1;
  const resultFormatted = resultY.toFixed(2).replace(/\.00$/, "");

  // Graph dimensions
  const svgW = 320;
  const svgH = 260;
  const cx = svgW / 2;
  const cy = svgH / 2;
  const scale = 25; // 25px per unit

  const toScreenX = (x: number) => cx + x * scale;
  const toScreenY = (y: number) => cy - y * scale;

  // Path 1: 2x + 1 for x in [-4, 0)
  const path1 = `M ${toScreenX(-3.5)} ${toScreenY(2 * -3.5 + 1)} L ${toScreenX(0)} ${toScreenY(1)}`;

  // Path 2: x^2 - 1 for x in [0, 3]
  let path2 = "";
  for (let x = 0; x <= 3; x += 0.1) {
    const y = Math.pow(x, 2) - 1;
    const sx = toScreenX(x);
    const sy = toScreenY(y);
    path2 += path2 === "" ? `M ${sx} ${sy}` : ` L ${sx} ${sy}`;
  }

  const presets = [-2, -1, -0.5, 0, 1, 2];

  return (
    <div className="my-6 not-prose w-full rounded-3xl border-2 border-slate-200/90 bg-white p-5 sm:p-7 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="text-[11px] sm:text-xs font-mono font-bold uppercase tracking-wider text-[#00A890]">
            Interactive Split Domain • Piecewise Function
          </div>
          <h3 className="text-lg sm:text-2xl font-bold text-[#0F172A] mt-0.5">
            Piecewise Rule Evaluator
          </h3>
        </div>

        {/* Formula Badge */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-1 font-mono text-xs font-bold text-slate-700">
          f(x) split at x = 0
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
        {/* Left: SVG Cartesian Graph (7 cols) */}
        <div className="md:col-span-7 flex flex-col items-center justify-center p-4 rounded-2xl border border-slate-200/80 bg-gradient-to-b from-slate-50/90 via-white to-slate-50/50 shadow-inner relative overflow-hidden">
          {/* Top Status Pill */}
          <div className="inline-flex items-center gap-1.5 bg-white/95 backdrop-blur-xs px-3.5 py-1 rounded-full border border-slate-200/90 shadow-2xs text-[11px] sm:text-xs font-mono mb-3 whitespace-nowrap">
            <span className="text-slate-500">Input</span>
            <span className="font-bold text-[#0F172A]">x = {valX}</span>
            <span className="text-slate-300">→</span>
            <span className="text-slate-500">Output</span>
            <span className={`font-bold ${isBranch1 ? "text-indigo-600" : "text-[#00A890]"}`}>
              f({valX}) = {resultFormatted}
            </span>
          </div>

          <div className="w-full max-w-[320px] aspect-[320/260] flex items-center justify-center my-auto">
            <svg data-simulation-preview
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="w-full h-full overflow-visible select-none drop-shadow-sm"
            >
              <defs>
                <pattern id="piecewiseGrid" width={scale} height={scale} patternUnits="userSpaceOnUse">
                  <path
                    d={`M ${scale} 0 L 0 0 0 ${scale}`}
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="0.8"
                  />
                </pattern>
              </defs>

              <rect x="0" y="0" width={svgW} height={svgH} fill="url(#piecewiseGrid)" />

              {/* Axes */}
              <line x1="0" y1={cy} x2={svgW} y2={cy} stroke="#94A3B8" strokeWidth="1.2" />
              <line x1={cx} y1="0" x2={cx} y2={svgH} stroke="#94A3B8" strokeWidth="1.2" />

              {/* Ticks */}
              {[-3, -2, -1, 1, 2, 3].map((tick) => (
                <g key={`x-${tick}`}>
                  <line
                    x1={toScreenX(tick)}
                    y1={cy - 3}
                    x2={toScreenX(tick)}
                    y2={cy + 3}
                    stroke="#64748B"
                  />
                  <text
                    x={toScreenX(tick)}
                    y={cy + 13}
                    textAnchor="middle"
                    fill="#94A3B8"
                    fontSize="9"
                    fontFamily="monospace"
                  >
                    {tick}
                  </text>
                </g>
              ))}

              {/* Branch 1 Plot (x < 0) - Indigo */}
              <path
                d={path1}
                fill="none"
                stroke="#6366F1"
                strokeWidth="2.8"
                strokeLinecap="round"
                opacity={isBranch1 ? 1 : 0.45}
              />
              <circle
                cx={toScreenX(0)}
                cy={toScreenY(1)}
                r="4.5"
                fill="#FFFFFF"
                stroke="#6366F1"
                strokeWidth="2"
              />

              {/* Branch 2 Plot (x >= 0) - Teal */}
              <path
                d={path2}
                fill="none"
                stroke="#00A890"
                strokeWidth="2.8"
                strokeLinecap="round"
                opacity={!isBranch1 ? 1 : 0.45}
              />
              <circle
                cx={toScreenX(0)}
                cy={toScreenY(-1)}
                r="4.5"
                fill="#00A890"
              />

              {/* Tracer Dot on Active Curve */}
              <circle
                cx={toScreenX(valX)}
                cy={toScreenY(resultY)}
                r="6"
                fill={isBranch1 ? "#4F46E5" : "#00A890"}
                stroke="#FFFFFF"
                strokeWidth="2"
              />

              {/* Dynamic Coordinate Label */}
              <g transform={`translate(${toScreenX(valX) + (valX > 1 ? -65 : 12)}, ${toScreenY(resultY) - 8})`}>
                <rect
                  x="0"
                  y="-8"
                  width="56"
                  height="16"
                  rx="8"
                  fill="#0F172A"
                />
                <text
                  x="28"
                  y="4"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="8.5"
                  fontWeight="bold"
                  fontFamily="monospace"
                >
                  ({valX}, {resultFormatted})
                </text>
              </g>
            </svg>
          </div>
        </div>

        {/* Right: Branch Selector & Live Rule Evaluation (5 cols) */}
        <div className="md:col-span-5 flex flex-col justify-between space-y-4">
          {/* Branch Decision Cards */}
          <div className="space-y-2">
            <span className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider">
              Domain Branch Filter:
            </span>

            {/* Branch 1 Card */}
            <div
              className={`rounded-2xl border p-3.5 transition-all ${
                isBranch1
                  ? "bg-indigo-50 border-indigo-300 ring-2 ring-indigo-200"
                  : "bg-slate-50/60 border-slate-200 opacity-60"
              }`}
            >
              <div className="flex items-center justify-between text-xs font-mono font-bold">
                <span className="text-indigo-900">Branch 1: When x &lt; 0</span>
                <span className="text-indigo-600 bg-white px-2 py-0.5 rounded border border-indigo-200">
                  f(x) = 2x + 1
                </span>
              </div>
              {isBranch1 && (
                <div className="mt-2 text-xs font-mono font-bold text-indigo-900">
                  f({valX}) = 2({valX}) + 1 ={" "}
                  <span className="text-indigo-600">{resultFormatted}</span>
                </div>
              )}
            </div>

            {/* Branch 2 Card */}
            <div
              className={`rounded-2xl border p-3.5 transition-all ${
                !isBranch1
                  ? "bg-teal-50 border-teal-300 ring-2 ring-teal-200"
                  : "bg-slate-50/60 border-slate-200 opacity-60"
              }`}
            >
              <div className="flex items-center justify-between text-xs font-mono font-bold">
                <span className="text-teal-900">Branch 2: When x ≥ 0</span>
                <span className="text-[#00A890] bg-white px-2 py-0.5 rounded border border-teal-200">
                  f(x) = x² - 1
                </span>
              </div>
              {!isBranch1 && (
                <div className="mt-2 text-xs font-mono font-bold text-teal-900">
                  f({valX}) = ({valX})² - 1 ={" "}
                  <span className="text-[#00A890]">{resultFormatted}</span>
                </div>
              )}
            </div>
          </div>

          {/* Slider */}
          <div className="rounded-2xl border border-slate-200/90 bg-slate-50/60 p-4 space-y-3">
            <div className="flex justify-between items-center text-xs font-mono font-bold text-slate-700">
              <span>Scrub Input (x):</span>
              <span className="text-[#00A890] bg-white px-2.5 py-0.5 rounded-lg border border-teal-200/80 font-bold whitespace-nowrap">
                {valX}
              </span>
            </div>
            <input
              type="range"
              min="-3"
              max="3"
              step="0.5"
              value={valX}
              onChange={(e) => setValX(parseFloat(e.target.value))}
              className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#00A890]"
            />

            {/* Presets */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-200/60">
              <span className="text-[11px] text-slate-500 font-mono mr-1">Presets:</span>
              {presets.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setValX(val)}
                  className={`px-2 py-0.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                    valX === val
                      ? "bg-[#0F172A] text-white"
                      : "bg-white text-slate-700 border border-slate-200 hover:border-[#00D2B4]"
                  }`}
                >
                  {val}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
