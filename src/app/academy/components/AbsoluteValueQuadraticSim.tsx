"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { renderLatexToHtml } from "@/lib/katexHelper";

export type AbsolutePresetKey =
  | "q4-i"
  | "q4-ii"
  | "q4-iii"
  | "q4-iv"
  | "q4-v"
  | "q4-vi"
  | "q4-vii"
  | "q4-viii";

export type AbsoluteViewMode = "graph" | "stepper" | "both";

interface SolutionInterval {
  start: number;
  end: number;
  includeStart: boolean;
  includeEnd: boolean;
}

interface DiscreteRoot {
  x: number;
  label: string;
}

interface PresetConfig {
  title: string;
  equationLatex: string;
  solutionLatex: string;
  isInequality: boolean;
  // Inner quadratic f(x)
  f: (x: number) => number;
  // RHS function g(x)
  g: (x: number) => number;
  gLatex: string;
  condition: (lhs: number, rhs: number) => boolean;
  conditionText: string;
  probeRange: [number, number];
  probeDefault: number;
  svgBounds: {
    xMin: number;
    xMax: number;
    yMin: number;
    yMax: number;
  };
  discreteRoots?: DiscreteRoot[];
  intervals?: SolutionInterval[];
  casework: {
    title: string;
    latex: string;
    explanation: string;
  }[];
}

