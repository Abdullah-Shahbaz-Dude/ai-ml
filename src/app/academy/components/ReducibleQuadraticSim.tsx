"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { renderLatexToHtml } from "@/lib/katexHelper";
import { AlertTriangle, CheckCircle2 } from "lucide-react";

export type ReduciblePresetKey =
  | "q1-i"
  | "q1-ii"
  | "q1-iii"
  | "q1-iv"
  | "q1-v"
  | "q1-vi"
  | "q1-vii"
  | "q1-viii";

export type ReducibleViewMode = "balance" | "graph" | "both";

interface CandidateRoot {
  x: number;
  label: string;
  isValid: boolean;
  lhsVal: number;
  rhsVal: number;
  reason: string;
}

interface PresetConfig {
  title: string;
  badge: string;
  equationLatex: string;
  solutionLatex: string;
  category: "rational" | "reciprocal" | "radical";
  lhs: (x: number) => number | null;
  rhs: (x: number) => number | null;
  lhsLatex: string;
  rhsLatex: string;
  domainNote: string;
  probeRange: [number, number];
  probeStep: number;
  probeDefault: number;
  candidateRoots: CandidateRoot[];
  svgBounds: {
    xMin: number;
    xMax: number;
    yMin: number;
    yMax: number;
  };
}

