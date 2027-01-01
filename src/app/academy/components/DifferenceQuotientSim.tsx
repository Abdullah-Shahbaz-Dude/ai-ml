"use client";

import SimulationIcon from "./SimulationIcon";
import { useState, useEffect } from "react";

export type DifferenceQuotientPart = "i" | "ii" | "iii" | "iv";

type Props = {
  initialPart?: DifferenceQuotientPart;
  allowSwitching?: boolean;
};

interface FunctionConfig {
  title: string;
  formulaLatex: string;
  defaultA: number;
  minA: number;
  maxA: number;
  stepA: number;
  minH: number;
  maxH: number;
  stepH: number;
  defaultH: number;
  quickHPresets: number[];
  graphBounds: {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  };
  evaluate: (x: number) => number;
  derivative: (a: number) => number;
  formulaSimplified: (a: number, h: number) => string;
  derivativeLatex: string;
  explanation: string;
}

const FUNCTIONS: Record<DifferenceQuotientPart, FunctionConfig> = {
  i: {
    title: "f(x) = 4x + 7",
    formulaLatex: "f(x) = 4x + 7",
    defaultA: 1,
    minA: -3,
    maxA: 3,
    stepA: 0.5,
    minH: -2,
    maxH: 2,
    stepH: 0.1,
    defaultH: 1,
    quickHPresets: [2, 1, 0.5, 0.1, 0.01],
    graphBounds: { minX: -4, maxX: 6, minY: -5, maxY: 30 },
    evaluate: (x) => 4 * x + 7,
    derivative: () => 4,
    formulaSimplified: () => "4",
    derivativeLatex: "f'(a) = 4",
    explanation:
      "Because f(x) = 4x + 7 is a straight line, the secant line coincides directly with the line itself. The difference quotient is always exactly 4 for any step size h.",
  },
  ii: {
    title: "f(x) = sin x",
    formulaLatex: "f(x) = \\sin x",
    defaultA: 0,
    minA: -3.14,
    maxA: 3.14,
    stepA: 0.2,
    minH: -2,
    maxH: 2,
    stepH: 0.05,
    defaultH: 1.05, // approx pi/3
    quickHPresets: [1.57, 1.05, 0.52, 0.2, 0.05],
    graphBounds: { minX: -3.5, maxX: 5, minY: -1.6, maxY: 1.6 },
    evaluate: (x) => Math.sin(x),
    derivative: (a) => Math.cos(a),
    formulaSimplified: (a, h) =>
      `cos(${a.toFixed(2)} + ${(h / 2).toFixed(2)}) · [sin(${(h / 2).toFixed(2)}) / ${(h / 2).toFixed(2)}]`,
    derivativeLatex: "f'(a) = \\cos a",
    explanation:
      "Using the sum-to-product identity, the secant slope factors into cos(a + h/2) · [sin(h/2)/(h/2)]. As h → 0, the ratio approaches 1 and the slope converges to cos a.",
  },
  iii: {
    title: "f(x) = 2x² - 1",
    formulaLatex: "f(x) = 2x^2 - 1",
    defaultA: 1.5,
    minA: -2.5,
    maxA: 2.5,
    stepA: 0.5,
    minH: -2,
    maxH: 2,
    stepH: 0.1,
    defaultH: 1,
    quickHPresets: [2, 1, 0.5, 0.2, 0.05],
    graphBounds: { minX: -3, maxX: 5, minY: -2, maxY: 25 },
    evaluate: (x) => 2 * x * x - 1,
    derivative: (a) => 4 * a,
    formulaSimplified: (a, h) => `4(${a.toFixed(2)}) + 2(${h.toFixed(2)}) = ${(4 * a + 2 * h).toFixed(2)}`,
    derivativeLatex: "f'(a) = 4a",
    explanation:
      "Expanding the quadratic yields the difference quotient 4a + 2h. As the neighbor point Q slides into P (h → 0), the 2h term vanishes, leaving the exact instantaneous slope 4a.",
  },
  iv: {
    title: "f(x) = tan x",
    formulaLatex: "f(x) = \\tan x",
    defaultA: 0,
    minA: -0.8,
    maxA: 0.8,
    stepA: 0.1,
    minH: -0.6,
    maxH: 0.6,
    stepH: 0.05,
    defaultH: 0.5,
    quickHPresets: [0.6, 0.4, 0.2, 0.1, 0.02],
    graphBounds: { minX: -1.4, maxX: 1.4, minY: -4, maxY: 4 },
    evaluate: (x) => Math.tan(x),
    derivative: (a) => 1 / (Math.cos(a) * Math.cos(a)),
    formulaSimplified: (a, h) =>
      `sin(${h.toFixed(2)}) / [${h.toFixed(2)} · cos(${(a + h).toFixed(2)}) · cos(${a.toFixed(2)})]`,
    derivativeLatex: "f'(a) = \\sec^2 a",
    explanation:
      "Converting to sine and cosine yields sin h / [h · cos(a+h) · cos a]. As h → 0, (sin h)/h → 1 and cos(a+h) → cos a, producing 1/cos² a = sec² a.",
  },
};

