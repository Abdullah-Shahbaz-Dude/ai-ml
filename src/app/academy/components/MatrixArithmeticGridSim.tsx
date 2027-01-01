"use client";

import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  RotateCw,
  Sparkles,
  Scale,
  CheckCircle2,
  AlertTriangle,
  Layers,
  ArrowRightLeft,
  HelpCircle,
  Eye,
  Grid,
  Box,
  Compass,
} from "lucide-react";
import Matrix3DSpaceViewer from "@/app/academy/components/Matrix3DSpaceViewer";

export type MatrixArithmeticPreset =
  | "q2-i"
  | "q2-ii"
  | "q2-iii"
  | "q2-iv"
  | "q5-all"
  | "q5-sum"
  | "q5-diff"
  | "q5-aat"
  | "q5-ata"
  | "q5-att";

interface MatrixArithmeticGridSimProps {
  initialPreset?: MatrixArithmeticPreset;
  preset?: MatrixArithmeticPreset;
  allowSwitching?: boolean;
}

export default function MatrixArithmeticGridSim({
  initialPreset,
  preset: presetProp,
  allowSwitching = true,
}: MatrixArithmeticGridSimProps) {
  const effectiveInitialPreset = presetProp ?? initialPreset ?? "q2-i";
  const [preset, setPreset] = useState<MatrixArithmeticPreset>(effectiveInitialPreset);

  useEffect(() => {
    if (presetProp) {
      setPreset(presetProp);
    }
  }, [presetProp]);

  // View modes
  const [viewModeQ2, setViewModeQ2] = useState<"arithmetic" | "geometry">("arithmetic");
  const [viewModeQ5, setViewModeQ5] = useState<"arithmetic" | "geometry">("arithmetic");
  const [q5GeomTab, setQ5GeomTab] = useState<"transpose" | "sum" | "diff" | "aat">("transpose");

  const [selectedCell, setSelectedCell] = useState<{ r: number; c: number }>({ r: 0, c: 0 });
  const [isFlipped3D, setIsFlipped3D] = useState<boolean>(false);

  // Matrices for Q2
  const matA: number[][] = useMemo(
    () => [
      [0, -1, 2],
      [3, 2, 1],
      [-1, 0, 4],
    ],
    []
  );

  const matB: number[][] = useMemo(
    () => [
      [2, 1, -1],
      [1, 2, 4],
      [-1, 2, 1],
    ],
    []
  );

  const matC: number[][] = useMemo(
    () => [
      [1, 0, -2],
      [-1, 5, 0],
      [3, 4, -1],
    ],
    []
  );

  // Derived Q2 results
  const aMinusB: number[][] = useMemo(
    () => [
      [-2, -2, 3],
      [2, 0, -3],
      [0, -2, 3],
    ],
    []
  );

  const bMinusC: number[][] = useMemo(
    () => [
      [1, 1, 1],
      [2, -3, 4],
      [-4, -2, 2],
    ],
    []
  );

  const aMinusB_minusC: number[][] = useMemo(
    () => [
      [-3, -2, 5],
      [3, -5, -3],
      [-3, -6, 4],
    ],
    []
  );

  const a_minus_bMinusC: number[][] = useMemo(
    () => [
      [-1, -2, 1],
      [1, 5, -3],
      [3, 2, 2],
    ],
    []
  );

  // Matrices for Q5
  const matQ5A: number[][] = useMemo(
    () => [
      [-1, 2, 3],
      [1, 0, 2],
      [-3, 5, 3],
    ],
    []
  );

  const matQ5AT: number[][] = useMemo(
    () => [
      [-1, 1, -3],
      [2, 0, 5],
      [3, 2, 3],
    ],
    []
  );

  const q5Sum: number[][] = useMemo(
    () => [
      [-2, 3, 0],
      [3, 0, 7],
      [0, 7, 6],
    ],
    []
  );

  const q5Diff: number[][] = useMemo(
    () => [
      [0, 1, 6],
      [-1, 0, -3],
      [-6, 3, 0],
    ],
    []
  );

  const q5AAT: number[][] = useMemo(
    () => [
      [14, 5, 22],
      [5, 5, 3],
      [22, 3, 43],
    ],
    []
  );

  const q5ATA: number[][] = useMemo(
    () => [
      [11, -17, -10],
      [-17, 29, 21],
      [-10, 21, 22],
    ],
    []
  );

  // Determinant helper
  const det3 = (m: number[][]) =>
    m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
    m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
    m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);

  return (
    <div className="w-full space-y-6">
      {/* ========================================================
          Q2: MATRIX SUBTRACTION & ASSOCIATIVITY TEST
         ======================================================== */}
      {preset.startsWith("q2") && (
        <div className="space-y-5">
          {/* View Mode Toggle Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-slate-600 uppercase tracking-wider">
                Lab Mode:
              </span>
              <div className="flex items-center bg-white p-1 rounded-xl border border-slate-200 shadow-2xs">
                <button
                  type="button"
                  onClick={() => setViewModeQ2("arithmetic")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    viewModeQ2 === "arithmetic"
                      ? "bg-[#0F172A] text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Grid className="w-3.5 h-3.5 text-teal-400" />
                  <span>Entry-Wise Grid View</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewModeQ2("geometry")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    viewModeQ2 === "geometry"
                      ? "bg-[#0F172A] text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Box className="w-3.5 h-3.5 text-teal-400" />
                  <span>3D Spatial Geometry View</span>
                </button>
              </div>
            </div>

            <div className="text-xs font-mono text-slate-500">
              {preset === "q2-i" && "Part (i): A − B"}
              {preset === "q2-ii" && "Part (ii): B − C"}
              {preset === "q2-iii" && "Part (iii): (A − B) − C"}
              {preset === "q2-iv" && "Part (iv): A − (B − C)"}
            </div>
          </div>

          {/* VIEW 1: Grid Arithmetic View */}
          {viewModeQ2 === "arithmetic" ? (
            <div className="space-y-4 animate-in fade-in-50 duration-200">
              {/* Active Preset Matrix Calculator */}
              <div data-simulation-preview className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
                {/* Left Operand Matrix */}
                <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-700">
                    <span>
                      {preset === "q2-i" && "Matrix A"}
                      {preset === "q2-ii" && "Matrix B"}
                      {preset === "q2-iii" && "Matrix (A − B)"}
                      {preset === "q2-iv" && "Matrix A"}
                    </span>
                    <span className="text-teal-600 text-[10px]">Click any cell to inspect</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 p-3 bg-slate-900 rounded-xl text-center font-mono text-sm">
                    {(preset === "q2-i" || preset === "q2-iv"
                      ? matA
                      : preset === "q2-ii"
                      ? matB
                      : aMinusB
                    ).map((row, rIdx) =>
                      row.map((val, cIdx) => {
                        const isSelected = selectedCell.r === rIdx && selectedCell.c === cIdx;
                        return (
                          <button
                            type="button"
                            key={`left-${rIdx}-${cIdx}`}
                            onClick={() => setSelectedCell({ r: rIdx, c: cIdx })}
                            className={`py-2 rounded transition-all cursor-pointer ${
                              isSelected
                                ? "bg-[#00A890] text-white font-bold ring-2 ring-teal-300"
                                : "bg-slate-800 text-slate-200 hover:bg-slate-700"
                            }`}
                          >
                            {val}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Subtraction Operator Badge */}
                <div className="lg:col-span-2 flex flex-col items-center justify-center p-2">
                  <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center font-mono font-bold text-lg text-slate-700 shadow-2xs">
                    −
                  </div>
                  <span className="text-[10px] font-mono font-bold text-slate-500 mt-1 uppercase">
                    Subtract
                  </span>
                </div>

                {/* Right Operand Matrix */}
                <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-700">
                    <span>
                      {preset === "q2-i" && "Matrix B"}
                      {preset === "q2-ii" && "Matrix C"}
                      {preset === "q2-iii" && "Matrix C"}
                      {preset === "q2-iv" && "Matrix (B − C)"}
                    </span>
                    <span className="text-slate-400 text-[10px]">Corresponding entry</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 p-3 bg-slate-900 rounded-xl text-center font-mono text-sm">
                    {(preset === "q2-i"
                      ? matB
                      : preset === "q2-ii" || preset === "q2-iii"
                      ? matC
                      : bMinusC
                    ).map((row, rIdx) =>
                      row.map((val, cIdx) => {
                        const isSelected = selectedCell.r === rIdx && selectedCell.c === cIdx;
                        return (
                          <button
                            type="button"
                            key={`right-${rIdx}-${cIdx}`}
                            onClick={() => setSelectedCell({ r: rIdx, c: cIdx })}
                            className={`py-2 rounded transition-all cursor-pointer ${
                              isSelected
                                ? "bg-amber-500 text-white font-bold ring-2 ring-amber-300"
                                : "bg-slate-800 text-slate-200 hover:bg-slate-700"
                            }`}
                          >
                            {val}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>

              {/* Live Arithmetic Computation Card */}
              {(() => {
                const r = selectedCell.r;
                const c = selectedCell.c;
                const leftVal =
                  preset === "q2-i" || preset === "q2-iv"
                    ? matA[r][c]
                    : preset === "q2-ii"
                    ? matB[r][c]
                    : aMinusB[r][c];

                const rightVal =
                  preset === "q2-i"
                    ? matB[r][c]
                    : preset === "q2-ii" || preset === "q2-iii"
                    ? matC[r][c]
                    : bMinusC[r][c];

                const resultVal =
                  preset === "q2-i"
                    ? aMinusB[r][c]
                    : preset === "q2-ii"
                    ? bMinusC[r][c]
                    : preset === "q2-iii"
                    ? aMinusB_minusC[r][c]
                    : a_minus_bMinusC[r][c];

                return (
                  <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-white space-y-3 font-mono shadow-inner">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2 text-xs">
                      <span className="text-teal-400 font-bold flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4" />
                        Component Calculation: Entry ({r + 1}, {c + 1})
                      </span>
                      <span className="text-slate-400 text-[11px]">
                        Formula: result_{`{${r + 1}${c + 1}}`} = left_{`{${r + 1}${c + 1}}`} − right_{`{${r + 1}${c + 1}}`}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-lg font-bold">
                      <span className="text-teal-300 px-3 py-1 bg-slate-800 rounded-xl border border-slate-700">
                        {leftVal}
                      </span>
                      <span className="text-slate-400">−</span>
                      <span className="text-amber-300 px-3 py-1 bg-slate-800 rounded-xl border border-slate-700">
                        {rightVal < 0 ? `(${rightVal})` : rightVal}
                      </span>
                      <span className="text-slate-400">=</span>
                      <span className="text-white px-3.5 py-1 bg-teal-600 rounded-xl shadow-xs">
                        {resultVal}
                      </span>
                      <span className="text-xs font-normal text-slate-400 ml-2">
                        ({leftVal} − {rightVal < 0 ? `(${rightVal}) = ${leftVal} + ${Math.abs(rightVal)}` : rightVal} = {resultVal})
                      </span>
                    </div>
                  </div>
                );
              })()}

              {/* Subtraction Associativity Comparison (Only shown for Parts iii and iv) */}
              {(preset === "q2-iii" || preset === "q2-iv") && (
                <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-slate-800 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-amber-900 border-b border-amber-200 pb-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <span>Non-Associativity Test: (A − B) − C ≠ A − (B − C)</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono">
                    <div className="bg-white p-3.5 rounded-xl border border-amber-200/60 shadow-2xs space-y-2">
                      <div className="text-xs font-bold text-slate-700">(A − B) − C</div>
                      <div className="grid grid-cols-3 gap-1.5 p-2 bg-slate-900 rounded-xl text-center text-xs font-bold">
                        {aMinusB_minusC.map((row, rIdx) =>
                          row.map((val, cIdx) => {
                            const differs = val !== a_minus_bMinusC[rIdx][cIdx];
                            return (
                              <div
                                key={`diff1-${rIdx}-${cIdx}`}
                                className={`py-1.5 rounded ${
                                  differs ? "bg-teal-500 text-white" : "bg-slate-800 text-slate-300"
                                }`}
                              >
                                {val}
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>

                    <div className="bg-white p-3.5 rounded-xl border border-amber-200/60 shadow-2xs space-y-2">
                      <div className="text-xs font-bold text-slate-700">A − (B − C)</div>
                      <div className="grid grid-cols-3 gap-1.5 p-2 bg-slate-900 rounded-xl text-center text-xs font-bold">
                        {a_minus_bMinusC.map((row, rIdx) =>
                          row.map((val, cIdx) => {
                            const differs = val !== aMinusB_minusC[rIdx][cIdx];
                            return (
                              <div
                                key={`diff2-${rIdx}-${cIdx}`}
                                className={`py-1.5 rounded ${
                                  differs ? "bg-rose-500 text-white" : "bg-slate-800 text-slate-300"
                                }`}
                              >
                                {val}
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-amber-950 font-sans pt-1">
                    💡 <strong>Why does grouping change the result?</strong> Expanding parentheses reveals:
                    <br />
                    <code className="font-mono text-amber-900 font-bold">
                      (A − B) − C = A − B − C
                    </code>{" "}
                    whereas{" "}
                    <code className="font-mono text-amber-900 font-bold">
                      A − (B − C) = A − B + C
                    </code>
                    .<br />
                    The difference between the two expressions is exactly <strong>+2C</strong>! Hence matrix subtraction is <strong>not associative</strong>.
                  </p>
                </div>
              )}
            </div>
          ) : (
            /* VIEW 2: 3D Spatial Geometry View */
            <div className="space-y-4 animate-in fade-in-50 duration-200">
              {preset === "q2-i" || preset === "q2-ii" ? (
                <>
                  {/* Full-width 3D Canvas showing subtraction result */}
                  <div className="w-full">
                    <Matrix3DSpaceViewer
                      matrixA={preset === "q2-i" ? aMinusB : bMinusC}
                      matrixB={preset === "q2-i" ? matB : matC}
                      mode="comparison"
                      labelA={preset === "q2-i" ? "Difference A − B" : "Difference B − C"}
                      labelB={preset === "q2-i" ? "Subtrahend B" : "Subtrahend C"}
                      subtitle={
                        preset === "q2-i"
                          ? "Vector Subtraction 3D: Parallelepiped formed by basis differences a_j - b_j"
                          : "Vector Subtraction 3D: Parallelepiped formed by basis differences b_j - c_j"
                      }
                    />
                  </div>

                  {/* Physical Space Metrics 3 Columns */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-2 font-mono text-xs">
                      <div className="border-b border-slate-100 pb-1.5 flex items-center justify-between">
                        <span className="font-bold text-slate-700 uppercase">Volume Scaling</span>
                        <span className="px-2 py-0.5 rounded bg-teal-100 text-teal-800 font-bold font-sans text-[10px]">
                          det = {det3(preset === "q2-i" ? aMinusB : bMinusC)}
                        </span>
                      </div>
                      <div className="text-lg font-bold text-slate-900">
                        det({preset === "q2-i" ? "A − B" : "B − C"}) = {det3(preset === "q2-i" ? aMinusB : bMinusC)}
                      </div>
                      <p className="text-[11px] text-slate-500 font-sans leading-relaxed">
                        The volume of the subtracted parallelepiped represents the space enclosed by the difference vectors.
                      </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-2 font-mono text-xs">
                      <div className="border-b border-slate-100 pb-1.5 font-bold text-slate-700 uppercase">
                        Difference Basis Vectors
                      </div>
                      <div className="space-y-1.5">
                        {preset === "q2-i" ? (
                          <>
                            <div className="p-1.5 px-2 bg-red-50 border border-red-200 text-red-950 rounded text-[11px] flex justify-between">
                              <span>a₁ − b₁</span>
                              <span className="font-bold">[-2, 2, 0]ᵀ</span>
                            </div>
                            <div className="p-1.5 px-2 bg-emerald-50 border border-emerald-200 text-emerald-950 rounded text-[11px] flex justify-between">
                              <span>a₂ − b₂</span>
                              <span className="font-bold">[-2, 0, -2]ᵀ</span>
                            </div>
                            <div className="p-1.5 px-2 bg-blue-50 border border-blue-200 text-blue-950 rounded text-[11px] flex justify-between">
                              <span>a₃ − b₃</span>
                              <span className="font-bold">[3, -3, 3]ᵀ</span>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="p-1.5 px-2 bg-red-50 border border-red-200 text-red-950 rounded text-[11px] flex justify-between">
                              <span>b₁ − c₁</span>
                              <span className="font-bold">[1, 2, -4]ᵀ</span>
                            </div>
                            <div className="p-1.5 px-2 bg-emerald-50 border border-emerald-200 text-emerald-950 rounded text-[11px] flex justify-between">
                              <span>b₂ − c₂</span>
                              <span className="font-bold">[1, -3, -2]ᵀ</span>
                            </div>
                            <div className="p-1.5 px-2 bg-blue-50 border border-blue-200 text-blue-950 rounded text-[11px] flex justify-between">
                              <span>b₃ − c₃</span>
                              <span className="font-bold">[1, 4, 2]ᵀ</span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-4 shadow-2xs space-y-2 text-teal-950 text-xs font-sans">
                      <div className="font-bold text-teal-800 flex items-center gap-1.5 font-mono text-[11px] border-b border-teal-200/60 pb-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
                        Geometric Interpretation
                      </div>
                      <p className="text-[11px] leading-relaxed text-teal-900">
                        Matrix subtraction represents subtracting the displacement induced by the second operator from the first operator. Geometrically, each new basis vector connects the tips of the original vectors.
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                /* Dual Parallelepiped Superposition for Parts iii and iv */
                <>
                  <div className="w-full">
                    <Matrix3DSpaceViewer
                      matrixA={aMinusB_minusC}
                      matrixB={a_minus_bMinusC}
                      mode="comparison"
                      labelA="(A − B) − C"
                      labelB="A − (B − C)"
                      subtitle="Dual 3D Parallelepiped Divergence: (A − B) − C (Cyan) vs A − (B − C) (Rose)"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-2 font-mono text-xs">
                      <div className="border-b border-slate-100 pb-1.5 flex items-center justify-between">
                        <span className="font-bold text-slate-700 uppercase">Volume Comparison</span>
                        <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold font-sans text-[10px]">
                          Divergent
                        </span>
                      </div>
                      <div className="space-y-1 pt-1">
                        <div className="text-teal-700 font-bold">
                          det((A − B) − C) = {det3(aMinusB_minusC)}
                        </div>
                        <div className="text-rose-700 font-bold">
                          det(A − (B − C)) = {det3(a_minus_bMinusC)}
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-500 font-sans leading-relaxed">
                        The volumes and spatial orientations diverge completely depending on parenthesis grouping!
                      </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-2 font-mono text-xs">
                      <div className="border-b border-slate-100 pb-1.5 font-bold text-slate-700 uppercase">
                        Vector Divergence (+2C Gap)
                      </div>
                      <div className="space-y-1.5">
                        <div className="p-1.5 px-2 bg-slate-50 border border-slate-200 rounded text-[11px] flex justify-between">
                          <span className="text-teal-700 font-bold">[-3, 3, -3]ᵀ</span>
                          <span className="text-slate-400 font-sans text-[10px]">vs</span>
                          <span className="text-rose-700 font-bold">[-1, 1, 3]ᵀ</span>
                        </div>
                        <div className="p-1.5 px-2 bg-slate-50 border border-slate-200 rounded text-[11px] flex justify-between">
                          <span className="text-teal-700 font-bold">[-2, -5, -6]ᵀ</span>
                          <span className="text-slate-400 font-sans text-[10px]">vs</span>
                          <span className="text-rose-700 font-bold">[-2, 5, 2]ᵀ</span>
                        </div>
                        <div className="p-1.5 px-2 bg-slate-50 border border-slate-200 rounded text-[11px] flex justify-between">
                          <span className="text-teal-700 font-bold">[5, -3, 4]ᵀ</span>
                          <span className="text-slate-400 font-sans text-[10px]">vs</span>
                          <span className="text-rose-700 font-bold">[1, -3, 2]ᵀ</span>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 shadow-2xs space-y-2 text-amber-950 text-xs font-sans">
                      <div className="font-bold text-amber-900 flex items-center gap-1.5 font-mono text-[11px] border-b border-amber-200/60 pb-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                        Why Grouping Matters Visually
                      </div>
                      <p className="text-[11px] leading-relaxed text-amber-950">
                        Notice how the Cyan and Rose parallelepipeds occupy entirely distinct 3D regions. In matrix algebra, parentheses govern the order of spatial displacement. The spatial difference vector is exactly <strong>2C</strong>!
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* ========================================================
          Q5: TRANSPOSE, SYMMETRY & SKEW-SYMMETRY SCANNER
         ======================================================== */}
      {preset.startsWith("q5") && (
        <div className="space-y-5">
          {/* View Mode Toggle Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-slate-600 uppercase tracking-wider">
                Lab Mode:
              </span>
              <div className="flex items-center bg-white p-1 rounded-xl border border-slate-200 shadow-2xs">
                <button
                  type="button"
                  onClick={() => setViewModeQ5("arithmetic")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    viewModeQ5 === "arithmetic"
                      ? "bg-[#0F172A] text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <RotateCw className="w-3.5 h-3.5 text-teal-400" />
                  <span>3D Flip &amp; Arithmetic View</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewModeQ5("geometry")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    viewModeQ5 === "geometry"
                      ? "bg-[#0F172A] text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Compass className="w-3.5 h-3.5 text-teal-400" />
                  <span>3D Spatial Geometry &amp; Reflection</span>
                </button>
              </div>
            </div>

            <div className="text-xs font-mono text-slate-500">
              Exercise 4.1 • Question 5
            </div>
          </div>

          {/* VIEW 1: Grid & Flip View */}
          {viewModeQ5 === "arithmetic" ? (
            <div className="space-y-5 animate-in fade-in-50 duration-200">
              {/* 3D Transpose Flip Arena */}
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 text-white font-mono space-y-4 shadow-inner">
                <div className="flex flex-wrap items-center justify-between text-xs border-b border-slate-800 pb-2.5 gap-2">
                  <span className="font-bold text-teal-400 flex items-center gap-1.5">
                    <RotateCw className="w-4 h-4" />
                    3D Diagonal Reflection Transpose Animation
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsFlipped3D(!isFlipped3D)}
                    className="px-3 py-1 rounded-lg bg-[#00A890] hover:bg-teal-600 text-white font-bold text-xs transition-all cursor-pointer shadow-xs flex items-center gap-1.5"
                  >
                    <span>{isFlipped3D ? "Reset to Matrix A" : "Flip Matrix across Diagonal (A → Aᵀ)"}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                  {/* Matrix Card with 3D Flip */}
                  <motion.div
                    animate={{ rotateY: isFlipped3D ? 180 : 0 }}
                    transition={{ duration: 0.6, type: "spring", stiffness: 100 }}
                    style={{ transformStyle: "preserve-3d" }}
                    className="p-4 bg-slate-950 rounded-2xl border border-slate-800 shadow-md space-y-2 text-center"
                  >
                    <div className="text-xs font-bold text-teal-300">
                      {isFlipped3D ? "Transposed Matrix Aᵀ" : "Original Matrix A"}
                    </div>
                    <div className="grid grid-cols-3 gap-2 p-3 bg-slate-900 rounded-xl text-center text-sm font-bold">
                      {(isFlipped3D ? matQ5AT : matQ5A).map((row, rIdx) =>
                        row.map((val, cIdx) => {
                          const isDiag = rIdx === cIdx;
                          return (
                            <div
                              key={`diag-${rIdx}-${cIdx}`}
                              className={`py-2 rounded transition-all ${
                                isDiag
                                  ? "bg-amber-500 text-white ring-1 ring-amber-300"
                                  : "bg-slate-800 text-slate-200"
                              }`}
                            >
                              {val}
                            </div>
                          );
                        })
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 font-sans">
                      Amber cells = Main Diagonal axis (invariant under transpose)
                    </span>
                  </motion.div>

                  {/* Explanatory Rules Card */}
                  <div className="text-xs text-slate-300 space-y-2 font-sans">
                    <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700">
                      <span className="font-bold text-teal-300 font-mono">1. Transpose Rule:</span>
                      <p className="mt-0.5 text-slate-300">
                        Row 1 of A becomes Column 1 of Aᵀ, Row 2 becomes Column 2, Row 3 becomes Column 3.
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700">
                      <span className="font-bold text-amber-300 font-mono">2. Double Transpose (Involution):</span>
                      <p className="mt-0.5 text-slate-300">
                        (Aᵀ)ᵀ = A. Flipping twice across the main diagonal returns the exact original matrix.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Diagnostic Symmetry Analysis Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono">
                {/* Symmetric A + A^T */}
                <div className="p-4 rounded-2xl border-2 border-emerald-300 bg-emerald-50/40 space-y-2 shadow-2xs">
                  <div className="flex items-center justify-between text-xs border-b border-emerald-200 pb-2">
                    <span className="font-bold text-emerald-950 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Symmetric Sum: A + Aᵀ
                    </span>
                    <span className="px-2 py-0.5 rounded bg-emerald-200 text-emerald-900 text-[10px] font-black">
                      (A+Aᵀ)ᵀ = A+Aᵀ
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 p-2 bg-slate-900 rounded-xl text-center text-xs font-bold text-emerald-300">
                    {q5Sum.map((row, r) =>
                      row.map((val, c) => (
                        <div
                          key={`sum-${r}-${c}`}
                          className={`py-1.5 rounded ${
                            r === c ? "bg-slate-800 text-slate-300" : "bg-emerald-600 text-white"
                          }`}
                        >
                          {val}
                        </div>
                      ))
                    )}
                  </div>
                  <p className="text-[11px] text-emerald-900 font-sans pt-1">
                    ✓ Notice that (1,2) = (2,1) = 3, (1,3) = (3,1) = 0, (2,3) = (3,2) = 7. Every off-diagonal entry mirrors across the diagonal!
                  </p>
                </div>

                {/* Skew-Symmetric A - A^T */}
                <div className="p-4 rounded-2xl border-2 border-blue-300 bg-blue-50/40 space-y-2 shadow-2xs">
                  <div className="flex items-center justify-between text-xs border-b border-blue-200 pb-2">
                    <span className="font-bold text-blue-950 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-blue-600" />
                      Skew-Symmetric Diff: A − Aᵀ
                    </span>
                    <span className="px-2 py-0.5 rounded bg-blue-200 text-blue-900 text-[10px] font-black">
                      (A−Aᵀ)ᵀ = −(A−Aᵀ)
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 p-2 bg-slate-900 rounded-xl text-center text-xs font-bold text-blue-300">
                    {q5Diff.map((row, r) =>
                      row.map((val, c) => (
                        <div
                          key={`diff-${r}-${c}`}
                          className={`py-1.5 rounded ${
                            r === c ? "bg-slate-800 text-amber-400 font-black" : "bg-blue-600 text-white"
                          }`}
                        >
                          {val}
                        </div>
                      ))
                    )}
                  </div>
                  <p className="text-[11px] text-blue-900 font-sans pt-1">
                    ✓ Main diagonal entries are all 0. Off-diagonal elements have opposite signs: (1,2) = 1, (2,1) = −1; (1,3) = 6, (3,1) = −6!
                  </p>
                </div>
              </div>
            </div>
          ) : (
            /* VIEW 2: 3D Spatial Geometry View for Q5 */
            <div className="space-y-4 animate-in fade-in-50 duration-200">
              {/* Category Selector Tabs */}
              <div className="flex flex-wrap items-center gap-2 p-2 bg-slate-100 rounded-2xl border border-slate-200 text-xs font-mono font-bold">
                <button
                  type="button"
                  onClick={() => setQ5GeomTab("transpose")}
                  className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all ${
                    q5GeomTab === "transpose"
                      ? "bg-[#0F172A] text-white shadow-xs"
                      : "bg-white text-slate-700 hover:bg-slate-50 border border-slate-200"
                  }`}
                >
                  1. Diagonal Reflection: A ↔ Aᵀ
                </button>
                <button
                  type="button"
                  onClick={() => setQ5GeomTab("sum")}
                  className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all ${
                    q5GeomTab === "sum"
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "bg-white text-slate-700 hover:bg-slate-50 border border-slate-200"
                  }`}
                >
                  2. Symmetric Stretch: A + Aᵀ
                </button>
                <button
                  type="button"
                  onClick={() => setQ5GeomTab("diff")}
                  className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all ${
                    q5GeomTab === "diff"
                      ? "bg-blue-600 text-white shadow-xs"
                      : "bg-white text-slate-700 hover:bg-slate-50 border border-slate-200"
                  }`}
                >
                  3. Skew-Symmetric Curl: A − Aᵀ
                </button>
                <button
                  type="button"
                  onClick={() => setQ5GeomTab("aat")}
                  className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all ${
                    q5GeomTab === "aat"
                      ? "bg-purple-600 text-white shadow-xs"
                      : "bg-white text-slate-700 hover:bg-slate-50 border border-slate-200"
                  }`}
                >
                  4. Gram Matrix: AAᵀ
                </button>
              </div>

              {/* Full Width 3D Viewport */}
              <div className="w-full">
                {q5GeomTab === "transpose" && (
                  <Matrix3DSpaceViewer
                    matrixA={matQ5A}
                    matrixB={matQ5AT}
                    mode="comparison"
                    labelA="Original A"
                    labelB="Transposed Aᵀ"
                    subtitle="3D Diagonal Reflection: Cyan (A) reflected across diagonal into Rose (Aᵀ)"
                  />
                )}
                {q5GeomTab === "sum" && (
                  <Matrix3DSpaceViewer
                    matrixA={q5Sum}
                    mode="single"
                    labelA="Symmetric (A + Aᵀ)"
                    subtitle="3D Symmetric Operator: Pure orthogonal stretching (zero vorticity/rotation)"
                  />
                )}
                {q5GeomTab === "diff" && (
                  <Matrix3DSpaceViewer
                    matrixA={q5Diff}
                    mode="single"
                    labelA="Skew-Symmetric (A − Aᵀ)"
                    subtitle="3D Skew-Symmetric Operator: Pure rotational vorticity around axis of rotation"
                  />
                )}
                {q5GeomTab === "aat" && (
                  <Matrix3DSpaceViewer
                    matrixA={q5AAT}
                    matrixB={q5ATA}
                    mode="comparison"
                    labelA="Gram AAᵀ"
                    labelB="Gram AᵀA"
                    subtitle="Gram Ellipsoid Metrics: Positive Semi-Definite Energy Deformation"
                  />
                )}
              </div>

              {/* Physical Interpretation 3 Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-2 font-mono text-xs">
                  <div className="border-b border-slate-100 pb-1.5 font-bold text-slate-700 uppercase">
                    Algebraic Invariant
                  </div>
                  <div className="text-sm font-bold text-slate-900 pt-0.5">
                    {q5GeomTab === "transpose" && "(Aᵀ)ᵀ = A"}
                    {q5GeomTab === "sum" && "(A + Aᵀ)ᵀ = A + Aᵀ"}
                    {q5GeomTab === "diff" && "(A − Aᵀ)ᵀ = −(A − Aᵀ)"}
                    {q5GeomTab === "aat" && "(AAᵀ)ᵀ = AAᵀ & (AᵀA)ᵀ = AᵀA"}
                  </div>
                  <p className="text-[11px] text-slate-500 font-sans leading-relaxed">
                    {q5GeomTab === "transpose" && "Interchanging rows and columns twice restores original space."}
                    {q5GeomTab === "sum" && "Every symmetric matrix has real eigenvalues and orthogonal eigenvectors."}
                    {q5GeomTab === "diff" && "Skew-symmetric matrices represent infinitesimal 3D rotations."}
                    {q5GeomTab === "aat" && "Gram products are always symmetric with non-negative eigenvalues."}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-2 font-mono text-xs">
                  <div className="border-b border-slate-100 pb-1.5 font-bold text-slate-700 uppercase">
                    Geometric Action
                  </div>
                  <p className="text-[11px] text-slate-700 font-sans leading-relaxed">
                    {q5GeomTab === "transpose" && "Transposing reflects each basis vector across the main diagonal plane x = y = z."}
                    {q5GeomTab === "sum" && "A + Aᵀ acts as a pure strain/dilation tensor with zero spatial shear."}
                    {q5GeomTab === "diff" && "A − Aᵀ acts as a pure rotation tensor with zero volume dilatation (Trace = 0)."}
                    {q5GeomTab === "aat" && "AAᵀ measures the squared lengths and mutual angles of row vectors."}
                  </p>
                </div>

                <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-4 shadow-2xs space-y-2 text-teal-950 text-xs font-sans">
                  <div className="font-bold text-teal-800 flex items-center gap-1.5 font-mono text-[11px] border-b border-teal-200/60 pb-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
                    Cartesian Decomposition
                  </div>
                  <p className="text-[11px] leading-relaxed text-teal-900">
                    Every square matrix can be decomposed into a <strong>pure stretch</strong> and a <strong>pure rotation</strong>:
                    <br />
                    <code className="font-mono text-teal-950 font-bold">A = ½(A + Aᵀ) + ½(A − Aᵀ)</code>
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
