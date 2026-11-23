"use client";

import { useState, useEffect } from "react";

export type IntersectionMode = "axes" | "lines" | "parabola";

type Props = {
  initialMode?: IntersectionMode;
  initialPreset?: string;
  allowSwitching?: boolean;
};

type PresetConfig = {
  id: string;
  label: string;
  title: string;
  subtitle: string;
  mode: IntersectionMode;
  equation1Text: string;
  equation2Text?: string;
  // Domain range [minX, maxX]
  xRange: [number, number];
  yRange: [number, number];
  // Function 1: y = f(x)
  f1: (x: number) => number;
  // Function 2: y = g(x)
  f2?: (x: number) => number;
  // Key points of interest
  keyPoints: Array<{
    x: number;
    y: number;
    label: string;
    type: "intercept" | "intersection" | "vertex";
  }>;
  tableX: number[];
};

const PRESETS: PresetConfig[] = [
  // 1. Axes Intercepts (Example 7 & Ex 2.2 Q1)
  {
    id: "ex7",
    label: "Ex 7: y = 2x + 6",
    title: "Linear Function & Coordinate Axes",
    subtitle: "Finding x-intercept (y=0) and y-intercept (x=0) graphically",
    mode: "axes",
    equation1Text: "y = 2x + 6",
    xRange: [-6, 3],
    yRange: [-2, 10],
    f1: (x) => 2 * x + 6,
    keyPoints: [
      { x: -3, y: 0, label: "x-intercept (-3, 0)", type: "intercept" },
      { x: 0, y: 6, label: "y-intercept (0, 6)", type: "intercept" },
    ],
    tableX: [-4, -3, -2, -1, 0, 1, 2],
  },
  {
    id: "q1-i",
    label: "Q1(i): y = -5x + 10",
    title: "Axes Intercepts: y = -5x + 10",
    subtitle: "Steep negative slope intersecting at (2, 0) and (0, 10)",
    mode: "axes",
    equation1Text: "y = -5x + 10",
    xRange: [-1, 4],
    yRange: [-2, 12],
    f1: (x) => -5 * x + 10,
    keyPoints: [
      { x: 2, y: 0, label: "x-intercept (2, 0)", type: "intercept" },
      { x: 0, y: 10, label: "y-intercept (0, 10)", type: "intercept" },
    ],
    tableX: [-0.5, 0, 1, 2, 2.5],
  },
  {
    id: "q1-ii",
    label: "Q1(ii): y = 2x - 1",
    title: "Axes Intercepts: y = 2x - 1",
    subtitle: "Line intersecting at (0.5, 0) and (0, -1)",
    mode: "axes",
    equation1Text: "y = 2x - 1",
    xRange: [-2, 3],
    yRange: [-4, 5],
    f1: (x) => 2 * x - 1,
    keyPoints: [
      { x: 0.5, y: 0, label: "x-intercept (0.5, 0)", type: "intercept" },
      { x: 0, y: -1, label: "y-intercept (0, -1)", type: "intercept" },
    ],
    tableX: [-1, 0, 0.5, 1, 2],
  },
  {
    id: "q1-iii",
    label: "Q1(iii): y = ½x - 3",
    title: "Axes Intercepts: y = ½x - 3",
    subtitle: "Positive slope intersecting at (6, 0) and (0, -3)",
    mode: "axes",
    equation1Text: "y = 0.5x - 3",
    xRange: [-2, 8],
    yRange: [-5, 3],
    f1: (x) => 0.5 * x - 3,
    keyPoints: [
      { x: 6, y: 0, label: "x-intercept (6, 0)", type: "intercept" },
      { x: 0, y: -3, label: "y-intercept (0, -3)", type: "intercept" },
    ],
    tableX: [0, 2, 4, 6, 8],
  },
  {
    id: "q1-iv",
    label: "Q1(iv): y = 3x + 1.5",
    title: "Axes Intercepts: y = 3x + 1.5",
    subtitle: "Line intersecting at (-0.5, 0) and (0, 1.5)",
    mode: "axes",
    equation1Text: "y = 3x + 1.5",
    xRange: [-2, 2],
    yRange: [-4, 6],
    f1: (x) => 3 * x + 1.5,
    keyPoints: [
      { x: -0.5, y: 0, label: "x-intercept (-0.5, 0)", type: "intercept" },
      { x: 0, y: 1.5, label: "y-intercept (0, 1.5)", type: "intercept" },
    ],
    tableX: [-1, -0.5, 0, 1],
  },
  {
    id: "q4-i",
    label: "Q4(i): g(x) = 5 - x",
    title: "Domain & Range of g(x) = 5 - x",
    subtitle: "Continuous linear function extending infinitely in both directions",
    mode: "axes",
    equation1Text: "g(x) = 5 - x",
    xRange: [-4, 9],
    yRange: [-4, 9],
    f1: (x) => 5 - x,
    keyPoints: [
      { x: 5, y: 0, label: "x-intercept (5, 0)", type: "intercept" },
      { x: 0, y: 5, label: "y-intercept (0, 5)", type: "intercept" },
    ],
    tableX: [-3, 0, 2, 5, 8],
  },
  // 2. Two Linear Lines (Example 8 & Ex 2.2 Q2 i-iv + First-Principles Concepts)
  {
    id: "linear-sys-2-5",
    label: "y = 2x+1 & y = -x+7",
    title: "Intersection of y = 2x + 1 and y = -x + 7",
    subtitle: "Simultaneous solution: 2x + 1 = -x + 7 ➔ 3x = 6 ➔ Intersects at (2, 5)",
    mode: "lines",
    equation1Text: "y = 2x + 1",
    equation2Text: "y = -x + 7",
    xRange: [-1, 5],
    yRange: [-1, 10],
    f1: (x) => 2 * x + 1,
    f2: (x) => -x + 7,
    keyPoints: [
      { x: 2, y: 5, label: "Intersection (2, 5)", type: "intersection" },
    ],
    tableX: [0, 1, 2, 3, 4],
  },
  {
    id: "linear-sys-6-3",
    label: "2x-3y=3 & x+2y=12",
    title: "Intersection of 2x - 3y = 3 and x + 2y = 12",
    subtitle: "Standard form ➔ slope-intercept y = ⅔x - 1 and y = -½x + 6 ➔ Intersects at (6, 3)",
    mode: "lines",
    equation1Text: "y = (2/3)x - 1 [2x - 3y = 3]",
    equation2Text: "y = (-1/2)x + 6 [x + 2y = 12]",
    xRange: [-2, 10],
    yRange: [-3, 8],
    f1: (x) => (2 / 3) * x - 1,
    f2: (x) => -0.5 * x + 6,
    keyPoints: [
      { x: 6, y: 3, label: "Intersection (6, 3)", type: "intersection" },
    ],
    tableX: [0, 2, 3, 4, 6, 8],
  },
  {
    id: "linear-sys-crossover",
    label: "Break-Even: y=20+4x & y=50+x",
    title: "Break-Even Crossover: Plan A vs. Plan B",
    subtitle: "20 + 4x = 50 + x ➔ 3x = 30 ➔ Crossover at 10k users ($60)",
    mode: "lines",
    equation1Text: "Plan A: y = 4x + 20",
    equation2Text: "Plan B: y = x + 50",
    xRange: [0, 16],
    yRange: [0, 90],
    f1: (x) => 4 * x + 20,
    f2: (x) => x + 50,
    keyPoints: [
      { x: 10, y: 60, label: "Crossover (10, 60)", type: "intersection" },
    ],
    tableX: [0, 5, 10, 12, 15],
  },
  {
    id: "ex8",
    label: "Ex 8: 3x+2 & -x+6",
    title: "Intersection of Two Linear Lines",
    subtitle: "Simultaneous solution where both lines share the same (x, y)",
    mode: "lines",
    equation1Text: "y = 3x + 2",
    equation2Text: "y = -x + 6",
    xRange: [-2, 4],
    yRange: [-2, 9],
    f1: (x) => 3 * x + 2,
    f2: (x) => -x + 6,
    keyPoints: [
      { x: 1, y: 5, label: "Intersection (1, 5)", type: "intersection" },
    ],
    tableX: [-1, 0, 1, 2, 3],
  },
  {
    id: "q2-i",
    label: "Q2(i): 2x+5 & -x+5",
    title: "Lines Meeting on the Y-Axis",
    subtitle: "Both lines share the same y-intercept at (0, 5)",
    mode: "lines",
    equation1Text: "y = 2x + 5",
    equation2Text: "y = -x + 5",
    xRange: [-3, 3],
    yRange: [0, 8],
    f1: (x) => 2 * x + 5,
    f2: (x) => -x + 5,
    keyPoints: [
      { x: 0, y: 5, label: "Intersection (0, 5)", type: "intersection" },
    ],
    tableX: [-2, -1, 0, 1, 2],
  },
  {
    id: "q2-ii",
    label: "Q2(ii): 3x-2 & 10-x",
    title: "Intersection of Two Lines",
    subtitle: "3x - 2 = 10 - x ➔ 4x = 12 ➔ Intersects at (3, 7)",
    mode: "lines",
    equation1Text: "y = 3x - 2",
    equation2Text: "y = 10 - x",
    xRange: [0, 6],
    yRange: [0, 12],
    f1: (x) => 3 * x - 2,
    f2: (x) => 10 - x,
    keyPoints: [
      { x: 3, y: 7, label: "Intersection (3, 7)", type: "intersection" },
    ],
    tableX: [1, 2, 3, 4, 5],
  },
  {
    id: "q2-iii",
    label: "Q2(iii): 2x-4 & 3x-1",
    title: "Intersection in Quadrant III",
    subtitle: "2x - 4 = 3x - 1 ➔ -x = 3 ➔ Intersects at (-3, -10)",
    mode: "lines",
    equation1Text: "y = 2x - 4",
    equation2Text: "y = 3x - 1",
    xRange: [-6, 1],
    yRange: [-15, 0],
    f1: (x) => 2 * x - 4,
    f2: (x) => 3 * x - 1,
    keyPoints: [
      { x: -3, y: -10, label: "Intersection (-3, -10)", type: "intersection" },
    ],
    tableX: [-5, -4, -3, -2, -1],
  },
  {
    id: "q2-iv",
    label: "Q2(iv): -3x-4 & ½x+3",
    title: "Intersection in Quadrant II",
    subtitle: "-3x - 4 = 0.5x + 3 ➔ -3.5x = 7 ➔ Intersects at (-2, 2)",
    mode: "lines",
    equation1Text: "y = -3x - 4",
    equation2Text: "y = 0.5x + 3",
    xRange: [-5, 2],
    yRange: [-4, 6],
    f1: (x) => -3 * x - 4,
    f2: (x) => 0.5 * x + 3,
    keyPoints: [
      { x: -2, y: 2, label: "Intersection (-2, 2)", type: "intersection" },
    ],
    tableX: [-4, -3, -2, -1, 0],
  },
  // 3. Line and Quadratic Parabola (Example 9 & Ex 2.2 Q2 v-viii)
  {
    id: "ex9",
    label: "Ex 9: Line & Parabola",
    title: "Intersection of Line & Parabola",
    subtitle: "Line y = -x + 3 and Parabola y = x² - 6x + 3 intersecting at 2 points",
    mode: "parabola",
    equation1Text: "y = -x + 3",
    equation2Text: "y = x² - 6x + 3",
    xRange: [-1, 7],
    yRange: [-8, 7],
    f1: (x) => -x + 3,
    f2: (x) => x * x - 6 * x + 3,
    keyPoints: [
      { x: 0, y: 3, label: "Point A (0, 3)", type: "intersection" },
      { x: 5, y: -2, label: "Point B (5, -2)", type: "intersection" },
      { x: 3, y: -6, label: "Vertex (3, -6)", type: "vertex" },
    ],
    tableX: [0, 1, 2, 3, 4, 5, 6],
  },
  {
    id: "q2-v",
    label: "Q2(v): x - 1 & x² - 4x + 3",
    title: "Line Secant to Parabola",
    subtitle: "x - 1 = x² - 4x + 3 ➔ x² - 5x + 4 = 0 ➔ Intersects at (1, 0) and (4, 3)",
    mode: "parabola",
    equation1Text: "y = x - 1",
    equation2Text: "y = x² - 4x + 3",
    xRange: [-0.5, 5.5],
    yRange: [-2.5, 6],
    f1: (x) => x - 1,
    f2: (x) => x * x - 4 * x + 3,
    keyPoints: [
      { x: 1, y: 0, label: "(1, 0)", type: "intersection" },
      { x: 4, y: 3, label: "(4, 3)", type: "intersection" },
      { x: 2, y: -1, label: "Vertex (2, -1)", type: "vertex" },
    ],
    tableX: [0, 1, 2, 3, 4, 5],
  },
  {
    id: "q2-vi",
    label: "Q2(vi): 3x+4 & x²+2x-8",
    title: "Line Secant to Parabola",
    subtitle: "x² + 2x - 8 = 3x + 4 ➔ x² - x - 12 = 0 ➔ Intersects at (4, 16) and (-3, -5)",
    mode: "parabola",
    equation1Text: "y = 3x + 4",
    equation2Text: "y = x² + 2x - 8",
    xRange: [-5, 6],
    yRange: [-12, 20],
    f1: (x) => 3 * x + 4,
    f2: (x) => x * x + 2 * x - 8,
    keyPoints: [
      { x: 4, y: 16, label: "(4, 16)", type: "intersection" },
      { x: -3, y: -5, label: "(-3, -5)", type: "intersection" },
      { x: -1, y: -9, label: "Vertex (-1, -9)", type: "vertex" },
    ],
    tableX: [-4, -3, -1, 2, 4, 5],
  },
  {
    id: "q2-vii",
    label: "Q2(vii): -2x-1 & x²-4x",
    title: "Line Tangent to Parabola",
    subtitle: "x² - 4x = -2x - 1 ➔ (x - 1)² = 0 ➔ Single contact point at (1, -3)",
    mode: "parabola",
    equation1Text: "y = -2x - 1",
    equation2Text: "y = x² - 4x",
    xRange: [-2, 5],
    yRange: [-6, 6],
    f1: (x) => -2 * x - 1,
    f2: (x) => x * x - 4 * x,
    keyPoints: [
      { x: 1, y: -3, label: "Tangent Contact (1, -3)", type: "intersection" },
      { x: 2, y: -4, label: "Vertex (2, -4)", type: "vertex" },
    ],
    tableX: [0, 1, 2, 3, 4],
  },
  {
    id: "q2-viii",
    label: "Q2(viii): -x²-3x+2 & x+6",
    title: "Line Tangent to Inverted Parabola",
    subtitle: "-x² - 3x + 2 = x + 6 ➔ (x + 2)² = 0 ➔ Single contact point at (-2, 4)",
    mode: "parabola",
    equation1Text: "y = x + 6",
    equation2Text: "y = -x² - 3x + 2",
    xRange: [-5, 2],
    yRange: [-8, 8],
    f1: (x) => x + 6,
    f2: (x) => -x * x - 3 * x + 2,
    keyPoints: [
      { x: -2, y: 4, label: "Tangent Contact (-2, 4)", type: "intersection" },
      { x: -1.5, y: 4.25, label: "Vertex (-1.5, 4.25)", type: "vertex" },
    ],
    tableX: [-4, -3, -2, -1, 0],
  },
];

