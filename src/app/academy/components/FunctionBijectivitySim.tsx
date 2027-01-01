"use client";

import SimulationIcon from "./SimulationIcon";
import { useState, useEffect } from "react";

export type BijectivityPreset = "q7" | "q8" | "q9" | "q10" | "ex5" | "ex6";

type Props = {
  initialPreset?: BijectivityPreset;
  allowSwitching?: boolean;
};

interface PresetConfig {
  name: string;
  funcFormula: string;
  domainStr: string;
  codomainStr: string;
  rangeStr: string;
  defaultY: number;
  minY: number;
  maxY: number;
  stepY: number;
  quickYPresets: number[];
  graphBounds: {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  };
  evaluate: (x: number) => number | null;
  findIntersections: (y: number) => Array<{ x: number; inDomain: boolean; note?: string }>;
  isInjectiveOverall: boolean;
  isSurjectiveOverall: boolean;
  isInjectiveCurrent: (intersections: Array<{ x: number; inDomain: boolean }>) => {
    is1to1: boolean;
    badge: string;
    text: string;
  };
  isSurjectiveCurrent: (y: number, intersections: Array<{ x: number; inDomain: boolean }>) => {
    isOnto: boolean;
    badge: string;
    text: string;
  };
  overallVerdict: {
    title: string;
    badge: string;
    col: string;
    summary: string;
  };
}