const PRESETS: Record<ReduciblePresetKey, PresetConfig> = {
  "q1-i": {
    title: "Q1 (i): Rational Linear-Quadratic Equation",
    badge: "Rational Fraction Form",
    equationLatex: "\\frac{1}{3x} + \\frac{4x}{6} = 1, \\quad x \\ne 0",
    solutionLatex: "x = \\frac{1}{2}, \\; 1",
    category: "rational",
    lhs: (x: number) => (Math.abs(x) < 1e-4 ? null : 1 / (3 * x) + (4 * x) / 6),
    rhs: (_x: number) => 1,
    lhsLatex: "y = \\frac{1}{3x} + \\frac{2x}{3}",
    rhsLatex: "y = 1",
    domainNote: "Domain: x ∈ ℝ \\ {0} (division by zero at x = 0)",
    probeRange: [-2, 3],
    probeStep: 0.05,
    probeDefault: 1,
    candidateRoots: [
      {
        x: 0.5,
        label: "x = 1/2",
        isValid: true,
        lhsVal: 1,
        rhsVal: 1,
        reason: "LHS = 1/(3/2) + 2(1/2)/3 = 2/3 + 1/3 = 1 = RHS (Exact match)",
      },
      {
        x: 1.0,
        label: "x = 1",
        isValid: true,
        lhsVal: 1,
        rhsVal: 1,
        reason: "LHS = 1/3 + 4/6 = 1/3 + 2/3 = 1 = RHS (Exact match)",
      },
    ],
    svgBounds: { xMin: -1.5, xMax: 2.5, yMin: -2, yMax: 4 },
  },
  "q1-ii": {
    title: "Q1 (ii): Reciprocal Substitution Equation",
    badge: "Reciprocal Form y + 1/y",
    equationLatex:
      "\\frac{x}{x+1} + \\frac{x+1}{x} = \\frac{5}{2}, \\quad x \\ne -1, 0",
    solutionLatex: "x = -2, \\; 1",
    category: "reciprocal",
    lhs: (x: number) => {
      if (Math.abs(x) < 1e-4 || Math.abs(x + 1) < 1e-4) return null;
      return x / (x + 1) + (x + 1) / x;
    },
    rhs: (_x: number) => 2.5,
    lhsLatex: "y = \\frac{x}{x+1} + \\frac{x+1}{x}",
    rhsLatex: "y = 2.5",
    domainNote: "Domain: x ∈ ℝ \\ {-1, 0}",
    probeRange: [-4, 3],
    probeStep: 0.05,
    probeDefault: 1,
    candidateRoots: [
      {
        x: -2,
        label: "x = -2",
        isValid: true,
        lhsVal: 2.5,
        rhsVal: 2.5,
        reason: "LHS = (-2)/(-1) + (-1)/(-2) = 2 + 0.5 = 2.5 = RHS (Valid)",
      },
      {
        x: 1,
        label: "x = 1",
        isValid: true,
        lhsVal: 2.5,
        rhsVal: 2.5,
        reason: "LHS = 1/2 + 2/1 = 0.5 + 2 = 2.5 = RHS (Valid)",
      },
    ],
    svgBounds: { xMin: -3.5, xMax: 2.5, yMin: -2, yMax: 6 },
  },
  "q1-iii": {
    title: "Q1 (iii): Three-Fraction Rational Equation",
    badge: "Distinct Denominators",
    equationLatex:
      "\\frac{1}{x+1} + \\frac{2}{x+2} = \\frac{7}{x+5}, \\quad x \\ne -1, -2, -5",
    solutionLatex: "x = 1, \\; -\\frac{3}{2}",
    category: "rational",
    lhs: (x: number) => {
      if (Math.abs(x + 1) < 1e-4 || Math.abs(x + 2) < 1e-4) return null;
      return 1 / (x + 1) + 2 / (x + 2);
    },
    rhs: (x: number) => {
      if (Math.abs(x + 5) < 1e-4) return null;
      return 7 / (x + 5);
    },
    lhsLatex: "y = \\frac{1}{x+1} + \\frac{2}{x+2}",
    rhsLatex: "y = \\frac{7}{x+5}",
    domainNote: "Domain: x ∈ ℝ \\ {-5, -2, -1}",
    probeRange: [-4, 3],
    probeStep: 0.05,
    probeDefault: 1,
    candidateRoots: [
      {
        x: 1,
        label: "x = 1",
        isValid: true,
        lhsVal: 7 / 6,
        rhsVal: 7 / 6,
        reason: "LHS = 1/2 + 2/3 = 7/6; RHS = 7/6 (Exact match)",
      },
      {
        x: -1.5,
        label: "x = -3/2",
        isValid: true,
        lhsVal: 2,
        rhsVal: 2,
        reason: "LHS = -2 + 4 = 2; RHS = 7/3.5 = 2 (Exact match)",
      },
    ],
    svgBounds: { xMin: -4, xMax: 2.5, yMin: -4, yMax: 6 },
  },
  "q1-iv": {
    title: "Q1 (iv): Literal Coefficient Equation",
    badge: "Literal Parameters a & b",
    equationLatex:
      "\\frac{a}{ax-1} + \\frac{b}{bx-1} = a + b, \\quad x \\ne \\frac{1}{a}, \\frac{1}{b}",
    solutionLatex: "x = \\frac{a+b}{ab}, \\; \\frac{2}{a+b}",
    category: "rational",
    lhs: (x: number) => {
      const a = 2;
      const b = 3;
      if (Math.abs(a * x - 1) < 1e-4 || Math.abs(b * x - 1) < 1e-4) return null;
      return a / (a * x - 1) + b / (b * x - 1);
    },
    rhs: (_x: number) => 5,
    lhsLatex: "y = \\frac{2}{2x-1} + \\frac{3}{3x-1}",
    rhsLatex: "y = 5 \\quad (a=2, b=3)",
    domainNote: "Domain: x ∈ ℝ \\ {1/a, 1/b} (for a=2, b=3: x ∉ {0.5, 0.333})",
    probeRange: [-0.5, 2],
    probeStep: 0.02,
    probeDefault: 0.833,
    candidateRoots: [
      {
        x: 5 / 6,
        label: "x = (a+b)/(ab)",
        isValid: true,
        lhsVal: 5,
        rhsVal: 5,
        reason: "LHS = 2/(5/3 - 1) + 3/(5/2 - 1) = 3 + 2 = 5 = RHS (Valid)",
      },
      {
        x: 0.4,
        label: "x = 2/(a+b)",
        isValid: true,
        lhsVal: 5,
        rhsVal: 5,
        reason: "LHS = 2/(0.8-1) + 3/(1.2-1) = -10 + 15 = 5 = RHS (Valid)",
      },
    ],
    svgBounds: { xMin: -0.2, xMax: 1.5, yMin: -6, yMax: 12 },
  },
  "q1-v": {
    title: "Q1 (v): Radical Substitution Equation",
    badge: "Radical Substitution u = √(x² + 5x + 1)",
    equationLatex: "3x^2 + 15x - 2\\sqrt{x^2 + 5x + 1} = 2",
    solutionLatex: "x = \\frac{1}{3}, \\; -\\frac{16}{3}",
    category: "radical",
    lhs: (x: number) => {
      const rad = x * x + 5 * x + 1;
      if (rad < 0) return null;
      return 3 * x * x + 15 * x - 2 * Math.sqrt(rad);
    },
    rhs: (_x: number) => 2,
    lhsLatex: "y = 3x^2 + 15x - 2\\sqrt{x^2 + 5x + 1}",
    rhsLatex: "y = 2",
    domainNote: "Domain: x² + 5x + 1 ≥ 0 (Real radical branch)",
    probeRange: [-6, 2],
    probeStep: 0.05,
    probeDefault: 0.333,
    candidateRoots: [
      {
        x: 1 / 3,
        label: "x = 1/3",
        isValid: true,
        lhsVal: 2,
        rhsVal: 2,
        reason: "u = √(25/9) = 5/3 ≥ 0. Equation balances: LHS = 2 = RHS ✓",
      },
      {
        x: -16 / 3,
        label: "x = -16/3",
        isValid: true,
        lhsVal: 2,
        rhsVal: 2,
        reason: "u = √(25/9) = 5/3 ≥ 0. Equation balances: LHS = 2 = RHS ✓",
      },
    ],
    svgBounds: { xMin: -7, xMax: 2, yMin: -4, yMax: 15 },
  },
  "q1-vi": {
    title: "Q1 (vi): Double Radical with Extraneous Root",
    badge: "Extraneous Root Showcase",
    equationLatex: "\\sqrt{2x + 8} + \\sqrt{x + 5} = 7",
    solutionLatex: "x = 4 \\quad (x = 284 \\text{ is extraneous})",
    category: "radical",
    lhs: (x: number) => {
      if (2 * x + 8 < 0 || x + 5 < 0) return null;
      return Math.sqrt(2 * x + 8) + Math.sqrt(x + 5);
    },
    rhs: (_x: number) => 7,
    lhsLatex: "y = \\sqrt{2x + 8} + \\sqrt{x + 5}",
    rhsLatex: "y = 7",
    domainNote: "Domain: x ≥ -4 and x ≥ -5 ⇒ x ≥ -4",
    probeRange: [-4, 30],
    probeStep: 0.2,
    probeDefault: 4,
    candidateRoots: [
      {
        x: 4,
        label: "x = 4 (VALID ROOT)",
        isValid: true,
        lhsVal: 7,
        rhsVal: 7,
        reason:
          "√(2(4)+8) + √(4+5) = √16 + √9 = 4 + 3 = 7 = RHS ✓ (Exact match)",
      },
      {
        x: 284,
        label: "x = 284 (EXTRANEOUS)",
        isValid: false,
        lhsVal: 41,
        rhsVal: 7,
        reason:
          "√(2(284)+8) + √(284+5) = √576 + √289 = 24 + 17 = 41 ≠ 7 ✗ (Created by squaring: (+238)² = (-238)²)",
      },
    ],
    svgBounds: { xMin: -4, xMax: 15, yMin: 0, yMax: 10 },
  },
  "q1-vii": {
    title: "Q1 (vii): Radical with Constant Shift",
    badge: "Double Radical with Constant",
    equationLatex: "\\sqrt{3x + 4} = 2 + \\sqrt{2x - 4}",
    solutionLatex: "x = 4, \\; 20",
    category: "radical",
    lhs: (x: number) => {
      if (3 * x + 4 < 0) return null;
      return Math.sqrt(3 * x + 4);
    },
    rhs: (x: number) => {
      if (2 * x - 4 < 0) return null;
      return 2 + Math.sqrt(2 * x - 4);
    },
    lhsLatex: "y = \\sqrt{3x + 4}",
    rhsLatex: "y = 2 + \\sqrt{2x - 4}",
    domainNote: "Domain: x ≥ 2 (since 2x - 4 ≥ 0)",
    probeRange: [2, 25],
    probeStep: 0.2,
    probeDefault: 4,
    candidateRoots: [
      {
        x: 4,
        label: "x = 4",
        isValid: true,
        lhsVal: 4,
        rhsVal: 4,
        reason: "LHS = √16 = 4; RHS = 2 + √4 = 2 + 2 = 4 (Valid)",
      },
      {
        x: 20,
        label: "x = 20",
        isValid: true,
        lhsVal: 8,
        rhsVal: 8,
        reason: "LHS = √64 = 8; RHS = 2 + √36 = 2 + 6 = 8 (Valid)",
      },
    ],
    svgBounds: { xMin: 2, xMax: 24, yMin: 0, yMax: 10 },
  },
  "q1-viii": {
    title: "Q1 (viii): Radical Difference Equation",
    badge: "Radical Difference = Constant",
    equationLatex: "\\sqrt{x + 5} - \\sqrt{x - 3} = 2",
    solutionLatex: "x = 4",
    category: "radical",
    lhs: (x: number) => {
      if (x + 5 < 0 || x - 3 < 0) return null;
      return Math.sqrt(x + 5) - Math.sqrt(x - 3);
    },
    rhs: (_x: number) => 2,
    lhsLatex: "y = \\sqrt{x + 5} - \\sqrt{x - 3}",
    rhsLatex: "y = 2",
    domainNote: "Domain: x ≥ 3 (since x - 3 ≥ 0)",
    probeRange: [3, 15],
    probeStep: 0.1,
    probeDefault: 4,
    candidateRoots: [
      {
        x: 4,
        label: "x = 4",
        isValid: true,
        lhsVal: 2,
        rhsVal: 2,
        reason: "LHS = √9 - √1 = 3 - 1 = 2 = RHS ✓ (Exact unique solution)",
      },
    ],
    svgBounds: { xMin: 3, xMax: 12, yMin: 0, yMax: 4 },
  },
};

