"use client";

import React, { useState, useMemo } from "react";
import Matrix3DSpaceViewer from "./Matrix3DSpaceViewer";
import {
  Layers,
  Box,
  Split,
  Sparkles,
  Maximize2,
  CheckCircle2,
  Sliders,
  RotateCcw,
  Eye,
  Grid,
  ChevronRight,
  Calculator,
} from "lucide-react";

export type MatrixCofactorPreset = "q4-i" | "q4-ii" | "q7" | "q7-scaling";

interface MatrixCofactorLabSimProps {
  preset?: MatrixCofactorPreset;
}

// Preset matrices
const MATRIX_A_Q4 = [
  [1, 2, -3],
  [0, -5, 0],
  [-2, -2, 7],
];

const MATRIX_B_Q4 = [
  [-5, -2, 5],
  [-3, -1, 4],
  [-2, -1, 2],
];

// Base matrix for Q7 scaling demonstration
const MATRIX_BASE_Q7 = [
  [2, 0, 1],
  [1, 2, 0],
  [0, 1, 2],
];

export default function MatrixCofactorLabSim({ preset = "q4-i" }: MatrixCofactorLabSimProps) {
  const isQ7 = preset === "q7" || preset === "q7-scaling";

  // State for Q4
  // State for Q4
  const [selectedMatrixKey, setSelectedMatrixKey] = useState<"A" | "B">(
    preset === "q4-ii" ? "B" : "A"
  );
  const [activeColIndex, setActiveColIndex] = useState<number>(0); // 0 -> col 1, 1 -> col 2, 2 -> col 3
  const [viewModeQ4, setViewModeQ4] = useState<"cofactor-slicer" | "3d-spatial">("cofactor-slicer");

  // Editable matrices for Q4
  const [matrixAQ4, setMatrixAQ4] = useState<number[][]>(MATRIX_A_Q4);
  const [matrixBQ4, setMatrixBQ4] = useState<number[][]>(MATRIX_B_Q4);

  // State for Q7
  const [scalarK, setScalarK] = useState<number>(2);
  const [multilinearStep, setMultilinearStep] = useState<number>(3); // 0, 1, 2, 3
  const [viewModeQ7, setViewModeQ7] = useState<"3d-dilator" | "multilinear-steps">("3d-dilator");

  const activeMatrix = selectedMatrixKey === "A" ? matrixAQ4 : matrixBQ4;

  const handleCellAdjustQ4 = (r: number, c: number, delta: number) => {
    const update = (m: number[][]) =>
      m.map((row, ri) =>
        row.map((val, ci) => (ri === r && ci === c ? Math.round((val + delta) * 10) / 10 : val))
      );
    if (selectedMatrixKey === "A") setMatrixAQ4(update);
    else setMatrixBQ4(update);
  };

  const handleResetMatrixQ4 = () => {
    if (selectedMatrixKey === "A") setMatrixAQ4(MATRIX_A_Q4);
    else setMatrixBQ4(MATRIX_B_Q4);
  };

  const isQ4Modified = useMemo(() => {
    const base = selectedMatrixKey === "A" ? MATRIX_A_Q4 : MATRIX_B_Q4;
    return activeMatrix.some((row, r) => row.some((val, c) => val !== base[r][c]));
  }, [selectedMatrixKey, activeMatrix]);

  // Q4 Cofactor & Minor calculations for Row 3
  const rowIdx = 2; // 3rd row (0-indexed)

  const minorsAndCofactors = useMemo(() => {
    return [0, 1, 2].map((colIdx) => {
      // Remaining 2x2 elements when row 2 and colIdx are removed
      const subRows = [0, 1];
      const subCols = [0, 1, 2].filter((c) => c !== colIdx);

      const a = activeMatrix[subRows[0]][subCols[0]];
      const b = activeMatrix[subRows[0]][subCols[1]];
      const c = activeMatrix[subRows[1]][subCols[0]];
      const d = activeMatrix[subRows[1]][subCols[1]];

      const minor = a * d - b * c;
      const sign = Math.pow(-1, rowIdx + 1 + (colIdx + 1));
      const cofactor = sign * minor;
      const elem = activeMatrix[rowIdx][colIdx];
      const termContribution = elem * cofactor;

      return {
        colIdx,
        subMatrix: [
          [a, b],
          [c, d],
        ],
        subCols,
        minor,
        sign,
        cofactor,
        elem,
        termContribution,
      };
    });
  }, [activeMatrix]);

  const detQ4 = useMemo(() => {
    return minorsAndCofactors.reduce((acc, curr) => acc + curr.termContribution, 0);
  }, [minorsAndCofactors]);

  // Q7 calculations
  const detBaseQ7 = useMemo(() => {
    const m = MATRIX_BASE_Q7;
    return (
      m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
      m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
      m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
    );
  }, []);

  const scaledMatrixQ7 = useMemo(() => {
    return MATRIX_BASE_Q7.map((row) => row.map((v) => v * scalarK));
  }, [scalarK]);

  const multilinearMatrixQ7 = useMemo(() => {
    return MATRIX_BASE_Q7.map((row, rIdx) =>
      row.map((v) => (rIdx < multilinearStep ? v * scalarK : v))
    );
  }, [scalarK, multilinearStep]);

  const detScaledQ7 = useMemo(() => {
    return Math.pow(scalarK, 3) * detBaseQ7;
  }, [scalarK, detBaseQ7]);

  const detMultilinearQ7 = useMemo(() => {
    return Math.pow(scalarK, multilinearStep) * detBaseQ7;
  }, [scalarK, multilinearStep, detBaseQ7]);

  const renderInteractiveMatrixGridQ4 = (compact = false) => (
    <div className={`p-4 sm:p-5 rounded-3xl bg-slate-50 border border-slate-200 ${compact ? "space-y-2.5" : "space-y-3"}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700">
            Matrix {selectedMatrixKey} Entries:
          </span>
          {isQ4Modified && (
            <span className="px-2 py-0.5 rounded-lg bg-amber-100 text-amber-800 text-[11px] font-mono font-bold">
              Custom Edited
            </span>
          )}
        </div>
        {isQ4Modified && (
          <button
            type="button"
            onClick={handleResetMatrixQ4}
            className="text-[11px] font-mono text-teal-600 hover:text-teal-700 font-bold flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Matrix</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2.5 font-mono text-center max-w-sm mx-auto py-1">
        {activeMatrix.map((row, r) =>
          row.map((val, c) => {
            const isRow3 = r === 2;
            const isSelectedElem = r === 2 && c === activeColIndex;
            return (
              <div
                key={`${r}-${c}`}
                onClick={() => {
                  if (r === 2) setActiveColIndex(c);
                }}
                className={`relative group p-2.5 rounded-2xl border transition-all shadow-2xs flex flex-col items-center justify-center cursor-pointer ${
                  isSelectedElem
                    ? "bg-teal-500 text-white border-teal-600 ring-2 ring-teal-400/50 shadow-md"
                    : isRow3
                    ? "bg-teal-50/80 border-teal-200 text-teal-900"
                    : "bg-white border-slate-200 text-slate-800"
                }`}
              >
                {isRow3 && (
                  <span
                    className={`absolute -top-2 -right-1 px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold shadow-xs ${
                      isSelectedElem ? "bg-slate-900 text-teal-300" : "bg-teal-600 text-white"
                    }`}
                  >
                    r₃
                  </span>
                )}
                <div className="text-lg sm:text-xl font-bold font-mono py-0.5">{val}</div>
                <div className="flex items-center justify-center gap-1.5 mt-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCellAdjustQ4(r, c, -1);
                    }}
                    title="Decrease by 1"
                    className={`w-6 h-6 rounded-lg flex items-center justify-center text-sm font-bold cursor-pointer transition-all active:scale-95 shadow-2xs ${
                      isSelectedElem
                        ? "bg-teal-600 hover:bg-teal-700 text-white"
                        : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                    }`}
                  >
                    -
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCellAdjustQ4(r, c, 1);
                    }}
                    title="Increase by 1"
                    className={`w-6 h-6 rounded-lg flex items-center justify-center text-sm font-bold cursor-pointer transition-all active:scale-95 shadow-2xs ${
                      isSelectedElem
                        ? "bg-teal-600 hover:bg-teal-700 text-white"
                        : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                    }`}
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="p-2.5 rounded-2xl bg-white border border-slate-200 text-[11px] font-mono text-slate-600 flex items-center justify-between">
        <span>Current Determinant |{selectedMatrixKey}|:</span>
        <span className="font-bold text-teal-600 text-sm">{detQ4}</span>
      </div>
    </div>
  );

  return (
    <div className="not-prose my-6 w-full rounded-3xl border-2 border-slate-200/90 bg-white p-5 sm:p-7 shadow-sm space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-teal-50 text-[#00A890]">
              <Layers className="w-4 h-4" />
            </span>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#00A890]">
              {isQ7 ? "Matrix Homogeneity Lab • Exercise 4.2 Q7" : "Cofactor & Determinant Lab • Exercise 4.2 Q4"}
            </span>
          </div>
          <h3 className="text-lg sm:text-2xl font-bold text-[#0F172A] mt-0.5">
            {isQ7
              ? `Order 3 Homogeneity: |kA| = k³ |A| (k = ${scalarK})`
              : `Cofactor Expansion of Matrix ${selectedMatrixKey} (Row 3)`}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {isQ7
              ? "Observe how scaling every vector by scalar k dilates 3D volume by exactly k³, reflecting determinant multilinearity."
              : `Explore how minors M_{3j} and cofactors ${selectedMatrixKey}_{3j} combine along row 3 to compute the exact determinant volume.`}
          </p>
        </div>

        {/* View Mode Controls */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-2xl border border-slate-200 text-xs font-mono font-bold">
          {isQ7 ? (
            <>
              <button
                type="button"
                onClick={() => setViewModeQ7("3d-dilator")}
                className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all flex items-center gap-1.5 ${
                  viewModeQ7 === "3d-dilator"
                    ? "bg-[#0F172A] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Box className="w-3.5 h-3.5 text-teal-400" />
                <span>3D Cubic Dilator</span>
              </button>
              <button
                type="button"
                onClick={() => setViewModeQ7("multilinear-steps")}
                className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all flex items-center gap-1.5 ${
                  viewModeQ7 === "multilinear-steps"
                    ? "bg-[#0F172A] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Split className="w-3.5 h-3.5 text-amber-400" />
                <span>Multilinearity Steps</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setViewModeQ4("cofactor-slicer")}
                className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all flex items-center gap-1.5 ${
                  viewModeQ4 === "cofactor-slicer"
                    ? "bg-[#0F172A] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Grid className="w-3.5 h-3.5 text-teal-400" />
                <span>2D Cofactor Slicer</span>
              </button>
              <button
                type="button"
                onClick={() => setViewModeQ4("3d-spatial")}
                className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all flex items-center gap-1.5 ${
                  viewModeQ4 === "3d-spatial"
                    ? "bg-[#0F172A] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Box className="w-3.5 h-3.5 text-cyan-400" />
                <span>3D Volume Geometry</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* ======================= Q4 COFACTOR CONTENT ======================= */}
      {!isQ7 && (
        <div className="space-y-6">
          {/* Matrix Switcher Banner */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-gradient-to-r from-teal-50/70 via-slate-50 to-blue-50/70 border border-slate-200">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-slate-600 uppercase tracking-wider">
                Select Problem Matrix:
              </span>
              <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 shadow-2xs">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMatrixKey("A");
                    setActiveColIndex(0);
                  }}
                  className={`px-3 py-1 text-xs font-mono font-bold rounded-lg cursor-pointer transition-all ${
                    selectedMatrixKey === "A"
                      ? "bg-[#00A890] text-white shadow-xs"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  Part (i): Matrix A
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMatrixKey("B");
                    setActiveColIndex(0);
                  }}
                  className={`px-3 py-1 text-xs font-mono font-bold rounded-lg cursor-pointer transition-all ${
                    selectedMatrixKey === "B"
                      ? "bg-[#00A890] text-white shadow-xs"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  Part (ii): Matrix B
                </button>
              </div>
            </div>

            {/* Quick target cofactor buttons */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-mono text-slate-500 mr-1">Inspect Element:</span>
              {[0, 1, 2].map((cIdx) => (
                <button
                  key={cIdx}
                  type="button"
                  onClick={() => setActiveColIndex(cIdx)}
                  className={`px-2.5 py-1 text-xs font-mono font-bold rounded-lg border cursor-pointer transition-all ${
                    activeColIndex === cIdx
                      ? "bg-[#0F172A] text-white border-slate-800 shadow-xs"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {selectedMatrixKey}₃{cIdx + 1}
                </button>
              ))}
            </div>
          </div>

          {/* VIEW MODE 1: COFACTOR SLICER */}
          {viewModeQ4 === "cofactor-slicer" ? (
            <div className="space-y-6">
              {/* Slicer Visual Canvas */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* 3x3 Matrix with Row 3 and Selected Col cross-out */}
                <div className="lg:col-span-6 bg-slate-950 p-5 sm:p-6 rounded-3xl border border-slate-800 shadow-inner space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-teal-400">
                      Step 1: Row 3 & Column {activeColIndex + 1} Cross-Out
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">
                      Element ({rowIdx + 1}, {activeColIndex + 1}) = {activeMatrix[rowIdx][activeColIndex]}
                    </span>
                  </div>

                  {/* 3x3 Grid with Strikeouts */}
                  <div className="grid grid-cols-3 gap-2.5 max-w-xs mx-auto py-3">
                    {activeMatrix.map((row, r) =>
                      row.map((val, c) => {
                        const isCrossedRow = r === rowIdx;
                        const isCrossedCol = c === activeColIndex;
                        const isTarget = isCrossedRow && isCrossedCol;
                        const isSubmatrix = !isCrossedRow && !isCrossedCol;

                        let bgClass = "bg-slate-900 border-slate-800 text-slate-500 opacity-40";
                        if (isTarget) {
                          bgClass =
                            "bg-amber-500/20 border-amber-400 text-amber-300 font-extrabold ring-2 ring-amber-400/40 shadow-md scale-105";
                        } else if (isCrossedRow || isCrossedCol) {
                          bgClass = "bg-rose-950/30 border-rose-800/60 text-rose-400/70 line-through";
                        } else if (isSubmatrix) {
                          bgClass =
                            "bg-teal-950/40 border-teal-500/60 text-teal-300 font-bold ring-1 ring-teal-500/30 shadow-xs";
                        }

                        return (
                          <button
                            key={`${r}-${c}`}
                            type="button"
                            onClick={() => {
                              if (r === rowIdx) setActiveColIndex(c);
                            }}
                            className={`h-14 rounded-2xl border flex flex-col items-center justify-center text-base font-mono transition-all cursor-pointer ${bgClass}`}
                          >
                            <span>{val}</span>
                            <span className="text-[9px] font-mono opacity-60">
                              ({r + 1},{c + 1})
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>

                  <div className="flex items-center justify-between text-xs font-mono text-slate-400 pt-2 border-t border-slate-800/80">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-teal-400"></span>
                      <span>Minor 2×2 Submatrix</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-400"></span>
                      <span>Crossed-Out</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
                      <span>Target a₃ⱼ</span>
                    </span>
                  </div>
                </div>

                {/* Step 2: 2x2 Minor Calculation & Sign Mask */}
                <div className="lg:col-span-6 bg-slate-50 p-5 sm:p-6 rounded-3xl border border-slate-200 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700">
                      Step 2: Minor M₃{activeColIndex + 1} & Cofactor {selectedMatrixKey}₃{activeColIndex + 1}
                    </span>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 font-bold">
                      Sign (-1)³⁺{activeColIndex + 1} ={" "}
                      {minorsAndCofactors[activeColIndex].sign > 0 ? "+1" : "-1"}
                    </span>
                  </div>

                  {/* 2x2 Determinant arithmetic */}
                  {(() => {
                    const current = minorsAndCofactors[activeColIndex];
                    const [[a, b], [c, d]] = current.subMatrix;
                    return (
                      <div className="space-y-4">
                        <div className="flex items-center justify-center gap-4 py-2">
                          {/* 2x2 Matrix */}
                          <div className="p-3 bg-white rounded-2xl border-2 border-teal-300 shadow-xs font-mono text-sm">
                            <div className="text-[10px] text-teal-600 font-bold mb-1">
                              Minor Submatrix M₃{activeColIndex + 1}
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-center font-bold text-slate-800">
                              <span className="p-1.5 bg-teal-50 rounded-lg">{a}</span>
                              <span className="p-1.5 bg-teal-50 rounded-lg">{b}</span>
                              <span className="p-1.5 bg-teal-50 rounded-lg">{c}</span>
                              <span className="p-1.5 bg-teal-50 rounded-lg">{d}</span>
                            </div>
                          </div>

                          <span className="text-slate-400 font-mono text-xl">⇒</span>

                          {/* Expansion formula */}
                          <div className="p-3 bg-white rounded-2xl border border-slate-200 shadow-2xs font-mono text-xs space-y-1">
                            <div className="text-slate-400 text-[10px]">Formula: ad - bc</div>
                            <div className="font-bold text-slate-800">
                              ({a})({d}) - ({b})({c})
                            </div>
                            <div className="text-teal-600 font-bold text-sm">
                              = {a * d} - {b * c} = {current.minor}
                            </div>
                          </div>
                        </div>

                        {/* Cofactor result card */}
                        <div className="p-4 rounded-2xl bg-teal-50/70 border border-teal-200 text-xs font-mono space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-teal-900 font-bold">
                              Cofactor {selectedMatrixKey}₃{activeColIndex + 1} = (-1)³⁺{activeColIndex + 1} · M₃{activeColIndex + 1}
                            </span>
                            <span className="px-2 py-0.5 rounded-lg bg-teal-200 text-teal-900 font-bold text-sm">
                              {current.cofactor}
                            </span>
                          </div>
                          <div className="text-slate-600">
                            Contribution to |{selectedMatrixKey}| = a₃{activeColIndex + 1} · {selectedMatrixKey}₃{activeColIndex + 1} = ({current.elem}) · ({current.cofactor}) ={" "}
                            <span className="font-bold text-slate-900">{current.termContribution}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* Expansion Accumulator across all 3 elements of Row 3 */}
              <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 text-white space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-teal-400 flex items-center gap-1.5">
                    <Calculator className="w-4 h-4" />
                    <span>Row 3 Expansion: |{selectedMatrixKey}| = a₃₁{selectedMatrixKey}₃₁ + a₃₂{selectedMatrixKey}₃₂ + a₃₃{selectedMatrixKey}₃₃</span>
                  </span>
                  <span className="px-3 py-1 rounded-xl bg-teal-400/20 text-teal-300 font-mono font-bold text-sm border border-teal-400/30">
                    |{selectedMatrixKey}| = {detQ4}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  {minorsAndCofactors.map((item, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-2xl border font-mono transition-all ${
                        activeColIndex === idx
                          ? "bg-slate-800/90 border-teal-400 ring-2 ring-teal-400/30"
                          : "bg-slate-950/60 border-slate-800"
                      }`}
                    >
                      <div className="text-[10px] text-slate-400">
                        Term {idx + 1}: a₃{idx + 1} · {selectedMatrixKey}₃{idx + 1}
                      </div>
                      <div className="text-xs font-bold text-slate-200 mt-1">
                        ({item.elem}) · ({item.cofactor}) ={" "}
                        <span className="text-teal-300 font-extrabold">{item.termContribution}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-2 text-xs font-mono text-slate-400 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    Sum: {minorsAndCofactors[0].termContribution} + ({minorsAndCofactors[1].termContribution}) + ({minorsAndCofactors[2].termContribution}) ={" "}
                    <strong className="text-teal-400">{detQ4}</strong>
                  </span>
                  <span className="text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Matches textbook verified answer |{selectedMatrixKey}| = {detQ4}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            /* VIEW MODE 2: 3D SPATIAL GEOMETRY */
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
                <div className="md:col-span-6 lg:col-span-5">
                  {renderInteractiveMatrixGridQ4(true)}
                </div>
                <div className="md:col-span-6 lg:col-span-7 flex flex-col justify-between p-5 rounded-3xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="space-y-1.5">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700">
                      Row 3 Cofactor Vector (Surface Normal)
                    </span>
                    <div className="text-base font-mono font-bold text-teal-700 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs">
                      Cofactors = [{minorsAndCofactors[0].cofactor}, {minorsAndCofactors[1].cofactor}, {minorsAndCofactors[2].cofactor}]
                    </div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                    <span className="text-slate-500 block text-[10px] font-bold">SIGNED DETERMINANT:</span>
                    <span className="text-2xl font-bold font-mono text-[#0F172A]">|{selectedMatrixKey}| = {detQ4}</span>
                  </div>
                  <p className="text-[12px] text-slate-500 leading-relaxed font-sans">
                    Use the <strong>-</strong> and <strong>+</strong> buttons on any cell above to modify entries. The 2D Flat Plan and 3D parallelepiped below will immediately recompute their volume, angles, and surface orientation.
                  </p>
                </div>
              </div>

              {/* FULL WIDTH CANVAS */}
              <div className="w-full shadow-lg rounded-3xl overflow-hidden">
                <Matrix3DSpaceViewer
                  matrixA={activeMatrix}
                  labelA={`Matrix ${selectedMatrixKey}`}
                  subtitle={`Determinant |${selectedMatrixKey}| = ${detQ4} (Signed 3D Parallelepiped Volume)`}
                />
              </div>

              {/* 3-Column Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">
                    Geometric 3D Volume
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold font-mono text-[#0F172A]">{Math.abs(detQ4)}</span>
                    <span className="text-xs font-mono text-slate-500">cubic units</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-tight">
                    Signed determinant is {detQ4}. The negative sign indicates an orientation reflection.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">
                    Cofactor Vector (Normal)
                  </span>
                  <div className="text-sm font-mono font-bold text-teal-600">
                    [{minorsAndCofactors[0].cofactor}, {minorsAndCofactors[1].cofactor}, {minorsAndCofactors[2].cofactor}]
                  </div>
                  <p className="text-[11px] text-slate-500 leading-tight">
                    Cofactors ({selectedMatrixKey}₃₁, {selectedMatrixKey}₃₂, {selectedMatrixKey}₃₃) form the cross-product vector perpendicular to rows 1 and 2.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">
                    Triple Scalar Product
                  </span>
                  <div className="text-sm font-mono font-bold text-[#00A890]">
                    r₃ · (r₁ × r₂) = |{selectedMatrixKey}|
                  </div>
                  <p className="text-[11px] text-slate-500 leading-tight">
                    Row expansion is physically the dot product of row 3 with the base area normal, yielding exact 3D volume.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ======================= Q7 HOMOGENEITY CONTENT ======================= */}
      {isQ7 && (
        <div className="space-y-6">
          {/* Controls: Scalar k Slider & Presets */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-600">
                Scalar Multiplier k:
              </span>
              <div className="flex items-center gap-1.5">
                {[-2, -1, 0.5, 2, 3].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setScalarK(val)}
                    className={`px-2.5 py-1 text-xs font-mono font-bold rounded-lg border cursor-pointer transition-all ${
                      scalarK === val
                        ? "bg-[#00A890] text-white border-teal-300 shadow-xs"
                        : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    k = {val}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <input
                type="range"
                min="-3"
                max="3"
                step="0.5"
                value={scalarK}
                onChange={(e) => setScalarK(parseFloat(e.target.value))}
                className="w-36 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#00A890]"
              />
              <span className="font-mono font-bold text-sm text-[#0F172A] w-14 text-right">
                k = {scalarK}
              </span>
            </div>
          </div>

          {/* VIEW MODE 1: 3D DILATOR */}
          {viewModeQ7 === "3d-dilator" ? (
            <div className="space-y-4">
              <Matrix3DSpaceViewer
                matrixA={MATRIX_BASE_Q7}
                matrixB={scaledMatrixQ7}
                mode="comparison"
                labelA="Original Matrix A"
                labelB={`Scaled Matrix (${scalarK}A)`}
                subtitle={`Original |A| = ${detBaseQ7}  ⟶  Scaled |${scalarK}A| = (${scalarK}³) × ${detBaseQ7} = ${detScaledQ7}`}
              />

              {/* 3-Column Metrics for Q7 */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">
                    Base Volume |A|
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold font-mono text-[#0F172A]">{detBaseQ7}</span>
                    <span className="text-xs font-mono text-slate-500">cubic units</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-tight">
                    Volume of the unit parallelepiped spanned by the original 3 column vectors of A.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">
                    Cubic Scaling Factor (k³)
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold font-mono text-teal-600">
                      ({scalarK})³ = {Math.pow(scalarK, 3)}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-tight">
                    In 3 dimensions, dilating all 3 edge lengths by factor k multiplies total volume by k × k × k = k³.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-teal-50/70 border border-teal-200 space-y-1.5">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-teal-800">
                    Final Determinant |kA|
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold font-mono text-[#00A890]">{detScaledQ7}</span>
                    <span className="text-xs font-mono text-teal-700">= k³ · |A|</span>
                  </div>
                  <p className="text-[11px] text-teal-800 leading-tight flex items-center gap-1 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                    Exact match: {Math.pow(scalarK, 3)} × {detBaseQ7} = {detScaledQ7}.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            /* VIEW MODE 2: MULTILINEARITY STEP-BY-STEP */
            <div className="space-y-6">
              {/* Step selector */}
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-white">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-teal-400">
                  Multilinearity Scrubber:
                </span>
                <div className="flex items-center gap-1.5 font-mono text-xs">
                  {[0, 1, 2, 3].map((step) => (
                    <button
                      key={step}
                      type="button"
                      onClick={() => setMultilinearStep(step)}
                      className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all ${
                        multilinearStep === step
                          ? "bg-teal-500 text-slate-950 font-extrabold shadow-sm"
                          : "bg-slate-800 text-slate-400 hover:text-white"
                      }`}
                    >
                      Step {step}: k^{step}|A|
                    </button>
                  ))}
                </div>
              </div>

              {/* Explanatory Stage Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                {[
                  {
                    step: 0,
                    title: "Base Matrix A",
                    formula: "|A|",
                    vol: detBaseQ7,
                    desc: "All 3 rows unscaled. Volume = |A|.",
                  },
                  {
                    step: 1,
                    title: "Row 1 Scaled by k",
                    formula: "k · |A|",
                    vol: scalarK * detBaseQ7,
                    desc: "1D dilation along first basis direction.",
                  },
                  {
                    step: 2,
                    title: "Rows 1 & 2 Scaled",
                    formula: "k² · |A|",
                    vol: Math.pow(scalarK, 2) * detBaseQ7,
                    desc: "2D area expansion in the xy base plane.",
                  },
                  {
                    step: 3,
                    title: "All 3 Rows Scaled (kA)",
                    formula: "k³ · |A|",
                    vol: Math.pow(scalarK, 3) * detBaseQ7,
                    desc: "Full 3D volume scaled by cubic factor k³.",
                  },
                ].map((item) => (
                  <div
                    key={item.step}
                    onClick={() => setMultilinearStep(item.step)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all font-mono space-y-2 ${
                      multilinearStep === item.step
                        ? "bg-white border-[#00A890] shadow-md ring-2 ring-teal-500/20"
                        : "bg-slate-50 border-slate-200 opacity-60 hover:opacity-100"
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                      <span>{item.title}</span>
                      <span className="text-teal-600">{item.formula}</span>
                    </div>
                    <div className="text-xl font-bold text-[#0F172A]">{item.vol}</div>
                    <p className="text-[11px] text-slate-500 leading-tight font-sans">{item.desc}</p>
                  </div>
                ))}
              </div>

              {/* Matrix rendering with highlighted scaled rows */}
              <div className="p-5 rounded-3xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="text-xs font-mono font-bold text-slate-700 uppercase tracking-wider">
                  Current Matrix Configuration (Step {multilinearStep}/3):
                </div>
                <div className="grid grid-cols-3 gap-2 max-w-sm mx-auto font-mono text-center">
                  {multilinearMatrixQ7.map((row, r) =>
                    row.map((val, c) => (
                      <div
                        key={`${r}-${c}`}
                        className={`p-2.5 rounded-xl border text-sm font-bold transition-all ${
                          r < multilinearStep
                            ? "bg-teal-50 border-teal-300 text-teal-800 shadow-2xs"
                            : "bg-white border-slate-200 text-slate-700"
                        }`}
                      >
                        {val}
                      </div>
                    ))
                  )}
                </div>
                <div className="text-center text-xs font-mono text-slate-500 pt-2">
                  Determinant = ({scalarK})^{multilinearStep} × {detBaseQ7} ={" "}
                  <strong className="text-slate-900 font-bold">{detMultilinearQ7}</strong>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
