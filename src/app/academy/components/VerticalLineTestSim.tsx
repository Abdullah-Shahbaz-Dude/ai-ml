"use client";

import SimulationIcon from "./SimulationIcon";
import { useState } from "react";

type CurveType = "parabola" | "circle" | "cubic" | "sideways";

export default function VerticalLineTestSim() {
  const [curve, setCurve] = useState<CurveType>("circle");
  const [lineX, setLineX] = useState<number>(2);

  // SVG dimensions
  const svgW = 320;
  const svgH = 260;
  const cx = svgW / 2;
  const cy = svgH / 2;
  const scale = 22; // 22px per unit

  // Screen to math coordinates
  const toScreenX = (x: number) => cx + x * scale;
  const toScreenY = (y: number) => cy - y * scale;

  // Intersections calculation based on curve
  let intersections: number[] = [];
  let isFunction = true;

  if (curve === "parabola") {
    isFunction = true;
    const y = 0.25 * Math.pow(lineX, 2);
    if (Math.abs(y) <= 5.5) intersections = [y];
  } else if (curve === "circle") {
    isFunction = false;
    if (Math.abs(lineX) < 4) {
      const y = Math.sqrt(16 - Math.pow(lineX, 2));
      intersections = [y, -y];
    } else if (Math.abs(lineX) === 4) {
      intersections = [0];
    }
  } else if (curve === "cubic") {
    isFunction = true;
    const y = 0.15 * Math.pow(lineX, 3) - lineX;
    if (Math.abs(y) <= 5.5) intersections = [y];
  } else if (curve === "sideways") {
    isFunction = false;
    if (lineX > 0) {
      const y = Math.sqrt(lineX / 0.3);
      if (y <= 5.5) intersections = [y, -y];
    } else if (lineX === 0) {
      intersections = [0];
    }
  }

  const isFailing = intersections.length > 1;

  // Render curve path
  const generatePath = () => {
    if (curve === "parabola") {
      let d = "";
      for (let x = -5.5; x <= 5.5; x += 0.2) {
        const y = 0.25 * Math.pow(x, 2);
        const sx = toScreenX(x);
        const sy = toScreenY(y);
        d += d === "" ? `M ${sx} ${sy}` : ` L ${sx} ${sy}`;
      }
      return d;
    }
    if (curve === "circle") {
      return `M ${toScreenX(4)} ${toScreenY(0)} A ${4 * scale} ${4 * scale} 0 1 0 ${toScreenX(-4)} ${toScreenY(0)} A ${4 * scale} ${4 * scale} 0 1 0 ${toScreenX(4)} ${toScreenY(0)}`;
    }
    if (curve === "cubic") {
      let d = "";
      for (let x = -4.5; x <= 4.5; x += 0.2) {
        const y = 0.15 * Math.pow(x, 3) - x;
        const sx = toScreenX(x);
        const sy = toScreenY(y);
        d += d === "" ? `M ${sx} ${sy}` : ` L ${sx} ${sy}`;
      }
      return d;
    }
    if (curve === "sideways") {
      let d1 = "";
      let d2 = "";
      for (let y = 0; y <= 5; y += 0.2) {
        const x = 0.3 * Math.pow(y, 2);
        const sx = toScreenX(x);
        const sy1 = toScreenY(y);
        const sy2 = toScreenY(-y);
        d1 += d1 === "" ? `M ${sx} ${sy1}` : ` L ${sx} ${sy1}`;
        d2 += d2 === "" ? `M ${sx} ${sy2}` : ` L ${sx} ${sy2}`;
      }
      return `${d1} ${d2}`;
    }
    return "";
  };

  return (
    <div className="my-6 not-prose w-full rounded-3xl border-2 border-slate-200/90 bg-white p-5 sm:p-7 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="text-[11px] sm:text-xs font-mono font-bold uppercase tracking-wider text-[#00A890]">
            Interactive Test Scanner • 2.1.3
          </div>
          <h3 className="text-lg sm:text-2xl font-bold text-[#0F172A] mt-0.5">
            The Vertical Line Test
          </h3>
        </div>

        {/* Curve Switcher */}
        <div className="flex flex-wrap sm:flex-nowrap items-center bg-slate-100/90 p-1 rounded-2xl border border-slate-200/80 text-xs font-bold font-mono gap-1">
          <button
            type="button"
            onClick={() => setCurve("circle")}
            className={`px-2.5 py-1.5 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
              curve === "circle"
                ? "bg-[#0F172A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Circle: x²+y²=16
          </button>
          <button
            type="button"
            onClick={() => setCurve("parabola")}
            className={`px-2.5 py-1.5 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
              curve === "parabola"
                ? "bg-[#0F172A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Parabola: y=¼x²
          </button>
          <button
            type="button"
            onClick={() => setCurve("sideways")}
            className={`px-2.5 py-1.5 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
              curve === "sideways"
                ? "bg-[#0F172A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Sideways: x=0.3y²
          </button>
          <button
            type="button"
            onClick={() => setCurve("cubic")}
            className={`px-2.5 py-1.5 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
              curve === "cubic"
                ? "bg-[#0F172A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Cubic: y=0.15x³-x
          </button>
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
        {/* SVG Cartesian Canvas (7 cols) */}
        <div className="md:col-span-7 flex flex-col items-center justify-center p-4 rounded-2xl border border-slate-200/80 bg-gradient-to-b from-slate-50/90 via-white to-slate-50/50 shadow-inner relative overflow-hidden">
          {/* Top Status Badge */}
          <div className="inline-flex items-center gap-1.5 bg-white/95 backdrop-blur-xs px-3.5 py-1 rounded-full border border-slate-200/90 shadow-2xs text-[11px] sm:text-xs font-mono mb-3 whitespace-nowrap">
            <span>Scan Position:</span>
            <span className="font-bold text-[#0F172A]">x = {lineX.toFixed(1)}</span>
            <span className="text-slate-300">•</span>
            {isFailing ? (
              <span className="font-bold text-rose-600 animate-pulse">
                ❌ {intersections.length} Intersections (Fails!)
              </span>
            ) : intersections.length === 1 ? (
              <span className="font-bold text-emerald-600">
                ✅ 1 Intersection (Passes!)
              </span>
            ) : (
              <span className="font-bold text-slate-400">
                0 Intersections (Outside Domain)
              </span>
            )}
          </div>

          <div className="w-full max-w-[320px] aspect-[320/260] flex items-center justify-center my-auto">
            <svg data-simulation-preview
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="w-full h-full overflow-visible select-none drop-shadow-sm"
            >
              <defs>
                <pattern id="cartesianGrid" width={scale} height={scale} patternUnits="userSpaceOnUse">
                  <path
                    d={`M ${scale} 0 L 0 0 0 ${scale}`}
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="0.8"
                  />
                </pattern>
              </defs>

              <rect x="0" y="0" width={svgW} height={svgH} fill="url(#cartesianGrid)" />

              {/* Axes */}
              <line x1="0" y1={cy} x2={svgW} y2={cy} stroke="#94A3B8" strokeWidth="1.2" />
              <line x1={cx} y1="0" x2={cx} y2={svgH} stroke="#94A3B8" strokeWidth="1.2" />

              {/* Axis Ticks */}
              {[-4, -2, 2, 4].map((tick) => (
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

              {/* Curve Plot */}
              <path
                d={generatePath()}
                fill="none"
                stroke="#00A890"
                strokeWidth="2.8"
                strokeLinecap="round"
              />

              {/* Vertical Scanner Line */}
              <line
                x1={toScreenX(lineX)}
                y1="10"
                x2={toScreenX(lineX)}
                y2={svgH - 10}
                stroke={isFailing ? "#E11D48" : "#00D2B4"}
                strokeWidth="2"
                strokeDasharray={isFailing ? "4 2" : "none"}
              />

              {/* Intersection Points */}
              {intersections.map((yVal, i) => (
                <g key={i}>
                  <circle
                    cx={toScreenX(lineX)}
                    cy={toScreenY(yVal)}
                    r="5"
                    fill={isFailing ? "#E11D48" : "#059669"}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <g transform={`translate(${toScreenX(lineX) + (lineX > 2 ? -50 : 12)}, ${toScreenY(yVal) - 6})`}>
                    <rect
                      x="0"
                      y="-8"
                      width="42"
                      height="16"
                      rx="8"
                      fill={isFailing ? "#FFE4E6" : "#ECFDF5"}
                      stroke={isFailing ? "#FDA4AF" : "#A7F3D0"}
                      strokeWidth="1"
                    />
                    <text
                      x="21"
                      y="4"
                      textAnchor="middle"
                      fill={isFailing ? "#9F1239" : "#065F46"}
                      fontSize="9"
                      fontWeight="bold"
                      fontFamily="monospace"
                    >
                      {yVal >= 0 ? `+${yVal.toFixed(1)}` : yVal.toFixed(1)}
                    </text>
                  </g>
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* Controls & Verdict (5 cols) */}
        <div className="md:col-span-5 flex flex-col justify-between space-y-4">
          {/* Slider */}
          <div className="rounded-2xl border border-slate-200/90 bg-slate-50/60 p-4 sm:p-5 space-y-3">
            <div className="flex justify-between items-center text-xs font-mono font-bold text-slate-700">
              <span className="flex items-center gap-1.5">
                <SimulationIcon name="swap_horiz" className="text-sm text-[#00A890]"/>
                Slide Vertical Line (x):
              </span>
              <span className="text-[#00A890] bg-white px-2.5 py-0.5 rounded-lg border border-teal-200/80 font-bold whitespace-nowrap">
                x = {lineX.toFixed(1)}
              </span>
            </div>
            <input
              type="range"
              min="-4.5"
              max="4.5"
              step="0.1"
              value={lineX}
              onChange={(e) => setLineX(parseFloat(e.target.value))}
              className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#00A890]"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-400">
              <span>-4.5</span>
              <span>0</span>
              <span>+4.5</span>
            </div>

            {/* Quick Jumps */}
            <div className="flex items-center gap-1.5 pt-2 border-t border-slate-200/60">
              <span className="text-[11px] text-slate-500 font-mono">Test Points:</span>
              {[-3, -1, 0, 1.5, 3].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setLineX(val)}
                  className={`px-2 py-0.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                    lineX === val
                      ? "bg-[#0F172A] text-white"
                      : "bg-white text-slate-700 border border-slate-200 hover:border-[#00D2B4]"
                  }`}
                >
                  {val}
                </button>
              ))}
            </div>
          </div>

          {/* Verdict Box */}
          <div
            className={`rounded-2xl border p-4 space-y-2 transition-all ${
              isFailing
                ? "bg-rose-50/90 border-rose-200 text-rose-950"
                : "bg-emerald-50/90 border-emerald-200 text-emerald-950"
            }`}
          >
            <div className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider">
              <SimulationIcon name={isFailing ? "cancel" : "check_circle"} className="text-base"/>
              <span>{isFailing ? "Verdict: Not a Function" : "Verdict: Valid Function"}</span>
            </div>
            <p className="text-xs leading-relaxed font-sans">
              {isFailing ? (
                <>
                  The vertical line cuts the curve at <strong>{intersections.length} points</strong>. That means one button (<span className="font-mono">x = {lineX.toFixed(1)}</span>) gave multiple conflicting outputs! This violates the definition of a function.
                </>
              ) : (
                <>
                  Every vertical line cuts the curve at <strong>at most one point</strong>. Each input $x$ yields exactly one unique output $y$.
                </>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
