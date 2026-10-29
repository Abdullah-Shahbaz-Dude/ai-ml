"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { renderLatexToHtml } from "@/lib/katexHelper";

export type VertexPresetKey =
  | "q1-i"
  | "q1-ii"
  | "q1-iii"
  | "q1-iv"
  | "q1-v"
  | "q1-vi"
  | "q2-i"
  | "q2-ii"
  | "q2-iii"
  | "q2-iv"
  | "q2-v"
  | "q2-vi";

export type VertexViewMode = "graph" | "stepper" | "both";

interface PresetConfig {
  title: string;
  funcLatex: string;
  a: number;
  b: number;
  c: number;
  h: number; // -b / (2a)
  k: number; // c - b^2 / (4a)
  isMin: boolean; // a > 0
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  xIntercepts?: number[];
  yIntercept: number;
  steps: {
    title: string;
    latex: string;
    explanation: string;
  }[];
}

const PRESETS: Record<VertexPresetKey, PresetConfig> = {
  "q1-i": {
    title: "Q1 (i): f(x) = x² + 6x + 13",
    funcLatex: "f(x) = x^2 + 6x + 13",
    a: 1,
    b: 6,
    c: 13,
    h: -3,
    k: 4,
    isMin: true,
    xMin: -8,
    xMax: 2,
    yMin: 0,
    yMax: 24,
    yIntercept: 13,
    steps: [
      {
        title: "Identify Parabola Direction",
        latex: "a = 1 > 0 \\implies \\text{Opens Upward } (\\text{Minimum exists})",
        explanation: "Since the leading coefficient is positive, the vertex is the lowest point.",
      },
      {
        title: "Group x-terms & Complete the Square",
        latex: "f(x) = (x^2 + 6x + 9) + 13 - 9",
        explanation: "Add and subtract (6/2)² = 9 to create a perfect square trinomial.",
      },
      {
        title: "Vertex Form",
        latex: "f(x) = (x + 3)^2 + 4",
        explanation: "Since (x + 3)² ≥ 0 for all real x, the minimum occurs at x = -3.",
      },
      {
        title: "Minimum Value & Conclusion",
        latex: "\\min f(x) = 4 \\quad \\text{at } x = -3",
        explanation: "The vertex is at (-3, 4). Range is [4, ∞).",
      },
    ],
  },
  "q1-ii": {
    title: "Q1 (ii): f(x) = x² + 4x",
    funcLatex: "f(x) = x^2 + 4x",
    a: 1,
    b: 4,
    c: 0,
    h: -2,
    k: -4,
    isMin: true,
    xMin: -6,
    xMax: 2,
    yMin: -6,
    yMax: 12,
    xIntercepts: [-4, 0],
    yIntercept: 0,
    steps: [
      {
        title: "Identify Parabola Direction",
        latex: "a = 1 > 0 \\implies \\text{Opens Upward } (\\text{Minimum exists})",
        explanation: "Since a > 0, the curve possesses an absolute minimum.",
      },
      {
        title: "Complete the Square",
        latex: "f(x) = (x^2 + 4x + 4) - 4 = (x + 2)^2 - 4",
        explanation: "Add and subtract (4/2)² = 4.",
      },
      {
        title: "Minimum Value & Conclusion",
        latex: "\\min f(x) = -4 \\quad \\text{at } x = -2",
        explanation: "Vertex is (-2, -4). Range is [-4, ∞).",
      },
    ],
  },
  "q1-iii": {
    title: "Q1 (iii): f(x) = -x² + 8x + 13",
    funcLatex: "f(x) = -x^2 + 8x + 13",
    a: -1,
    b: 8,
    c: 13,
    h: 4,
    k: 29,
    isMin: false,
    xMin: -2,
    xMax: 10,
    yMin: 0,
    yMax: 35,
    yIntercept: 13,
    steps: [
      {
        title: "Identify Parabola Direction",
        latex: "a = -1 < 0 \\implies \\text{Opens Downward } (\\text{Maximum exists})",
        explanation: "Negative leading coefficient means the vertex is the highest peak.",
      },
      {
        title: "Factor Negative Sign from x-terms",
        latex: "f(x) = -(x^2 - 8x) + 13",
        explanation: "Pull out -1 from x² and 8x.",
      },
      {
        title: "Complete the Square Inside Parentheses",
        latex: "f(x) = -(x^2 - 8x + 16) + 13 + 16 = -(x - 4)^2 + 29",
        explanation: "Adding 16 inside multiplies by -1, so add +16 outside to balance.",
      },
      {
        title: "Maximum Value & Conclusion",
        latex: "\\max f(x) = 29 \\quad \\text{at } x = 4",
        explanation: "Vertex is (4, 29). Range is (-∞, 29].",
      },
    ],
  },
  "q1-iv": {
    title: "Q1 (iv): f(x) = -x² - 3x - 5",
    funcLatex: "f(x) = -x^2 - 3x - 5",
    a: -1,
    b: -3,
    c: -5,
    h: -1.5,
    k: -2.75,
    isMin: false,
    xMin: -5,
    xMax: 2,
    yMin: -15,
    yMax: 1,
    yIntercept: -5,
    steps: [
      {
        title: "Factor Leading Coefficient",
        latex: "f(x) = -(x^2 + 3x) - 5",
        explanation: "Since a = -1 < 0, the function has an absolute maximum.",
      },
      {
        title: "Complete the Square",
        latex: "f(x) = -\\left(x^2 + 3x + \\frac{9}{4}\\right) - 5 + \\frac{9}{4} = -\\left(x + \\frac{3}{2}\\right)^2 - \\frac{11}{4}",
        explanation: "Add and balance (3/2)² = 9/4. Note -5 + 9/4 = -11/4.",
      },
      {
        title: "Maximum Value & Conclusion",
        latex: "\\max f(x) = -\\frac{11}{4} = -2.75 \\quad \\text{at } x = -\\frac{3}{2} = -1.5",
        explanation: "Vertex is (-1.5, -2.75). Range is (-∞, -2.75].",
      },
    ],
  },
  "q1-v": {
    title: "Q1 (v): f(x) = 3x² + 6x - 13",
    funcLatex: "f(x) = 3x^2 + 6x - 13",
    a: 3,
    b: 6,
    c: -13,
    h: -1,
    k: -16,
    isMin: true,
    xMin: -5,
    xMax: 3,
    yMin: -20,
    yMax: 20,
    yIntercept: -13,
    steps: [
      {
        title: "Factor Leading Coefficient 3",
        latex: "f(x) = 3(x^2 + 2x) - 13",
        explanation: "Since a = 3 > 0, the parabola opens upwards (minimum).",
      },
      {
        title: "Complete Square Inside Parentheses",
        latex: "f(x) = 3(x^2 + 2x + 1) - 13 - 3(1) = 3(x + 1)^2 - 16",
        explanation: "Adding 1 inside multiplies by 3, so subtract 3 outside.",
      },
      {
        title: "Minimum Value & Conclusion",
        latex: "\\min f(x) = -16 \\quad \\text{at } x = -1",
        explanation: "Vertex is (-1, -16). Range is [-16, ∞).",
      },
    ],
  },
  "q1-vi": {
    title: "Q1 (vi): f(x) = -2x² - x + 21",
    funcLatex: "f(x) = -2x^2 - x + 21",
    a: -2,
    b: -1,
    c: 21,
    h: -0.25,
    k: 21.125,
    isMin: false,
    xMin: -5,
    xMax: 4,
    yMin: -5,
    yMax: 26,
    yIntercept: 21,
    steps: [
      {
        title: "Factor Leading Coefficient -2",
        latex: "f(x) = -2\\left(x^2 + \\frac{1}{2}x\\right) + 21",
        explanation: "Since a = -2 < 0, the function has an absolute maximum.",
      },
      {
        title: "Complete the Square",
        latex: "f(x) = -2\\left(x^2 + \\frac{1}{2}x + \\frac{1}{16}\\right) + 21 + 2\\left(\\frac{1}{16}\\right) = -2\\left(x + \\frac{1}{4}\\right)^2 + \\frac{169}{8}",
        explanation: "Add (1/4)² = 1/16 inside, balance with +2/16 = +1/8 outside. 21 + 1/8 = 169/8.",
      },
      {
        title: "Maximum Value & Conclusion",
        latex: "\\max f(x) = \\frac{169}{8} = 21.125 \\quad \\text{at } x = -\\frac{1}{4} = -0.25",
        explanation: "Vertex is (-0.25, 21.125). Range is (-∞, 21.125].",
      },
    ],
  },
  "q2-i": {
    title: "Q2 (i): Sketch f(x) = x² - 4x",
    funcLatex: "f(x) = x^2 - 4x",
    a: 1,
    b: -4,
    c: 0,
    h: 2,
    k: -4,
    isMin: true,
    xMin: -2,
    xMax: 6,
    yMin: -6,
    yMax: 10,
    xIntercepts: [0, 4],
    yIntercept: 0,
    steps: [
      {
        title: "Vertex & Axis of Symmetry",
        latex: "h = -\\frac{b}{2a} = -\\frac{-4}{2(1)} = 2, \\quad k = f(2) = 2^2 - 4(2) = -4",
        explanation: "Vertex point is (2, -4). Axis of symmetry is x = 2.",
      },
      {
        title: "Intercepts for Sketching",
        latex: "x\\text{-intercepts: } x(x-4)=0 \\implies x=0, 4. \\quad y\\text{-intercept: } (0,0)",
        explanation: "The curve crosses the x-axis at (0, 0) and (4, 0).",
      },
      {
        title: "Domain and Range",
        latex: "\\text{Domain: } \\mathbb{R} = (-\\infty, \\infty), \\quad \\text{Range: } [-4, \\infty)",
        explanation: "Quadratic domain is always all real numbers. Since a > 0, y values start at k = -4.",
      },
    ],
  },
  "q2-ii": {
    title: "Q2 (ii): Sketch f(x) = x² - 5x + 6",
    funcLatex: "f(x) = x^2 - 5x + 6",
    a: 1,
    b: -5,
    c: 6,
    h: 2.5,
    k: -0.25,
    isMin: true,
    xMin: 0,
    xMax: 5,
    yMin: -2,
    yMax: 8,
    xIntercepts: [2, 3],
    yIntercept: 6,
    steps: [
      {
        title: "Vertex Coordinates",
        latex: "h = \\frac{5}{2} = 2.5, \\quad k = f(2.5) = (2.5)^2 - 5(2.5) + 6 = -0.25 = -\\frac{1}{4}",
        explanation: "Minimum point is (2.5, -0.25).",
      },
      {
        title: "Intercepts for Sketching",
        latex: "x\\text{-intercepts: } (x-2)(x-3)=0 \\implies x=2, 3. \\quad y\\text{-intercept: } (0, 6)",
        explanation: "Parabola passes symmetrically between roots x = 2 and x = 3.",
      },
      {
        title: "Domain and Range",
        latex: "\\text{Domain: } \\mathbb{R}, \\quad \\text{Range: } \\left[-\\frac{1}{4}, \\infty\\right)",
        explanation: "Lowest value is -1/4.",
      },
    ],
  },
  "q2-iii": {
    title: "Q2 (iii): Sketch f(x) = -x² + 2x - 8",
    funcLatex: "f(x) = -x^2 + 2x - 8",
    a: -1,
    b: 2,
    c: -8,
    h: 1,
    k: -7,
    isMin: false,
    xMin: -3,
    xMax: 5,
    yMin: -18,
    yMax: -2,
    yIntercept: -8,
    steps: [
      {
        title: "Vertex Coordinates",
        latex: "h = -\\frac{2}{2(-1)} = 1, \\quad k = f(1) = -(1)^2 + 2(1) - 8 = -7",
        explanation: "Maximum point is (1, -7). Opens downward (a = -1 < 0).",
      },
      {
        title: "Discriminant & Intercepts",
        latex: "D = b^2 - 4ac = 4 - 4(-1)(-8) = -28 < 0 \\implies \\text{No real } x\\text{-intercepts}",
        explanation: "Entire curve lies strictly below the x-axis. y-intercept is (0, -8).",
      },
      {
        title: "Domain and Range",
        latex: "\\text{Domain: } \\mathbb{R}, \\quad \\text{Range: } (-\\infty, -7]",
        explanation: "Highest y-value is -7.",
      },
    ],
  },
  "q2-iv": {
    title: "Q2 (iv): Sketch f(x) = x² - 4x + 4",
    funcLatex: "f(x) = x^2 - 4x + 4",
    a: 1,
    b: -4,
    c: 4,
    h: 2,
    k: 0,
    isMin: true,
    xMin: -1,
    xMax: 5,
    yMin: -1,
    yMax: 9,
    xIntercepts: [2],
    yIntercept: 4,
    steps: [
      {
        title: "Complete Square & Vertex",
        latex: "f(x) = (x - 2)^2 + 0 \\implies \\text{Vertex at } (2, 0)",
        explanation: "Vertex touches the x-axis as a point of tangency.",
      },
      {
        title: "Intercepts",
        latex: "x\\text{-intercept: } (2, 0) \\text{ (double root)}, \\quad y\\text{-intercept: } (0, 4)",
        explanation: "Minimum point is (2, 0).",
      },
      {
        title: "Domain and Range",
        latex: "\\text{Domain: } \\mathbb{R}, \\quad \\text{Range: } [0, \\infty)",
        explanation: "Since (x - 2)² is always non-negative, range is [0, ∞).",
      },
    ],
  },
  "q2-v": {
    title: "Q2 (v): Sketch f(x) = x² + 2x - 8.3",
    funcLatex: "f(x) = x^2 + 2x - 8.3",
    a: 1,
    b: 2,
    c: -8.3,
    h: -1,
    k: -9.3,
    isMin: true,
    xMin: -5,
    xMax: 3,
    yMin: -12,
    yMax: 8,
    yIntercept: -8.3,
    steps: [
      {
        title: "Vertex Coordinates",
        latex: "h = -\\frac{2}{2(1)} = -1, \\quad k = f(-1) = 1 - 2 - 8.3 = -9.3",
        explanation: "Minimum point is (-1, -9.3).",
      },
      {
        title: "Vertex Form & Intercepts",
        latex: "f(x) = (x + 1)^2 - 9.3, \\quad y\\text{-intercept: } (0, -8.3)",
        explanation: "Roots occur at x = -1 ± √9.3 ≈ -4.05 and 2.05.",
      },
      {
        title: "Domain and Range",
        latex: "\\text{Domain: } \\mathbb{R}, \\quad \\text{Range: } [-9.3, \\infty)",
        explanation: "Minimum value is -9.3.",
      },
    ],
  },
  "q2-vi": {
    title: "Q2 (vi): Sketch f(x) = 6 - x - x²",
    funcLatex: "f(x) = -x^2 - x + 6",
    a: -1,
    b: -1,
    c: 6,
    h: -0.5,
    k: 6.25,
    isMin: false,
    xMin: -4,
    xMax: 3,
    yMin: -6,
    yMax: 8,
    xIntercepts: [-3, 2],
    yIntercept: 6,
    steps: [
      {
        title: "Standard Form & Direction",
        latex: "f(x) = -x^2 - x + 6 \\implies a = -1 < 0 \\text{ (Opens downward)}",
        explanation: "The vertex is an absolute maximum peak.",
      },
      {
        title: "Vertex Coordinates",
        latex: "h = -\\frac{-1}{2(-1)} = -0.5, \\quad k = f(-0.5) = 6 - (-0.5) - (-0.5)^2 = 6.25 = \\frac{25}{4}",
        explanation: "Maximum point is (-0.5, 6.25).",
      },
      {
        title: "Domain and Range",
        latex: "\\text{Domain: } \\mathbb{R}, \\quad \\text{Range: } \\left(-\\infty, \\frac{25}{4}\\right] = (-\\infty, 6.25]",
        explanation: "Roots are x = -3 and x = 2.",
      },
    ],
  },
};