const PRESETS: Record<AbsolutePresetKey, PresetConfig> = {
  "q4-i": {
    title: "Q4 (i): |x² + 1| = 5",
    equationLatex: "|x^2 + 1| = 5",
    solutionLatex: "x = \\pm 2",
    isInequality: false,
    f: (x: number) => x * x + 1,
    g: (_x: number) => 5,
    gLatex: "y = 5",
    condition: (lhs: number, rhs: number) => Math.abs(lhs - rhs) < 0.1,
    conditionText: "|x² + 1| = 5",
    probeRange: [-4, 4],
    probeDefault: 2,
    svgBounds: { xMin: -5, xMax: 5, yMin: -1, yMax: 12 },
    discreteRoots: [
      { x: -2, label: "x = -2" },
      { x: 2, label: "x = 2" },
    ],
    casework: [
      {
        title: "Analysis of the Absolute Value",
        latex: "\\forall x \\in \\mathbb{R}, \\; x^2 \\ge 0 \\implies x^2 + 1 \\ge 1 > 0",
        explanation: "Because x² + 1 is strictly positive for all real x, the absolute value bars do not change its sign: |x² + 1| = x² + 1.",
      },
      {
        title: "Solve the Simplified Equation",
        latex: "x^2 + 1 = 5 \\iff x^2 = 4 \\iff x = \\pm 2",
        explanation: "Taking square roots yields two symmetric real solutions.",
      },
      {
        title: "Verification",
        latex: "x = \\pm 2: \\quad |(\\pm 2)^2 + 1| = |4 + 1| = 5 = 5 \\quad \\checkmark",
        explanation: "Both roots satisfy the original equation with zero extraneous roots.",
      },
    ],
  },
  "q4-ii": {
    title: "Q4 (ii): |x² + 5x + 4| = 0",
    equationLatex: "|x^2 + 5x + 4| = 0",
    solutionLatex: "x = -1, \\; -4",
    isInequality: false,
    f: (x: number) => x * x + 5 * x + 4,
    g: (_x: number) => 0,
    gLatex: "y = 0",
    condition: (lhs: number, _rhs: number) => Math.abs(lhs) < 0.1,
    conditionText: "|x² + 5x + 4| = 0",
    probeRange: [-6, 1],
    probeDefault: -1,
    svgBounds: { xMin: -7, xMax: 2, yMin: -2, yMax: 8 },
    discreteRoots: [
      { x: -4, label: "x = -4" },
      { x: -1, label: "x = -1" },
    ],
    casework: [
      {
        title: "Zero Absolute Value Property",
        latex: "|A| = 0 \\iff A = 0",
        explanation: "An absolute value is zero if and only if its argument is identically zero.",
      },
      {
        title: "Factor the Quadratic",
        latex: "x^2 + 5x + 4 = 0 \\iff (x + 1)(x + 4) = 0",
        explanation: "Find two numbers whose product is 4 and sum is 5: 1 and 4.",
      },
      {
        title: "Final Roots",
        latex: "x = -1 \\quad \\text{or} \\quad x = -4",
        explanation: "The folded parabola touches the x-axis at these two bounce roots.",
      },
    ],
  },
  "q4-iii": {
    title: "Q4 (iii): |x² - 6x + 8| = 4",
    equationLatex: "|x^2 - 6x + 8| = 4",
    solutionLatex: "x = 3 \\pm \\sqrt{5}",
    isInequality: false,
    f: (x: number) => x * x - 6 * x + 8,
    g: (_x: number) => 4,
    gLatex: "y = 4",
    condition: (lhs: number, rhs: number) => Math.abs(lhs - rhs) < 0.1,
    conditionText: "|x² - 6x + 8| = 4",
    probeRange: [-1, 7],
    probeDefault: 3 - Math.sqrt(5),
    svgBounds: { xMin: -1, xMax: 7, yMin: -1, yMax: 10 },
    discreteRoots: [
      { x: 3 - Math.sqrt(5), label: "x = 3 - √5 ≈ 0.76" },
      { x: 3 + Math.sqrt(5), label: "x = 3 + √5 ≈ 5.24" },
    ],
    casework: [
      {
        title: "Case 1: Positive Branch (+4)",
        latex: "x^2 - 6x + 8 = 4 \\implies x^2 - 6x + 4 = 0",
        explanation: "Using the quadratic formula: x = (6 ± √(36 - 16))/2 = (6 ± √20)/2 = 3 ± √5.",
      },
      {
        title: "Case 2: Negative Branch (-4)",
        latex: "x^2 - 6x + 8 = -4 \\implies x^2 - 6x + 12 = 0",
        explanation: "Discriminant Δ = (-6)² - 4(1)(12) = 36 - 48 = -12 < 0. No real solutions from Case 2.",
      },
      {
        title: "Conclusion",
        latex: "x = 3 \\pm \\sqrt{5} \\approx 0.764, \\; 5.236",
        explanation: "Only the outer branches intersect the horizontal line y = 4.",
      },
    ],
  },
  "q4-iv": {
    title: "Q4 (iv): |3x² - 7x + 2| = x² - x + 1",
    equationLatex: "|3x^2 - 7x + 2| = x^2 - x + 1",
    solutionLatex: "x = \\frac{1}{2}, \\; \\frac{3}{2}, \\; \\frac{3 \\pm \\sqrt{7}}{2}",
    isInequality: false,
    f: (x: number) => 3 * x * x - 7 * x + 2,
    g: (x: number) => x * x - x + 1,
    gLatex: "y = x^2 - x + 1",
    condition: (lhs: number, rhs: number) => Math.abs(lhs - rhs) < 0.15,
    conditionText: "|3x² - 7x + 2| = x² - x + 1",
    probeRange: [-0.5, 3.2],
    probeDefault: 1.5,
    svgBounds: { xMin: -1, xMax: 4, yMin: -0.5, yMax: 8 },
    discreteRoots: [
      { x: (3 - Math.sqrt(7)) / 2, label: "x = (3-√7)/2 ≈ 0.18" },
      { x: 0.5, label: "x = 1/2 = 0.5" },
      { x: 1.5, label: "x = 3/2 = 1.5" },
      { x: (3 + Math.sqrt(7)) / 2, label: "x = (3+√7)/2 ≈ 2.82" },
    ],
    casework: [
      {
        title: "Case 1: 3x² - 7x + 2 = +(x² - x + 1)",
        latex: "2x^2 - 6x + 1 = 0 \\implies x = \\frac{6 \\pm \\sqrt{36 - 8}}{4} = \\frac{3 \\pm \\sqrt{7}}{2}",
        explanation: "Both roots are real numbers: (3 - √7)/2 ≈ 0.177 and (3 + √7)/2 ≈ 2.823.",
      },
      {
        title: "Case 2: 3x² - 7x + 2 = -(x² - x + 1)",
        latex: "4x^2 - 8x + 3 = 0 \\iff (2x - 1)(2x - 3) = 0 \\implies x = \\frac{1}{2}, \\; \\frac{3}{2}",
        explanation: "Factorable into rational roots x = 0.5 and x = 1.5.",
      },
      {
        title: "RHS Positivity Check",
        latex: "\\forall x \\in \\mathbb{R}, \\; x^2 - x + 1 = \\left(x - \\frac{1}{2}\\right)^2 + \\frac{3}{4} > 0",
        explanation: "Because RHS is strictly positive for all real x, all 4 candidate roots are valid.",
      },
    ],
  },
  "q4-v": {
    title: "Q4 (v): |x² - 4| < 5",
    equationLatex: "|x^2 - 4| < 5",
    solutionLatex: "x \\in (-3, 3)",
    isInequality: true,
    f: (x: number) => x * x - 4,
    g: (_x: number) => 5,
    gLatex: "y = 5",
    condition: (lhs: number, rhs: number) => lhs < rhs,
    conditionText: "|x² - 4| < 5",
    probeRange: [-4, 4],
    probeDefault: 1,
    svgBounds: { xMin: -5, xMax: 5, yMin: -1, yMax: 10 },
    intervals: [
      {
        start: -3,
        end: 3,
        includeStart: false,
        includeEnd: false,
      },
    ],
    casework: [
      {
        title: "Transform to Double Inequality",
        latex: "|A| < K \\iff -K < A < K \\implies -5 < x^2 - 4 < 5",
        explanation: "Add 4 to all parts of the inequality compound.",
      },
      {
        title: "Left Part: x² - 4 > -5",
        latex: "x^2 > -1 \\quad (\\text{Always true for all } x \\in \\mathbb{R})",
        explanation: "Any real number squared is non-negative, so it is strictly greater than -1.",
      },
      {
        title: "Right Part: x² - 4 < 5",
        latex: "x^2 < 9 \\iff |x| < 3 \\iff -3 < x < 3",
        explanation: "Intersecting (-3, 3) with ℝ gives the open interval (-3, 3).",
      },
    ],
  },
  "q4-vi": {
    title: "Q4 (vi): |x² - 3x + 2| > 4",
    equationLatex: "|x^2 - 3x + 2| > 4",
    solutionLatex: "x \\in \\left(-\\infty, \\frac{3-\\sqrt{17}}{2}\\right) \\cup \\left(\\frac{3+\\sqrt{17}}{2}, \\infty\\right)",
    isInequality: true,
    f: (x: number) => x * x - 3 * x + 2,
    g: (_x: number) => 4,
    gLatex: "y = 4",
    condition: (lhs: number, rhs: number) => lhs > rhs,
    conditionText: "|x² - 3x + 2| > 4",
    probeRange: [-3, 6],
    probeDefault: 4,
    svgBounds: { xMin: -3, xMax: 6, yMin: -1, yMax: 12 },
    intervals: [
      {
        start: -3,
        end: (3 - Math.sqrt(17)) / 2,
        includeStart: false,
        includeEnd: false,
      },
      {
        start: (3 + Math.sqrt(17)) / 2,
        end: 6,
        includeStart: false,
        includeEnd: false,
      },
    ],
    casework: [
      {
        title: "Disjunction Property",
        latex: "|A| > K \\iff A > K \\quad \\text{or} \\quad A < -K",
        explanation: "Absolute value greater than 4 means either x² - 3x + 2 > 4 or x² - 3x + 2 < -4.",
      },
      {
        title: "Branch 1: x² - 3x + 2 > 4",
        latex: "x^2 - 3x - 2 > 0 \\implies x < \\frac{3-\\sqrt{17}}{2} \\quad \\text{or} \\quad x > \\frac{3+\\sqrt{17}}{2}",
        explanation: "Parabola opens upward, so it is strictly positive outside the roots (-0.56, 3.56).",
      },
      {
        title: "Branch 2: x² - 3x + 2 < -4",
        latex: "x^2 - 3x + 6 < 0 \\quad (\\Delta = 9 - 24 = -15 < 0 \\implies \\emptyset)",
        explanation: "This quadratic is strictly positive for all real x; hence it can never be negative.",
      },
    ],
  },
  "q4-vii": {
    title: "Q4 (vii): |x² - 5x + 6| ≤ x + 2",
    equationLatex: "|x^2 - 5x + 6| \\le x + 2",
    solutionLatex: "x \\in [3 - \\sqrt{5}, \\; 3 + \\sqrt{5}] \\approx [0.76, 5.24]",
    isInequality: true,
    f: (x: number) => x * x - 5 * x + 6,
    g: (x: number) => x + 2,
    gLatex: "y = x + 2",
    condition: (lhs: number, rhs: number) => lhs <= rhs + 0.01,
    conditionText: "|x² - 5x + 6| ≤ x + 2",
    probeRange: [-1, 6.5],
    probeDefault: 2.5,
    svgBounds: { xMin: -1, xMax: 7, yMin: -0.5, yMax: 10 },
    intervals: [
      {
        start: 3 - Math.sqrt(5),
        end: 3 + Math.sqrt(5),
        includeStart: true,
        includeEnd: true,
      },
    ],
    casework: [
      {
        title: "Double Inequality with Linear Bound",
        latex: "-(x + 2) \\le x^2 - 5x + 6 \\le x + 2 \\quad \\text{with } x \\ge -2",
        explanation: "The right-hand side acts as a moving linear ceiling y = x + 2.",
      },
      {
        title: "Upper Bound: x² - 5x + 6 ≤ x + 2",
        latex: "x^2 - 6x + 4 \\le 0 \\implies x \\in [3 - \\sqrt{5}, \\; 3 + \\sqrt{5}]",
        explanation: "Roots of x² - 6x + 4 = 0 are 3 ± √5. The quadratic is non-positive between the roots.",
      },
      {
        title: "Lower Bound: x² - 5x + 6 ≥ -(x + 2)",
        latex: "x^2 - 4x + 8 \\ge 0 \\quad (\\Delta = 16 - 32 = -16 < 0 \\implies \\forall x \\in \\mathbb{R})",
        explanation: "This inequality holds unconditionally for every real number.",
      },
    ],
  },
  "q4-viii": {
    title: "Q4 (viii): |2x² - 3x - 5| < 4",
    equationLatex: "|2x^2 - 3x - 5| < 4",
    solutionLatex: "x \\in \\left(-\\frac{3}{2}, \\; \\frac{3-\\sqrt{17}}{4}\\right) \\cup \\left(\\frac{3+\\sqrt{17}}{4}, \\; 3\\right)",
    isInequality: true,
    f: (x: number) => 2 * x * x - 3 * x - 5,
    g: (_x: number) => 4,
    gLatex: "y = 4",
    condition: (lhs: number, rhs: number) => lhs < rhs,
    conditionText: "|2x² - 3x - 5| < 4",
    probeRange: [-2.5, 4],
    probeDefault: 0.5,
    svgBounds: { xMin: -3, xMax: 4.5, yMin: -1, yMax: 12 },
    intervals: [
      {
        start: -1.5,
        end: (3 - Math.sqrt(17)) / 4,
        includeStart: false,
        includeEnd: false,
      },
      {
        start: (3 + Math.sqrt(17)) / 4,
        end: 3,
        includeStart: false,
        includeEnd: false,
      },
    ],
    casework: [
      {
        title: "System of Two Inequalities",
        latex: "-4 < 2x^2 - 3x - 5 < 4",
        explanation: "Split into two separate inequalities connected by logical AND.",
      },
      {
        title: "Inequality 1: 2x² - 3x - 5 < 4",
        latex: "2x^2 - 3x - 9 < 0 \\iff (2x + 3)(x - 3) < 0 \\implies x \\in \\left(-\\frac{3}{2}, \\; 3\\right)",
        explanation: "Factorable into clean rational boundaries -1.5 and 3.",
      },
      {
        title: "Inequality 2: 2x² - 3x - 5 > -4",
        latex: "2x^2 - 3x - 1 > 0 \\implies x \\in \\left(-\\infty, \\frac{3-\\sqrt{17}}{4}\\right) \\cup \\left(\\frac{3+\\sqrt{17}}{4}, \\infty\\right)",
        explanation: "Roots are (3 ± √17)/4 ≈ -0.281 and 1.781.",
      },
      {
        title: "Intersection",
        latex: "x \\in \\left(-\\frac{3}{2}, \\; \\frac{3-\\sqrt{17}}{4}\\right) \\cup \\left(\\frac{3+\\sqrt{17}}{4}, \\; 3\\right)",
        explanation: "The central trough of the folded parabola exceeds 4, splitting the valid region into two disjoint intervals.",
      },
    ],
  },
};