const PRESETS: Record<BijectivityPreset, PresetConfig> = {
  q7: {
    name: "Question 7: f(x) = 3x - 5",
    funcFormula: "f(x) = 3x - 5",
    domainStr: "ℝ = (-∞, ∞)",
    codomainStr: "ℝ = (-∞, ∞)",
    rangeStr: "ℝ = (-∞, ∞)",
    defaultY: 1,
    minY: -10,
    maxY: 10,
    stepY: 0.5,
    quickYPresets: [-8, -5, -2, 1, 4, 7, 10],
    graphBounds: { minX: -4, maxX: 6, minY: -12, maxY: 12 },
    evaluate: (x) => 3 * x - 5,
    findIntersections: (y) => {
      const x = (y + 5) / 3;
      return [{ x, inDomain: true }];
    },
    isInjectiveOverall: true,
    isSurjectiveOverall: true,
    isInjectiveCurrent: () => ({
      is1to1: true,
      badge: "ONE-TO-ONE ✓",
      text: "The horizontal line intersects the line at exactly 1 point everywhere. Distinct inputs never produce the same output.",
    }),
    isSurjectiveCurrent: (y, intersections) => ({
      isOnto: true,
      badge: "ONTO ✓",
      text: `Target output y = ${y} has valid pre-image x = (${y} + 5)/3 = ${intersections[0]?.x.toFixed(2)} in the domain ℝ.`,
    }),
    overallVerdict: {
      title: "BIJECTIVE (1-to-1 & Onto)",
      badge: "BIJECTIVE ✓",
      col: "bg-emerald-50 text-emerald-800 border-emerald-300",
      summary:
        "Because f(x) is both strictly one-to-one and onto the co-domain ℝ, it is a complete bijection. Its inverse function f⁻¹(y) = (y+5)/3 exists for every real number.",
    },
  },

  q8: {
    name: "Question 8: f(x) = (2x - 3) / (x + 1)",
    funcFormula: "f(x) = (2x - 3) / (x + 1)",
    domainStr: "ℝ \\ {-1}",
    codomainStr: "ℝ",
    rangeStr: "ℝ \\ {2}",
    defaultY: 0,
    minY: -5,
    maxY: 5,
    stepY: 0.5,
    quickYPresets: [-3, -1, 0, 1, 1.5, 2, 3],
    graphBounds: { minX: -6, maxX: 6, minY: -7, maxY: 7 },
    evaluate: (x) => (x === -1 ? null : (2 * x - 3) / (x + 1)),
    findIntersections: (y) => {
      // 2 - y !== 0 => x = (y + 3) / (2 - y)
      if (Math.abs(y - 2) < 0.001) {
        return []; // Asymptote: No pre-image
      }
      const x = (y + 3) / (2 - y);
      return [{ x, inDomain: x !== -1 }];
    },
    isInjectiveOverall: true,
    isSurjectiveOverall: false,
    isInjectiveCurrent: (intersections) => ({
      is1to1: true,
      badge: "ONE-TO-ONE ✓",
      text:
        intersections.length === 1
          ? "Intersects at at most 1 point. Pass the Horizontal Line Test."
          : "Zero intersections (at horizontal asymptote y = 2). Does not violate injectivity (at most 1 intersection).",
    }),
    isSurjectiveCurrent: (y, intersections) => {
      if (intersections.length === 0 || Math.abs(y - 2) < 0.001) {
        return {
          isOnto: false,
          badge: "NOT ONTO ✗",
          text: `GAP DETECTED! Setting y = 2 yields (2x-3)/(x+1) = 2 ⟹ -3 = 2 (Impossible!). Value 2 in the co-domain has NO pre-image in the domain.`,
        };
      }
      return {
        isOnto: false,
        badge: "NOT ONTO (Globally) ✗",
        text: `Target y = ${y} has pre-image x = ${intersections[0]?.x.toFixed(2)}, BUT the function fails surjectivity because y = 2 is unreachable.`,
      };
    },
    overallVerdict: {
      title: "NOT BIJECTIVE (Injective only)",
      badge: "NOT ONTO ✗",
      col: "bg-amber-50 text-amber-800 border-amber-300",
      summary:
        "The rational function is one-to-one, but fails surjectivity because the horizontal asymptote y = 2 is excluded from its range. With co-domain ℝ, f is not onto.",
    },
  },

  q9: {
    name: "Question 9: f(x) = e^x on ℝ⁺ → ℝ⁺",
    funcFormula: "f(x) = e^x",
    domainStr: "ℝ⁺ = (0, ∞)",
    codomainStr: "ℝ⁺ = (0, ∞)",
    rangeStr: "(1, ∞)",
    defaultY: 0.5,
    minY: 0.1,
    maxY: 6,
    stepY: 0.1,
    quickYPresets: [0.2, 0.5, 0.8, 1, 2, 2.72, 4],
    graphBounds: { minX: -2, maxX: 4, minY: 0, maxY: 7 },
    evaluate: (x) => Math.exp(x),
    findIntersections: (y) => {
      if (y <= 0) return [];
      const x = Math.log(y);
      const inDomain = x > 0;
      return [
        {
          x,
          inDomain,
          note: inDomain
            ? "In Domain ℝ⁺ (x > 0)"
            : `OUTSIDE DOMAIN! x = ${x.toFixed(2)} is negative, but domain is strictly ℝ⁺ (x > 0).`,
        },
      ];
    },
    isInjectiveOverall: true,
    isSurjectiveOverall: false,
    isInjectiveCurrent: () => ({
      is1to1: true,
      badge: "ONE-TO-ONE ✓",
      text: "f(x) = e^x is strictly increasing everywhere. Any horizontal line intersects at at most 1 point.",
    }),
    isSurjectiveCurrent: (y, intersections) => {
      const pt = intersections[0];
      if (!pt || !pt.inDomain) {
        return {
          isOnto: false,
          badge: "NOT ONTO ✗",
          text: `COUNTEREXAMPLE! For target y = ${y} ∈ ℝ⁺, the required pre-image is x = ln(${y}) ≈ ${pt?.x.toFixed(2)} ≤ 0. Negative numbers are NOT in domain ℝ⁺! Hence y = ${y} has no pre-image.`,
        };
      }
      return {
        isOnto: false,
        badge: "VALID PRE-IMAGE (y > 1)",
        text: `Target y = ${y} has valid positive pre-image x = ln(${y}) ≈ ${pt.x.toFixed(2)} ∈ ℝ⁺. However, outputs in (0, 1] have no positive pre-images, so f is not onto.`,
      };
    },
    overallVerdict: {
      title: "NOT BIJECTIVE (Injective only)",
      badge: "NOT ONTO ✗",
      col: "bg-rose-50 text-rose-800 border-rose-300",
      summary:
        "For inputs x > 0, outputs are strictly e^x > 1. The interval (0, 1] in the declared co-domain ℝ⁺ is completely unmapped! Thus f is not onto.",
    },
  },

  q10: {
    name: "Question 10: g(x) = x² - 3x",
    funcFormula: "g(x) = x² - 3x",
    domainStr: "ℝ = (-∞, ∞)",
    codomainStr: "ℝ = (-∞, ∞)",
    rangeStr: "[-2.25, ∞)",
    defaultY: 0,
    minY: -5,
    maxY: 6,
    stepY: 0.5,
    quickYPresets: [-4, -3, -2.25, -1, 0, 2, 4],
    graphBounds: { minX: -2, maxX: 5, minY: -4, maxY: 8 },
    evaluate: (x) => x * x - 3 * x,
    findIntersections: (y) => {
      // x^2 - 3x - y = 0 => disc = 9 + 4y
      const disc = 9 + 4 * y;
      if (disc < 0) return [];
      if (Math.abs(disc) < 0.0001) {
        return [{ x: 1.5, inDomain: true, note: "Vertex (single point)" }];
      }
      const sqrtD = Math.sqrt(disc);
      const x1 = (3 - sqrtD) / 2;
      const x2 = (3 + sqrtD) / 2;
      return [
        { x: x1, inDomain: true },
        { x: x2, inDomain: true },
      ];
    },
    isInjectiveOverall: false,
    isSurjectiveOverall: false,
    isInjectiveCurrent: (_intersections) => {
      if (_intersections.length > 1) {
        return {
          is1to1: false,
          badge: "FAILS 1-TO-1 ✗",
          text: `TWO INTERSECTIONS! Inputs x₁ = ${_intersections[0].x.toFixed(2)} and x₂ = ${_intersections[1].x.toFixed(2)} produce the exact same output. Fails Horizontal Line Test!`,
        };
      }
      return {
        is1to1: false,
        badge: "PARABOLA (Globally Not 1-to-1)",
        text: "At or below the vertex, intersection count drops, but any line above vertex intersects twice.",
      };
    },
    isSurjectiveCurrent: (y, _intersections) => {
      if (_intersections.length === 0 || y < -2.25) {
        return {
          isOnto: false,
          badge: "NOT ONTO ✗",
          text: `ZERO INTERSECTIONS! Target y = ${y} < -2.25 requires √Δ = √(9 + 4(${y})) = √(${9 + 4 * y}) (negative radicand). No real input x can produce y = ${y}!`,
        };
      }
      return {
        isOnto: false,
        badge: "NOT ONTO (Globally)",
        text: `Target y = ${y} is achievable, but any y < -2.25 is impossible. Range is [-2.25, ∞) ≠ ℝ.`,
      };
    },
    overallVerdict: {
      title: "NEITHER Injective NOR Surjective",
      badge: "NEITHER ✗",
      col: "bg-rose-50 text-rose-800 border-rose-300",
      summary:
        "The parabola fails the Horizontal Line Test (intersects twice for y > -2.25), and misses all real numbers below its vertex y = -2.25. It is neither one-to-one nor onto.",
    },
  },

  ex5: {
    name: "Example 5: f(x) = x + 1",
    funcFormula: "f(x) = x + 1",
    domainStr: "ℝ = (-∞, ∞)",
    codomainStr: "ℝ = (-∞, ∞)",
    rangeStr: "ℝ = (-∞, ∞)",
    defaultY: 2,
    minY: -6,
    maxY: 6,
    stepY: 0.5,
    quickYPresets: [-4, -2, 0, 1, 2, 3, 5],
    graphBounds: { minX: -6, maxX: 6, minY: -6, maxY: 6 },
    evaluate: (x) => x + 1,
    findIntersections: (y) => {
      const x = y - 1;
      return [{ x, inDomain: true }];
    },
    isInjectiveOverall: true,
    isSurjectiveOverall: true,
    isInjectiveCurrent: () => ({
      is1to1: true,
      badge: "ONE-TO-ONE ✓",
      text: "Every horizontal line intersects the graph at exactly one unique point x = y - 1. Distinct inputs always produce distinct outputs.",
    }),
    isSurjectiveCurrent: (y, intersections) => ({
      isOnto: true,
      badge: "ONTO ✓",
      text: `For target output y = ${y}, pre-image x = ${y} - 1 = ${intersections[0]?.x.toFixed(2)} exists in ℝ such that f(${intersections[0]?.x.toFixed(2)}) = ${y}.`,
    }),
    overallVerdict: {
      title: "BIJECTIVE (1-to-1 & Onto)",
      badge: "BIJECTIVE ✓",
      col: "bg-emerald-50 text-emerald-800 border-emerald-300",
      summary:
        "Because f(x) = x + 1 is both one-to-one and onto the entire co-domain ℝ, it is a complete bijection. The inverse function f⁻¹(y) = y - 1 is defined for every real number.",
    },
  },

  ex6: {
    name: "Example 6: f(x) = x² - 2",
    funcFormula: "f(x) = x² - 2",
    domainStr: "ℝ = (-∞, ∞)",
    codomainStr: "ℝ = (-∞, ∞)",
    rangeStr: "[-2, ∞)",
    defaultY: 2,
    minY: -5,
    maxY: 7,
    stepY: 0.5,
    quickYPresets: [-4, -3, -2, -1, 0, 2, 7],
    graphBounds: { minX: -4, maxX: 4, minY: -4, maxY: 8 },
    evaluate: (x) => x * x - 2,
    findIntersections: (y) => {
      if (y < -2) return [];
      if (Math.abs(y - -2) < 0.001) {
        return [{ x: 0, inDomain: true, note: "Vertex (0, -2)" }];
      }
      const sqrtVal = Math.sqrt(y + 2);
      return [
        { x: -sqrtVal, inDomain: true },
        { x: sqrtVal, inDomain: true },
      ];
    },
    isInjectiveOverall: false,
    isSurjectiveOverall: false,
    isInjectiveCurrent: (_intersections) => {
      if (_intersections.length > 1) {
        return {
          is1to1: false,
          badge: "FAILS 1-TO-1 ✗",
          text: `TWO INTERSECTIONS! Inputs x₁ = ${_intersections[0].x.toFixed(2)} and x₂ = ${_intersections[1].x.toFixed(2)} yield the exact same output. For example, f(2) = f(-2) = 2. Fails Horizontal Line Test!`,
        };
      }
      return {
        is1to1: false,
        badge: "NOT 1-TO-1 (Globally)",
        text: "Above the vertex y = -2, every horizontal line intersects twice, violating injectivity.",
      };
    },
    isSurjectiveCurrent: (y, _intersections) => {
      if (_intersections.length === 0 || y < -2) {
        return {
          isOnto: false,
          badge: "NOT ONTO ✗",
          text: `ZERO INTERSECTIONS! The minimum value is -2. Setting x² - 2 = ${y} yields x² = ${y + 2} < 0, which has no real solution! Target ${y} is never mapped.`,
        };
      }
      return {
        isOnto: false,
        badge: "NOT ONTO (Globally)",
        text: `Target y = ${y} is achieved, but all values in (-∞, -2) are unmapped in co-domain ℝ. Range is [-2, ∞) ⊊ ℝ.`,
      };
    },
    overallVerdict: {
      title: "NEITHER One-to-One NOR Onto",
      badge: "NEITHER ✗",
      col: "bg-rose-50 text-rose-800 border-rose-300",
      summary:
        "f(x) = x² - 2 fails injectivity because multiple inputs produce identical outputs (e.g. f(2) = f(-2) = 2), and fails surjectivity because no real input produces an output less than -2.",
    },
  },
};

