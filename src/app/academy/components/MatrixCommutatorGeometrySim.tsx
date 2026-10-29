"use client";

import React, { useState, useMemo, useEffect } from "react";
import { motion } from "motion/react";
import { renderLatexToHtml } from "@/lib/katexHelper";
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
  const [transformProgress, setTransformProgress] = useState<number>(1); // 0 = identity, 1 = full transform
  const [selectedPair, setSelectedPair] = useState<"shear-rotate" | "scale-shear" | "custom">("shear-rotate");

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
      [matrixA[0][0] * matrixB[0][0] + matrixA[0][1] * matrixB[1][0], matrixA[0][0] * matrixB[0][1] + matrixA[0][1] * matrixB[1][1]],
      [matrixA[1][0] * matrixB[0][0] + matrixA[1][1] * matrixB[1][0], matrixA[1][0] * matrixB[0][1] + matrixA[1][1] * matrixB[1][1]],
    ];
  }, [matrixA, matrixB]);

  // Product BA
  const matBA = useMemo(() => {
    return [
      [matrixB[0][0] * matrixA[0][0] + matrixB[0][1] * matrixA[1][0], matrixB[0][0] * matrixA[0][1] + matrixB[0][1] * matrixA[1][1]],
      [matrixB[1][0] * matrixA[0][0] + matrixB[1][1] * matrixA[1][0], matrixB[1][0] * matrixA[0][1] + matrixB[1][1] * matrixA[1][1]],
    ];
  }, [matrixA, matrixB]);

  // Commutator [A, B] = AB - BA
  const commutator = useMemo(() => {
    return [
      [matAB[0][0] - matBA[0][0], matAB[0][1] - matBA[0][1]],
      [matAB[1][0] - matBA[1][0], matAB[1][1] - matBA[1][1]],
    ];
  }, [matAB, matBA]);

  const isCommuting = commutator[0][0] === 0 && commutator[0][1] === 0 && commutator[1][0] === 0 && commutator[1][1] === 0;

  // 2D Shape Vertices: An asymmetric flag or "L" shape
  const basePolygon: [number, number][] = [
    [0, 0],
    [20, 0],
    [20, 10],
    [10, 10],
    [10, 30],
    [0, 30],
  ];

  // Canvas bounds
  const svgWidth = 440;
  const svgHeight = 260;
  const originX = 180;
  const originY = 130;
  const scale = 2.4;

  const transformPoints = (pts: [number, number][], mat: number[][], t: number) => {
    return pts.map(([x, y]) => {
      // Interpolate between Identity [x, y] and Matrix [x', y']
      const targetX = mat[0][0] * x + mat[0][1] * y;
      const targetY = mat[1][0] * x + mat[1][1] * y;
      const curX = x + t * (targetX - x);
      const curY = y + t * (targetY - y);
      return [originX + curX * scale, originY - curY * scale] as [number, number];
    });
  };

  const pointsOriginal = basePolygon.map(([x, y]) => `${originX + x * scale},${originY - y * scale}`).join(" ");
  const pointsAB = transformPoints(basePolygon, matAB, transformProgress).map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(" ");
  const pointsBA = transformPoints(basePolygon, matBA, transformProgress).map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(" ");

  return (
    <div className="w-full space-y-6">
      {/* Main Interactive Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: 2D Spatial Geometric Transformation Plane */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs space-y-3">
          <div className="flex flex-wrap items-center justify-between text-xs font-mono font-bold text-slate-700 border-b border-slate-100 pb-2.5">
            <span className="flex items-center gap-1.5">
              <Maximize2 className="w-4 h-4 text-teal-600" />
              Spatial Proof: Transform Order AB vs BA
            </span>
            <div className="flex items-center gap-2 text-[10px]">
              <span className="flex items-center gap-1 text-teal-600">
                <span className="w-2.5 h-2.5 rounded bg-teal-500 inline-block" /> Order AB
              </span>
              <span className="flex items-center gap-1 text-amber-600">
                <span className="w-2.5 h-2.5 rounded bg-amber-500 inline-block" /> Order BA
              </span>
            </div>
          </div>

          {/* SVG 2D Coordinate Grid */}
          <div className="relative w-full h-64 bg-[#090D16] rounded-xl border border-slate-800 overflow-hidden select-none shadow-inner flex items-center justify-center">
            <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-full">
              {/* Grid Lines */}
              {[-80, -40, 0, 40, 80, 120].map((gx) => (
                <line
                  key={`gx-${gx}`}
                  x1={originX + gx}
                  y1={0}
                  x2={originX + gx}
                  y2={svgHeight}
                  stroke="#1E293B"
                  strokeWidth="0.8"
                />
              ))}
              {[-80, -40, 0, 40, 80].map((gy) => (
                <line
                  key={`gy-${gy}`}
                  x1={0}
                  y1={originY + gy}
                  x2={svgWidth}
                  y2={originY + gy}
                  stroke="#1E293B"
                  strokeWidth="0.8"
                />
              ))}

              {/* Axes */}
              <line x1={0} y1={originY} x2={svgWidth} y2={originY} stroke="#475569" strokeWidth="1.2" />
              <line x1={originX} y1={0} x2={originX} y2={svgHeight} stroke="#475569" strokeWidth="1.2" />

              {/* Original Polygon (Dotted Ghost) */}
              <polygon
                points={pointsOriginal}
                fill="none"
                stroke="#64748B"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />

              {/* Transformed Polygon AB (Cyan/Teal) */}
              <polygon
                points={pointsAB}
                fill="#00A890"
                fillOpacity="0.35"
                stroke="#2DD4BF"
                strokeWidth="2"
              />

              {/* Transformed Polygon BA (Amber/Orange) */}
              <polygon
                points={pointsBA}
                fill="#F59E0B"
                fillOpacity="0.35"
                stroke="#FBBF24"
                strokeWidth="2"
              />
            </svg>

            {/* In-canvas Discrepancy Alert */}
            <div className="absolute bottom-2 left-3 text-[10px] font-mono text-slate-400 bg-slate-900/80 px-2 py-0.5 rounded border border-slate-800">
              Notice: Cyan shape (AB) and Amber shape (BA) occupy totally different spatial regions!
            </div>
          </div>

          {/* Transformation Progress Slider */}
          <div className="flex items-center justify-between gap-3 text-xs font-mono pt-1">
            <span className="text-slate-600 font-bold">Transformation Progress:</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={transformProgress}
              onChange={(e) => setTransformProgress(parseFloat(e.target.value))}
              className="flex-1 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#00A890]"
            />
            <span className="text-[#00A890] font-bold">{(transformProgress * 100).toFixed(0)}%</span>
          </div>
        </div>

        {/* Right: Algebraic Discrepancy Engine & Lie Bracket */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs space-y-4">
          <div className="text-xs font-mono font-bold text-slate-700 border-b border-slate-100 pb-2">
            Algebraic Expansion &amp; Lie Bracket [A, B]
          </div>

          {/* Preset Formula Explanation */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono space-y-2">
            {preset === "q4-i" && (
              <>
                <div className="font-bold text-slate-900">
                  Expansion of (A + B)²:
                </div>
                <div className="text-slate-700 text-[11px] leading-relaxed">
                  (A + B)² = (A + B)(A + B)<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;= A² + AB + BA + B²
                </div>
                <div className="pt-1.5 border-t border-slate-200 text-rose-700 font-bold text-[11px]">
                  Discrepancy from A² + 2AB + B²:<br />
                  (A² + AB + BA + B²) − (A² + 2AB + B²)<br />
                  = <strong>BA − AB ≠ 0</strong>
                </div>
              </>
            )}

            {preset === "q4-ii" && (
              <>
                <div className="font-bold text-slate-900">
                  Expansion of (A − B)²:
                </div>
                <div className="text-slate-700 text-[11px] leading-relaxed">
                  (A − B)² = (A − B)(A − B)<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;= A² − AB − BA + B²
                </div>
                <div className="pt-1.5 border-t border-slate-200 text-rose-700 font-bold text-[11px]">
                  Discrepancy from A² − 2AB + B²:<br />
                  (−AB − BA) − (−2AB)<br />
                  = <strong>AB − BA ≠ 0</strong>
                </div>
              </>
            )}

            {preset === "q4-iii" && (
              <>
                <div className="font-bold text-slate-900">
                  Expansion of (A + B)(A − B):
                </div>
                <div className="text-slate-700 text-[11px] leading-relaxed">
                  (A + B)(A − B) = A² − AB + BA − B²
                </div>
                <div className="pt-1.5 border-t border-slate-200 text-rose-700 font-bold text-[11px]">
                  Discrepancy from A² − B²:<br />
                  (−AB + BA) − 0<br />
                  = <strong>BA − AB ≠ 0</strong>
                </div>
              </>
            )}
          </div>

          {/* Matrix Commutator Box */}
          <div className="p-3.5 rounded-xl bg-slate-900 text-white font-mono space-y-2">
            <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-1.5">
              <span className="text-teal-400 font-bold">Commutator [A, B] = AB − BA</span>
              <span className="text-[10px] text-rose-400 font-bold">Non-Zero Matrix!</span>
            </div>
            <div className="grid grid-cols-2 gap-2 p-2 bg-slate-950 rounded-lg text-center font-bold text-xs text-rose-400">
              <div className="py-1.5 bg-slate-800/80 rounded">{commutator[0][0]}</div>
              <div className="py-1.5 bg-slate-800/80 rounded">{commutator[0][1]}</div>
              <div className="py-1.5 bg-slate-800/80 rounded">{commutator[1][0]}</div>
              <div className="py-1.5 bg-slate-800/80 rounded">{commutator[1][1]}</div>
            </div>
            <div className="text-[10px] text-slate-400 pt-0.5">
              Because [A, B] contains non-zero entries, the two transformations never commute!
            </div>
          </div>

          {/* Educational Summary */}
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-xs text-emerald-950">
            <div className="flex items-center gap-1.5 font-bold mb-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              <span>Core Takeaway:</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              Standard real-number polynomial expansions rely on <em>ab = ba</em>. In matrices, <strong>AB ≠ BA</strong>, so <strong>AB + BA cannot simplify to 2AB</strong>!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
