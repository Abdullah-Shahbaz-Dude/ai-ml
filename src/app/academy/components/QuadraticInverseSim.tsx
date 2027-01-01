"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { renderLatexToHtml } from "@/lib/katexHelper";

export type InversePresetKey =
  | "q3-i"
  | "q3-ii"
  | "q3-iii"
  | "q3-iv"
  | "q3-v"
  | "q3-vi";

export type InverseViewMode = "graph" | "stepper" | "both";

interface PresetConfig {
  title: string;
  funcLatex: string;
  inverseLatex: string;
  domainFLatex: string;
  rangeFLatex: string;
  domainInvLatex: string;
  rangeInvLatex: string;
  // Numerical eval of f(x)
  f: (x: number) => number;
  // Numerical eval of f^-1(x)
  fInv: (x: number) => number;
  xDomainF: [number, number]; // Plot range for f
  probeRange: [number, number]; // Slider range for probe
  probeDefault: number;
  svgBounds: {
    xMin: number;
    xMax: number;
    yMin: number;
    yMax: number;
  };
  signRationale: {
    branchRule: string;
    chosenSign: "+" | "-";
    reason: string;
  };
  steps: {
    title: string;
    latex: string;
    explanation: string;
  }[];
}

const PRESETS: Record<InversePresetKey, PresetConfig> = {
  "q3-i": {
    title: "Q3 (i): f(x) = x² - 3, x ≤ 0",
    funcLatex: "f(x) = x^2 - 3, \\quad x \\le 0",
    inverseLatex: "f^{-1}(x) = -\\sqrt{x + 3}",
    domainFLatex: "(-\\infty, 0]",
    rangeFLatex: "[-3, \\infty)",
    domainInvLatex: "[-3, \\infty)",
    rangeInvLatex: "(-\\infty, 0]",
    f: (x: number) => x * x - 3,
    fInv: (x: number) => -Math.sqrt(Math.max(0, x + 3)),
    xDomainF: [-4, 0],
    probeRange: [-3.5, 0],
    probeDefault: -2,
    svgBounds: { xMin: -6, xMax: 6, yMin: -6, yMax: 6 },
    signRationale: {
      branchRule: "x = \\pm\\sqrt{y + 3}",
      chosenSign: "-",
      reason: "Since the restricted domain is x ≤ 0, x cannot be positive. Hence we select the negative square root branch: x = -√(y + 3).",
    },
    steps: [
      {
        title: "Step 1: Determine the Range of f(x)",
        latex: "x \\le 0 \\implies x^2 \\ge 0 \\implies x^2 - 3 \\ge -3",
        explanation: "As x goes from 0 down to -∞, f(x) ranges from -3 up to +∞. Therefore, Ran(f) = [-3, ∞).",
      },
      {
        title: "Step 2: Express x in terms of y",
        latex: "y = x^2 - 3 \\implies x^2 = y + 3 \\implies x = \\pm\\sqrt{y + 3}",
        explanation: "Rearranging algebraically isolates x² on one side.",
      },
      {
        title: "Step 3: Justify the Radical Sign (±)",
        latex: "\\text{Given } x \\le 0 \\implies x = -\\sqrt{y + 3}",
        explanation: "Because the domain is restricted to the left half of the parabola (non-positive x), only the negative radical preserves the mapping.",
      },
      {
        title: "Step 4: Swap Variables and State Domains",
        latex: "f^{-1}(x) = -\\sqrt{x + 3}, \\quad \\text{Dom}(f^{-1}) = [-3, \\infty), \\quad \\text{Ran}(f^{-1}) = (-\\infty, 0]",
        explanation: "The domain of f⁻¹ is the range of f, and the range of f⁻¹ is the domain of f.",
      },
    ],
  },
  "q3-ii": {
    title: "Q3 (ii): f(x) = x² + 6x + 4, x < -3",
    funcLatex: "f(x) = x^2 + 6x + 4 = (x+3)^2 - 5, \\quad x < -3",
    inverseLatex: "f^{-1}(x) = -3 - \\sqrt{x + 5}",
    domainFLatex: "(-\\infty, -3)",
    rangeFLatex: "(-5, \\infty)",
    domainInvLatex: "(-5, \\infty)",
    rangeInvLatex: "(-\\infty, -3)",
    f: (x: number) => (x + 3) * (x + 3) - 5,
    fInv: (x: number) => -3 - Math.sqrt(Math.max(0, x + 5)),
    xDomainF: [-7, -3],
    probeRange: [-6.5, -3.1],
    probeDefault: -5,
    svgBounds: { xMin: -9, xMax: 5, yMin: -9, yMax: 5 },
    signRationale: {
      branchRule: "x + 3 = \\pm\\sqrt{y + 5}",
      chosenSign: "-",
      reason: "Since x < -3, we have x + 3 < 0. A negative quantity requires the minus sign: x + 3 = -√(y + 5).",
    },
    steps: [
      {
        title: "Step 1: Complete the Square",
        latex: "f(x) = (x^2 + 6x + 9) - 9 + 4 = (x + 3)^2 - 5",
        explanation: "The vertex is at (-3, -5). For x < -3, (x + 3)² > 0, so f(x) > -5. Ran(f) = (-5, ∞).",
      },
      {
        title: "Step 2: Solve for x",
        latex: "y = (x + 3)^2 - 5 \\implies (x + 3)^2 = y + 5 \\implies x + 3 = \\pm\\sqrt{y + 5}",
        explanation: "Isolate the squared term and take square roots on both sides.",
      },
      {
        title: "Step 3: Branch Selection",
        latex: "x < -3 \\iff x + 3 < 0 \\implies x + 3 = -\\sqrt{y + 5} \\implies x = -3 - \\sqrt{y + 5}",
        explanation: "The negative branch is mandatory because x is strictly to the left of the vertex axis x = -3.",
      },
      {
        title: "Step 4: Final Inverse and Domains",
        latex: "f^{-1}(x) = -3 - \\sqrt{x + 5}, \\quad \\text{Dom}(f^{-1}) = (-5, \\infty), \\quad \\text{Ran}(f^{-1}) = (-\\infty, -3)",
        explanation: "Strict inequality x < -3 yields open intervals for both range and inverse domain.",
      },
    ],
  },
  "q3-iii": {
    title: "Q3 (iii): f(x) = 2x² - 8x + 11, x ≥ 2",
    funcLatex: "f(x) = 2(x - 2)^2 + 3, \\quad x \\ge 2",
    inverseLatex: "f^{-1}(x) = 2 + \\sqrt{\\frac{x - 3}{2}}",
    domainFLatex: "[2, \\infty)",
    rangeFLatex: "[3, \\infty)",
    domainInvLatex: "[3, \\infty)",
    rangeInvLatex: "[2, \\infty)",
    f: (x: number) => 2 * (x - 2) * (x - 2) + 3,
    fInv: (x: number) => 2 + Math.sqrt(Math.max(0, (x - 3) / 2)),
    xDomainF: [2, 6],
    probeRange: [2, 5.5],
    probeDefault: 3.5,
    svgBounds: { xMin: 0, xMax: 10, yMin: 0, yMax: 10 },
    signRationale: {
      branchRule: "x - 2 = \\pm\\sqrt{\\frac{y - 3}{2}}",
      chosenSign: "+",
      reason: "Since x ≥ 2, we have x - 2 ≥ 0. A non-negative quantity requires the positive square root.",
    },
    steps: [
      {
        title: "Step 1: Complete the Square & Range",
        latex: "f(x) = 2(x^2 - 4x + 4) - 8 + 11 = 2(x - 2)^2 + 3",
        explanation: "Vertex is at (2, 3). For x ≥ 2, 2(x - 2)² ≥ 0, so f(x) ≥ 3. Ran(f) = [3, ∞).",
      },
      {
        title: "Step 2: Isolate (x - 2)²",
        latex: "y = 2(x - 2)^2 + 3 \\implies 2(x - 2)^2 = y - 3 \\implies (x - 2)^2 = \\frac{y - 3}{2}",
        explanation: "Subtract 3 and divide by leading coefficient 2.",
      },
      {
        title: "Step 3: Branch Selection (Positive Root)",
        latex: "x \\ge 2 \\iff x - 2 \\ge 0 \\implies x - 2 = +\\sqrt{\\frac{y - 3}{2}} \\implies x = 2 + \\sqrt{\\frac{y - 3}{2}}",
        explanation: "The right half of the parabola corresponds to positive deviations from vertex axis x = 2.",
      },
      {
        title: "Step 4: Inverse Function",
        latex: "f^{-1}(x) = 2 + \\sqrt{\\frac{x - 3}{2}}, \\quad \\text{Dom}(f^{-1}) = [3, \\infty), \\quad \\text{Ran}(f^{-1}) = [2, \\infty)",
        explanation: "Both domain and range are right-unbounded closed intervals.",
      },
    ],
  },
  "q3-iv": {
    title: "Q3 (iv): f(x) = 3x² - 2x + 6, x ≥ 5",
    funcLatex: "f(x) = 3x^2 - 2x + 6, \\quad x \\ge 5",
    inverseLatex: "f^{-1}(x) = \\frac{1 + \\sqrt{3x - 17}}{3}",
    domainFLatex: "[5, \\infty)",
    rangeFLatex: "[71, \\infty)",
    domainInvLatex: "[71, \\infty)",
    rangeInvLatex: "[5, \\infty)",
    f: (x: number) => 3 * x * x - 2 * x + 6,
    fInv: (x: number) => (1 + Math.sqrt(Math.max(0, 3 * x - 17))) / 3,
    xDomainF: [5, 9],
    probeRange: [5, 8.5],
    probeDefault: 6,
    svgBounds: { xMin: 0, xMax: 100, yMin: 0, yMax: 100 },
    signRationale: {
      branchRule: "x = \\frac{1 \\pm \\sqrt{3y - 17}}{3}",
      chosenSign: "+",
      reason: "Since x ≥ 5 > 1/3 (the vertex axis is at x = 1/3), x must be on the right branch. Notice (1 + √196)/3 = (1 + 14)/3 = 5 at y = 71.",
    },
    steps: [
      {
        title: "Step 1: Evaluate Boundary Value & Range",
        latex: "f(5) = 3(5)^2 - 2(5) + 6 = 75 - 10 + 6 = 71",
        explanation: "Since the vertex axis is at x = -(-2)/(2×3) = 1/3 < 5 and a = 3 > 0, f(x) is strictly increasing on [5, ∞). Ran(f) = [71, ∞).",
      },
      {
        title: "Step 2: Solve by Quadratic Formula",
        latex: "3x^2 - 2x + (6 - y) = 0 \\implies x = \\frac{2 \\pm \\sqrt{4 - 4(3)(6 - y)}}{2(3)} = \\frac{2 \\pm \\sqrt{12y - 68}}{6}",
        explanation: "Factor out 4 from the discriminant: √(4(3y - 17)) = 2√(3y - 17).",
      },
      {
        title: "Step 3: Simplify and Select Root",
        latex: "x = \\frac{2 \\pm 2\\sqrt{3y - 17}}{6} = \\frac{1 \\pm \\sqrt{3y - 17}}{3} \\implies x = \\frac{1 + \\sqrt{3y - 17}}{3}",
        explanation: "For y = 71, (1 + √196)/3 = 15/3 = 5, which satisfies x ≥ 5. The minus sign would give -13/3 < 5 (extraneous).",
      },
      {
        title: "Step 4: Inverse Function",
        latex: "f^{-1}(x) = \\frac{1 + \\sqrt{3x - 17}}{3}, \\quad \\text{Dom}(f^{-1}) = [71, \\infty), \\quad \\text{Ran}(f^{-1}) = [5, \\infty)",
        explanation: "Clean fractional radical form.",
      },
    ],
  },
  "q3-v": {
    title: "Q3 (v): f(x) = 2(x - 3)² + 1, x ≥ 3",
    funcLatex: "f(x) = 2(x - 3)^2 + 1, \\quad x \\ge 3",
    inverseLatex: "f^{-1}(x) = 3 + \\sqrt{\\frac{x - 1}{2}}",
    domainFLatex: "[3, \\infty)",
    rangeFLatex: "[1, \\infty)",
    domainInvLatex: "[1, \\infty)",
    rangeInvLatex: "[3, \\infty)",
    f: (x: number) => 2 * (x - 3) * (x - 3) + 1,
    fInv: (x: number) => 3 + Math.sqrt(Math.max(0, (x - 1) / 2)),
    xDomainF: [3, 7],
    probeRange: [3, 6.5],
    probeDefault: 4.5,
    svgBounds: { xMin: 0, xMax: 12, yMin: 0, yMax: 12 },
    signRationale: {
      branchRule: "x - 3 = \\pm\\sqrt{\\frac{y - 1}{2}}",
      chosenSign: "+",
      reason: "Since x ≥ 3, x - 3 ≥ 0, which requires the positive root +√((y - 1)/2).",
    },
    steps: [
      {
        title: "Step 1: Identify Vertex and Range",
        latex: "f(x) = 2(x - 3)^2 + 1, \\quad \\text{Vertex: } (3, 1)",
        explanation: "Because a = 2 > 0 and x ≥ 3, the minimum value is f(3) = 1. Ran(f) = [1, ∞).",
      },
      {
        title: "Step 2: Solve for x",
        latex: "y - 1 = 2(x - 3)^2 \\implies (x - 3)^2 = \\frac{y - 1}{2} \\implies x - 3 = \\pm\\sqrt{\\frac{y - 1}{2}}",
        explanation: "Divide by 2 and extract the square root.",
      },
      {
        title: "Step 3: Branch Selection",
        latex: "x \\ge 3 \\implies x - 3 \\ge 0 \\implies x = 3 + \\sqrt{\\frac{y - 1}{2}}",
        explanation: "Positive root ensures x stays ≥ 3.",
      },
      {
        title: "Step 4: Inverse Function",
        latex: "f^{-1}(x) = 3 + \\sqrt{\\frac{x - 1}{2}}, \\quad \\text{Dom}(f^{-1}) = [1, \\infty), \\quad \\text{Ran}(f^{-1}) = [3, \\infty)",
        explanation: "Domain and range reflect the restricted right half of the parabola.",
      },
    ],
  },
  "q3-vi": {
    title: "Q3 (vi): f(x) = -3(x + 4)² - 5, x < -4",
    funcLatex: "f(x) = -3(x + 4)^2 - 5, \\quad x < -4",
    inverseLatex: "f^{-1}(x) = -4 - \\sqrt{-\\frac{x + 5}{3}}",
    domainFLatex: "(-\\infty, -4)",
    rangeFLatex: "(-\\infty, -5)",
    domainInvLatex: "(-\\infty, -5)",
    rangeInvLatex: "(-\\infty, -4)",
    f: (x: number) => -3 * (x + 4) * (x + 4) - 5,
    fInv: (x: number) => -4 - Math.sqrt(Math.max(0, -(x + 5) / 3)),
    xDomainF: [-8, -4.01],
    probeRange: [-7.5, -4.1],
    probeDefault: -5.5,
    svgBounds: { xMin: -16, xMax: 2, yMin: -16, yMax: 2 },
    signRationale: {
      branchRule: "x + 4 = \\pm\\sqrt{-\\frac{y + 5}{3}}",
      chosenSign: "-",
      reason: "Since x < -4, x + 4 < 0. For y < -5, -(y + 5)/3 > 0, so the radicand is valid. The negative square root ensures x stays < -4.",
    },
    steps: [
      {
        title: "Step 1: Inverted Parabola Vertex & Range",
        latex: "f(x) = -3(x + 4)^2 - 5, \\quad \\text{Vertex: } (-4, -5)",
        explanation: "Since a = -3 < 0, the vertex is an absolute maximum. For x < -4, -3(x + 4)² < 0, so f(x) < -5. Ran(f) = (-∞, -5).",
      },
      {
        title: "Step 2: Isolate (x + 4)²",
        latex: "y + 5 = -3(x + 4)^2 \\implies (x + 4)^2 = -\\frac{y + 5}{3}",
        explanation: "Notice that for y < -5, y + 5 is negative, so -(y + 5)/3 is strictly positive.",
      },
      {
        title: "Step 3: Branch Selection",
        latex: "x < -4 \\iff x + 4 < 0 \\implies x + 4 = -\\sqrt{-\\frac{y + 5}{3}} \\implies x = -4 - \\sqrt{-\\frac{y + 5}{3}}",
        explanation: "Negative sign is required to preserve x < -4.",
      },
      {
        title: "Step 4: Final Inverse Function",
        latex: "f^{-1}(x) = -4 - \\sqrt{-\\frac{x + 5}{3}}, \\quad \\text{Dom}(f^{-1}) = (-\\infty, -5), \\quad \\text{Ran}(f^{-1}) = (-\\infty, -4)",
        explanation: "Complete swap of domain and range.",
      },
    ],
  },
};

