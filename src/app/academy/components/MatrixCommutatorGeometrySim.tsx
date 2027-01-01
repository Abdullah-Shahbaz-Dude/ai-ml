"use client";

import React, { useState, useMemo, useEffect } from "react";
import { motion } from "motion/react";
import {
  Layers,
  Sparkles,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  ArrowRight,
  Split,
  Eye,
  Maximize2,
  Grid,
  Compass,
} from "lucide-react";

export type CommutatorPreset = "q4-i" | "q4-ii" | "q4-iii";

interface MatrixCommutatorGeometrySimProps {
  initialPreset?: CommutatorPreset;
  preset?: CommutatorPreset;
  allowSwitching?: boolean;
}

export default function MatrixCommutatorGeometrySim({
  initialPreset,
  preset: presetProp,
  allowSwitching = true,
}: MatrixCommutatorGeometrySimProps) {
  const effectiveInitialPreset = presetProp ?? initialPreset ?? "q4-i";
  const [preset, setPreset] = useState<CommutatorPreset>(effectiveInitialPreset);

  useEffect(() => {
    if (presetProp) {
      setPreset(presetProp);
    }
  }, [presetProp]);

  // Mode: 'algebra' vs 'geometry'
  const [viewMode, setViewMode] = useState<"algebra" | "geometry">("geometry");
  const [transformProgress, setTransformProgress] = useState<number>(1); // 0 = identity, 1 = full transform
  const [geomDisplayMode, setGeomDisplayMode] = useState<"overlay" | "side-by-side" | "commutator">("overlay");
  const [selectedPair, setSelectedPair] = useState<"shear-rotate" | "scale-shear">("shear-rotate");

  // Two sample 2x2 matrices that clearly do not commute
  // Pair 1: Shear & Rotation
  const matrixA = useMemo(() => {
    if (selectedPair === "shear-rotate") return [[1, 1], [0, 1]]; // Horizontal shear
    return [[2, 0], [0, 1]]; // Non-uniform scale
  }, [selectedPair]);

  const matrixB = useMemo(() => {
    if (selectedPair === "shear-rotate") return [[0, -1], [1, 0]]; // 90 degree rotation
    return [[1, 1], [0, 1]]; // Shear
  }, [selectedPair]);

  // Product AB
  const matAB = useMemo(() => {
    return [
      [
        matrixA[0][0] * matrixB[0][0] + matrixA[0][1] * matrixB[1][0],
        matrixA[0][0] * matrixB[0][1] + matrixA[0][1] * matrixB[1][1],
      ],
      [
        matrixA[1][0] * matrixB[0][0] + matrixA[1][1] * matrixB[1][0],
        matrixA[1][0] * matrixB[0][1] + matrixA[1][1] * matrixB[1][1],
      ],
    ];
  }, [matrixA, matrixB]);

  // Product BA
  const matBA = useMemo(() => {
    return [
      [
        matrixB[0][0] * matrixA[0][0] + matrixB[0][1] * matrixA[1][0],
        matrixB[0][0] * matrixA[0][1] + matrixB[0][1] * matrixA[1][1],
      ],
      [
        matrixB[1][0] * matrixA[0][0] + matrixB[1][1] * matrixA[1][0],
        matrixB[1][0] * matrixA[0][1] + matrixB[1][1] * matrixA[1][1],
      ],
    ];
  }, [matrixA, matrixB]);

  // Commutator [A, B] = AB - BA
  const commutator = useMemo(() => {
    return [
      [matAB[0][0] - matBA[0][0], matAB[0][1] - matBA[0][1]],
      [matAB[1][0] - matBA[1][0], matAB[1][1] - matBA[1][1]],
    ];
  }, [matAB, matBA]);

  // 2D Test Polygon: asymmetric L-shape flag
  const basePolygon: [number, number][] = [
    [0, 0],
    [22, 0],
    [22, 10],
    [10, 10],
    [10, 32],
    [0, 32],
  ];

  // Canvas bounds
  const svgWidth = 740;
  const svgHeight = 380;
  const originX = 370;
  const originY = 190;
  const scale = 2.6;

  const transformPoints = (pts: [number, number][], mat: number[][], t: number, ox = originX, oy = originY) => {
    return pts.map(([x, y]) => {
      const targetX = mat[0][0] * x + mat[0][1] * y;
      const targetY = mat[1][0] * x + mat[1][1] * y;
      const curX = x + t * (targetX - x);
      const curY = y + t * (targetY - y);
      return [ox + curX * scale, oy - curY * scale] as [number, number];
    });
  };

  const pointsOriginal = basePolygon.map(([x, y]) => `${originX + x * scale},${originY - y * scale}`).join(" ");
  const pointsAB = transformPoints(basePolygon, matAB, transformProgress, originX, originY)
    .map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`)
    .join(" ");
  const pointsBA = transformPoints(basePolygon, matBA, transformProgress, originX, originY)
    .map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`)
    .join(" ");

  return (
    <div className="w-full space-y-6">
      {/* Top View Mode Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold text-slate-600 uppercase tracking-wider">
            Lab Mode:
          </span>
          <div className="flex items-center bg-white p-1 rounded-xl border border-slate-200 shadow-2xs">
            <button
              type="button"
              onClick={() => setViewMode("geometry")}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                viewMode === "geometry"
                  ? "bg-[#0F172A] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Compass className="w-3.5 h-3.5 text-teal-400" />
              <span>2D Spatial Transformation (AB vs BA)</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("algebra")}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                viewMode === "algebra"
                  ? "bg-[#0F172A] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Grid className="w-3.5 h-3.5 text-teal-400" />
              <span>Algebraic Expansion &amp; Lie Bracket</span>
            </button>
          </div>
        </div>

        <div className="text-xs font-mono text-slate-500 font-bold">
          {preset === "q4-i" && "Part (i): (A + B)² ≠ A² + 2AB + B²"}
          {preset === "q4-ii" && "Part (ii): (A − B)² ≠ A² − 2AB + B²"}
          {preset === "q4-iii" && "Part (iii): (A + B)(A − B) ≠ A² − B²"}
        </div>
      </div>

      {/* VIEW 1: 2D Spatial Geometry View */}
      {viewMode === "geometry" && (
        <div className="space-y-4 animate-in fade-in-50 duration-200">
          {/* Controls Bar */}
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-white font-mono space-y-3">
            <div className="flex flex-wrap items-center justify-between text-xs border-b border-slate-800 pb-2.5 gap-2">
              <span className="font-bold text-teal-400 flex items-center gap-1.5">
                <Maximize2 className="w-4 h-4" />
                Spatial Transformation Asymmetry: Order AB vs Order BA
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setGeomDisplayMode("overlay")}
                  className={`px-2.5 py-1 rounded-lg cursor-pointer transition-all ${
                    geomDisplayMode === "overlay" ? "bg-teal-500 text-slate-950 font-bold" : "bg-slate-800 text-slate-300"
                  }`}
                >
                  Superimposed Overlay
                </button>
                <button
                  type="button"
                  onClick={() => setGeomDisplayMode("side-by-side")}
                  className={`px-2.5 py-1 rounded-lg cursor-pointer transition-all ${
                    geomDisplayMode === "side-by-side" ? "bg-teal-500 text-slate-950 font-bold" : "bg-slate-800 text-slate-300"
                  }`}
                >
                  Side-by-Side Dual View
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[11px] text-slate-400 shrink-0">Transformation Progress:</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={transformProgress}
                onChange={(e) => setTransformProgress(parseFloat(e.target.value))}
                className="w-full accent-teal-400 cursor-pointer"
              />
              <span className="text-xs font-bold text-teal-300 w-10 text-right">
                {(transformProgress * 100).toFixed(0)}%
              </span>
            </div>
          </div>

          {/* Full Width 2D Transformation Canvas */}
          <div className="w-full h-[380px] sm:h-[420px] rounded-3xl bg-[#090D16] border border-slate-800 p-4 relative select-none overflow-hidden shadow-2xl flex items-center justify-center">
            {geomDisplayMode === "overlay" ? (
              <svg data-simulation-preview viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-full">
                {/* Grid Lines */}
                {[-280, -210, -140, -70, 0, 70, 140, 210, 280].map((gx) => (
                  <line
                    key={`gx-${gx}`}
                    x1={originX + gx}
                    y1={0}
                    x2={originX + gx}
                    y2={svgHeight}
                    stroke="#1E293B"
                    strokeWidth="0.8"
                    opacity="0.6"
                  />
                ))}
                {[-140, -70, 0, 70, 140].map((gy) => (
                  <line
                    key={`gy-${gy}`}
                    x1={0}
                    y1={originY + gy}
                    x2={svgWidth}
                    y2={originY + gy}
                    stroke="#1E293B"
                    strokeWidth="0.8"
                    opacity="0.6"
                  />
                ))}

                {/* Axes */}
                <line x1={0} y1={originY} x2={svgWidth} y2={originY} stroke="#475569" strokeWidth="1.5" />
                <line x1={originX} y1={0} x2={originX} y2={svgHeight} stroke="#475569" strokeWidth="1.5" />

                {/* Original Polygon (Ghost) */}
                <polygon
                  points={pointsOriginal}
                  fill="none"
                  stroke="#64748B"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                  opacity="0.5"
                />

                {/* Transformed Polygon AB (Cyan) */}
                <polygon
                  points={pointsAB}
                  fill="#00A890"
                  fillOpacity="0.4"
                  stroke="#2DD4BF"
                  strokeWidth="2.5"
                />

                {/* Transformed Polygon BA (Amber) */}
                <polygon
                  points={pointsBA}
                  fill="#F59E0B"
                  fillOpacity="0.35"
                  stroke="#FBBF24"
                  strokeWidth="2.5"
                />

                {/* Center dot */}
                <circle cx={originX} cy={originY} r="4" fill="#f8fafc" />
              </svg>
            ) : (
              /* Side-by-side Dual View */
              <div className="grid grid-cols-2 gap-4 w-full h-full">
                {/* Left: AB */}
                <div className="relative rounded-2xl bg-slate-950 border border-slate-800 p-2 overflow-hidden flex flex-col items-center justify-center">
                  <span className="absolute top-2 left-3 text-xs font-mono font-bold text-teal-300">
                    Order 1: A ∘ B (First B, then A)
                  </span>
                  <svg data-simulation-preview viewBox="0 0 360 320" className="w-full h-full">
                    <line x1={0} y1={160} x2={360} y2={160} stroke="#334155" strokeWidth="1" />
                    <line x1={180} y1={0} x2={180} y2={320} stroke="#334155" strokeWidth="1" />
                    <polygon
                      points={transformPoints(basePolygon, matAB, transformProgress, 180, 160)
                        .map(([x, y]) => `${x},${y}`)
                        .join(" ")}
                      fill="#00A890"
                      fillOpacity="0.45"
                      stroke="#2DD4BF"
                      strokeWidth="2.5"
                    />
                  </svg>
                </div>

                {/* Right: BA */}
                <div className="relative rounded-2xl bg-slate-950 border border-slate-800 p-2 overflow-hidden flex flex-col items-center justify-center">
                  <span className="absolute top-2 left-3 text-xs font-mono font-bold text-amber-300">
                    Order 2: B ∘ A (First A, then B)
                  </span>
                  <svg data-simulation-preview viewBox="0 0 360 320" className="w-full h-full">
                    <line x1={0} y1={160} x2={360} y2={160} stroke="#334155" strokeWidth="1" />
                    <line x1={180} y1={0} x2={180} y2={320} stroke="#334155" strokeWidth="1" />
                    <polygon
                      points={transformPoints(basePolygon, matBA, transformProgress, 180, 160)
                        .map(([x, y]) => `${x},${y}`)
                        .join(" ")}
                      fill="#F59E0B"
                      fillOpacity="0.45"
                      stroke="#FBBF24"
                      strokeWidth="2.5"
                    />
                  </svg>
                </div>
              </div>
            )}

            {/* Overlaid Badge */}
            <div className="absolute bottom-3 left-3 bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-xl px-3 py-1.5 text-[11px] font-mono text-slate-300 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-teal-400 animate-pulse" />
              <span>
                Cyan (AB) and Amber (BA) end in completely different regions: AB ≠ BA!
              </span>
            </div>

            {/* Legend */}
            <div className="absolute top-3 right-3 flex items-center gap-3 bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-xl px-3 py-1.5 text-[11px] font-mono">
              <span className="flex items-center gap-1 text-teal-300 font-bold">
                <span className="w-2.5 h-2.5 rounded bg-teal-500 inline-block" /> Order AB
              </span>
              <span className="flex items-center gap-1 text-amber-300 font-bold">
                <span className="w-2.5 h-2.5 rounded bg-amber-500 inline-block" /> Order BA
              </span>
            </div>
          </div>

          {/* 3-Column Physical Metric Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-2 font-mono text-xs">
              <div className="border-b border-slate-100 pb-1.5 font-bold text-slate-700 uppercase flex items-center justify-between">
                <span>The Lie Commutator</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-bold font-sans">
                  [A, B] ≠ O
                </span>
              </div>
              <div className="text-sm font-bold text-rose-700">
                [A, B] = AB − BA = [{commutator[0][0]}, {commutator[0][1]}; {commutator[1][0]}, {commutator[1][1]}]
              </div>
              <p className="text-[11px] text-slate-500 font-sans leading-relaxed">
                The non-zero commutator measures the exact geometric discrepancy between applying the operators in reverse orders.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-2 font-mono text-xs">
              <div className="border-b border-slate-100 pb-1.5 font-bold text-slate-700 uppercase">
                Geometric Mechanism
              </div>
              <p className="text-[11px] text-slate-700 font-sans leading-relaxed">
                Applying a horizontal shear first tilts coordinates, so a subsequent 90° rotation swings sheared vectors. Reversing the order rotates the horizontal axis first, so shearing acts in a perpendicular direction!
              </p>
            </div>

            <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-4 shadow-2xs space-y-2 text-teal-950 text-xs font-sans">
              <div className="font-bold text-teal-800 flex items-center gap-1.5 font-mono text-[11px] border-b border-teal-200/60 pb-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
                Why Binomial Formulas Fail
              </div>
              <p className="text-[11px] leading-relaxed text-teal-900">
                Because AB ≠ BA, cross terms like AB and BA cannot be merged into 2AB. This causes (A+B)², (A−B)², and (A+B)(A−B) to diverge from standard scalar arithmetic!
              </p>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: Algebraic Expansion View */}
      {viewMode === "algebra" && (
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4 animate-in fade-in-50 duration-200 font-mono">
          <div className="text-xs font-bold text-slate-700 border-b border-slate-100 pb-2">
            Algebraic Expansion &amp; Lie Bracket [A, B] = AB − BA
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            {preset === "q4-i" && (
              <>
                <div className="font-bold text-slate-900 text-sm">
                  Expansion of (A + B)²:
                </div>
                <div className="text-slate-800 text-xs leading-relaxed">
                  (A + B)² = (A + B)(A + B) = A(A + B) + B(A + B) = A² + AB + BA + B²
                </div>
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 text-xs font-bold">
                  Discrepancy: (A² + AB + BA + B²) − (A² + 2AB + B²) = BA − AB ≠ O.
                  <br />
                  Hence: (A + B)² ≠ A² + 2AB + B² in general!
                </div>
              </>
            )}

            {preset === "q4-ii" && (
              <>
                <div className="font-bold text-slate-900 text-sm">
                  Expansion of (A − B)²:
                </div>
                <div className="text-slate-800 text-xs leading-relaxed">
                  (A − B)² = (A − B)(A − B) = A(A − B) − B(A − B) = A² − AB − BA + B²
                </div>
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 text-xs font-bold">
                  Discrepancy: (−AB − BA) − (−2AB) = AB − BA ≠ O.
                  <br />
                  Hence: (A − B)² ≠ A² − 2AB + B² in general!
                </div>
              </>
            )}

            {preset === "q4-iii" && (
              <>
                <div className="font-bold text-slate-900 text-sm">
                  Difference of Squares: (A + B)(A − B):
                </div>
                <div className="text-slate-800 text-xs leading-relaxed">
                  (A + B)(A − B) = A(A − B) + B(A − B) = A² − AB + BA − B²
                </div>
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 text-xs font-bold">
                  Discrepancy: Middle terms are −AB + BA. They cancel to zero if and only if AB = BA!
                  <br />
                  Hence: (A + B)(A − B) ≠ A² − B² in general!
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