export default function DifferenceQuotientSim({
  initialPart = "i",
  allowSwitching = true,
}: Props) {
  const [activePart, setActivePart] = useState<DifferenceQuotientPart>(initialPart);
  const config = FUNCTIONS[activePart] || FUNCTIONS.i;

  const [a, setA] = useState<number>(config.defaultA);
  const [h, setH] = useState<number>(config.defaultH);

  useEffect(() => {
    if (initialPart && FUNCTIONS[initialPart]) {
      setActivePart(initialPart);
      setA(FUNCTIONS[initialPart].defaultA);
      setH(FUNCTIONS[initialPart].defaultH);
    }
  }, [initialPart]);

  // Avoid exact h = 0 to prevent division by zero in UI
  const safeH = Math.abs(h) < 0.001 ? (h >= 0 ? 0.01 : -0.01) : h;

  const handleSwitchPart = (part: DifferenceQuotientPart) => {
    setActivePart(part);
    const cfg = FUNCTIONS[part];
    setA(cfg.defaultA);
    setH(cfg.defaultH);
  };

  // Values calculation
  const fa = config.evaluate(a);
  const fah = config.evaluate(a + safeH);
  const deltaY = fah - fa;
  const differenceQuotient = deltaY / safeH;
  const tangentSlope = config.derivative(a);

  // SVG coordinate system
  const svgW = 600;
  const svgH = 300;
  const pad = 40;
  const { minX, maxX, minY, maxY } = config.graphBounds;

  const toSvgX = (x: number) => pad + ((x - minX) / (maxX - minX)) * (svgW - 2 * pad);
  const toSvgY = (y: number) => svgH - pad - ((y - minY) / (maxY - minY)) * (svgH - 2 * pad);

  // Generate curve path
  const curvePoints: string[] = [];
  const step = (maxX - minX) / 100;
  for (let x = minX; x <= maxX; x += step) {
    if (activePart === "iv" && (x < -1.45 || x > 1.45)) continue;
    const y = config.evaluate(x);
    if (y >= minY - 2 && y <= maxY + 2) {
      curvePoints.push(`${toSvgX(x)},${toSvgY(y)}`);
    }
  }

  // Points P and Q
  const px = toSvgX(a);
  const py = toSvgY(fa);
  const qx = toSvgX(a + safeH);
  const qy = toSvgY(fah);

  // Secant line endpoints (extended across canvas)
  const secantSlope = differenceQuotient;
  const secantX1 = minX;
  const secantY1 = fa + secantSlope * (secantX1 - a);
  const secantX2 = maxX;
  const secantY2 = fa + secantSlope * (secantX2 - a);

  // Tangent line endpoints
  const tanX1 = a - 1.5;
  const tanY1 = fa + tangentSlope * (tanX1 - a);
  const tanX2 = a + 1.5;
  const tanY2 = fa + tangentSlope * (tanX2 - a);

  return (
    <div className="my-8 not-prose w-full max-w-3xl mx-auto rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-teal-50 text-[#00A890]">
              <SimulationIcon name="show_chart" className="text-[16px]"/>
            </span>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#00A890]">
              Interactive Rate of Change Lab
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] mt-1">
            Difference Quotient: Secant to Tangent
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Visualize how [f(a+h) - f(a)] / h represents the secant line slope and approaches the derivative as h → 0.
          </p>
        </div>

        {/* Part Switcher */}
        {allowSwitching && (
          <div className="flex flex-wrap items-center bg-slate-100/80 p-1 rounded-xl border border-slate-200/80 text-xs font-bold font-mono self-start sm:self-auto">
            {(["i", "ii", "iii", "iv"] as DifferenceQuotientPart[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => handleSwitchPart(p)}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  activePart === p
                    ? "bg-[#0F172A] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Part ({p})
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Interactive Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50/80 p-4 sm:p-5 rounded-2xl border border-slate-200">
        {/* Base Point a */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-700">
            <span>Base Point $a$:</span>
            <span className="font-mono text-sm text-[#00A890]">{a.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={config.minA}
            max={config.maxA}
            step={config.stepA}
            value={a}
            onChange={(e) => setA(parseFloat(e.target.value))}
            className="w-full accent-[#00A890] cursor-pointer"
          />
        </div>

        {/* Step Size h */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-700">
            <span>Step Size $h$:</span>
            <span className="font-mono text-sm text-amber-600">{safeH.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={config.minH}
            max={config.maxH}
            step={config.stepH}
            value={h}
            onChange={(e) => setH(parseFloat(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer"
          />
        </div>

        {/* Quick H Snap Presets */}
        <div className="sm:col-span-2 flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/60">
          <span className="text-[11px] font-semibold text-slate-500">Test Shrinking $h \to 0$:</span>
          {config.quickHPresets.map((presetVal) => (
            <button
              key={presetVal}
              type="button"
              onClick={() => setH(presetVal)}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold border transition-all cursor-pointer ${
                Math.abs(h - presetVal) < 0.02
                  ? "bg-amber-500 text-white border-amber-600 shadow-xs"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
              }`}
            >
              h = {presetVal}
            </button>
          ))}
        </div>
      </div>

      {/* SVG Canvas */}
      <div className="relative rounded-2xl border border-slate-200 bg-slate-900 p-2 overflow-hidden shadow-inner">
        <svg data-simulation-preview viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto select-none">
          {/* Grid lines */}
          <line
            x1={toSvgX(minX)}
            y1={toSvgY(0)}
            x2={toSvgX(maxX)}
            y2={toSvgY(0)}
            stroke="#334155"
            strokeWidth="1.5"
          />
          <line
            x1={toSvgX(0)}
            y1={toSvgY(minY)}
            x2={toSvgX(0)}
            y2={toSvgY(maxY)}
            stroke="#334155"
            strokeWidth="1.5"
          />

          {/* Function Curve */}
          {curvePoints.length > 1 && (
            <path
              d={`M ${curvePoints.join(" L ")}`}
              fill="none"
              stroke="#00D2B4"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          )}

          {/* Tangent Line (Dashed Purple) */}
          <line
            x1={toSvgX(tanX1)}
            y1={toSvgY(tanY1)}
            x2={toSvgX(tanX2)}
            y2={toSvgY(tanY2)}
            stroke="#A855F7"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />

          {/* Secant Line (Solid Amber) */}
          <line
            x1={toSvgX(secantX1)}
            y1={toSvgY(secantY1)}
            x2={toSvgX(secantX2)}
            y2={toSvgY(secantY2)}
            stroke="#F59E0B"
            strokeWidth="2"
          />

          {/* Slope Triangle */}
          <line
            x1={px}
            y1={py}
            x2={qx}
            y2={py}
            stroke="#94A3B8"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          <line
            x1={qx}
            y1={py}
            x2={qx}
            y2={qy}
            stroke="#94A3B8"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />

          {/* Labels for delta x and delta y */}
          <text
            x={(px + qx) / 2}
            y={py + (py > qy ? 14 : -6)}
            fill="#FBBF24"
            fontSize="10"
            fontWeight="bold"
            textAnchor="middle"
          >
            Δx = {safeH.toFixed(2)}
          </text>
          <text
            x={qx + (safeH >= 0 ? 8 : -8)}
            y={(py + qy) / 2}
            fill="#F87171"
            fontSize="10"
            fontWeight="bold"
            textAnchor={safeH >= 0 ? "start" : "end"}
          >
            Δy = {deltaY.toFixed(2)}
          </text>

          {/* Point P (a, f(a)) */}
          <circle cx={px} cy={py} r="5" fill="#00D2B4" stroke="#FFFFFF" strokeWidth="2" />
          <text
            x={px - 8}
            y={py - 10}
            fill="#FFFFFF"
            fontSize="10"
            fontWeight="bold"
            textAnchor="end"
          >
            P({a.toFixed(1)}, {fa.toFixed(1)})
          </text>

          {/* Point Q (a+h, f(a+h)) */}
          <circle cx={qx} cy={qy} r="5" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="2" />
          <text
            x={qx + 8}
            y={qy - 10}
            fill="#FBBF24"
            fontSize="10"
            fontWeight="bold"
            textAnchor="start"
          >
            Q({(a + safeH).toFixed(1)}, {fah.toFixed(1)})
          </text>
        </svg>

        {/* Legend Overlay */}
        <div className="absolute top-3 right-3 flex items-center gap-3 bg-slate-900/80 backdrop-blur-xs px-3 py-1.5 rounded-xl border border-slate-700 text-[10px] font-mono font-bold text-slate-300">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-0.5 bg-[#00D2B4] rounded-full" /> {config.title}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-0.5 bg-amber-500 rounded-full" /> Secant Line
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-0.5 bg-purple-400 rounded-full border-dashed" /> Tangent
          </span>
        </div>
      </div>

      {/* Live Calculation Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
          <div className="text-[10px] uppercase font-bold text-slate-400">Base f(a)</div>
          <div className="text-base font-mono font-extrabold text-slate-800">{fa.toFixed(3)}</div>
        </div>
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
          <div className="text-[10px] uppercase font-bold text-slate-400">Step f(a+h)</div>
          <div className="text-base font-mono font-extrabold text-amber-700">{fah.toFixed(3)}</div>
        </div>
        <div className="p-3 bg-teal-50/70 rounded-xl border border-teal-200">
          <div className="text-[10px] uppercase font-bold text-teal-700">Secant Slope [Δy/h]</div>
          <div className="text-base font-mono font-black text-[#00A890]">
            {differenceQuotient.toFixed(4)}
          </div>
        </div>
        <div className="p-3 bg-purple-50/70 rounded-xl border border-purple-200">
          <div className="text-[10px] uppercase font-bold text-purple-700">Tangent Limit [f'(a)]</div>
          <div className="text-base font-mono font-black text-purple-800">
            {tangentSlope.toFixed(4)}
          </div>
        </div>
      </div>

      {/* Conceptual Feedback Card */}
      <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200 text-xs sm:text-sm text-slate-700 leading-relaxed">
        <div className="font-bold text-slate-900 mb-1 flex items-center gap-2">
          <SimulationIcon name="school" className="text-[18px] text-[#00A890]"/>
          <span>Observation & Rate of Change:</span>
        </div>
        <p>{config.explanation}</p>
        <p className="mt-2 text-slate-600 font-mono text-[11px]">
          Current quotient: <strong className="text-slate-900">{differenceQuotient.toFixed(4)}</strong> (Differs from instantaneous tangent slope by{" "}
          <strong className="text-amber-600">{Math.abs(differenceQuotient - tangentSlope).toFixed(4)}</strong>).
        </p>
      </div>
    </div>
  );
}