export default function IntersectionGraphSim({
  initialMode = "axes",
  initialPreset,
  allowSwitching = true,
}: Props) {
  // Find matching default preset
  const defaultPreset =
    PRESETS.find((p) => p.id === initialPreset) ??
    PRESETS.find((p) => p.mode === initialMode) ??
    PRESETS[0];

  const [activePreset, setActivePreset] = useState<PresetConfig>(defaultPreset);
  const [hoveredX, setHoveredX] = useState<number | null>(null);
  const [showTable, setShowTable] = useState<boolean>(true);

  useEffect(() => {
    const match =
      PRESETS.find((p) => p.id === initialPreset) ??
      PRESETS.find((p) => p.mode === initialMode);
    if (match) {
      setActivePreset(match);
      setHoveredX(null);
    }
  }, [initialPreset, initialMode]);

  // SVG coordinate transform helpers
  const svgW = 600;
  const svgH = 360;
  const pad = 44;

  const [minX, maxX] = activePreset.xRange;
  const [minY, maxY] = activePreset.yRange;

  const toSvgX = (x: number) => pad + ((x - minX) / (maxX - minX)) * (svgW - 2 * pad);
  const toSvgY = (y: number) => svgH - pad - ((y - minY) / (maxY - minY)) * (svgH - 2 * pad);

  // Build SVG polyline points
  const steps = 100;
  const curvePoints1: string[] = [];
  const curvePoints2: string[] = [];

  for (let i = 0; i <= steps; i++) {
    const x = minX + (i / steps) * (maxX - minX);
    const y1 = activePreset.f1(x);
    if (Number.isFinite(y1) && y1 >= minY - 5 && y1 <= maxY + 5) {
      curvePoints1.push(`${toSvgX(x)},${toSvgY(y1)}`);
    }
    if (activePreset.f2) {
      const y2 = activePreset.f2(x);
      if (Number.isFinite(y2) && y2 >= minY - 5 && y2 <= maxY + 5) {
        curvePoints2.push(`${toSvgX(x)},${toSvgY(y2)}`);
      }
    }
  }

  // Generate grid lines
  const xTicks: number[] = [];
  const xSpan = maxX - minX;
  const xStep = xSpan > 8 ? 2 : 1;
  for (let x = Math.ceil(minX); x <= Math.floor(maxX); x += xStep) {
    xTicks.push(x);
  }

  const yTicks: number[] = [];
  const ySpan = maxY - minY;
  const yStep = ySpan > 10 ? 2 : 1;
  for (let y = Math.ceil(minY); y <= Math.floor(maxY); y += yStep) {
    yTicks.push(y);
  }

  return (
    <div className="my-8 not-prose w-full max-w-3xl mx-auto rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-teal-50 text-[#00A890]">
              <span className="material-symbols-outlined text-[16px]">polyline</span>
            </span>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#00A890]">
              Interactive Graphing Lab • Section 2.2
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] mt-1">
            {activePreset.title}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">{activePreset.subtitle}</p>
        </div>

        {/* Preset Selector */}
        {allowSwitching && (
          <div className="flex flex-wrap items-center gap-1.5 bg-slate-100/90 p-1 rounded-xl border border-slate-200 text-xs font-semibold">
            {PRESETS.map((p) => {
              const active = p.id === activePreset.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActivePreset(p)}
                  className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                    active
                      ? "bg-[#0F172A] text-white shadow-xs font-bold"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Equations Legend */}
      <div className="flex flex-wrap items-center gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200/80 text-xs">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-blue-600" />
          <span className="font-mono font-bold text-slate-800">
            {activePreset.equation1Text}
          </span>
        </div>
        {activePreset.equation2Text && (
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-emerald-500" />
            <span className="font-mono font-bold text-slate-800">
              {activePreset.equation2Text}
            </span>
          </div>
        )}
        <div className="ml-auto flex items-center gap-2">
          <span className="flex h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
          <span className="text-slate-500 text-[11px]">Intersection / Intercept Points</span>
        </div>
      </div>

      {/* Interactive Responsive SVG Graph */}
      <div className="relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 text-white p-2">
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="w-full h-auto select-none overflow-visible"
        >
          {/* Subtle Grid Lines */}
          <g opacity="0.15" stroke="currentColor" strokeWidth="0.8">
            {xTicks.map((x) => (
              <line
                key={`grid-x-${x}`}
                x1={toSvgX(x)}
                y1={pad}
                x2={toSvgX(x)}
                y2={svgH - pad}
              />
            ))}
            {yTicks.map((y) => (
              <line
                key={`grid-y-${y}`}
                x1={pad}
                y1={toSvgY(y)}
                x2={svgW - pad}
                y2={toSvgY(y)}
              />
            ))}
          </g>

          {/* Coordinate Axes (X and Y = 0) */}
          <g stroke="#94A3B8" strokeWidth="1.5">
            {/* X-axis */}
            {minY <= 0 && maxY >= 0 && (
              <line
                x1={pad - 10}
                y1={toSvgY(0)}
                x2={svgW - pad + 15}
                y2={toSvgY(0)}
              />
            )}
            {/* Y-axis */}
            {minX <= 0 && maxX >= 0 && (
              <line
                x1={toSvgX(0)}
                y1={svgH - pad + 10}
                x2={toSvgX(0)}
                y2={pad - 15}
              />
            )}
          </g>

          {/* Axis Arrowheads */}
          <text
            x={svgW - pad + 18}
            y={toSvgY(0) + 4}
            fill="#94A3B8"
            fontSize="10"
            fontFamily="monospace"
            fontWeight="bold"
          >
            x
          </text>
          <text
            x={toSvgX(0) - 4}
            y={pad - 18}
            fill="#94A3B8"
            fontSize="10"
            fontFamily="monospace"
            fontWeight="bold"
          >
            y
          </text>

          {/* Tick Labels */}
          <g fill="#94A3B8" fontSize="9" fontFamily="monospace">
            {xTicks.map((x) => (
              <text key={`tx-${x}`} x={toSvgX(x)} y={toSvgY(0) + 14} textAnchor="middle">
                {x}
              </text>
            ))}
            {yTicks
              .filter((y) => y !== 0)
              .map((y) => (
                <text key={`ty-${y}`} x={toSvgX(0) - 8} y={toSvgY(y) + 3} textAnchor="end">
                  {y}
                </text>
              ))}
          </g>

          {/* Curve 1 */}
          <polyline
            fill="none"
            stroke="#3B82F6"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={curvePoints1.join(" ")}
          />

          {/* Curve 2 (if present) */}
          {curvePoints2.length > 0 && (
            <polyline
              fill="none"
              stroke="#10B981"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={curvePoints2.join(" ")}
            />
          )}

          {/* Key Intersecting Points and Callouts */}
          {activePreset.keyPoints.map((pt, i) => {
            const sx = toSvgX(pt.x);
            const sy = toSvgY(pt.y);
            const isIntercept = pt.type === "intercept";
            const isVertex = pt.type === "vertex";
            const col = isIntercept ? "#EC4899" : isVertex ? "#F59E0B" : "#EF4444";

            return (
              <g key={`pt-${i}`} className="cursor-pointer">
                {/* Glow ring */}
                <circle cx={sx} cy={sy} r="9" fill={col} opacity="0.3" />
                {/* Solid core */}
                <circle cx={sx} cy={sy} r="4.5" fill={col} stroke="#FFFFFF" strokeWidth="2" />
                {/* Coordinate badge */}
                <rect
                  x={sx + 8}
                  y={sy - 20}
                  width={pt.label.length * 6.5 + 14}
                  height="18"
                  rx="5"
                  fill="#0F172A"
                  stroke={col}
                  strokeWidth="1"
                  opacity="0.95"
                />
                <text
                  x={sx + 15}
                  y={sy - 8}
                  fill="#FFFFFF"
                  fontSize="9.5"
                  fontFamily="monospace"
                  fontWeight="bold"
                >
                  {pt.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Table of Values & Algebraic Verification Toggle */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowTable((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-[#00A890] transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">
              {showTable ? "expand_less" : "expand_more"}
            </span>
            <span>{showTable ? "Hide Points Table" : "Show Points Table"}</span>
          </button>
          <span className="text-[11px] text-slate-600 font-mono">
            {activePreset.keyPoints.length} Key Feature Points Detected
          </span>
        </div>

        {showTable && (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-slate-50/50 p-4">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-mono">
                  <th className="pb-2 font-bold">x</th>
                  <th className="pb-2 font-bold text-blue-600">{activePreset.equation1Text}</th>
                  {activePreset.equation2Text && (
                    <th className="pb-2 font-bold text-emerald-600">
                      {activePreset.equation2Text}
                    </th>
                  )}
                  <th className="pb-2 font-bold text-slate-700">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {activePreset.tableX.map((xVal) => {
                  const y1 = Math.round(activePreset.f1(xVal) * 100) / 100;
                  const y2 = activePreset.f2
                    ? Math.round(activePreset.f2(xVal) * 100) / 100
                    : null;
                  const isMatch = y2 !== null && Math.abs(y1 - y2) < 0.05;
                  const isAxisCut = xVal === 0 || y1 === 0 || (y2 !== null && y2 === 0);

                  return (
                    <tr
                      key={`row-${xVal}`}
                      className={
                        isMatch
                          ? "bg-rose-50/80 font-bold text-rose-900"
                          : isAxisCut
                            ? "bg-amber-50/60 font-semibold"
                            : ""
                      }
                    >
                      <td className="py-2">{xVal}</td>
                      <td className="py-2 text-blue-700 font-bold">{y1}</td>
                      {y2 !== null && (
                        <td className="py-2 text-emerald-700 font-bold">{y2}</td>
                      )}
                      <td className="py-2">
                        {isMatch ? (
                          <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px]">
                            Intersection Point!
                          </span>
                        ) : isAxisCut ? (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px]">
                            Axis Intercept
                          </span>
                        ) : (
                          <span className="text-slate-400 text-[10px]">Regular Point</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Mathematical Principle Callout */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:p-5 text-xs text-slate-700 leading-relaxed space-y-1">
        <div className="font-bold text-[#0F172A] flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[16px] text-[#00A890]">
            lightbulb
          </span>
          <span>Core Principle of Intersection:</span>
        </div>
        <p>
          A point $(x, y)$ is on a graph if and only if its coordinates satisfy the equation.
          Therefore, an intersection between two curves means <strong>both rules output the same $y$ for the exact same input $x$</strong> ($f(x) = g(x)$). 
          Graphically, it is the meeting point; algebraically, it is the simultaneous solution!
        </p>
      </div>
    </div>
  );
}
