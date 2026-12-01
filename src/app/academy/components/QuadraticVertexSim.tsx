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

  // Coordinate transforms for compact SVG Canvas (viewBox 0 0 680 210)
  const svgW = 680;
  const svgH = 210;
  const padL = 52;
  const padR = 24;
  const padT = 22;
  const padB = 24;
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

  // Render 1: Mathematical Parabola & Range Graph (Quarto Cosmo Light Theme)
  const renderParabolaGraph = () => (
    <div className="flex flex-col rounded-[0.375rem] border border-[#e1e1e2] bg-white p-3 sm:p-3.5 space-y-2.5">
      {/* Graph Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e1e1e2] pb-2">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded bg-[#e9f2fc] text-[#2780e3]">
            <span className="material-symbols-outlined text-[16px]">show_chart</span>
          </span>
          <div className="flex items-center gap-2">
            <span
              className="text-xs sm:text-sm font-bold text-[#373a3c] [&_.katex]:text-[1.02em]"
              dangerouslySetInnerHTML={{ __html: renderLatexToHtml(cfg.funcLatex, false) }}
            />
            <span className="text-slate-300">•</span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6c757d]">
              {cfg.isMin ? "Minimum Vertex Form" : "Maximum Vertex Form"}
            </span>
          </div>
        </div>
        <span className="font-mono text-[11px] font-semibold text-[#2780e3] bg-[#e9f2fc] px-2 py-0.5 rounded border border-[#2780e3]/25 tabular-nums">
          Probe: ({probeX.toFixed(2)}, {probeY.toFixed(2)})
        </span>
      </div>

      {/* SVG Canvas (Exact Quarto Plot Light White Theme) */}
      <div className="relative rounded-lg border border-[#cbd5e1] bg-white p-2 overflow-hidden">
        <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full max-h-[220px] h-auto select-none overflow-visible">
          {/* Subtle Light Grid Lines */}
          {[0.25, 0.5, 0.75].map((frac) => (
            <React.Fragment key={`grid-${frac}`}>
              <line
                x1={padL + frac * plotW}
                y1={padT}
                x2={padL + frac * plotW}
                y2={svgH - padB}
                stroke="#e2e8f0"
                strokeWidth="1"
              />
              <line
                x1={padL}
                y1={padT + frac * plotH}
                x2={svgW - padR}
                y2={padT + frac * plotH}
                stroke="#e2e8f0"
                strokeWidth="1"
              />
            </React.Fragment>
          ))}

          {/* Vertical axis line (x = 0) */}
          {cfg.xMin <= 0 && cfg.xMax >= 0 && (
            <line
              x1={toSvgX(0)}
              y1={padT}
              x2={toSvgX(0)}
              y2={svgH - padB}
              stroke="#64748b"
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
              stroke="#64748b"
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
              stroke="#16a34a"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          ) : (
            <line
              x1={padL - 12}
              y1={toSvgY(cfg.k)}
              x2={padL - 12}
              y2={svgH - padB}
              stroke="#dc2626"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          )}
          <text
            x={padL - 18}
            y={toSvgY(cfg.k) + (cfg.isMin ? -10 : 16)}
            fill={cfg.isMin ? "#16a34a" : "#dc2626"}
            fontSize="10"
            fontFamily="monospace"
            fontWeight="bold"
            textAnchor="end"
          >
            Range: {cfg.isMin ? `[${cfg.k}, ∞)` : `(-∞, ${cfg.k}]`}
          </text>

          {/* Axis of Symmetry (Dashed Green Line x = h matching Quarto HTML) */}
          <line
            x1={vx}
            y1={padT}
            x2={vx}
            y2={svgH - padB}
            stroke="#16a34a"
            strokeWidth="2"
            strokeDasharray="6 6"
          />
          <text
            x={vx}
            y={padT - 8}
            fill="#16a34a"
            fontSize="11"
            fontFamily="monospace"
            fontWeight="bold"
            textAnchor="middle"
          >
            Axis: x = {cfg.h}
          </text>

          {/* Parabola Curve (#2563eb Quarto Plot Blue) */}
          <path
            d={curvePath}
            fill="none"
            stroke={cfg.isMin ? "#2563eb" : "#dc2626"}
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Vertex Point */}
          <circle
            cx={vx}
            cy={vy}
            r="6.5"
            fill={cfg.isMin ? "#2563eb" : "#dc2626"}
            stroke="#ffffff"
            strokeWidth="2"
          />
          {/* Vertex Callout Badge */}
          <g transform={`translate(${vx}, ${vy + (cfg.isMin ? 24 : -18)})`}>
            <rect
              x="-72"
              y="-12"
              width="144"
              height="22"
              rx="5"
              fill="#ffffff"
              stroke={cfg.isMin ? "#2563eb" : "#dc2626"}
              strokeWidth="1.2"
            />
            <text
              x="0"
              y="3"
              fill="#1e293b"
              fontSize="10.5"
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
            stroke="#94a3b8"
            strokeWidth="1.2"
            strokeDasharray="3 3"
          />
          <line
            x1={padL}
            y1={py}
            x2={px}
            y2={py}
            stroke="#94a3b8"
            strokeWidth="1.2"
            strokeDasharray="3 3"
          />
          <circle
            cx={px}
            cy={py}
            r="5.5"
            fill="#ffffff"
            stroke="#2563eb"
            strokeWidth="2"
          />
        </svg>
      </div>

      {/* Live Coordinate Breakdown (Exact Quarto #f8fafc summary box) */}
      <div className="rounded-lg border border-[#cbd5e1] bg-[#f8fafc] px-4 py-3 font-mono text-xs text-[#373a3c] space-y-1">
        <span className="text-[10px] font-bold text-[#6c757d] uppercase tracking-wider">
          Live Parabola Evaluation:
        </span>
        <div className="text-sm font-semibold text-[#373a3c] tabular-nums">
          f({probeX.toFixed(2)}) = {cfg.a}·({probeX.toFixed(2)})² + ({cfg.b})·({probeX.toFixed(2)}) + ({cfg.c}) ={" "}
          <span className="text-[#2563eb] font-bold">{probeY}</span>
        </div>
      </div>
    </div>
  );

  // Render 2: Step-by-Step Completing the Square Showcase
  const renderCompletingSquareStepper = () => (
    <div className="flex flex-col rounded-[0.375rem] border border-[#e1e1e2] bg-white p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e1e1e2] pb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#373a3c] flex items-center gap-1.5">
          <span className="material-symbols-outlined text-sm text-[#2780e3]">auto_stories</span>
          Completing the Square Algebraic Derivation
        </span>
        <div className="inline-flex items-center gap-1.5 text-xs text-[#373a3c] bg-[#f8fafc] px-2.5 py-1 rounded border border-[#e1e1e2] font-medium shrink-0 whitespace-nowrap">
          <span className="text-[#6c757d] font-sans whitespace-nowrap">Form:</span>
          <span className="whitespace-nowrap inline-block" dangerouslySetInnerHTML={{ __html: renderLatexToHtml("a(x - h)^2 + k", false) }} />
        </div>
      </div>

      {/* Stepper Cards */}
      <div className="space-y-3">
        {cfg.steps.map((st, idx) => (
          <div
            key={`step-${idx}`}
            className="rounded-lg border border-[#e1e1e2] bg-[#f8fafc] p-4 space-y-2.5"
          >
            <div className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#2780e3] text-white text-[10px] font-bold">
                {idx + 1}
              </span>
              <span className="text-xs font-semibold text-[#373a3c] uppercase tracking-wide font-mono">
                {st.title}
              </span>
            </div>
            <div className="rounded bg-white p-3 sm:p-4 border border-[#e1e1e2] text-[#373a3c] overflow-x-auto">
              <div 
                className="w-fit mx-auto max-w-none text-center [&_.katex-display]:my-0 [&_.katex]:text-sm sm:[&_.katex]:text-base"
                dangerouslySetInnerHTML={{ __html: renderLatexToHtml(st.latex, true) }}
              />
            </div>
            <p className="text-xs text-[#6c757d] leading-relaxed pt-0.5">
              {st.explanation}
            </p>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="not-prose my-4 w-full max-w-[780px] mx-auto rounded-[0.375rem] border border-[#cbd5e1] bg-[#f8fafc] p-3.5 sm:p-4 space-y-3">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#e1e1e2]">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded bg-[#e9f2fc] text-[#2780e3]">
            <span className="material-symbols-outlined text-[15px]">functions</span>
          </span>
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#2780e3] block leading-none">
              Interactive Parabola Explorer • Unit 1
            </span>
            <h3 className="text-sm sm:text-base font-semibold text-[#373a3c] leading-snug mt-0.5">
              {cfg.title}
            </h3>
          </div>
        </div>

        {/* Extrema Badge */}
        <div className="flex items-center gap-2 font-mono text-[11px]">
          <span
            className={`px-2.5 py-1 rounded border font-semibold tabular-nums whitespace-nowrap ${
              cfg.isMin
                ? "bg-[#ecf8e8] text-[#166534] border-[#3fb618]/40"
                : "bg-[#ffe6eb] text-[#991b1b] border-[#ff0039]/30"
            }`}
          >
            {cfg.isMin ? `Min = ${cfg.k} at x = ${cfg.h}` : `Max = ${cfg.k} at x = ${cfg.h}`}
          </span>
        </div>
      </div>

      {/* Preset Subpart Selector (if allowed) */}
      {allowSwitching && (
        <div className="space-y-1.5">
          <span className="text-[11px] font-semibold text-[#6c757d] uppercase tracking-wider">
            Select Preset Curve:
          </span>
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs font-semibold">
            {(Object.keys(PRESETS) as VertexPresetKey[]).map((key) => {
              const isSelected = presetKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPresetKey(key)}
                  className={`px-2.5 py-1 rounded border transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? "bg-[#2780e3] text-white border-[#2780e3]"
                      : "bg-white text-[#373a3c] border-[#e1e1e2] hover:bg-[#e9f2fc] hover:border-[#2780e3]/40"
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
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-1.5 rounded-lg border border-[#e1e1e2]">
        <span className="text-[11px] font-semibold text-[#6c757d] uppercase px-2 flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[15px] text-[#2780e3]">visibility</span>
          View Mode:
        </span>
        <div className="flex items-center gap-1 font-sans text-xs font-semibold">
          <button
            type="button"
            onClick={() => setViewMode("graph")}
            className={`px-3 py-1.5 rounded transition-colors cursor-pointer flex items-center gap-1.5 ${
              viewMode === "graph"
                ? "bg-[#2780e3] text-white"
                : "text-[#373a3c] hover:bg-[#f8f9fa]"
            }`}
          >
            <span className="material-symbols-outlined text-sm">show_chart</span>
            <span>Parabola Graph</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode("stepper")}
            className={`px-3 py-1.5 rounded transition-colors cursor-pointer flex items-center gap-1.5 ${
              viewMode === "stepper"
                ? "bg-[#2780e3] text-white"
                : "text-[#373a3c] hover:bg-[#f8f9fa]"
            }`}
          >
            <span className="material-symbols-outlined text-sm">auto_stories</span>
            <span>Completing Square</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode("both")}
            className={`px-3 py-1.5 rounded transition-colors cursor-pointer flex items-center gap-1.5 ${
              viewMode === "both"
                ? "bg-[#2780e3] text-white"
                : "text-[#373a3c] hover:bg-[#f8f9fa]"
            }`}
          >
            <span className="material-symbols-outlined text-sm">view_agenda</span>
            <span>Both</span>
          </button>
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className="space-y-5">
        {viewMode === "graph" && renderParabolaGraph()}
        {viewMode === "stepper" && renderCompletingSquareStepper()}
        {viewMode === "both" && (
          <div className="space-y-5">
            {renderParabolaGraph()}
            {renderCompletingSquareStepper()}
          </div>
        )}
      </div>

      {/* 3-Column Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {/* Card 1: Vertex Point */}
        <div className="rounded-lg border border-[#e1e1e2] bg-white p-2.5 font-mono flex flex-col justify-between gap-1">
          <span className="text-[10px] font-bold text-[#6c757d] uppercase tracking-wider flex items-center gap-1 whitespace-nowrap">
            <span className="material-symbols-outlined text-[13px] text-[#2780e3]">adjust</span>
            {cfg.isMin ? "Minimum Vertex" : "Maximum Vertex"}
          </span>
          <div className="text-lg font-bold text-[#373a3c] tabular-nums whitespace-nowrap">
            ({cfg.h}, {cfg.k})
          </div>
          <div className="flex items-center justify-between text-[11px] text-[#6c757d] pt-1 border-t border-[#e1e1e2] whitespace-nowrap">
            <span>Extrema:</span>
            <span className="font-bold text-[#2563eb] tabular-nums">{cfg.k}</span>
          </div>
        </div>

        {/* Card 2: Axis of Symmetry */}
        <div className="rounded-lg border border-[#e1e1e2] bg-white p-2.5 font-mono flex flex-col justify-between gap-1">
          <span className="text-[10px] font-bold text-[#6c757d] uppercase tracking-wider flex items-center gap-1 whitespace-nowrap">
            <span className="material-symbols-outlined text-[13px] text-[#16a34a]">vertical_align_center</span>
            Axis of Symmetry
          </span>
          <div className="text-lg font-bold text-[#16a34a] tabular-nums whitespace-nowrap flex items-center">
            <span dangerouslySetInnerHTML={{ __html: renderLatexToHtml(`x = ${cfg.h}`, false) }} />
          </div>
          <div className="text-[11px] text-[#6c757d] pt-1 border-t border-[#e1e1e2] whitespace-nowrap flex items-center gap-1">
            <span>Formula:</span>
            <span dangerouslySetInnerHTML={{ __html: renderLatexToHtml("x = -\\frac{b}{2a}", false) }} />
          </div>
        </div>

        {/* Card 3: Domain & Range */}
        <div className="rounded-lg border border-[#e1e1e2] bg-white p-2.5 text-xs text-[#373a3c] flex flex-col justify-between gap-1">
          <div className="text-[10px] font-mono font-bold text-[#6c757d] uppercase tracking-wider whitespace-nowrap">
            Domain &amp; Range
          </div>
          <div className="text-[11px] leading-snug space-y-0.5">
            <div className="flex items-center gap-1.5">
              <span className="text-[#6c757d] font-sans">Domain:</span>
              <span dangerouslySetInnerHTML={{ __html: renderLatexToHtml("\\mathbb{R} = (-\\infty, \\infty)", false) }} />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[#6c757d] font-sans">Range:</span>
              <span dangerouslySetInnerHTML={{ __html: renderLatexToHtml(cfg.isMin ? `[${cfg.k}, \\infty)` : `(-\\infty, ${cfg.k}]`, false) }} />
            </div>
          </div>
          <div className="text-[10px] text-[#16a34a] font-semibold pt-1 border-t border-[#e1e1e2] whitespace-nowrap">
            ★ Continuous across all x
          </div>
        </div>
      </div>

      {/* Interactive X-Scrubber */}
      <div className="space-y-1.5 bg-white p-2.5 sm:p-3 rounded-lg border border-[#e1e1e2]">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-[#e9f2fc] border border-[#2780e3]/25 font-mono text-[11px] font-semibold text-[#2780e3] tabular-nums whitespace-nowrap">
            <span className="material-symbols-outlined text-[14px] text-[#2780e3]">explore</span>
            <span>x = {probeX.toFixed(2)}</span>
            <span className="text-slate-300">•</span>
            <span>f(x) = {probeY.toFixed(2)}</span>
          </div>
          <button
            type="button"
            onClick={() => setProbeX(cfg.h)}
            className="text-[11px] font-mono text-[#2780e3] font-semibold hover:underline cursor-pointer"
          >
            ★ Snap to Vertex (x = {cfg.h})
          </button>
        </div>

        <input
          type="range"
          min={cfg.xMin}
          max={cfg.xMax}
          step="0.05"
          value={probeX}
          onChange={(e) => setProbeX(parseFloat(e.target.value))}
          className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none accent-[#2780e3] cursor-pointer"
        />

        <div className="flex items-center justify-between text-[10px] font-mono font-semibold text-[#6c757d] select-none">
          <span>x = {cfg.xMin}</span>
          <span>{probeX === cfg.h ? "At Vertex!" : `Δx = ${(probeX - cfg.h).toFixed(2)}`}</span>
          <span>x = {cfg.xMax}</span>
        </div>
      </div>
    </div>
  );
}
