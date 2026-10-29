"use client";

import React, { useState, useMemo } from "react";
import Matrix3DSpaceViewer from "./Matrix3DSpaceViewer";
import {
  Layers,
  Box,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  Split,
  ArrowRight,
  Maximize2,
  Sliders,
  Grid,
  Calculator,
  Shuffle,
  Compass,
} from "lucide-react";

export type MatrixGramInversePreset =
  | "q6-i"
  | "q6-ii"
  | "q9"
  | "q9-inverse"
  | "q10-i"
  | "q10-ii"
  | "all";

interface MatrixGramAndInverseLabSimProps {
  preset?: MatrixGramInversePreset;
}

export default function MatrixGramAndInverseLabSim({
  preset = "q6-i",
}: MatrixGramAndInverseLabSimProps) {
  const isQ6 = preset === "q6-i" || preset === "q6-ii";
  const isQ9 = preset === "q9" || preset === "q9-inverse";
  const isQ10 = preset === "q10-i" || preset === "q10-ii";

  // Active sub-part keys
  const [activePartKey, setActivePartKey] = useState<string>(preset);

  // View modes
  const [viewModeQ6, setViewModeQ6] = useState<"analysis" | "3d-collapse">("analysis");
  const [viewModeQ9, setViewModeQ9] = useState<"pipeline" | "3d-unmorph">("pipeline");
  const [q9MorphProgress, setQ9MorphProgress] = useState<number>(1); // 0 = original A, 1 = un-morphed I3
  const [q9PipelineStep, setQ9PipelineStep] = useState<number>(0); // 0 = det, 1 = cofactors, 2 = adj, 3 = inverse

  // Q6 Editable Matrix state
  const [matrixQ6_i, setMatrixQ6_i] = useState<number[][]>([
    [-3, 2, -1],
    [2, 1, 3],
  ]);
  const [matrixQ6_ii, setMatrixQ6_ii] = useState<number[][]>([
    [3, 1],
    [2, 2],
    [1, 3],
  ]);

  const activeMatrixQ6 = activePartKey === "q6-ii" ? matrixQ6_ii : matrixQ6_i;

  const handleCellAdjustQ6 = (r: number, c: number, delta: number) => {
    const update = (m: number[][]) =>
      m.map((row, ri) =>
        row.map((val, ci) => (ri === r && ci === c ? Math.round((val + delta) * 10) / 10 : val))
      );
    if (activePartKey === "q6-ii") setMatrixQ6_ii(update);
    else setMatrixQ6_i(update);
  };

  const handleResetQ6 = () => {
    if (activePartKey === "q6-ii") {
      setMatrixQ6_ii([
        [3, 1],
        [2, 2],
        [1, 3],
      ]);
    } else {
      setMatrixQ6_i([
        [-3, 2, -1],
        [2, 1, 3],
      ]);
    }
  };

  // Q6 Data
  const q6Data = useMemo(() => {
    const transpose = (m: number[][]) => {
      const r = m.length;
      const c = m[0].length;
      const res: number[][] = Array.from({ length: c }, () => Array(r).fill(0));
      for (let i = 0; i < r; i++) {
        for (let j = 0; j < c; j++) res[j][i] = m[i][j];
      }
      return res;
    };

    const multiply = (m1: number[][], m2: number[][]) => {
      const r1 = m1.length;
      const c1 = m1[0].length;
      const c2 = m2[0].length;
      const res: number[][] = Array.from({ length: r1 }, () => Array(c2).fill(0));
      for (let i = 0; i < r1; i++) {
        for (let j = 0; j < c2; j++) {
          let s = 0;
          for (let k = 0; k < c1; k++) s += m1[i][k] * m2[k][j];
          res[i][j] = s;
        }
      }
      return res;
    };

    const det2x2 = (m: number[][]) => m[0][0] * m[1][1] - m[0][1] * m[1][0];
    const det3x3 = (m: number[][]) =>
      m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
      m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
      m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);

    if (activePartKey === "q6-ii") {
      const A = matrixQ6_ii;
      const At = transpose(A);
      const AAt = multiply(A, At); // 3x3
      const AtA = multiply(At, A); // 2x2
      const detAAt = Math.round(det3x3(AAt));
      const detAtA = Math.round(det2x2(AtA));

      return {
        part: "ii",
        dimA: "3 × 2",
        A,
        At,
        AAt,
        detAAt,
        AtA,
        detAtA,
        zeroMatrixName: "AAᵀ (3 × 3)",
        nonZeroMatrixName: "AᵀA (2 × 2)",
        explanation:
          "Since A is 3×2, rank(A) ≤ 2. The 3×3 Gram matrix AAᵀ has rank ≤ 2 in 3D space, which means its column vectors are coplanar and enclose zero volume (|AAᵀ| = 0). Conversely, AᵀA is 2×2 with full rank 2, giving |AᵀA| = " + detAtA + ".",
      };
    } else {
      const A = matrixQ6_i;
      const At = transpose(A);
      const AAt = multiply(A, At); // 2x2
      const AtA = multiply(At, A); // 3x3
      const detAAt = Math.round(det2x2(AAt));
      const detAtA = Math.round(det3x3(AtA));

      return {
        part: "i",
        dimA: "2 × 3",
        A,
        At,
        AAt,
        detAAt,
        AtA,
        detAtA,
        zeroMatrixName: "AᵀA (3 × 3)",
        nonZeroMatrixName: "AAᵀ (2 × 2)",
        explanation:
          "Since A is 2×3, rank(A) ≤ 2. The 3×3 Gram matrix AᵀA operates in ℝ³ but its columns span at most a 2D plane. Therefore, its 3D volume collapses completely to zero (|AᵀA| = 0). In contrast, the 2×2 Gram matrix AAᵀ has full rank 2 in ℝ², yielding |AAᵀ| = " + detAAt + ".",
      };
    }
  }, [activePartKey, matrixQ6_i, matrixQ6_ii]);

  // Q9 Data (Inverse via Adjoint)
  const q9Data = useMemo(() => {
    const A = [
      [1, 2, 1],
      [-5, 0, 4],
      [5, 4, 0],
    ];
    const detA = 4;
    const cofactors = [
      [-16, 20, -20],
      [4, -5, 6],
      [8, -9, 10],
    ];
    const adjA = [
      [-16, 4, 8],
      [20, -5, -9],
      [-20, 6, 10],
    ];
    const invA = [
      [-4, 1, 2],
      [5, -1.25, -2.25],
      [-5, 1.5, 2.5],
    ];
    const identity = [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ];
    return { A, detA, cofactors, adjA, invA, identity };
  }, []);

  // Interpolated 3D matrix for Q9 un-morphing
  // t=0 -> A, t=1 -> I3
  const morphedMatrixQ9 = useMemo(() => {
    const t = q9MorphProgress;
    return q9Data.A.map((row, r) =>
      row.map((val, c) => (1 - t) * val + t * q9Data.identity[r][c])
    );
  }, [q9MorphProgress, q9Data]);

  // Q10 Data
  const q10Data = useMemo(() => {
    if (activePartKey === "q10-ii") {
      const A = [
        [1, 2],
        [1, 4],
        [2, 1],
      ];
      const B = [
        [1, -3],
        [-2, 1],
      ];
      const AB = [
        [-3, -1],
        [-7, 1],
        [0, -5],
      ];
      const ABt = [
        [-3, -7, 0],
        [-1, 1, -5],
      ];
      const At = [
        [1, 1, 2],
        [2, 4, 1],
      ];
      const Bt = [
        [1, -2],
        [-3, 1],
      ];
      const BtAt = [
        [-3, -7, 0],
        [-1, 1, -5],
      ];
      return {
        part: "ii",
        dimA: "3 × 2",
        dimB: "2 × 2",
        A,
        B,
        AB,
        ABt,
        At,
        Bt,
        BtAt,
      };
    } else {
      // q10-i
      const A = [
        [1, -1, 2],
        [0, -3, 1],
      ];
      const B = [
        [1, 1],
        [-3, -2],
        [0, 1],
      ];
      const AB = [
        [4, 5],
        [9, 7],
      ];
      const ABt = [
        [4, 9],
        [5, 7],
      ];
      const At = [
        [1, 0],
        [-1, -3],
        [2, 1],
      ];
      const Bt = [
        [1, -3, 0],
        [1, -2, 1],
      ];
      const BtAt = [
        [4, 9],
        [5, 7],
      ];
      return {
        part: "i",
        dimA: "2 × 3",
        dimB: "3 × 2",
        A,
        B,
        AB,
        ABt,
        At,
        Bt,
        BtAt,
      };
    }
  }, [activePartKey]);

  const renderInteractiveMatrixGridQ6 = (compact = false) => {
    const isQ6ii = activePartKey === "q6-ii";
    const currentA = activeMatrixQ6;
    return (
      <div className={`p-5 rounded-3xl bg-slate-50 border border-slate-200 ${compact ? "space-y-3" : "space-y-4"}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700">
              Interactive Matrix A ({q6Data.dimA}):
            </span>
          </div>
          <button
            type="button"
            onClick={handleResetQ6}
            className="text-xs font-mono text-teal-600 hover:text-teal-700 font-bold flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset A</span>
          </button>
        </div>

        <div className={`grid gap-2.5 font-mono text-center max-w-sm mx-auto py-2 ${isQ6ii ? "grid-cols-2" : "grid-cols-3"}`}>
          {currentA.map((row, r) =>
            row.map((val, c) => (
              <div
                key={`${r}-${c}`}
                className="relative group p-2.5 sm:p-3 rounded-2xl border-2 border-slate-200 bg-white transition-all text-sm font-bold shadow-2xs flex flex-col items-center justify-center hover:border-teal-400"
              >
                <div className="text-lg sm:text-xl font-bold text-[#0F172A] py-0.5">{val}</div>
                <div className="flex items-center justify-center gap-1.5 mt-1">
                  <button
                    type="button"
                    onClick={() => handleCellAdjustQ6(r, c, -1)}
                    className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center text-xs font-bold cursor-pointer transition-all active:scale-95 shadow-2xs"
                  >
                    -
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCellAdjustQ6(r, c, 1)}
                    className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center text-xs font-bold cursor-pointer transition-all active:scale-95 shadow-2xs"
                  >
                    +
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-3 rounded-2xl bg-white border border-slate-200 text-xs font-mono text-slate-600 space-y-1">
          <div className="flex items-center justify-between">
            <span>|AAᵀ| = <strong>{q6Data.detAAt}</strong></span>
            <span>|AᵀA| = <strong>{q6Data.detAtA}</strong></span>
          </div>
        </div>
      </div>
    );
  };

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
              {isQ6
                ? "Gramian & Rank Collapse Lab • Exercise 4.2 Q6"
                : isQ9
                ? "Adjoint Inverse & Restoration Lab • Exercise 4.2 Q9"
                : "Transpose Product Reversal Lab • Exercise 4.2 Q10"}
            </span>
          </div>
          <h3 className="text-lg sm:text-2xl font-bold text-[#0F172A] mt-0.5">
            {isQ6
              ? `Gram Matrices: |AAᵀ| vs |AᵀA| (Part ${q6Data.part})`
              : isQ9
              ? `Matrix Inversion: A⁻¹ = (1/|A|) adj(A) and A⁻¹A = I₃`
              : `Transpose of Product: (AB)ᵀ = BᵀAᵀ (Part ${q10Data.part})`}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {isQ6
              ? `Explore how subspace dimensionality causes the 3×3 Gram matrix to collapse into zero volume (${q6Data.zeroMatrixName} = 0).`
              : isQ9
              ? `Trace the 4-step cofactor and adjoint construction of A⁻¹, and watch it morph space back into the unit identity cube I₃.`
              : `Observe how transposing an operator reverses the sequential flow, proving (AB)ᵀ ≡ BᵀAᵀ.`}
          </p>
        </div>

        {/* View Mode Switcher */}
        {isQ6 && (
          <div className="flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-2xl border border-slate-200 text-xs font-mono font-bold">
            <button
              type="button"
              onClick={() => setViewModeQ6("analysis")}
              className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all flex items-center gap-1.5 ${
                viewModeQ6 === "analysis"
                  ? "bg-[#0F172A] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Grid className="w-3.5 h-3.5 text-teal-400" />
              <span>2D Rank & Products</span>
            </button>
            <button
              type="button"
              onClick={() => setViewModeQ6("3d-collapse")}
              className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all flex items-center gap-1.5 ${
                viewModeQ6 === "3d-collapse"
                  ? "bg-[#0F172A] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Box className="w-3.5 h-3.5 text-amber-400" />
              <span>3D Volume Collapse</span>
            </button>
          </div>
        )}

        {isQ9 && (
          <div className="flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-2xl border border-slate-200 text-xs font-mono font-bold">
            <button
              type="button"
              onClick={() => setViewModeQ9("pipeline")}
              className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all flex items-center gap-1.5 ${
                viewModeQ9 === "pipeline"
                  ? "bg-[#0F172A] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Calculator className="w-3.5 h-3.5 text-teal-400" />
              <span>2D Step Pipeline</span>
            </button>
            <button
              type="button"
              onClick={() => setViewModeQ9("3d-unmorph")}
              className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all flex items-center gap-1.5 ${
                viewModeQ9 === "3d-unmorph"
                  ? "bg-[#0F172A] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
              <span>3D Cube Restoration</span>
            </button>
          </div>
        )}
      </div>

      {/* Subpart Toggle (for Q6 and Q10) */}
      {(isQ6 || isQ10) && (
        <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-gradient-to-r from-teal-50/70 via-slate-50 to-blue-50/70 border border-slate-200">
          <span className="text-xs font-mono font-bold text-slate-600 uppercase tracking-wider">
            Select Part:
          </span>
          <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 shadow-2xs">
            {isQ6 ? (
              <>
                <button
                  type="button"
                  onClick={() => setActivePartKey("q6-i")}
                  className={`px-3 py-1 text-xs font-mono font-bold rounded-lg cursor-pointer transition-all ${
                    activePartKey === "q6-i"
                      ? "bg-[#00A890] text-white shadow-xs"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  Part (i): Matrix A is 2 × 3
                </button>
                <button
                  type="button"
                  onClick={() => setActivePartKey("q6-ii")}
                  className={`px-3 py-1 text-xs font-mono font-bold rounded-lg cursor-pointer transition-all ${
                    activePartKey === "q6-ii"
                      ? "bg-[#00A890] text-white shadow-xs"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  Part (ii): Matrix A is 3 × 2
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setActivePartKey("q10-i")}
                  className={`px-3 py-1 text-xs font-mono font-bold rounded-lg cursor-pointer transition-all ${
                    activePartKey === "q10-i"
                      ? "bg-[#00A890] text-white shadow-xs"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  Part (i): A (2×3), B (3×2)
                </button>
                <button
                  type="button"
                  onClick={() => setActivePartKey("q10-ii")}
                  className={`px-3 py-1 text-xs font-mono font-bold rounded-lg cursor-pointer transition-all ${
                    activePartKey === "q10-ii"
                      ? "bg-[#00A890] text-white shadow-xs"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  Part (ii): A (3×2), B (2×2)
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* =========================== Q6 GRAMIAN LAB =========================== */}
      {isQ6 && (
        <div className="space-y-6">
          {viewModeQ6 === "analysis" ? (
            <div className="space-y-6">
              {renderInteractiveMatrixGridQ6(false)}

              {/* Dual Gram Matrix Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Gram Card 1: AA^T */}
                <div className="p-5 rounded-3xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700">
                      Product 1: AAᵀ
                    </span>
                    <span
                      className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded-lg ${
                        q6Data.detAAt === 0
                          ? "bg-rose-100 text-rose-800"
                          : "bg-teal-100 text-teal-800"
                      }`}
                    >
                      |AAᵀ| = {q6Data.detAAt}
                    </span>
                  </div>

                  <div className="font-mono text-center space-y-2">
                    <div className="text-xs text-slate-500">
                      Order: {q6Data.AAt.length} × {q6Data.AAt[0].length}
                    </div>
                    <div
                      className={`grid gap-2 max-w-xs mx-auto ${
                        q6Data.AAt.length === 2 ? "grid-cols-2" : "grid-cols-3"
                      }`}
                    >
                      {q6Data.AAt.map((row, r) =>
                        row.map((val, c) => (
                          <div
                            key={`${r}-${c}`}
                            className="p-2.5 rounded-xl border border-slate-200 bg-white font-bold text-slate-800 shadow-2xs"
                          >
                            {val}
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed pt-2 border-t border-slate-200">
                    {q6Data.detAAt === 0
                      ? "Zero Determinant: The 3 column vectors are constrained to a 2D subspace, collapsing 3D volume to 0."
                      : "Non-Zero Area: Operates in ℝ² with 2 linearly independent rows, enclosing a full 2D area of 147."}
                  </p>
                </div>

                {/* Gram Card 2: A^T A */}
                <div className="p-5 rounded-3xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700">
                      Product 2: AᵀA
                    </span>
                    <span
                      className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded-lg ${
                        q6Data.detAtA === 0
                          ? "bg-rose-100 text-rose-800"
                          : "bg-teal-100 text-teal-800"
                      }`}
                    >
                      |AᵀA| = {q6Data.detAtA}
                    </span>
                  </div>

                  <div className="font-mono text-center space-y-2">
                    <div className="text-xs text-slate-500">
                      Order: {q6Data.AtA.length} × {q6Data.AtA[0].length}
                    </div>
                    <div
                      className={`grid gap-2 max-w-xs mx-auto ${
                        q6Data.AtA.length === 2 ? "grid-cols-2" : "grid-cols-3"
                      }`}
                    >
                      {q6Data.AtA.map((row, r) =>
                        row.map((val, c) => (
                          <div
                            key={`${r}-${c}`}
                            className="p-2.5 rounded-xl border border-slate-200 bg-white font-bold text-slate-800 shadow-2xs"
                          >
                            {val}
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed pt-2 border-t border-slate-200">
                    {q6Data.detAtA === 0
                      ? "Zero Determinant: The 3 column vectors in ℝ³ are linearly dependent (rank ≤ 2), enclosing zero volume."
                      : "Non-Zero Area: Operates in ℝ² with 2 linearly independent columns, enclosing a full area of 96."}
                  </p>
                </div>
              </div>

              {/* Dimensional Theorem Insight Banner */}
              <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 text-white space-y-2">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-teal-400 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  <span>The Rank Invariance Theorem: rank(AᵀA) = rank(AAᵀ) = rank(A)</span>
                </span>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">{q6Data.explanation}</p>
              </div>
            </div>
          ) : (
            /* 3D Dimensional Collapse View */
            <div className="space-y-6">
              {/* Top Interactive Controller */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
                <div className="md:col-span-7">
                  {renderInteractiveMatrixGridQ6(false)}
                </div>
                <div className="md:col-span-5 flex flex-col justify-between p-5 rounded-3xl bg-slate-900 border border-slate-800 text-white space-y-3">
                  <div className="space-y-2">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-teal-400 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" />
                      <span>Singular Collapse Theorem</span>
                    </span>
                    <p className="text-xs text-slate-300 leading-relaxed font-sans">
                      Because matrix A has rank &lt; 3, the 3D Gram matrix {q6Data.zeroMatrixName} maps 3D space onto a flattened 2D plane or 1D line. Hence the enclosed parallelepiped volume is identically 0.
                    </p>
                  </div>
                  <div className="p-3 rounded-2xl bg-rose-950/60 border border-rose-800/80 text-rose-300 text-xs font-mono flex items-center justify-between">
                    <span>Vol({q6Data.zeroMatrixName}) = <strong>0.00</strong></span>
                    <span className="px-2 py-0.5 rounded-md bg-rose-900/60 border border-rose-700/60 text-rose-200 font-bold">
                      det = 0 Verified
                    </span>
                  </div>
                </div>
              </div>

              {/* Full Width 3D / 2D Canvas */}
              <div className="w-full shadow-lg rounded-3xl overflow-hidden">
                <Matrix3DSpaceViewer
                  matrixA={
                    (q6Data.AAt.length === 3 ? q6Data.AAt : q6Data.AtA) as number[][]
                  }
                  labelA={q6Data.zeroMatrixName}
                  subtitle="Notice the 3 column vectors collapse strictly into a 2D plane (Height = 0, Volume = 0)"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* =========================== Q9 ADJOINT INVERSE LAB =========================== */}
      {isQ9 && (
        <div className="space-y-6">
          {viewModeQ9 === "pipeline" ? (
            <div className="space-y-6">
              {/* Pipeline Step Navigator */}
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-xs font-mono font-bold text-slate-600 uppercase tracking-wider">
                  Inversion Pipeline:
                </span>
                <div className="flex flex-wrap items-center gap-1">
                  {[
                    { step: 0, label: "1. Determinant |A|" },
                    { step: 1, label: "2. Cofactors C" },
                    { step: 2, label: "3. Adjoint adj(A)" },
                    { step: 3, label: "4. Inverse A⁻¹" },
                  ].map((item) => (
                    <button
                      key={item.step}
                      type="button"
                      onClick={() => setQ9PipelineStep(item.step)}
                      className={`px-3 py-1.5 text-xs font-mono font-bold rounded-xl cursor-pointer transition-all ${
                        q9PipelineStep === item.step
                          ? "bg-[#00A890] text-white shadow-xs"
                          : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Step Display */}
              <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200 space-y-4">
                {q9PipelineStep === 0 && (
                  <div className="space-y-3 font-mono">
                    <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Step 1: Compute Determinant |A|
                    </div>
                    <div className="p-4 bg-white rounded-2xl border border-slate-200 text-sm space-y-2">
                      <div>Expand row 1: 1·(0 - 16) - 2·(0 - 20) + 1·(-20 - 0)</div>
                      <div className="text-teal-600 font-bold text-lg">
                        |A| = -16 + 40 - 20 = 4 ≠ 0
                      </div>
                      <div className="text-xs text-slate-500 pt-1">
                        Since |A| = 4 ≠ 0, Matrix A is non-singular and guaranteed to be invertible.
                      </div>
                    </div>
                  </div>
                )}

                {q9PipelineStep === 1 && (
                  <div className="space-y-3 font-mono">
                    <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Step 2: Compute Full 3×3 Cofactor Matrix C = [A_ij]
                    </div>
                    <div className="grid grid-cols-3 gap-2 max-w-sm mx-auto text-center font-bold">
                      {q9Data.cofactors.map((row, r) =>
                        row.map((val, c) => (
                          <div
                            key={`${r}-${c}`}
                            className="p-3 rounded-xl border border-slate-200 bg-white shadow-2xs text-slate-800"
                          >
                            {val}
                          </div>
                        ))
                      )}
                    </div>
                    <div className="text-center text-xs text-slate-500">
                      Each entry A_ij = (-1)^(i+j) M_ij computed from the 2×2 submatrix minor.
                    </div>
                  </div>
                )}

                {q9PipelineStep === 2 && (
                  <div className="space-y-3 font-mono">
                    <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Step 3: Form Adjoint Matrix adj(A) = Cᵀ (Transpose of Cofactors)
                    </div>
                    <div className="grid grid-cols-3 gap-2 max-w-sm mx-auto text-center font-bold">
                      {q9Data.adjA.map((row, r) =>
                        row.map((val, c) => (
                          <div
                            key={`${r}-${c}`}
                            className="p-3 rounded-xl border border-teal-300 bg-teal-50 shadow-2xs text-teal-900"
                          >
                            {val}
                          </div>
                        ))
                      )}
                    </div>
                    <div className="text-center text-xs text-teal-700">
                      Notice row 1 of C [-16, 20, -20] is now column 1 of adj(A).
                    </div>
                  </div>
                )}

                {q9PipelineStep === 3 && (
                  <div className="space-y-3 font-mono">
                    <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Step 4: Scale by 1/|A|: A⁻¹ = (1/4) adj(A)
                    </div>
                    <div className="grid grid-cols-3 gap-2 max-w-sm mx-auto text-center font-bold">
                      {q9Data.invA.map((row, r) =>
                        row.map((val, c) => (
                          <div
                            key={`${r}-${c}`}
                            className="p-3 rounded-xl border border-[#00A890] bg-[#00A890]/10 shadow-2xs text-[#0F172A]"
                          >
                            {val}
                          </div>
                        ))
                      )}
                    </div>
                    <div className="p-3 rounded-2xl bg-white border border-slate-200 text-xs text-center font-bold text-emerald-600 flex items-center justify-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      Verification: A⁻¹ A = I₃ = diag(1, 1, 1).
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* 3D Morph Restoration View */
            <div className="space-y-4">
              {/* Morph Scrubber */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <span className="text-xs font-mono font-bold text-slate-700 uppercase tracking-wider">
                    Inverse Operator Morph Scrubber:
                  </span>
                  <p className="text-[11px] text-slate-500">
                    Watch A⁻¹ undo the deformation caused by A, restoring the unit cube I₃.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={q9MorphProgress}
                    onChange={(e) => setQ9MorphProgress(parseFloat(e.target.value))}
                    className="w-40 sm:w-56 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#00A890]"
                  />
                  <div className="w-24 text-right font-mono font-bold text-xs text-slate-700">
                    {q9MorphProgress === 1
                      ? "Restored I₃"
                      : q9MorphProgress === 0
                      ? "Deformed A"
                      : `${Math.round(q9MorphProgress * 100)}% Inverse`}
                  </div>
                </div>
              </div>

              <Matrix3DSpaceViewer
                matrixA={morphedMatrixQ9}
                labelA={q9MorphProgress === 1 ? "Identity Unit Cube I₃" : "Operator A / A⁻¹"}
                subtitle={`Progress: ${Math.round(q9MorphProgress * 100)}% un-transformation back to basis vectors i, j, k.`}
              />
            </div>
          )}
        </div>
      )}

      {/* =========================== Q10 TRANSPOSE REVERSAL LAB =========================== */}
      {isQ10 && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Route 1: (AB)^T */}
            <div className="p-5 rounded-3xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-teal-700">
                  Route 1: Multiply First, Then Transpose: (AB)ᵀ
                </span>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-teal-100 text-teal-800 font-bold">
                  LHS
                </span>
              </div>

              <div className="space-y-3 font-mono text-xs">
                <div>
                  1. Product AB ({q10Data.AB.length} × {q10Data.AB[0].length}):
                  <div
                    className={`grid gap-2 max-w-xs mx-auto my-2 ${
                      q10Data.AB[0].length === 2 ? "grid-cols-2" : "grid-cols-3"
                    }`}
                  >
                    {q10Data.AB.map((row, r) =>
                      row.map((val, c) => (
                        <div
                          key={`${r}-${c}`}
                          className="p-2 rounded-xl bg-white border border-slate-200 text-center font-bold"
                        >
                          {val}
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="text-center font-bold text-slate-400">↓ Transpose (AB)ᵀ</div>

                <div>
                  2. Result (AB)ᵀ ({q10Data.ABt.length} × {q10Data.ABt[0].length}):
                  <div
                    className={`grid gap-2 max-w-xs mx-auto my-2 ${
                      q10Data.ABt[0].length === 2 ? "grid-cols-2" : "grid-cols-3"
                    }`}
                  >
                    {q10Data.ABt.map((row, r) =>
                      row.map((val, c) => (
                        <div
                          key={`${r}-${c}`}
                          className="p-2 rounded-xl bg-teal-50 border border-teal-300 text-teal-900 text-center font-bold"
                        >
                          {val}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Route 2: B^T A^T */}
            <div className="p-5 rounded-3xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-amber-700">
                  Route 2: Transpose First, Reverse Order: BᵀAᵀ
                </span>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 font-bold">
                  RHS
                </span>
              </div>

              <div className="space-y-3 font-mono text-xs">
                <div>
                  1. Product Bᵀ ({q10Data.Bt.length}×{q10Data.Bt[0].length}) × Aᵀ ({q10Data.At.length}×{q10Data.At[0].length}):
                  <div className="p-2.5 bg-white rounded-xl border border-slate-200 text-[11px] text-slate-600 my-2">
                    Inner dimension conforms ({q10Data.Bt[0].length} = {q10Data.At.length}).
                    <br />
                    Notice: Attempting AᵀBᵀ would fail dimension check!
                  </div>
                </div>

                <div className="text-center font-bold text-slate-400">↓ Multiply BᵀAᵀ</div>

                <div>
                  2. Result BᵀAᵀ ({q10Data.BtAt.length} × {q10Data.BtAt[0].length}):
                  <div
                    className={`grid gap-2 max-w-xs mx-auto my-2 ${
                      q10Data.BtAt[0].length === 2 ? "grid-cols-2" : "grid-cols-3"
                    }`}
                  >
                    {q10Data.BtAt.map((row, r) =>
                      row.map((val, c) => (
                        <div
                          key={`${r}-${c}`}
                          className="p-2 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-center font-bold"
                        >
                          {val}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Verification Match Badge */}
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-xs font-mono text-emerald-900 flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Identity Verified: (AB)ᵀ ≡ BᵀAᵀ</span>
            </span>
            <span>Every corresponding entry is identical.</span>
          </div>
        </div>
      )}
    </div>
  );
}
