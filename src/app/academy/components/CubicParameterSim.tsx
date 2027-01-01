"use client";

import SimulationIcon from "./SimulationIcon";
import { useState } from "react";

type Props = {
  initialA?: number;
  initialB?: number;
};

export default function CubicParameterSim({ initialA = 2, initialB = -2 }: Props) {
  const [paramA, setParamA] = useState<number>(initialA);
  const [paramB, setParamB] = useState<number>(initialB);

  // Evaluate f(x) = x^3 - a*x^2 + b*x + 1
  const calcF = (x: number, a: number, b: number) => {
    return Math.pow(x, 3) - a * Math.pow(x, 2) + b * x + 1;
  };

  const valAt2 = Math.round(calcF(2, paramA, paramB) * 100) / 100;
  const valAtNeg1 = Math.round(calcF(-1, paramA, paramB) * 100) / 100;

  const targetA = -3; // f(2) = -3
  const targetB = 0;  // f(-1) = 0

  const matchAt2 = Math.abs(valAt2 - targetA) < 0.05;
  const matchAtNeg1 = Math.abs(valAtNeg1 - targetB) < 0.05;
  const isExactSolution = matchAt2 && matchAtNeg1;

  const handlePreset = (a: number, b: number) => {
    setParamA(a);
    setParamB(b);
  };

  // 2D SVG Graph Coordinate System
  const svgW = 600;
  const svgH = 300;
  const pad = 40;

  const minX = -3;
  const maxX = 3.5;
  const minY = -10;
  const maxY = 10;

  const toX = (x: number) => pad + ((x - minX) / (maxX - minX)) * (svgW - 2 * pad);
  const toY = (y: number) => svgH - pad - ((y - minY) / (maxY - minY)) * (svgH - 2 * pad);

  // Generate cubic curve path
  const pts: string[] = [];
  const step = 0.1;
  for (let x = minX; x <= maxX; x += step) {
    const y = calcF(x, paramA, paramB);
    const clampedY = Math.max(minY - 2, Math.min(maxY + 2, y));
    pts.push(`${toX(x)},${toY(clampedY)}`);
  }

  return (
    <div className="my-8 not-prose w-full max-w-3xl mx-auto rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-teal-50 text-[#00A890]">
              <SimulationIcon name="tune" className="text-[16px]"/>
            </span>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#00A890]">
              Interactive Cubic Curve Lab
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] mt-1">
            Fitting f(x) = x³ - ax² + bx + 1
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Adjust parameters a and b to make the cubic polynomial pass through both target points simultaneously.
          </p>
        </div>

        <div
          className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold self-start sm:self-auto transition-colors ${
            isExactSolution
              ? "bg-emerald-50 text-emerald-800 border-emerald-300"
              : "bg-amber-50 text-amber-800 border-amber-300"
          }`}
        >
          <SimulationIcon name={isExactSolution ? "verified" : "pending"} className="text-[15px]"/>
          <span>{isExactSolution ? "Exact Solution (a=2, b=-2)" : "Adjusting Sliders"}</span>
        </div>
      </div>

      {/* Target Points Comparison Badges */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Condition 1 */}
        <div
          className={`p-3.5 rounded-xl border transition-all ${
            matchAt2
              ? "bg-emerald-50/70 border-emerald-200 text-emerald-900"
              : "bg-slate-50 border-slate-200 text-slate-700"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold">Condition 1: Point A(2, -3)</span>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                matchAt2 ? "bg-emerald-200 text-emerald-900" : "bg-slate-200 text-slate-600"
              }`}
            >
              {matchAt2 ? "Matched ✓" : `Error: ${(valAt2 - targetA).toFixed(1)}`}
            </span>
          </div>
          <div className="font-mono text-xs mt-1">
            f(2) = 2³ - {paramA}(2²) + {paramB}(2) + 1 = <strong>{valAt2}</strong> (Target: -3)
          </div>
        </div>

        {/* Condition 2 */}
        <div
          className={`p-3.5 rounded-xl border transition-all ${
            matchAtNeg1
              ? "bg-emerald-50/70 border-emerald-200 text-emerald-900"
              : "bg-slate-50 border-slate-200 text-slate-700"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold">Condition 2: Point B(-1, 0)</span>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                matchAtNeg1 ? "bg-emerald-200 text-emerald-900" : "bg-slate-200 text-slate-600"
              }`}
            >
              {matchAtNeg1 ? "Matched ✓" : `Error: ${(valAtNeg1 - targetB).toFixed(1)}`}
            </span>
          </div>
          <div className="font-mono text-xs mt-1">
            f(-1) = (-1)³ - {paramA}(-1²) + {paramB}(-1) + 1 = <strong>{valAtNeg1}</strong> (Target: 0)
          </div>
        </div>
      </div>

      {/* Sliders and Presets */}
      <div className="space-y-4 bg-slate-50/80 p-4 sm:p-5 rounded-2xl border border-slate-200">
        {/* Preset Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-600 mr-1">Presets:</span>
          <button
            type="button"
            onClick={() => handlePreset(2, -2)}
            className={`px-3 py-1 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
              paramA === 2 && paramB === -2
                ? "border-[#00D2B4] bg-[#E6FAF7] text-[#00A890] shadow-2xs"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
            }`}
          >
            ★ Solution: a = 2, b = -2
          </button>
          <button
            type="button"
            onClick={() => handlePreset(0, 0)}
            className="px-2.5 py-1 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            Reset: a = 0, b = 0
          </button>
          <button
            type="button"
            onClick={() => handlePreset(1, -1)}
            className="px-2.5 py-1 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            Test: a = 1, b = -1
          </button>
          <button
            type="button"
            onClick={() => handlePreset(3, 1)}
            className="px-2.5 py-1 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            Test: a = 3, b = 1
          </button>
        </div>

        {/* Sliders */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {/* Slider A */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="font-bold text-slate-700">Parameter a:</span>
              <span className="font-bold text-[#00A890] bg-white px-2 py-0.5 rounded border border-slate-200">
                a = {paramA}
              </span>
            </div>
            <input
              type="range"
              min="-5"
              max="5"
              step="0.5"
              value={paramA}
              onChange={(e) => setParamA(parseFloat(e.target.value))}
              className="w-full accent-[#00A890] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>-5</span>
              <span>0</span>
              <span>+5</span>
            </div>
          </div>

          {/* Slider B */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="font-bold text-slate-700">Parameter b:</span>
              <span className="font-bold text-teal-700 bg-white px-2 py-0.5 rounded border border-slate-200">
                b = {paramB}
              </span>
            </div>
            <input
              type="range"
              min="-5"
              max="5"
              step="0.5"
              value={paramB}
              onChange={(e) => setParamB(parseFloat(e.target.value))}
              className="w-full accent-teal-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>-5</span>
              <span>0</span>
              <span>+5</span>
            </div>
          </div>
        </div>

        {/* Current Polynomial Equation */}
        <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between text-xs">
          <span className="text-slate-500 font-mono">Active Equation:</span>
          <span className="font-mono font-bold text-slate-900 bg-white px-3 py-1 rounded-lg border border-slate-200">
            f(x) = x³ {paramA >= 0 ? `- ${paramA}x²` : `+ ${Math.abs(paramA)}x²`} {paramB >= 0 ? `+ ${paramB}x` : `- ${Math.abs(paramB)}x`} + 1
          </span>
        </div>
      </div>

      {/* 2D Coordinate Graph */}
      <div className="space-y-2 bg-slate-50/50 p-4 sm:p-5 rounded-2xl border border-slate-200">
        <div className="flex items-center justify-between text-xs font-bold text-slate-600">
          <span className="flex items-center gap-1.5">
            <SimulationIcon name="show_chart" className="text-[16px]"/>
            <span>2D Cubic Curve vs. Target Data Points</span>
          </span>
          <span className="text-[11px] text-slate-400 font-mono">x ∈ [-3, 3.5], y ∈ [-10, 10]</span>
        </div>

        <div className="relative w-full overflow-hidden rounded-xl bg-white border border-slate-200">
          <svg data-simulation-preview viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto select-none">
            {/* Grid */}
            <defs>
              <pattern id="cubic-grid" width="30" height="30" patternUnits="userSpaceOnUse">
                <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#F1F5F9" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width={svgW} height={svgH} fill="url(#cubic-grid)" />

            {/* Axes */}
            <line x1={pad} y1={toY(0)} x2={svgW - pad} y2={toY(0)} stroke="#94A3B8" strokeWidth="1.5" />
            <line x1={toX(0)} y1={svgH - pad} x2={toX(0)} y2={pad} stroke="#94A3B8" strokeWidth="1.5" />
            <text x={svgW - pad + 6} y={toY(0) + 4} fill="#64748B" fontSize="11" fontWeight="700">x</text>
            <text x={toX(0) - 4} y={pad - 8} fill="#64748B" fontSize="11" fontWeight="700">y</text>

            {/* Cubic Curve */}
            <path
              d={`M ${pts.join(" L ")}`}
              fill="none"
              stroke={isExactSolution ? "#10B981" : "#00D2B4"}
              strokeWidth="3.5"
              strokeLinecap="round"
            />

            {/* Fixed Point (0, 1) */}
            <circle cx={toX(0)} cy={toY(1)} r="3.5" fill="#64748B" stroke="#FFFFFF" strokeWidth="1.5" />
            <text x={toX(0) + 6} y={toY(1) - 4} fill="#64748B" fontSize="9" fontWeight="600">(0, 1)</text>

            {/* Target Point A: (2, -3) */}
            <g>
              <circle
                cx={toX(2)}
                cy={toY(-3)}
                r="6"
                fill={matchAt2 ? "#10B981" : "#EF4444"}
                stroke="#FFFFFF"
                strokeWidth="2.5"
              />
              {matchAt2 && (
                <circle
                  cx={toX(2)}
                  cy={toY(-3)}
                  r="11"
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="2"
                  className="animate-ping opacity-75"
                />
              )}
              <rect
                x={toX(2) + 8}
                y={toY(-3) - 10}
                width="84"
                height="18"
                rx="4"
                fill="#0F172A"
                opacity="0.85"
              />
              <text
                x={toX(2) + 50}
                y={toY(-3) + 2}
                fill="#FFFFFF"
                fontSize="10"
                fontWeight="700"
                textAnchor="middle"
              >
                A(2, -3) {matchAt2 ? "✓" : ""}
              </text>
            </g>

            {/* Target Point B: (-1, 0) */}
            <g>
              <circle
                cx={toX(-1)}
                cy={toY(0)}
                r="6"
                fill={matchAtNeg1 ? "#10B981" : "#EF4444"}
                stroke="#FFFFFF"
                strokeWidth="2.5"
              />
              {matchAtNeg1 && (
                <circle
                  cx={toX(-1)}
                  cy={toY(0)}
                  r="11"
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="2"
                  className="animate-ping opacity-75"
                />
              )}
              <rect
                x={toX(-1) - 86}
                y={toY(0) - 22}
                width="80"
                height="18"
                rx="4"
                fill="#0F172A"
                opacity="0.85"
              />
              <text
                x={toX(-1) - 46}
                y={toY(0) - 10}
                fill="#FFFFFF"
                fontSize="10"
                fontWeight="700"
                textAnchor="middle"
              >
                B(-1, 0) {matchAtNeg1 ? "✓" : ""}
              </text>
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}