interface Props {
  initialPreset?: AbsolutePresetKey;
  initialViewMode?: AbsoluteViewMode;
  allowSwitching?: boolean;
}

export default function AbsoluteValueQuadraticSim({
  initialPreset = "q4-i",
  initialViewMode = "graph",
  allowSwitching = true,
}: Props) {
  const [presetKey, setPresetKey] = useState<AbsolutePresetKey>(initialPreset);
  const [viewMode, setViewMode] = useState<AbsoluteViewMode>(initialViewMode);
  const [activeStep, setActiveStep] = useState<number>(0);

  useEffect(() => {
    if (!allowSwitching && initialPreset) {
      setPresetKey(initialPreset);
    }
  }, [initialPreset, allowSwitching]);

  const cfg = useMemo(() => PRESETS[presetKey] || PRESETS["q4-i"], [presetKey]);

  // Live probe point x
  const [probeX, setProbeX] = useState<number>(cfg.probeDefault);
  useEffect(() => {
    setProbeX(cfg.probeDefault);
    setActiveStep(0);
  }, [presetKey, cfg.probeDefault]);

  // Probe evaluations
  const rawFx = useMemo(() => cfg.f(probeX), [cfg, probeX]);
  const absFx = useMemo(() => Math.abs(rawFx), [rawFx]);
  const gx = useMemo(() => cfg.g(probeX), [cfg, probeX]);
  const isSatisfied = useMemo(() => cfg.condition(absFx, gx), [cfg, absFx, gx]);

  // SVG coordinate transform
  const svgW = 680;
  const svgH = 340;
  const pad = 42;
  const { xMin, xMax, yMin, yMax } = cfg.svgBounds;

  const toSvgX = (x: number) => {
    return pad + ((x - xMin) / (xMax - xMin)) * (svgW - 2 * pad);
  };
  const toSvgY = (y: number) => {
    return svgH - pad - ((y - yMin) / (yMax - yMin)) * (svgH - 2 * pad);
  };

  // Folded |f(x)| path
  const foldedPath = useMemo(() => {
    const pts: string[] = [];
    const steps = 140;
    const dx = (xMax - xMin) / steps;
    for (let i = 0; i <= steps; i++) {
      const x = xMin + i * dx;
      const y = Math.abs(cfg.f(x));
      if (y <= yMax + 10) {
        pts.push(`${toSvgX(x).toFixed(1)},${toSvgY(y).toFixed(1)}`);
      }
    }
    return pts.length > 1 ? `M ${pts.join(" L ")}` : "";
  }, [cfg, xMin, xMax, yMin, yMax]);

  // Unfolded f(x) shadow path (showing negative dip)
  const unfoldedDottedPath = useMemo(() => {
    const pts: string[] = [];
    const steps = 140;
    const dx = (xMax - xMin) / steps;
    for (let i = 0; i <= steps; i++) {
      const x = xMin + i * dx;
      const y = cfg.f(x);
      if (y < 0 && y >= yMin - 10) {
        pts.push(`${toSvgX(x).toFixed(1)},${toSvgY(y).toFixed(1)}`);
      }
    }
    return pts.length > 1 ? `M ${pts.join(" L ")}` : "";
  }, [cfg, xMin, xMax, yMin, yMax]);

  // RHS g(x) path
  const gPath = useMemo(() => {
    const pts: string[] = [];
    const steps = 50;
    const dx = (xMax - xMin) / steps;
    for (let i = 0; i <= steps; i++) {
      const x = xMin + i * dx;
      const y = cfg.g(x);
      if (y >= yMin - 5 && y <= yMax + 5) {
        pts.push(`${toSvgX(x).toFixed(1)},${toSvgY(y).toFixed(1)}`);
      }
    }
    return pts.length > 1 ? `M ${pts.join(" L ")}` : "";
  }, [cfg, xMin, xMax, yMin, yMax]);

  return (
    <div className="my-8 rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-7 shadow-xl shadow-slate-100/60 transition-all">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-50 border border-violet-200/60 text-xs font-semibold text-violet-700 tracking-wide uppercase mb-2">
            <span>Unit 3: Absolute Value Quadratics</span>
            <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse" />
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            {cfg.title}
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Folded parabola reflection across x-axis with casework interval analysis
          </p>
        </div>

        {/* 3-Way Responsive View Toggle */}
        <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200 self-start sm:self-center shadow-inner">
          <button
            type="button"
            onClick={() => setViewMode("graph")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              viewMode === "graph"
                ? "bg-white text-violet-700 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Folded Graph
          </button>
          <button
            type="button"
            onClick={() => setViewMode("stepper")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              viewMode === "stepper"
                ? "bg-white text-violet-700 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Casework &amp; Line
          </button>
          <button
            type="button"
            onClick={() => setViewMode("both")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              viewMode === "both"
                ? "bg-white text-violet-700 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Both (Stacked)
          </button>
        </div>
      </div>

      {/* Preset tabs if allowed */}
      {allowSwitching && (
        <div className="flex flex-wrap gap-2 pt-4 pb-2">
          {(Object.keys(PRESETS) as AbsolutePresetKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setPresetKey(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                presetKey === key
                  ? "bg-violet-600 text-white border-violet-600 shadow-md shadow-violet-200"
                  : "bg-slate-50 text-slate-600 border-slate-200/80 hover:bg-slate-100"
              }`}
            >
              Part {key.replace("q4-", "").toUpperCase()}
            </button>
          ))}
        </div>
      )}

      {/* Main Content Area */}
      <div className="mt-5 space-y-6">
        {/* GRAPH VIEW */}
        {(viewMode === "graph" || viewMode === "both") && (
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 sm:p-6 space-y-5">
            {/* Legend & quick badges */}
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 font-semibold text-violet-700 bg-violet-50 px-2.5 py-1 rounded-md border border-violet-200/60">
                  <span className="w-3 h-1 bg-violet-600 rounded-full" />
                  y = |f(x)| Folded
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200/60">
                  <span className="w-3 h-1 bg-amber-500 rounded-full" />
                  <span>Bound:</span>
                  <span dangerouslySetInnerHTML={{ __html: renderLatexToHtml(cfg.gLatex, false) }} />
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
                  <span className="w-3 h-0.5 border-t border-dashed border-slate-400" />
                  Original Negative Branch
                </span>
              </div>

              {/* Status indicator */}
              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border transition-colors ${
                  isSatisfied
                    ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                    : "bg-rose-50 text-rose-700 border-rose-300"
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    isSatisfied ? "bg-emerald-500 animate-pulse" : "bg-rose-500"
                  }`}
                />
                <span>
                  {isSatisfied ? "CONDITION SATISFIED" : "NOT IN SOLUTION SET"}
                </span>
              </div>
            </div>

            {/* SVG Folded Parabola Canvas */}
            <div className="relative w-full overflow-hidden rounded-xl bg-white border border-slate-200 shadow-inner">
              <svg data-simulation-preview
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="w-full h-auto block select-none"
              >
                <defs>
                  <pattern
                    id="grid-abs"
                    width="40"
                    height="40"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M 40 0 L 0 0 0 40"
                      fill="none"
                      stroke="#f1f5f9"
                      strokeWidth="1"
                    />
                  </pattern>
                </defs>
                <rect width={svgW} height={svgH} fill="url(#grid-abs)" />

                {/* X and Y axes */}
                <line
                  x1={pad}
                  y1={toSvgY(0)}
                  x2={svgW - pad}
                  y2={toSvgY(0)}
                  stroke="#94a3b8"
                  strokeWidth="1.5"
                />
                {xMin <= 0 && xMax >= 0 && (
                  <line
                    x1={toSvgX(0)}
                    y1={pad}
                    x2={toSvgX(0)}
                    y2={svgH - pad}
                    stroke="#94a3b8"
                    strokeWidth="1.5"
                  />
                )}

                {/* Dotted unreflected negative branch */}
                {unfoldedDottedPath && (
                  <path
                    d={unfoldedDottedPath}
                    fill="none"
                    stroke="#cbd5e1"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                  />
                )}

                {/* RHS ceiling g(x) */}
                <path
                  d={gPath}
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />

                {/* Folded curve |f(x)| */}
                <path
                  d={foldedPath}
                  fill="none"
                  stroke="#7c3aed"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />

                {/* Discrete intersection roots if any */}
                {cfg.discreteRoots?.map((r, idx) => (
                  <g key={idx}>
                    <line
                      x1={toSvgX(r.x)}
                      y1={toSvgY(0)}
                      x2={toSvgX(r.x)}
                      y2={toSvgY(cfg.g(r.x))}
                      stroke="#6366f1"
                      strokeWidth="1.5"
                      strokeDasharray="3 3"
                    />
                    <circle
                      cx={toSvgX(r.x)}
                      cy={toSvgY(cfg.g(r.x))}
                      r="5.5"
                      fill="#6366f1"
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                  </g>
                ))}

                {/* Interactive Probe Point */}
                <line
                  x1={toSvgX(probeX)}
                  y1={toSvgY(0)}
                  x2={toSvgX(probeX)}
                  y2={toSvgY(absFx)}
                  stroke={isSatisfied ? "#10b981" : "#f43f5e"}
                  strokeWidth="2"
                  strokeDasharray="3 3"
                />
                <circle
                  cx={toSvgX(probeX)}
                  cy={toSvgY(absFx)}
                  r="6.5"
                  fill={isSatisfied ? "#10b981" : "#f43f5e"}
                  stroke="#ffffff"
                  strokeWidth="2.5"
                  className="filter drop-shadow"
                />
              </svg>
            </div>

            {/* Anti-Vibration 3-Row Scrubber */}
            <div className="pt-2">
              {/* Row 1: Fixed Pill Badge with tabular-nums & whitespace-nowrap */}
              <div className="flex justify-center mb-2">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 text-white text-xs font-semibold shadow">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isSatisfied ? "bg-emerald-400" : "bg-rose-400"
                    }`}
                  />
                  <span className="tabular-nums whitespace-nowrap">
                    Probe x = {probeX.toFixed(2)} ⟹ |f(x)| = {absFx.toFixed(2)}, Bound = {gx.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Row 2: Range Input Slider */}
              <div className="px-2">
                <input
                  type="range"
                  min={cfg.probeRange[0]}
                  max={cfg.probeRange[1]}
                  step="0.05"
                  value={probeX}
                  onChange={(e) => setProbeX(parseFloat(e.target.value))}
                  className="w-full accent-violet-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
                />
              </div>

              {/* Row 3: 100% Static Endpoints */}
              <div className="flex justify-between items-center text-[11px] text-slate-400 px-2 mt-1 select-none font-medium">
                <span>Start ({cfg.probeRange[0]})</span>
                <span className="text-slate-500 font-bold">Interactive Casework Probe</span>
                <span>End ({cfg.probeRange[1]})</span>
              </div>
            </div>
          </div>
        )}

        {/* CASEWORK & NUMBER LINE VIEW */}
        {(viewMode === "stepper" || viewMode === "both") && (
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-6 space-y-6">
            {/* 1D Number Line Visualization */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
              <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                1D Real Number Line Solution Region
              </div>

              <div className="relative h-16 w-full flex items-center px-4">
                {/* Main Axis Line */}
                <div className="absolute left-4 right-4 h-1 bg-slate-300 rounded" />

                {/* Shaded Interval Bars */}
                {cfg.intervals?.map((interval, i) => {
                  const leftPct = Math.max(
                    0,
                    Math.min(
                      100,
                      ((interval.start - xMin) / (xMax - xMin)) * 100
                    )
                  );
                  const rightPct = Math.max(
                    0,
                    Math.min(100, ((interval.end - xMin) / (xMax - xMin)) * 100)
                  );
                  return (
                    <div
                      key={i}
                      className="absolute h-2.5 bg-violet-500/70 rounded-full"
                      style={{
                        left: `${leftPct}%`,
                        width: `${rightPct - leftPct}%`,
                      }}
                    />
                  );
                })}

                {/* Discrete Root Pins */}
                {cfg.discreteRoots?.map((root, i) => {
                  const pct = ((root.x - xMin) / (xMax - xMin)) * 100;
                  return (
                    <div
                      key={i}
                      className="absolute -translate-x-1/2 flex flex-col items-center"
                      style={{ left: `${pct}%` }}
                    >
                      <div className="w-4 h-4 rounded-full bg-violet-600 border-2 border-white shadow" />
                      <span className="text-[10px] font-bold text-violet-800 whitespace-nowrap mt-1">
                        {root.label}
                      </span>
                    </div>
                  );
                })}

                {/* Live Probe Pin */}
                <div
                  className="absolute -translate-x-1/2 flex flex-col items-center transition-all duration-75"
                  style={{
                    left: `${((probeX - xMin) / (xMax - xMin)) * 100}%`,
                  }}
                >
                  <div
                    className={`w-3.5 h-3.5 rounded-full border-2 border-white shadow ${
                      isSatisfied ? "bg-emerald-500 ring-2 ring-emerald-300" : "bg-rose-500"
                    }`}
                  />
                  <span className="text-[9px] font-bold text-slate-700 whitespace-nowrap mt-1 bg-white/90 px-1 rounded shadow-xs">
                    x = {probeX.toFixed(1)}
                  </span>
                </div>
              </div>
            </div>

            {/* Stepper Navigation */}
            <div className="flex flex-wrap gap-2">
              {cfg.casework.map((step, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    activeStep === idx
                      ? "bg-slate-900 text-white shadow"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {step.title.split(":")[0]}
                </button>
              ))}
            </div>

            {/* Active Casework Card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStep}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.15 }}
                className="p-5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3"
              >
                <div className="text-sm font-bold text-slate-900">
                  {cfg.casework[activeStep].title}
                </div>
                <div className="p-3 sm:p-4 rounded-xl bg-white border border-slate-200 text-violet-950 overflow-x-auto shadow-sm">
                  <div 
                    className="w-fit mx-auto max-w-none text-center [&_.katex-display]:my-0 [&_.katex]:text-sm sm:[&_.katex]:text-base"
                    dangerouslySetInnerHTML={{ __html: renderLatexToHtml(cfg.casework[activeStep].latex, true) }}
                  />
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {cfg.casework[activeStep].explanation}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Boxed Solution Summary Banner */}
            <div className="p-4 rounded-xl border border-violet-200 bg-violet-50/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-violet-900 uppercase tracking-wider">
                  Final Valid Solution Set
                </div>
                <div 
                  className="text-base sm:text-lg font-bold text-violet-950 mt-1 [&_.katex-display]:my-0"
                  dangerouslySetInnerHTML={{ __html: renderLatexToHtml(cfg.solutionLatex, true) }}
                />
              </div>
              <div className="text-xs text-slate-500 font-medium">
                Verified against extraneous branches
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