interface Props {
  initialPreset?: VertexPresetKey;
  initialViewMode?: VertexViewMode;
  allowSwitching?: boolean;
}

export default function QuadraticVertexSim({
  initialPreset = "q1-i",
  initialViewMode = "graph",
  allowSwitching = true,
}: Props) {
  const [presetKey, setPresetKey] = useState<VertexPresetKey>(initialPreset);
  const [viewMode, setViewMode] = useState<VertexViewMode>(initialViewMode);

  useEffect(() => {
    if (!allowSwitching && initialPreset) {
      setPresetKey(initialPreset);
    }
  }, [initialPreset, allowSwitching]);

  const cfg = useMemo(() => PRESETS[presetKey] || PRESETS["q1-i"], [presetKey]);

  // Interactive probe point x
  const [probeX, setProbeX] = useState<number>(cfg.h);
  useEffect(() => {
    setProbeX(cfg.h);
  }, [cfg.h]);

  const probeY = useMemo(() => {
    const y = cfg.a * probeX * probeX + cfg.b * probeX + cfg.c;
    return Number(y.toFixed(2));
  }, [cfg, probeX]);

  // Coordinate transforms for SVG Canvas (viewBox 0 0 680 320)
  const svgW = 680;
  const svgH = 320;
  const padL = 60;
  const padR = 30;
  const padT = 30;
  const padB = 40;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const toSvgX = (x: number) => padL + ((x - cfg.xMin) / (cfg.xMax - cfg.xMin)) * plotW;
  const toSvgY = (y: number) => padT + plotH - ((y - cfg.yMin) / (cfg.yMax - cfg.yMin)) * plotH;

  // Build Parabola Curve Path
  const curvePath = useMemo(() => {
    const pts: string[] = [];
    const step = (cfg.xMax - cfg.xMin) / 100;
    for (let x = cfg.xMin; x <= cfg.xMax + 0.001; x += step) {
      const y = cfg.a * x * x + cfg.b * x + cfg.c;
      const sx = toSvgX(x);
      const sy = toSvgY(y);
      pts.push(`${sx.toFixed(1)},${sy.toFixed(1)}`);
    }
    return `M ${pts.join(" L ")}`;
  }, [cfg]);

  // Vertex SVG Coordinates
  const vx = toSvgX(cfg.h);
  const vy = toSvgY(cfg.k);
  const px = toSvgX(probeX);
  const py = toSvgY(probeY);

  // Render 1: Mathematical Parabola & Range Graph
  const renderParabolaGraph = () => (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
      {/* Graph Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-teal-50 text-[#00A890]">
            <span className="material-symbols-outlined text-lg">show_chart</span>
          </span>
          <div className="flex items-center gap-2">
            <span
              className="text-sm font-bold text-slate-800 [&_.katex]:text-[1.05em]"
              dangerouslySetInnerHTML={{ __html: renderLatexToHtml(cfg.funcLatex, false) }}
            />
            <span className="text-slate-300">•</span>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 font-sans">
              {cfg.isMin ? "Minimum Vertex Form" : "Maximum Vertex Form"}
            </span>
          </div>
        </div>
        <span className="font-mono text-xs font-black text-[#00A890] bg-[#E6FAF7] px-2.5 py-1 rounded-lg border border-teal-200 tabular-nums">
          Probe: ({probeX.toFixed(2)}, {probeY.toFixed(2)})
        </span>
      </div>

      {/* SVG Canvas */}
      <div className="relative rounded-2xl border border-slate-800 bg-[#090D16] p-3 sm:p-4 overflow-hidden shadow-inner">
        <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto select-none overflow-visible">
          {/* Grid lines */}
          {/* Vertical axis line (x = 0) */}
          {cfg.xMin <= 0 && cfg.xMax >= 0 && (
            <line
              x1={toSvgX(0)}
              y1={padT}
              x2={toSvgX(0)}
              y2={svgH - padB}
              stroke="#334155"
              strokeWidth="1.5"
            />
          )}
          {/* Horizontal axis line (y = 0) */}
          {cfg.yMin <= 0 && cfg.yMax >= 0 && (
            <line
              x1={padL}
              y1={toSvgY(0)}
              x2={svgW - padR}
              y2={toSvgY(0)}
              stroke="#334155"
              strokeWidth="1.5"
            />
          )}

          {/* Range Highlighting Ray on y-axis */}
          {cfg.isMin ? (
            <line
              x1={padL - 12}
              y1={toSvgY(cfg.k)}
              x2={padL - 12}
              y2={padT}
              stroke="#10B981"
              strokeWidth="4"
              strokeLinecap="round"
            />
          ) : (
            <line
              x1={padL - 12}
              y1={toSvgY(cfg.k)}
              x2={padL - 12}
              y2={svgH - padB}
              stroke="#F43F5E"
              strokeWidth="4"
              strokeLinecap="round"
            />
          )}
          <text
            x={padL - 18}
            y={toSvgY(cfg.k) + (cfg.isMin ? -10 : 16)}
            fill={cfg.isMin ? "#10B981" : "#F43F5E"}
            fontSize="10"
            fontFamily="monospace"
            fontWeight="bold"
            textAnchor="end"
          >
            Range: {cfg.isMin ? `[${cfg.k}, ∞)` : `(-∞, ${cfg.k}]`}
          </text>

          {/* Axis of Symmetry (Dashed Vertical Line x = h) */}
          <line
            x1={vx}
            y1={padT}
            x2={vx}
            y2={svgH - padB}
            stroke="#38BDF8"
            strokeWidth="1.8"
            strokeDasharray="4 4"
          />
          <text
            x={vx}
            y={padT - 8}
            fill="#38BDF8"
            fontSize="10"
            fontFamily="monospace"
            fontWeight="bold"
            textAnchor="middle"
          >
            Axis: x = {cfg.h}
          </text>

          {/* Parabola Curve */}
          <path
            d={curvePath}
            fill="none"
            stroke={cfg.isMin ? "#00D2B4" : "#FB7185"}
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* Vertex Point with Glow */}
          <circle
            cx={vx}
            cy={vy}
            r="8"
            fill={cfg.isMin ? "#10B981" : "#F43F5E"}
            stroke="#FFFFFF"
            strokeWidth="2.5"
            className="animate-pulse"
          />
          {/* Vertex Callout Badge */}
          <g transform={`translate(${vx}, ${vy + (cfg.isMin ? 24 : -18)})`}>
            <rect
              x="-75"
              y="-12"
              width="150"
              height="22"
              rx="5"
              fill="#0F172A"
              stroke={cfg.isMin ? "#10B981" : "#F43F5E"}
              strokeWidth="1.2"
            />
            <text
              x="0"
              y="3"
              fill="#FFFFFF"
              fontSize="10"
              fontFamily="monospace"
              fontWeight="bold"
              textAnchor="middle"
            >
              {cfg.isMin ? "MIN" : "MAX"}: ({cfg.h}, {cfg.k})
            </text>
          </g>

          {/* Interactive Probe Point with Crosshairs */}
          <line
            x1={px}
            y1={svgH - padB}
            x2={px}
            y2={py}
            stroke="#E2E8F0"
            strokeWidth="1.2"
            strokeDasharray="3 3"
          />
          <line
            x1={padL}
            y1={py}
            x2={px}
            y2={py}
            stroke="#E2E8F0"
            strokeWidth="1.2"
            strokeDasharray="3 3"
          />
          <circle
            cx={px}
            cy={py}
            r="6"
            fill="#FFFFFF"
            stroke="#0F172A"
            strokeWidth="2"
          />
        </svg>
      </div>

      {/* Live Coordinate Breakdown */}
      <div className="rounded-xl border border-teal-200/90 bg-[#F0FDFB] p-4 font-mono text-xs text-slate-800 space-y-1">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
          Live Parabola Evaluation:
        </span>
        <div className="text-sm font-semibold text-[#0F172A] tabular-nums">
          f({probeX.toFixed(2)}) = {cfg.a}·({probeX.toFixed(2)})² + ({cfg.b})·({probeX.toFixed(2)}) + ({cfg.c}) ={" "}
          <span className="text-[#00A890] font-black">{probeY}</span>
        </div>
      </div>
    </div>
  );

  // Render 2: Step-by-Step Completing the Square Showcase
  const renderCompletingSquareStepper = () => (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/60 pb-3">
        <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
          <span className="material-symbols-outlined text-sm text-[#00A890]">auto_stories</span>
          Completing the Square Algebraic Derivation
        </span>
        <div className="inline-flex items-center gap-1.5 text-xs text-slate-700 bg-white px-2.5 py-1 rounded-lg border border-slate-200 font-medium shadow-2xs shrink-0 whitespace-nowrap">
          <span className="text-slate-400 font-sans whitespace-nowrap">Form:</span>
          <span className="whitespace-nowrap inline-block" dangerouslySetInnerHTML={{ __html: renderLatexToHtml("a(x - h)^2 + k", false) }} />
        </div>
      </div>

      {/* Stepper Cards */}
      <div className="space-y-3">
        {cfg.steps.map((st, idx) => (
          <div
            key={`step-${idx}`}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs space-y-2.5"
          >
            <div className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0F172A] text-white text-[10px] font-bold">
                {idx + 1}
              </span>
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wide font-mono">
                {st.title}
              </span>
            </div>
            <div className="rounded-xl bg-slate-50/90 p-3 sm:p-4 border border-slate-200 text-[#0F172A] overflow-x-auto shadow-inner">
              <div 
                className="w-fit mx-auto max-w-none text-center [&_.katex-display]:my-0 [&_.katex]:text-sm sm:[&_.katex]:text-base"
                dangerouslySetInnerHTML={{ __html: renderLatexToHtml(st.latex, true) }}
              />
            </div>
            <p className="text-xs text-slate-600 leading-relaxed pt-0.5">
              {st.explanation}
            </p>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="not-prose my-6 w-full rounded-3xl border-2 border-slate-200/90 bg-white p-5 sm:p-7 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-teal-50 text-[#00A890]">
              <span className="material-symbols-outlined text-[16px]">functions</span>
            </span>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#00A890]">
              Quadratic Extrema Laboratory • Exercise 3.1
            </span>
          </div>
          <h3 className="text-lg sm:text-2xl font-bold text-[#0F172A] mt-0.5">
            {cfg.title}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Vertex form transformation, axis of symmetry, and global domain &amp; range analysis.
          </p>
        </div>

        {/* Extrema Badge */}
        <div className="flex items-center gap-2 font-mono text-xs self-start sm:self-auto">
          <span
            className={`px-3 py-1.5 rounded-xl border font-bold tabular-nums whitespace-nowrap ${
              cfg.isMin
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-rose-50 text-rose-700 border-rose-200"
            }`}
          >
            {cfg.isMin ? `Min = ${cfg.k} at x = ${cfg.h}` : `Max = ${cfg.k} at x = ${cfg.h}`}
          </span>
        </div>
      </div>

      {/* Preset Subpart Selector (if allowed) */}
      {allowSwitching && (
        <div className="space-y-1.5">
          <span className="text-[11px] font-mono font-bold text-slate-500 uppercase tracking-wider">
            Select Question 1 or Question 2 Sub-Part:
          </span>
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs font-bold">
            {(Object.keys(PRESETS) as VertexPresetKey[]).map((key) => {
              const isSelected = presetKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPresetKey(key)}
                  className={`px-2.5 py-1.5 rounded-xl border transition-all cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? "bg-[#0F172A] text-white border-[#0F172A] shadow-xs"
                      : "bg-slate-100/80 text-slate-700 border-slate-200 hover:bg-slate-200/80"
                  }`}
                >
                  {key.toUpperCase()}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3-Way Responsive View Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-100/90 p-1.5 rounded-2xl border border-slate-200/80">
        <span className="text-[11px] font-mono font-bold text-slate-500 uppercase px-2 flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[15px] text-[#00A890]">visibility</span>
          Arrange Display View:
        </span>
        <div className="flex items-center gap-1 font-mono text-xs font-bold">
          <button
            type="button"
            onClick={() => setViewMode("graph")}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
              viewMode === "graph"
                ? "bg-[#0F172A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 bg-white/60 hover:bg-white border border-transparent"
            }`}
          >
            <span className="material-symbols-outlined text-sm">show_chart</span>
            <span>Parabola &amp; Range Graph</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode("stepper")}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
              viewMode === "stepper"
                ? "bg-[#0F172A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 bg-white/60 hover:bg-white border border-transparent"
            }`}
          >
            <span className="material-symbols-outlined text-sm">auto_stories</span>
            <span>Completing Square Stepper</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode("both")}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
              viewMode === "both"
                ? "bg-[#0F172A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 bg-white/60 hover:bg-white border border-transparent"
            }`}
          >
            <span className="material-symbols-outlined text-sm">view_agenda</span>
            <span>Both (Stacked)</span>
          </button>
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className="space-y-6">
        {viewMode === "graph" && renderParabolaGraph()}
        {viewMode === "stepper" && renderCompletingSquareStepper()}
        {viewMode === "both" && (
          <div className="space-y-6">
            {renderParabolaGraph()}
            {renderCompletingSquareStepper()}
          </div>
        )}
      </div>

      {/* 3-Column Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Card 1: Vertex Point */}
        <div className="rounded-xl border border-teal-200 bg-[#F0FDFB] p-3.5 font-mono min-h-[110px] flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1 whitespace-nowrap">
            <span className="material-symbols-outlined text-sm text-[#00A890]">adjust</span>
            {cfg.isMin ? "Minimum Vertex Point" : "Maximum Vertex Point"}
          </span>
          <div className="text-2xl font-black text-[#0F172A] tabular-nums whitespace-nowrap my-1">
            ({cfg.h}, {cfg.k})
          </div>
          <div className="flex items-center justify-between text-xs text-slate-600 pt-1.5 border-t border-teal-200/60 whitespace-nowrap">
            <span>Extrema Value:</span>
            <span className="font-bold text-[#00A890] tabular-nums">{cfg.k}</span>
          </div>
        </div>

        {/* Card 2: Axis of Symmetry */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs font-mono min-h-[110px] flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1 whitespace-nowrap">
            <span className="material-symbols-outlined text-sm text-blue-600">vertical_align_center</span>
            Axis of Symmetry
          </span>
          <div className="text-xl sm:text-2xl font-black text-blue-600 tabular-nums whitespace-nowrap my-1 flex items-center">
            <span dangerouslySetInnerHTML={{ __html: renderLatexToHtml(`x = ${cfg.h}`, false) }} />
          </div>
          <div className="text-[11px] text-slate-500 pt-1.5 border-t border-slate-100 whitespace-nowrap flex items-center gap-1">
            <span>Formula:</span>
            <span dangerouslySetInnerHTML={{ __html: renderLatexToHtml("x = -\\frac{b}{2a}", false) }} />
          </div>
        </div>

        {/* Card 3: Domain & Range */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs text-slate-600 min-h-[110px] flex flex-col justify-between">
          <div className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">
            Domain &amp; Range:
          </div>
          <div className="text-[11px] leading-relaxed space-y-0.5">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-500 font-sans">Domain:</span>
              <span dangerouslySetInnerHTML={{ __html: renderLatexToHtml("\\mathbb{R} = (-\\infty, \\infty)", false) }} />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-slate-500 font-sans">Range:</span>
              <span dangerouslySetInnerHTML={{ __html: renderLatexToHtml(cfg.isMin ? `[${cfg.k}, \\infty)` : `(-\\infty, ${cfg.k}]`, false) }} />
            </div>
          </div>
          <div className="text-[10px] text-teal-700 font-bold pt-1.5 border-t border-slate-200/60 whitespace-nowrap">
            ★ Continuous across all x
          </div>
        </div>
      </div>

      {/* Interactive X-Scrubber (Anti-Vibration 3-Row Layout) */}
      <div className="space-y-2 bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200">
        <div className="flex items-center justify-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white border border-teal-200/90 shadow-2xs font-mono text-xs font-bold text-[#00A890] tabular-nums whitespace-nowrap">
            <span className="material-symbols-outlined text-sm text-[#00A890]">explore</span>
            <span>Probe: x = {probeX.toFixed(2)}</span>
            <span className="text-slate-300">•</span>
            <span>f(x) = {probeY.toFixed(2)}</span>
            <span className="text-slate-300">•</span>
            <span className="text-slate-500 font-semibold">{probeX === cfg.h ? "At Vertex!" : `Δx = ${(probeX - cfg.h).toFixed(2)}`}</span>
          </div>
        </div>

        <input
          type="range"
          min={cfg.xMin}
          max={cfg.xMax}
          step="0.05"
          value={probeX}
          onChange={(e) => setProbeX(parseFloat(e.target.value))}
          className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none accent-[#00A890] cursor-pointer"
        />

        <div className="flex items-center justify-between text-[11px] font-mono font-semibold text-slate-500 select-none pt-0.5">
          <span>x = {cfg.xMin}</span>
          <button
            type="button"
            onClick={() => setProbeX(cfg.h)}
            className="text-[#00A890] font-bold hover:underline cursor-pointer"
          >
            ★ Snap to Vertex (x = {cfg.h})
          </button>
          <span>x = {cfg.xMax}</span>
        </div>
      </div>
    </div>
  );
}