interface ReducibleQuadraticSimProps {
  initialPreset?: ReduciblePresetKey;
  initialMode?: ReducibleViewMode;
  allowSwitching?: boolean;
}

export default function ReducibleQuadraticSim({
  initialPreset = "q1-i",
  initialMode = "both",
  allowSwitching = true,
}: ReducibleQuadraticSimProps) {
  const [selectedPreset, setSelectedPreset] =
    useState<ReduciblePresetKey>(initialPreset);
  const [viewMode, setViewMode] = useState<ReducibleViewMode>(initialMode);

  const config = PRESETS[selectedPreset];
  const [probeX, setProbeX] = useState<number>(config.probeDefault);

  useEffect(() => {
    setProbeX(config.probeDefault);
  }, [selectedPreset, config.probeDefault]);

  const currentLHS = useMemo(() => config.lhs(probeX), [config, probeX]);
  const currentRHS = useMemo(() => config.rhs(probeX), [config, probeX]);

  const diff = useMemo(() => {
    if (currentLHS === null || currentRHS === null) return null;
    return currentLHS - currentRHS;
  }, [currentLHS, currentRHS]);

  const isBalanced = diff !== null && Math.abs(diff) < 0.08;

  // Scale tilt angle based on difference (clamped between -22 and 22 degrees)
  const tiltAngle = useMemo(() => {
    if (diff === null) return 0;
    const raw = diff * 10;
    return Math.max(-22, Math.min(22, raw));
  }, [diff]);

  const probedCandidate = useMemo(() => {
    return config.candidateRoots.find((cr) => Math.abs(cr.x - probeX) < 0.1);
  }, [config, probeX]);

  // Pre-generate SVG plot coordinates
  const svgWidth = 600;
  const svgHeight = 250;
  const padding = 36;

  const toSvgX = (x: number) => {
    const { xMin, xMax } = config.svgBounds;
    return padding + ((x - xMin) / (xMax - xMin)) * (svgWidth - 2 * padding);
  };

  const toSvgY = (y: number) => {
    const { yMin, yMax } = config.svgBounds;
    const clampedY = Math.max(yMin, Math.min(yMax, y));
    return (
      svgHeight -
      padding -
      ((clampedY - yMin) / (yMax - yMin)) * (svgHeight - 2 * padding)
    );
  };

  const lhsPath = useMemo(() => {
    const { xMin, xMax, yMin, yMax } = config.svgBounds;
    const points: string[] = [];
    const steps = 160;
    const dx = (xMax - xMin) / steps;
    let isDrawing = false;

    for (let i = 0; i <= steps; i++) {
      const x = xMin + i * dx;
      const y = config.lhs(x);

      if (y === null || isNaN(y) || y < yMin - 1 || y > yMax + 1) {
        isDrawing = false;
        continue;
      }

      const sx = toSvgX(x);
      const sy = toSvgY(y);

      if (!isDrawing) {
        points.push(`M ${sx.toFixed(1)} ${sy.toFixed(1)}`);
        isDrawing = true;
      } else {
        points.push(`L ${sx.toFixed(1)} ${sy.toFixed(1)}`);
      }
    }
    return points.join(" ");
  }, [config]);

  const rhsPath = useMemo(() => {
    const { xMin, xMax, yMin, yMax } = config.svgBounds;
    const points: string[] = [];
    const steps = 80;
    const dx = (xMax - xMin) / steps;
    let isDrawing = false;

    for (let i = 0; i <= steps; i++) {
      const x = xMin + i * dx;
      const y = config.rhs(x);

      if (y === null || isNaN(y) || y < yMin - 1 || y > yMax + 1) {
        isDrawing = false;
        continue;
      }

      const sx = toSvgX(x);
      const sy = toSvgY(y);

      if (!isDrawing) {
        points.push(`M ${sx.toFixed(1)} ${sy.toFixed(1)}`);
        isDrawing = true;
      } else {
        points.push(`L ${sx.toFixed(1)} ${sy.toFixed(1)}`);
      }
    }
    return points.join(" ");
  }, [config]);

  return (
    <div className="not-prose my-6 w-full rounded-3xl border-2 border-slate-200/90 bg-white p-5 sm:p-7 shadow-sm space-y-6">
      {/* 3-Way Responsive View Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-100/90 p-1.5 rounded-2xl border border-slate-200/80">
        <span className="text-[11px] font-mono font-bold text-slate-500 uppercase px-2 flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[15px] text-[#00A890]">
            visibility
          </span>
          Arrange Display View:
        </span>
        <div className="flex items-center gap-1 font-mono text-xs font-bold">
          <button
            type="button"
            onClick={() => setViewMode("balance")}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
              viewMode === "balance"
                ? "bg-[#0F172A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 bg-white/60 hover:bg-white border border-transparent"
            }`}
          >
            <span className="material-symbols-outlined text-sm">balance</span>
            <span>Balance Scale</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode("graph")}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
              viewMode === "graph"
                ? "bg-[#0F172A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 bg-white/60 hover:bg-white border border-transparent"
            }`}
          >
            <span className="material-symbols-outlined text-sm">
              show_chart
            </span>
            <span>Intersection Graph</span>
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
            <span className="material-symbols-outlined text-sm">
              view_agenda
            </span>
            <span>Both (Stacked)</span>
          </button>
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className="space-y-6">
        {/* Anti-vibration Scrubber Card */}
        <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/80 space-y-3 font-sans">
          <div className="flex items-center justify-between text-xs sm:text-sm text-slate-700">
            <span className="font-bold text-[#0F172A] flex items-center gap-2 font-mono">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#00A890]"></span>
              Slide Test Value (x):
            </span>
            <div className="flex items-center gap-3">
              <span className="font-mono tabular-nums text-[#00A890] font-black bg-white px-2.5 py-0.5 rounded-lg border border-teal-200 shadow-2xs">
                x = {probeX.toFixed(2)}
              </span>
              <button
                type="button"
                onClick={() => setProbeX(config.probeDefault)}
                className="text-xs text-slate-500 hover:text-teal-700 underline underline-offset-2 cursor-pointer font-medium"
              >
                Reset
              </button>
            </div>
          </div>

          <input
            type="range"
            min={config.probeRange[0]}
            max={config.probeRange[1]}
            step={config.probeStep}
            value={probeX}
            onChange={(e) => setProbeX(parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#00A890] focus:outline-none"
          />

          <div className="flex justify-between text-[11px] text-slate-500 font-mono">
            <span>{config.probeRange[0]}</span>
            <span className="text-slate-600 font-sans font-medium">
              {config.domainNote}
            </span>
            <span>{config.probeRange[1]}</span>
          </div>

          {/* Jump to Candidate Roots */}
          <div className="pt-1 flex items-center gap-2 flex-wrap">
            <span className="text-xs text-slate-500 font-mono font-bold uppercase tracking-wider">
              Test Candidate:
            </span>
            {config.candidateRoots.map((cr, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setProbeX(cr.x)}
                className={`px-2.5 py-1 text-xs rounded-xl font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer border ${
                  cr.isValid
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100/70"
                    : "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100/70"
                }`}
              >
                <span>{cr.label}</span>
                {cr.isValid ? (
                  <span className="text-emerald-600 text-[10px]">✓</span>
                ) : (
                  <span className="text-rose-600 text-[10px] font-bold">
                    EXTRANEOUS ✗
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Extraneous Root Alert */}
          {probedCandidate && !probedCandidate.isValid && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5"
            >
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-rose-900">
                  Squaring Artifact Detected at {probedCandidate.label}!
                </span>
                <p className="mt-0.5 text-rose-700">{probedCandidate.reason}</p>
              </div>
            </motion.div>
          )}
        </div>

        {/* View Toggle Layout */}
        <div className="space-y-6">
          {/* Visual Equation Balance Scale View */}
          {(viewMode === "balance" || viewMode === "both") && (
            <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between text-xs border-b border-slate-100 pb-3">
                <span className="font-bold text-slate-800 flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-teal-50 text-[#00A890]">
                    <span className="material-symbols-outlined text-[15px]">
                      balance
                    </span>
                  </span>
                  Physical Balance Scale (LHS vs RHS)
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full font-mono text-[11px] font-bold border ${
                    isBalanced
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-slate-100 text-slate-600 border-slate-200"
                  }`}
                >
                  {isBalanced ? "✓ EQUATION BALANCED" : "TILTED (LHS ≠ RHS)"}
                </span>
              </div>

              {/* Physical Balance Scale Graphic */}
              <div className="relative w-full h-48 bg-[#090D16] rounded-2xl border border-slate-800 flex items-center justify-center p-4 overflow-hidden select-none shadow-inner">
                <svg viewBox="0 0 500 160" className="w-full h-full max-w-lg">
                  {/* Base Stand & Fulcrum */}
                  <polygon points="250,90 230,145 270,145" fill="#334155" />
                  <rect
                    x="210"
                    y="145"
                    width="80"
                    height="8"
                    rx="3"
                    fill="#1e293b"
                  />
                  <circle cx="250" cy="90" r="6" fill="#38bdf8" />

                  {/* Rotating Balance Beam */}
                  <g
                    transform={`rotate(${tiltAngle}, 250, 90)`}
                    style={{ transition: "transform 0.15s ease-out" }}
                  >
                    {/* Horizontal Crossbeam */}
                    <line
                      x1="70"
                      y1="90"
                      x2="430"
                      y2="90"
                      stroke={isBalanced ? "#10b981" : "#64748b"}
                      strokeWidth="5"
                      strokeLinecap="round"
                    />

                    {/* Left Suspension & Pan (LHS) */}
                    <line
                      x1="80"
                      y1="90"
                      x2="80"
                      y2="120"
                      stroke="#94a3b8"
                      strokeWidth="1.5"
                    />
                    <ellipse
                      cx="80"
                      cy="120"
                      rx="45"
                      ry="6"
                      fill="#0284c7"
                      opacity="0.8"
                    />
                    <rect
                      x="55"
                      y="98"
                      width="50"
                      height="20"
                      rx="4"
                      fill="#0369a1"
                      stroke="#38bdf8"
                      strokeWidth="1.5"
                    />
                    <text
                      x="80"
                      y="112"
                      fill="#ffffff"
                      fontSize="9"
                      fontFamily="monospace"
                      textAnchor="middle"
                      fontWeight="bold"
                    >
                      LHS
                    </text>

                    {/* Right Suspension & Pan (RHS) */}
                    <line
                      x1="420"
                      y1="90"
                      x2="420"
                      y2="120"
                      stroke="#94a3b8"
                      strokeWidth="1.5"
                    />
                    <ellipse
                      cx="420"
                      cy="120"
                      rx="45"
                      ry="6"
                      fill="#d97706"
                      opacity="0.8"
                    />
                    <rect
                      x="395"
                      y="98"
                      width="50"
                      height="20"
                      rx="4"
                      fill="#b45309"
                      stroke="#fbbf24"
                      strokeWidth="1.5"
                    />
                    <text
                      x="420"
                      y="112"
                      fill="#ffffff"
                      fontSize="9"
                      fontFamily="monospace"
                      textAnchor="middle"
                      fontWeight="bold"
                    >
                      RHS
                    </text>
                  </g>
                </svg>
              </div>

              {/* Live Weight Readout Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono">
                <div className="bg-[#F8FAFC] p-3.5 rounded-xl border border-slate-200 text-center">
                  <div className="text-slate-500 text-[11px] font-bold uppercase tracking-wider">
                    Left Hand Side (LHS)
                  </div>
                  <div className="font-mono text-xl font-black text-blue-600 mt-1">
                    {currentLHS === null ? "Undefined" : currentLHS.toFixed(3)}
                  </div>
                </div>

                <div className="bg-[#F8FAFC] p-3.5 rounded-xl border border-slate-200 text-center">
                  <div className="text-slate-500 text-[11px] font-bold uppercase tracking-wider">
                    Right Hand Side (RHS)
                  </div>
                  <div className="font-mono text-xl font-black text-amber-600 mt-1">
                    {currentRHS === null ? "Undefined" : currentRHS.toFixed(3)}
                  </div>
                </div>

                <div
                  className={`p-3.5 rounded-xl border text-center flex flex-col justify-center items-center shadow-2xs ${
                    isBalanced
                      ? "bg-[#F0FDFB] border-teal-200 text-[#00A890]"
                      : "bg-[#F8FAFC] border-slate-200 text-slate-500"
                  }`}
                >
                  <div className="text-[11px] font-bold uppercase tracking-wider">
                    Balance Status
                  </div>
                  <div className="font-bold text-xs mt-1">
                    {isBalanced ? (
                      <span className="text-[#00A890] font-black">
                        ✓ EQUAL ROOT INTERSECTION
                      </span>
                    ) : (
                      <span>
                        Difference Δ = {diff ? Math.abs(diff).toFixed(3) : "—"}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Exact Root Explanation Card */}
              {isBalanced && (
                <div className="p-3.5 rounded-xl bg-emerald-50/90 border border-emerald-300 text-xs text-emerald-950 flex items-start gap-2.5 font-sans">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-emerald-900 font-mono">
                      Exact Algebraic Root Verified at x = {probeX.toFixed(2)}:
                    </span>
                    <p className="mt-0.5 text-emerald-800">
                      Both sides of the equation balance at exactly <strong>{currentLHS?.toFixed(3)}</strong>. The beam rests perfectly horizontal, confirming this is a genuine root.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Dual Curve Graph View */}
          {(viewMode === "graph" || viewMode === "both") && (
            <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-2 border-b border-slate-100 pb-3">
                <span className="font-bold text-slate-800 flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-teal-50 text-[#00A890]">
                    <span className="material-symbols-outlined text-[15px]">
                      show_chart
                    </span>
                  </span>
                  Dual-Curve Geometric Intersections
                </span>
                <div className="flex items-center gap-4 text-xs font-mono">
                  <span className="flex items-center gap-1.5 text-cyan-600 font-bold">
                    <span className="w-3 h-0.5 bg-cyan-500 inline-block"></span>
                    <span
                      dangerouslySetInnerHTML={{
                        __html: renderLatexToHtml(config.lhsLatex),
                      }}
                    />
                  </span>
                  <span className="flex items-center gap-1.5 text-amber-600 font-bold">
                    <span className="w-3 h-0.5 bg-amber-500 inline-block"></span>
                    <span
                      dangerouslySetInnerHTML={{
                        __html: renderLatexToHtml(config.rhsLatex),
                      }}
                    />
                  </span>
                </div>
              </div>

              {/* Responsive SVG Plane */}
              <div className="relative w-full overflow-hidden rounded-2xl bg-[#090D16] border border-slate-800 shadow-inner">
                <svg
                  viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                  className="w-full h-56 sm:h-64 select-none"
                >
                  {/* Grid Lines */}
                  {[-4, -2, 0, 2, 4, 6, 8, 10, 15, 20].map((gx) => {
                    if (
                      gx < config.svgBounds.xMin ||
                      gx > config.svgBounds.xMax
                    )
                      return null;
                    const sx = toSvgX(gx);
                    return (
                      <g key={`gx-${gx}`}>
                        <line
                          x1={sx}
                          y1={padding}
                          x2={sx}
                          y2={svgHeight - padding}
                          stroke="#334155"
                          strokeWidth="0.5"
                          strokeDasharray="3 3"
                        />
                        <text
                          x={sx}
                          y={svgHeight - padding + 14}
                          fill="#64748b"
                          fontSize="9"
                          textAnchor="middle"
                          fontFamily="monospace"
                        >
                          {gx}
                        </text>
                      </g>
                    );
                  })}

                  {/* Axes */}
                  {config.svgBounds.yMin <= 0 && config.svgBounds.yMax >= 0 && (
                    <line
                      x1={padding}
                      y1={toSvgY(0)}
                      x2={svgWidth - padding}
                      y2={toSvgY(0)}
                      stroke="#475569"
                      strokeWidth="1.2"
                    />
                  )}
                  {config.svgBounds.xMin <= 0 && config.svgBounds.xMax >= 0 && (
                    <line
                      x1={toSvgX(0)}
                      y1={padding}
                      x2={toSvgX(0)}
                      y2={svgHeight - padding}
                      stroke="#475569"
                      strokeWidth="1.2"
                    />
                  )}

                  {/* RHS Curve (Amber) */}
                  <path
                    d={rhsPath}
                    fill="none"
                    stroke="#fbbf24"
                    strokeWidth="2.5"
                    strokeDasharray="5 3"
                  />

                  {/* LHS Curve (Cyan) */}
                  <path
                    d={lhsPath}
                    fill="none"
                    stroke="#22d3ee"
                    strokeWidth="2.5"
                  />

                  {/* Candidate Root Intersections */}
                  {config.candidateRoots.map((cr, idx) => {
                    if (
                      cr.x < config.svgBounds.xMin ||
                      cr.x > config.svgBounds.xMax ||
                      cr.rhsVal < config.svgBounds.yMin ||
                      cr.rhsVal > config.svgBounds.yMax
                    )
                      return null;
                    const cx = toSvgX(cr.x);
                    const cy = toSvgY(cr.rhsVal);
                    return (
                      <g key={idx}>
                        <circle
                          cx={cx}
                          cy={cy}
                          r={cr.isValid ? 5.5 : 4}
                          fill={cr.isValid ? "#10b981" : "#ef4444"}
                          stroke="#0f172a"
                          strokeWidth="2"
                        />
                        <text
                          x={cx}
                          y={cy - 10}
                          fill={cr.isValid ? "#6ee7b7" : "#fca5a5"}
                          fontSize="10"
                          textAnchor="middle"
                          fontFamily="monospace"
                          fontWeight="bold"
                        >
                          {cr.label}
                        </text>
                      </g>
                    );
                  })}

                  {/* Current Probe Marker */}
                  {currentLHS !== null && (
                    <g>
                      <line
                        x1={toSvgX(probeX)}
                        y1={padding}
                        x2={toSvgX(probeX)}
                        y2={svgHeight - padding}
                        stroke="#38bdf8"
                        strokeWidth="1.2"
                        strokeDasharray="2 2"
                      />
                      <circle
                        cx={toSvgX(probeX)}
                        cy={toSvgY(currentLHS)}
                        r="5"
                        fill="#38bdf8"
                        stroke="#ffffff"
                        strokeWidth="1.5"
                      />
                    </g>
                  )}
                </svg>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