export default function FunctionBijectivitySim({
  initialPreset = "q7",
  allowSwitching = true,
}: Props) {
  const [activePreset, setActivePreset] = useState<BijectivityPreset>(initialPreset);
  const config = PRESETS[activePreset] || PRESETS.q7;

  const [yProbe, setYProbe] = useState<number>(config.defaultY);

  useEffect(() => {
    if (initialPreset && PRESETS[initialPreset]) {
      setActivePreset(initialPreset);
      setYProbe(PRESETS[initialPreset].defaultY);
    }
  }, [initialPreset]);

  const handleSwitchPreset = (p: BijectivityPreset) => {
    setActivePreset(p);
    const cfg = PRESETS[p];
    setYProbe(cfg.defaultY);
  };

  const intersections = config.findIntersections(yProbe);
  const injectiveStatus = config.isInjectiveCurrent(intersections);
  const surjectiveStatus = config.isSurjectiveCurrent(yProbe, intersections);

  // SVG coordinate transformation
  const svgW = 600;
  const svgH = 320;
  const pad = 40;
  const { minX, maxX, minY, maxY } = config.graphBounds;

  const toSvgX = (x: number) => pad + ((x - minX) / (maxX - minX)) * (svgW - 2 * pad);
  const toSvgY = (y: number) => svgH - pad - ((y - minY) / (maxY - minY)) * (svgH - 2 * pad);

  // Curve points
  const curvePaths: string[][] = [[]];
  let curBranch = 0;
  const step = (maxX - minX) / 160;

  for (let x = minX; x <= maxX; x += step) {
    if (activePreset === "q8" && Math.abs(x - -1) < 0.15) {
      if (curvePaths[curBranch].length > 0) {
        curvePaths.push([]);
        curBranch += 1;
      }
      continue;
    }
    const y = config.evaluate(x);
    if (y !== null && y >= minY - 5 && y <= maxY + 5) {
      curvePaths[curBranch].push(`${toSvgX(x)},${toSvgY(y)}`);
    } else if (curvePaths[curBranch].length > 0) {
      curvePaths.push([]);
      curBranch += 1;
    }
  }

  const probeYPos = toSvgY(yProbe);

  return (
    <div className="my-8 not-prose w-full max-w-3xl mx-auto rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-teal-50 text-[#00A890]">
              <SimulationIcon name="swap_horiz" className="text-[16px]"/>
            </span>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#00A890]">
              Horizontal Line Test & Pre-Image Lab
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] mt-1">
            Testing Bijectivity: Injective & Surjective Check
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Slide the horizontal test line $y = k$ to probe for multiple intersections (one-to-one failure) or missing pre-images (onto failure).
          </p>
        </div>

        {/* Preset Switcher */}
        {allowSwitching && (
          <div className="flex flex-wrap items-center bg-slate-100/80 p-1 rounded-xl border border-slate-200/80 text-xs font-bold font-mono self-start sm:self-auto">
            {(["q7", "q8", "q9", "q10"] as BijectivityPreset[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => handleSwitchPreset(p)}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  activePreset === p
                    ? "bg-[#0F172A] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {p.toUpperCase()}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Function Spec Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-xs">
        <div className="font-mono font-bold text-slate-900 text-sm">{config.funcFormula}</div>
        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700">
            Domain: <strong>{config.domainStr}</strong>
          </span>
          <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700">
            Co-domain: <strong>{config.codomainStr}</strong>
          </span>
          <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-teal-800">
            Range: <strong>{config.rangeStr}</strong>
          </span>
        </div>
      </div>

      {/* Horizontal Probe Slider */}
      <div className="space-y-3 bg-slate-50/80 p-4 sm:p-5 rounded-2xl border border-slate-200">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-slate-700 flex items-center gap-2">
            <span>Slide Horizontal Probe Line ($y = k$):</span>
          </label>
          <span className="font-mono text-sm font-black text-amber-600">y = {yProbe.toFixed(2)}</span>
        </div>

        <input
          type="range"
          min={config.minY}
          max={config.maxY}
          step={config.stepY}
          value={yProbe}
          onChange={(e) => setYProbe(parseFloat(e.target.value))}
          className="w-full accent-amber-500 cursor-pointer"
        />

        {/* Quick Snap Buttons */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/60">
          <span className="text-[11px] font-semibold text-slate-500">Quick Test Values:</span>
          {config.quickYPresets.map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => setYProbe(val)}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold border transition-all cursor-pointer ${
                Math.abs(yProbe - val) < 0.05
                  ? "bg-amber-500 text-white border-amber-600 shadow-xs"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
              }`}
            >
              y = {val}
            </button>
          ))}
        </div>
      </div>

      {/* SVG Canvas */}
      <div className="relative rounded-2xl border border-slate-200 bg-slate-900 p-2 overflow-hidden shadow-inner">
        <svg data-simulation-preview viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto select-none">
          {/* Shaded Domain Region for Q9 (x > 0) */}
          {activePreset === "q9" && (
            <>
              <rect
                x={toSvgX(0)}
                y={toSvgY(maxY)}
                width={toSvgX(maxX) - toSvgX(0)}
                height={toSvgY(minY) - toSvgY(maxY)}
                fill="#00D2B4"
                fillOpacity="0.08"
              />
              <line
                x1={toSvgX(0)}
                y1={toSvgY(minY)}
                x2={toSvgX(0)}
                y2={toSvgY(maxY)}
                stroke="#10B981"
                strokeWidth="2"
              />
              <text x={toSvgX(0.1)} y={toSvgY(maxY) + 16} fill="#10B981" fontSize="10" fontWeight="bold">
                Domain ℝ⁺ (x &gt; 0)
              </text>
            </>
          )}

          {/* Coordinate Axes */}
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

          {/* Asymptotes for Q8 */}
          {activePreset === "q8" && (
            <>
              <line
                x1={toSvgX(-1)}
                y1={toSvgY(maxY)}
                x2={toSvgX(-1)}
                y2={toSvgY(minY)}
                stroke="#EF4444"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <text x={toSvgX(-1) + 4} y={toSvgY(maxY) + 14} fill="#EF4444" fontSize="9" fontWeight="bold">
                x = -1 (V.A.)
              </text>

              <line
                x1={toSvgX(minX)}
                y1={toSvgY(2)}
                x2={toSvgX(maxX)}
                y2={toSvgY(2)}
                stroke="#F59E0B"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <text x={toSvgX(maxX) - 80} y={toSvgY(2) - 4} fill="#F59E0B" fontSize="9" fontWeight="bold">
                y = 2 (H.A. - Missed!)
              </text>
            </>
          )}

          {/* Vertex line for Q10 */}
          {activePreset === "q10" && (
            <>
              <line
                x1={toSvgX(minX)}
                y1={toSvgY(-2.25)}
                x2={toSvgX(maxX)}
                y2={toSvgY(-2.25)}
                stroke="#F43F5E"
                strokeWidth="1.5"
                strokeDasharray="3 3"
              />
              <text x={toSvgX(minX) + 10} y={toSvgY(-2.25) + 12} fill="#F43F5E" fontSize="9" fontWeight="bold">
                Vertex Minimum: y = -2.25 (Lower values have 0 intersections)
              </text>
            </>
          )}

          {/* Vertex line for Ex 6 (y = -2) */}
          {activePreset === "ex6" && (
            <>
              <line
                x1={toSvgX(minX)}
                y1={toSvgY(-2)}
                x2={toSvgX(maxX)}
                y2={toSvgY(-2)}
                stroke="#F43F5E"
                strokeWidth="1.5"
                strokeDasharray="3 3"
              />
              <text x={toSvgX(minX) + 10} y={toSvgY(-2) + 12} fill="#F43F5E" fontSize="9" fontWeight="bold">
                Vertex Minimum: y = -2 (Outputs &lt; -2 have 0 intersections)
              </text>
            </>
          )}

          {/* Function Curve */}
          {curvePaths.map(
            (pts, pIdx) =>
              pts.length > 1 && (
                <path
                  key={`branch-${pIdx}`}
                  d={`M ${pts.join(" L ")}`}
                  fill="none"
                  stroke="#00D2B4"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              )
          )}

          {/* Horizontal Probe Line y = k */}
          <line
            x1={toSvgX(minX)}
            y1={probeYPos}
            x2={toSvgX(maxX)}
            y2={probeYPos}
            stroke="#F59E0B"
            strokeWidth="2.5"
          />
          <text
            x={toSvgX(maxX) - 6}
            y={probeYPos - 6}
            fill="#FBBF24"
            fontSize="10"
            fontWeight="bold"
            textAnchor="end"
          >
            Probe: y = {yProbe.toFixed(2)}
          </text>

          {/* Intersections */}
          {intersections.map((pt, iIdx) => {
            const isInside = pt.inDomain;
            const ix = toSvgX(pt.x);
            const iy = probeYPos;

            return (
              <g key={`intersect-${iIdx}`}>
                {/* Vertical drop line to x-axis */}
                <line
                  x1={ix}
                  y1={iy}
                  x2={ix}
                  y2={toSvgY(0)}
                  stroke={isInside ? "#00D2B4" : "#F43F5E"}
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
                <circle
                  cx={ix}
                  cy={iy}
                  r="6"
                  fill={isInside ? "#10B981" : "#EF4444"}
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
                <text
                  x={ix}
                  y={iy > toSvgY(0) ? iy + 16 : iy - 10}
                  fill={isInside ? "#34D399" : "#F87171"}
                  fontSize="10"
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  {isInside ? `(${pt.x.toFixed(2)}, ${yProbe.toFixed(1)})` : `OUTSIDE: x=${pt.x.toFixed(2)}`}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Intersection Count Badge */}
        <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-xs px-3 py-1.5 rounded-xl border border-slate-700 text-xs font-mono font-bold text-white">
          Intersections:{" "}
          <span
            className={
              intersections.filter((p) => p.inDomain).length === 1
                ? "text-emerald-400"
                : intersections.filter((p) => p.inDomain).length > 1
                ? "text-rose-400"
                : "text-amber-400"
            }
          >
            {intersections.filter((p) => p.inDomain).length} point(s) in domain
          </span>
        </div>
      </div>

      {/* Dual Property Diagnostics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Injectivity Card */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 uppercase">1. One-to-One (Injective)</span>
            <span
              className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-black ${
                config.isInjectiveOverall ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
              }`}
            >
              {injectiveStatus.badge}
            </span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">{injectiveStatus.text}</p>
        </div>

        {/* Surjectivity Card */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 uppercase">2. Onto (Surjective)</span>
            <span
              className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-black ${
                config.isSurjectiveOverall ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
              }`}
            >
              {surjectiveStatus.badge}
            </span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">{surjectiveStatus.text}</p>
        </div>
      </div>

      {/* Overall Verdict Banner */}
      <div className={`p-4 sm:p-5 rounded-2xl border ${config.overallVerdict.col} space-y-1.5`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-black text-sm">
            <SimulationIcon name="verified" className="text-[18px]"/>
            <span>Mathematical Verdict: {config.overallVerdict.title}</span>
          </div>
          <span className="font-mono text-xs font-black uppercase px-2.5 py-0.5 rounded-md bg-white/80 border border-current">
            {config.overallVerdict.badge}
          </span>
        </div>
        <p className="text-xs leading-relaxed opacity-95">{config.overallVerdict.summary}</p>
      </div>
    </div>
  );
}