interface Props {
  initialPreset?: InversePresetKey;
  initialViewMode?: InverseViewMode;
  allowSwitching?: boolean;
}

export default function QuadraticInverseSim({
  initialPreset = "q3-i",
  initialViewMode = "graph",
  allowSwitching = true,
}: Props) {
  const [presetKey, setPresetKey] = useState<InversePresetKey>(initialPreset);
  const [viewMode, setViewMode] = useState<InverseViewMode>(initialViewMode);
  const [activeStep, setActiveStep] = useState<number>(0);

  useEffect(() => {
    if (!allowSwitching && initialPreset) {
      setPresetKey(initialPreset);
    }
  }, [initialPreset, allowSwitching]);

  const cfg = useMemo(() => PRESETS[presetKey] || PRESETS["q3-i"], [presetKey]);

  // Interactive probe on f(x)
  const [probeX, setProbeX] = useState<number>(cfg.probeDefault);
  useEffect(() => {
    setProbeX(cfg.probeDefault);
    setActiveStep(0);
  }, [presetKey, cfg.probeDefault]);

  // Point on f(x) = (a, b)
  const pointA = probeX;
  const pointB = useMemo(() => {
    return Number(cfg.f(pointA).toFixed(2));
  }, [cfg, pointA]);

  // Reflected point on f^-1(x) = (b, a)
  const reflectedA = pointB;
  const reflectedB = pointA;

  // SVG dimensions
  const svgW = 680;
  const svgH = 340;
  const pad = 40;

  const { xMin, xMax, yMin, yMax } = cfg.svgBounds;

  const toSvgX = (x: number) => {
    return pad + ((x - xMin) / (xMax - xMin)) * (svgW - 2 * pad);
  };
  const toSvgY = (y: number) => {
    return svgH - pad - ((y - yMin) / (yMax - yMin)) * (svgH - 2 * pad);
  };

  // Generate path for f(x) restricted to xDomainF
  const curveFPath = useMemo(() => {
    const [start, end] = cfg.xDomainF;
    const pts: string[] = [];
    const steps = 70;
    const dx = (end - start) / steps;
    for (let i = 0; i <= steps; i++) {
      const x = start + i * dx;
      const y = cfg.f(x);
      if (y >= yMin - 15 && y <= yMax + 15) {
        pts.push(`${toSvgX(x).toFixed(1)},${toSvgY(y).toFixed(1)}`);
      }
    }
    return pts.length > 1 ? `M ${pts.join(" L ")}` : "";
  }, [cfg, xMin, xMax, yMin, yMax]);

  // Generate path for f^-1(x)
  const curveInvPath = useMemo(() => {
    // Inverse curve is simply (f(x), x) for x in xDomainF
    const [start, end] = cfg.xDomainF;
    const pts: string[] = [];
    const steps = 70;
    const dx = (end - start) / steps;
    for (let i = 0; i <= steps; i++) {
      const x = start + i * dx;
      const y = cfg.f(x);
      // for inverse, input is y and output is x
      const invX = y;
      const invY = x;
      if (invX >= xMin - 15 && invX <= xMax + 15 && invY >= yMin - 15 && invY <= yMax + 15) {
        pts.push(`${toSvgX(invX).toFixed(1)},${toSvgY(invY).toFixed(1)}`);
      }
    }
    return pts.length > 1 ? `M ${pts.join(" L ")}` : "";
  }, [cfg, xMin, xMax, yMin, yMax]);

  // Line y = x
  const diagLine = useMemo(() => {
    const minVal = Math.max(xMin, yMin);
    const maxVal = Math.min(xMax, yMax);
    return {
      x1: toSvgX(minVal),
      y1: toSvgY(minVal),
      x2: toSvgX(maxVal),
      y2: toSvgY(maxVal),
    };
  }, [xMin, xMax, yMin, yMax]);

  return (
    <div className="my-8 rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-7 shadow-xl shadow-slate-100/60 transition-all">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200/60 text-xs font-semibold text-indigo-700 tracking-wide uppercase mb-2">
            <span>Unit 3: Quadratic Inverses</span>
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
            {cfg.title}
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Restricted-domain parabola inversion across diagonal line{" "}
            <code className="text-amber-600 font-bold">y = x</code> with branch justification
          </p>
        </div>

        {/* 3-Way Responsive View Toggle */}
        <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200 self-start sm:self-center shadow-inner">
          <button
            type="button"
            onClick={() => setViewMode("graph")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              viewMode === "graph"
                ? "bg-white text-indigo-700 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Reflection Graph
          </button>
          <button
            type="button"
            onClick={() => setViewMode("stepper")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              viewMode === "stepper"
                ? "bg-white text-indigo-700 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Casework &amp; Algebra
          </button>
          <button
            type="button"
            onClick={() => setViewMode("both")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              viewMode === "both"
                ? "bg-white text-indigo-700 shadow-sm"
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
          {(Object.keys(PRESETS) as InversePresetKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setPresetKey(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                presetKey === key
                  ? "bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-200"
                  : "bg-slate-50 text-slate-600 border-slate-200/80 hover:bg-slate-100"
              }`}
            >
              Part {key.replace("q3-", "").toUpperCase()}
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
                <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200/60">
                  <span className="w-3 h-1 bg-emerald-600 rounded-full" />
                  f(x) Restricted
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-200/60">
                  <span className="w-3 h-1 bg-indigo-600 rounded-full" />
                  f⁻¹(x) Inverse
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200/60">
                  <span className="w-3 h-0.5 border-t border-dashed border-amber-500" />
                  Axis of Symmetry y = x
                </span>
              </div>

              <div className="text-xs text-slate-500 font-medium">
                P({pointA}, {pointB}) ⇄ P&apos;({reflectedA}, {reflectedB})
              </div>
            </div>

            {/* SVG Reflection Canvas */}
            <div className="relative w-full overflow-hidden rounded-xl bg-white border border-slate-200 shadow-inner">
              <svg data-simulation-preview
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="w-full h-auto block select-none"
              >
                <defs>
                  <pattern
                    id="grid-inv"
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
                <rect width={svgW} height={svgH} fill="url(#grid-inv)" />

                {/* X and Y axes */}
                {yMin <= 0 && yMax >= 0 && (
                  <line
                    x1={pad}
                    y1={toSvgY(0)}
                    x2={svgW - pad}
                    y2={toSvgY(0)}
                    stroke="#94a3b8"
                    strokeWidth="1.5"
                  />
                )}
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

                {/* Diagonal line y = x */}
                <line
                  x1={diagLine.x1}
                  y1={diagLine.y1}
                  x2={diagLine.x2}
                  y2={diagLine.y2}
                  stroke="#f59e0b"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
                <text
                  x={diagLine.x2 - 15}
                  y={diagLine.y2 - 8}
                  fill="#d97706"
                  fontSize="10"
                  fontWeight="bold"
                >
                  y = x
                </text>

                {/* Curves */}
                <path
                  d={curveFPath}
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path
                  d={curveInvPath}
                  fill="none"
                  stroke="#6366f1"
                  strokeWidth="3"
                  strokeLinecap="round"
                />

                {/* Orthogonal segment connecting P(a, b) and P'(b, a) */}
                <line
                  x1={toSvgX(pointA)}
                  y1={toSvgY(pointB)}
                  x2={toSvgX(reflectedA)}
                  y2={toSvgY(reflectedB)}
                  stroke="#cbd5e1"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />

                {/* Point P on f */}
                <circle
                  cx={toSvgX(pointA)}
                  cy={toSvgY(pointB)}
                  r="6"
                  fill="#10b981"
                  stroke="#ffffff"
                  strokeWidth="2"
                  className="filter drop-shadow"
                />
                <text
                  x={toSvgX(pointA) + 8}
                  y={toSvgY(pointB) - 8}
                  fill="#065f46"
                  fontSize="11"
                  fontWeight="bold"
                >
                  P({pointA}, {pointB})
                </text>

                {/* Reflected Point P' on f^-1 */}
                <circle
                  cx={toSvgX(reflectedA)}
                  cy={toSvgY(reflectedB)}
                  r="6"
                  fill="#6366f1"
                  stroke="#ffffff"
                  strokeWidth="2"
                  className="filter drop-shadow"
                />
                <text
                  x={toSvgX(reflectedA) + 8}
                  y={toSvgY(reflectedB) - 8}
                  fill="#3730a3"
                  fontSize="11"
                  fontWeight="bold"
                >
                  P&apos;({reflectedA}, {reflectedB})
                </text>
              </svg>
            </div>

            {/* Anti-Vibration 3-Row Scrubber */}
            <div className="pt-2">
              {/* Row 1: Fixed Pill Badge with tabular-nums & whitespace-nowrap */}
              <div className="flex justify-center mb-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 text-white text-xs font-semibold shadow">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span className="tabular-nums whitespace-nowrap">
                    Probe on f: x = {pointA.toFixed(1)}, f(x) = {pointB.toFixed(1)} ⇄ Reflected: ({reflectedA.toFixed(1)}, {reflectedB.toFixed(1)})
                  </span>
                </div>
              </div>

              {/* Row 2: Range Input Slider */}
              <div className="px-2">
                <input
                  type="range"
                  min={cfg.probeRange[0]}
                  max={cfg.probeRange[1]}
                  step="0.1"
                  value={probeX}
                  onChange={(e) => setProbeX(parseFloat(e.target.value))}
                  className="w-full accent-indigo-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
                />
              </div>

              {/* Row 3: 100% Static Endpoints */}
              <div className="flex justify-between items-center text-[11px] text-slate-400 px-2 mt-1 select-none font-medium">
                <span>Start Domain ({cfg.probeRange[0]})</span>
                <span className="text-slate-500 font-bold">Interactive Reflection Slider</span>
                <span>End Domain ({cfg.probeRange[1]})</span>
              </div>
            </div>

            {/* Domain & Range Swap Summary Card */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="p-3.5 rounded-xl border border-emerald-200/70 bg-emerald-50/40">
                <div className="text-xs font-bold text-emerald-800 uppercase tracking-wider mb-1">
                  Original Function f(x)
                </div>
                <div className="text-xs space-y-1 text-slate-700">
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-slate-500">Domain: </span>
                    <span 
                      className="text-emerald-700 font-bold"
                      dangerouslySetInnerHTML={{ __html: renderLatexToHtml(cfg.domainFLatex, false) }} 
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-slate-500">Range: </span>
                    <span 
                      className="text-emerald-700 font-bold"
                      dangerouslySetInnerHTML={{ __html: renderLatexToHtml(cfg.rangeFLatex, false) }} 
                    />
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl border border-indigo-200/70 bg-indigo-50/40">
                <div className="text-xs font-bold text-indigo-800 uppercase tracking-wider mb-1">
                  Inverse Function f⁻¹(x)
                </div>
                <div className="text-xs space-y-1 text-slate-700">
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-slate-500">Domain (= Ran f): </span>
                    <span 
                      className="text-indigo-700 font-bold"
                      dangerouslySetInnerHTML={{ __html: renderLatexToHtml(cfg.domainInvLatex, false) }} 
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-slate-500">Range (= Dom f): </span>
                    <span 
                      className="text-indigo-700 font-bold"
                      dangerouslySetInnerHTML={{ __html: renderLatexToHtml(cfg.rangeInvLatex, false) }} 
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEPPER / CASEWORK VIEW */}
        {(viewMode === "stepper" || viewMode === "both") && (
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-6 space-y-5">
            {/* Radical Sign Selection Callout Banner */}
            <div className="p-4 rounded-xl border-l-4 border-indigo-500 bg-indigo-50/50 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-900 uppercase tracking-wider">
                <span className="px-2.5 py-1 rounded-md bg-indigo-600 text-white font-mono text-xs font-bold inline-flex items-center gap-1">
                  <span>Branch:</span>
                  <span dangerouslySetInnerHTML={{ __html: renderLatexToHtml(cfg.signRationale.branchRule, false) }} />
                </span>
                <span>Why We Picked {cfg.signRationale.chosenSign === "+" ? "Positive (+)" : "Negative (-)"} Root</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed font-normal">
                {cfg.signRationale.reason}
              </p>
            </div>

            {/* Step navigation tabs */}
            <div className="flex flex-wrap gap-2">
              {cfg.steps.map((st, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveStep(i)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    activeStep === i
                      ? "bg-slate-900 text-white shadow"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {st.title.split(":")[0]}
                </button>
              ))}
            </div>

            {/* Active Step Card */}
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
                  {cfg.steps[activeStep].title}
                </div>
                <div className="p-3 sm:p-4 rounded-xl bg-white border border-slate-200 text-indigo-950 overflow-x-auto shadow-sm">
                  <div 
                    className="w-fit mx-auto max-w-none text-center [&_.katex-display]:my-0 [&_.katex]:text-sm sm:[&_.katex]:text-base"
                    dangerouslySetInnerHTML={{ __html: renderLatexToHtml(cfg.steps[activeStep].latex, true) }}
                  />
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {cfg.steps[activeStep].explanation}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
