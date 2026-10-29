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
} from "lucide-react";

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
  const [selectedCell, setSelectedCell] = useState<{ r: number; c: number }>({ r: 0, c: 0 });
  const [isFlipped3D, setIsFlipped3D] = useState<boolean>(false);

  // Matrices for Q2
  const matA: number[][] = [
    [0, -1, 2],
    [3, 2, 1],
    [-1, 0, 4],
  ];

  const matB: number[][] = [
    [2, 1, -1],
    [1, 2, 4],
    [-1, 2, 1],
  ];

  const matC: number[][] = [
    [1, 0, -2],
    [-1, 5, 0],
    [3, 4, -1],
  ];

  // Derived Q2 results
  const aMinusB: number[][] = [
    [-2, -2, 3],
    [2, 0, -3],
    [0, -2, 3],
  ];

  const bMinusC: number[][] = [
    [1, 1, 1],
    [2, -3, 4],
    [-4, -2, 2],
  ];

  const aMinusB_minusC: number[][] = [
    [-3, -2, 5],
    [3, -5, -3],
    [-3, -6, 4],
  ];

  const a_minus_bMinusC: number[][] = [
    [-1, -2, 1],
    [1, 5, -3],
    [3, 2, 2],
  ];

  // Matrices for Q5
  const matQ5A: number[][] = [
    [-1, 2, 3],
    [1, 0, 2],
    [-3, 5, 3],
  ];

  const matQ5AT: number[][] = [
    [-1, 1, -3],
    [2, 0, 5],
    [3, 2, 3],
  ];

  const q5Sum: number[][] = [
    [-2, 3, 0],
    [3, 0, 7],
    [0, 7, 6],
  ];

  const q5Diff: number[][] = [
    [0, 1, 6],
    [-1, 0, -3],
    [-6, 3, 0],
  ];

  const q5AAT: number[][] = [
    [14, 5, 22],
    [5, 5, 3],
    [22, 3, 43],
  ];

  const q5ATA: number[][] = [
    [11, -17, -10],
    [-17, 29, 21],
    [-10, 21, 22],
  ];

  return (
    <div className="w-full space-y-6">
      {/* Q2: MATRIX SUBTRACTION & ASSOCIATIVITY TEST */}
      {preset.startsWith("q2") && (
        <div className="space-y-5">
          {/* Active Preset Matrix Calculator */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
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
                        key={`m1-${rIdx}-${cIdx}`}
                        type="button"
                        onClick={() => setSelectedCell({ r: rIdx, c: cIdx })}
                        className={`py-2 rounded-lg font-bold transition-all cursor-pointer ${
                          isSelected
                            ? "bg-[#00A890] text-white ring-2 ring-teal-300 scale-105 shadow-md"
                            : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                        }`}
                      >
                        {val}
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Subtraction Symbol */}
            <div className="lg:col-span-1 text-center font-black text-2xl text-rose-500 font-mono">
              −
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
                        key={`m2-${rIdx}-${cIdx}`}
                        type="button"
                        onClick={() => setSelectedCell({ r: rIdx, c: cIdx })}
                        className={`py-2 rounded-lg font-bold transition-all cursor-pointer ${
                          isSelected
                            ? "bg-rose-500 text-white ring-2 ring-rose-300 scale-105 shadow-md"
                            : "bg-slate-800 text-slate-300 hover:bg-slate-700"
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

          {/* Inspected Cell Real-Time Calculation */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-teal-50 via-slate-50 to-blue-50 border border-slate-200 font-mono flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-100 text-teal-800 font-bold text-sm">
                ({selectedCell.r + 1},{selectedCell.c + 1})
              </span>
              <div>
                <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Inspected Element Computation
                </div>
                <div className="text-sm font-black text-slate-900 mt-0.5">
                  {preset === "q2-i" && (
                    <span>
                      {matA[selectedCell.r][selectedCell.c]} − ({matB[selectedCell.r][selectedCell.c]}) ={" "}
                      <span className="text-[#00A890] text-base">
                        {aMinusB[selectedCell.r][selectedCell.c]}
                      </span>
                    </span>
                  )}
                  {preset === "q2-ii" && (
                    <span>
                      {matB[selectedCell.r][selectedCell.c]} − ({matC[selectedCell.r][selectedCell.c]}) ={" "}
                      <span className="text-[#00A890] text-base">
                        {bMinusC[selectedCell.r][selectedCell.c]}
                      </span>
                    </span>
                  )}
                  {preset === "q2-iii" && (
                    <span>
                      {aMinusB[selectedCell.r][selectedCell.c]} − ({matC[selectedCell.r][selectedCell.c]}) ={" "}
                      <span className="text-[#00A890] text-base">
                        {aMinusB_minusC[selectedCell.r][selectedCell.c]}
                      </span>
                    </span>
                  )}
                  {preset === "q2-iv" && (
                    <span>
                      {matA[selectedCell.r][selectedCell.c]} − ({bMinusC[selectedCell.r][selectedCell.c]}) ={" "}
                      <span className="text-[#00A890] text-base">
                        {a_minus_bMinusC[selectedCell.r][selectedCell.c]}
                      </span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="text-right text-xs">
              <span className="text-slate-500">Result Matrix Order: </span>
              <span className="font-bold text-slate-800">3 × 3</span>
            </div>
          </div>

          {/* Grouping Non-Associativity Side-by-Side Comparison (Special Focus for Q2-iii and Q2-iv) */}
          {(preset === "q2-iii" || preset === "q2-iv") && (
            <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/70 border border-amber-200/90 space-y-3 font-mono">
              <div className="flex items-center justify-between text-xs font-bold text-amber-950 border-b border-amber-200 pb-2">
                <span className="flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-700" />
                  Associativity Failure: (A − B) − C ≠ A − (B − C)
                </span>
                <span className="bg-amber-100 text-amber-900 px-2 py-0.5 rounded text-[10px]">
                  Differing Entries Highlighted in Red
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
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
                </code>
                <br />
                whereas
                <br />
                <code className="font-mono text-amber-900 font-bold">
                  A − (B − C) = A − B + C
                </code>.
                <br />
                The difference between the two expressions is exactly <strong>+2C</strong>! Hence matrix subtraction is <strong>not associative</strong>.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Q5: TRANSPOSE, SYMMETRY & SKEW-SYMMETRY SCANNER */}
      {preset.startsWith("q5") && (
        <div className="space-y-5">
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
      )}
    </div>
  );
}
