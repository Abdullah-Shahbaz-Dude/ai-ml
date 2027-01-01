'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  Layers,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  ChevronRight,
  Calculator,
  Shuffle,
  Grid,
  Box,
  Compass,
  Maximize2,
} from 'lucide-react';
import Matrix3DSpaceViewer from '@/app/academy/components/Matrix3DSpaceViewer';

interface MatrixPolynomialAlgebraSimProps {
  preset?: 'q6' | 'q7';
  initialPreset?: 'q6' | 'q7';
}

type Matrix3x3 = number[][];

export default function MatrixPolynomialAlgebraSim({ preset, initialPreset }: MatrixPolynomialAlgebraSimProps) {
  const effectivePreset = preset ?? initialPreset ?? 'q6';
  const [activeTab, setActiveTab] = useState<'q6' | 'q7'>(effectivePreset);

  useEffect(() => {
    if (preset) {
      setActiveTab(preset);
    }
  }, [preset]);

  // View modes
  const [viewModeQ6, setViewModeQ6] = useState<'algebra' | 'geometry'>('algebra');
  const [viewModeQ7, setViewModeQ7] = useState<'proof' | 'geometry'>('proof');
  const [q6GeomTerm, setQ6GeomTerm] = useState<'X' | 'A2' | 'minus5A' | '4I' | 'compare'>('X');
  const [q7VectorAngle, setQ7VectorAngle] = useState<number>(0.85); // Angle in radians for test vector v

  // --- Q6 STATE ---
  const [q6Stage, setQ6Stage] = useState<number>(3); // 0: A, 1: A^2, 2: -5A, 3: 4I, 4: All combined = X
  const [hoveredCell, setHoveredCell] = useState<{ r: number; c: number } | null>(null);

  const matA: Matrix3x3 = useMemo(() => [
    [2, 0, 1],
    [2, 1, 3],
    [1, -1, 0]
  ], []);

  // Compute A^2
  const matA2: Matrix3x3 = useMemo(() => {
    const res: Matrix3x3 = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        let sum = 0;
        for (let k = 0; k < 3; k++) {
          sum += matA[i][k] * matA[k][j];
        }
        res[i][j] = sum;
      }
    }
    return res;
  }, [matA]);

  // Compute -5A
  const matMinus5A: Matrix3x3 = useMemo(() => {
    return matA.map(row => row.map(v => -5 * v));
  }, [matA]);

  // Compute 4I
  const mat4I: Matrix3x3 = useMemo(() => [
    [4, 0, 0],
    [0, 4, 0],
    [0, 0, 4]
  ], []);

  // Compute X = A^2 - 5A + 4I
  const matX: Matrix3x3 = useMemo(() => {
    return [
      [matA2[0][0] + matMinus5A[0][0] + mat4I[0][0], matA2[0][1] + matMinus5A[0][1] + mat4I[0][1], matA2[0][2] + matMinus5A[0][2] + mat4I[0][2]],
      [matA2[1][0] + matMinus5A[1][0] + mat4I[1][0], matA2[1][1] + matMinus5A[1][1] + mat4I[1][1], matA2[1][2] + matMinus5A[1][2] + mat4I[1][2]],
      [matA2[2][0] + matMinus5A[2][0] + mat4I[2][0], matA2[2][1] + matMinus5A[2][1] + mat4I[2][1], matA2[2][2] + matMinus5A[2][2] + mat4I[2][2]]
    ];
  }, [matA2, matMinus5A, mat4I]);

  // --- Q7 STATE ---
  const [proofStep, setProofStep] = useState<number>(0);
  const [q7PairIdx, setQ7PairIdx] = useState<number>(0);

  const q7Pairs = useMemo(() => [
    {
      label: 'Rank-1 Oblique Projections (2x2)',
      A: [[1, 0], [2, 0]],
      B: [[1, 0], [1, 0]],
    },
    {
      label: 'Rank-1 Mixed Diagonal (2x2)',
      A: [[1, 0.5], [0, 0]],
      B: [[1, 0.5], [0, 0]],
    },
    {
      label: 'Identity Matrices (Trivial case)',
      A: [[1, 0], [0, 1]],
      B: [[1, 0], [0, 1]],
    }
  ], []);

  const curPair = q7Pairs[q7PairIdx];

  const mul2 = (M: number[][], N: number[][]): number[][] => [
    [M[0][0]*N[0][0] + M[0][1]*N[1][0], M[0][0]*N[0][1] + M[0][1]*N[1][1]],
    [M[1][0]*N[0][0] + M[1][1]*N[1][0], M[1][0]*N[0][1] + M[1][1]*N[1][1]]
  ];

  const pA = curPair.A;
  const pB = curPair.B;
  const pA2 = mul2(pA, pA);
  const pB2 = mul2(pB, pB);
  const pAB = mul2(pA, pB);
  const pBA = mul2(pB, pA);

  const pSumLHS = [
    [pA2[0][0] + pB2[0][0], pA2[0][1] + pB2[0][1]],
    [pA2[1][0] + pB2[1][0], pA2[1][1] + pB2[1][1]],
  ];
  const pSumRHS = [
    [pA[0][0] + pB[0][0], pA[0][1] + pB[0][1]],
    [pA[1][0] + pB[1][0], pA[1][1] + pB[1][1]],
  ];

  return (
    <div className="w-full space-y-6">
      {/* ========================================================
          QUESTION 6: SOLVING POLYNOMIAL MATRIX EQUATION
         ======================================================== */}
      {activeTab === 'q6' && (
        <div className="space-y-5">
          {/* Top Mode Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-slate-600 uppercase tracking-wider">
                Lab Mode:
              </span>
              <div className="flex items-center bg-white p-1 rounded-xl border border-slate-200 shadow-2xs">
                <button
                  type="button"
                  onClick={() => setViewModeQ6('algebra')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    viewModeQ6 === 'algebra'
                      ? 'bg-[#0F172A] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Grid className="w-3.5 h-3.5 text-teal-400" />
                  <span>Component Matrix Algebra</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewModeQ6('geometry')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    viewModeQ6 === 'geometry'
                      ? 'bg-[#0F172A] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Compass className="w-3.5 h-3.5 text-teal-400" />
                  <span>3D Polynomial Vector Superposition</span>
                </button>
              </div>
            </div>

            <div className="text-xs font-mono text-slate-500 font-bold">
              A² − 5A + 4I − X = O ⟹ X = A² − 5A + 4I
            </div>
          </div>

          {/* VIEW 1: Component Matrix Algebra */}
          {viewModeQ6 === 'algebra' ? (
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-5 animate-in fade-in-50 duration-200">
              {/* Stepper bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <span className="text-xs font-bold text-slate-700 font-mono">
                  Algebraic Polynomial Components:
                </span>
                <div className="flex items-center gap-1.5 text-xs font-mono">
                  {['Base A', 'Term A²', 'Term -5A', 'Term 4I', 'Complete Sum X'].map((stName, idx) => (
                    <button
                      key={stName}
                      type="button"
                      onClick={() => setQ6Stage(idx)}
                      className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                        q6Stage === idx
                          ? 'bg-[#00A890] text-white font-bold shadow-xs'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {stName}
                    </button>
                  ))}
                </div>
              </div>

              {/* 4 Term Matrix Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {/* Term 1: A^2 */}
                <div className="p-4 rounded-xl border border-teal-500/40 bg-teal-500/5 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-teal-700 font-mono">
                    <span>Term 1: A²</span>
                    <span className="text-[10px] text-slate-500">A × A</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 p-2 bg-slate-900 rounded-xl text-center text-xs font-bold text-teal-300 font-mono">
                    {matA2.map((row, r) =>
                      row.map((val, c) => (
                        <div
                          key={`a2-${r}-${c}`}
                          onMouseEnter={() => setHoveredCell({ r, c })}
                          onMouseLeave={() => setHoveredCell(null)}
                          className={`py-1.5 rounded transition-colors cursor-pointer ${
                            hoveredCell?.r === r && hoveredCell?.c === c
                              ? 'bg-teal-500 text-white'
                              : 'bg-slate-800'
                          }`}
                        >
                          {val}
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Term 2: -5A */}
                <div className="p-4 rounded-xl border border-blue-500/40 bg-blue-500/5 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-blue-700 font-mono">
                    <span>Term 2: −5A</span>
                    <span className="text-[10px] text-slate-500">−5 × aᵢⱼ</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 p-2 bg-slate-900 rounded-xl text-center text-xs font-bold text-blue-300 font-mono">
                    {matMinus5A.map((row, r) =>
                      row.map((val, c) => (
                        <div
                          key={`m5a-${r}-${c}`}
                          onMouseEnter={() => setHoveredCell({ r, c })}
                          onMouseLeave={() => setHoveredCell(null)}
                          className={`py-1.5 rounded transition-colors cursor-pointer ${
                            hoveredCell?.r === r && hoveredCell?.c === c
                              ? 'bg-blue-500 text-white'
                              : 'bg-slate-800'
                          }`}
                        >
                          {val}
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Term 3: 4I */}
                <div className="p-4 rounded-xl border border-amber-500/40 bg-amber-500/5 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-amber-700 font-mono">
                    <span>Term 3: +4I₃</span>
                    <span className="text-[10px] text-slate-500">4 × diag(1,1,1)</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 p-2 bg-slate-900 rounded-xl text-center text-xs font-bold text-amber-300 font-mono">
                    {mat4I.map((row, r) =>
                      row.map((val, c) => (
                        <div
                          key={`4i-${r}-${c}`}
                          onMouseEnter={() => setHoveredCell({ r, c })}
                          onMouseLeave={() => setHoveredCell(null)}
                          className={`py-1.5 rounded transition-colors cursor-pointer ${
                            hoveredCell?.r === r && hoveredCell?.c === c
                              ? 'bg-amber-500 text-white'
                              : 'bg-slate-800'
                          }`}
                        >
                          {val}
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Result: X */}
                <div className="p-4 rounded-xl border-2 border-emerald-500 bg-emerald-50/50 space-y-2 shadow-xs">
                  <div className="flex items-center justify-between text-xs font-bold text-emerald-950 font-mono">
                    <span className="flex items-center gap-1">
                      Result: X
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    </span>
                    <span className="text-[10px] text-emerald-700">A² − 5A + 4I</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 p-2 bg-slate-900 rounded-xl text-center text-xs font-bold text-white font-mono">
                    {matX.map((row, r) =>
                      row.map((val, c) => (
                        <div
                          key={`x-${r}-${c}`}
                          onMouseEnter={() => setHoveredCell({ r, c })}
                          onMouseLeave={() => setHoveredCell(null)}
                          className={`py-1.5 rounded transition-colors cursor-pointer ${
                            hoveredCell?.r === r && hoveredCell?.c === c
                              ? 'bg-emerald-500 text-white ring-2 ring-emerald-300'
                              : 'bg-slate-800 text-emerald-300'
                          }`}
                        >
                          {val}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Cell breakdown callout */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 font-mono text-xs">
                <div className="flex items-center gap-2 font-bold text-slate-800 mb-1">
                  <Calculator className="w-4 h-4 text-teal-600" />
                  <span>
                    {hoveredCell
                      ? `Cell Inspector: Entry (${hoveredCell.r + 1}, ${hoveredCell.c + 1})`
                      : 'Hover over any cell above to inspect the exact entry-wise linear combination'}
                  </span>
                </div>
                {hoveredCell && (
                  <div className="flex flex-wrap items-center gap-2 pt-1 font-bold text-slate-700">
                    <span className="px-2 py-0.5 rounded bg-teal-100 text-teal-800">
                      A² = {matA2[hoveredCell.r][hoveredCell.c]}
                    </span>
                    <span>+</span>
                    <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                      (−5A) = {matMinus5A[hoveredCell.r][hoveredCell.c]}
                    </span>
                    <span>+</span>
                    <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                      (4I) = {mat4I[hoveredCell.r][hoveredCell.c]}
                    </span>
                    <span>=</span>
                    <span className="px-2.5 py-0.5 rounded bg-emerald-600 text-white shadow-xs">
                      X = {matX[hoveredCell.r][hoveredCell.c]}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* VIEW 2: 3D Polynomial Vector Superposition */
            <div className="space-y-4 animate-in fade-in-50 duration-200">
              {/* Term Selector */}
              <div className="flex flex-wrap items-center gap-2 p-2 bg-slate-100 rounded-2xl border border-slate-200 text-xs font-mono font-bold">
                <button
                  type="button"
                  onClick={() => setQ6GeomTerm('X')}
                  className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all ${
                    q6GeomTerm === 'X'
                      ? 'bg-[#00A890] text-white shadow-xs'
                      : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
                  }`}
                >
                  1. Result Operator X (Full Superposition)
                </button>
                <button
                  type="button"
                  onClick={() => setQ6GeomTerm('A2')}
                  className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all ${
                    q6GeomTerm === 'A2'
                      ? 'bg-teal-600 text-white shadow-xs'
                      : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
                  }`}
                >
                  2. Squared Operator A²
                </button>
                <button
                  type="button"
                  onClick={() => setQ6GeomTerm('minus5A')}
                  className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all ${
                    q6GeomTerm === 'minus5A'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
                  }`}
                >
                  3. Scaled Operator −5A
                </button>
                <button
                  type="button"
                  onClick={() => setQ6GeomTerm('compare')}
                  className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all ${
                    q6GeomTerm === 'compare'
                      ? 'bg-[#0F172A] text-white shadow-xs'
                      : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
                  }`}
                >
                  4. Overlay: A² (Cyan) vs X (Rose)
                </button>
              </div>

              {/* Full Width 3D Viewport */}
              <div className="w-full">
                {q6GeomTerm === 'X' && (
                  <Matrix3DSpaceViewer
                    matrixA={matX}
                    mode="single"
                    labelA="Result X = A² − 5A + 4I"
                    subtitle="3D Parallelepiped deformed by the polynomial solution matrix X"
                  />
                )}
                {q6GeomTerm === 'A2' && (
                  <Matrix3DSpaceViewer
                    matrixA={matA2}
                    mode="single"
                    labelA="Squared Term A²"
                    subtitle="3D Parallelepiped deformed by compounded quadratic operator A²"
                  />
                )}
                {q6GeomTerm === 'minus5A' && (
                  <Matrix3DSpaceViewer
                    matrixA={matMinus5A}
                    mode="single"
                    labelA="Linear Term −5A"
                    subtitle="3D Space deformed by scaled inverted operator −5A"
                  />
                )}
                {q6GeomTerm === 'compare' && (
                  <Matrix3DSpaceViewer
                    matrixA={matA2}
                    matrixB={matX}
                    mode="comparison"
                    labelA="Quadratic Term A²"
                    labelB="Combined Solution X"
                    subtitle="3D Comparison: Quadratic term A² (Cyan) versus final solution X (Rose)"
                  />
                )}
              </div>

              {/* 3 Physical Metric Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-2 font-mono text-xs">
                  <div className="border-b border-slate-100 pb-1.5 font-bold text-slate-700 uppercase">
                    Operator Superposition
                  </div>
                  <p className="text-[11px] text-slate-700 font-sans leading-relaxed">
                    Matrix equations act as linear superpositions of spatial operators. Solution X combines the quadratic warp of A², the flipped scaling of −5A, and the isotropic expansion 4I.
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-2 font-mono text-xs">
                  <div className="border-b border-slate-100 pb-1.5 font-bold text-slate-700 uppercase">
                    Column Vector Basis
                  </div>
                  <div className="space-y-1">
                    <div className="p-1 px-2 bg-red-50 text-red-950 rounded text-[11px] flex justify-between">
                      <span>x₁ (Col 1)</span>
                      <span className="font-bold">[-1, -1, -5]ᵀ</span>
                    </div>
                    <div className="p-1 px-2 bg-emerald-50 text-emerald-950 rounded text-[11px] flex justify-between">
                      <span>x₂ (Col 2)</span>
                      <span className="font-bold">[-1, -3, 4]ᵀ</span>
                    </div>
                    <div className="p-1 px-2 bg-blue-50 text-blue-950 rounded text-[11px] flex justify-between">
                      <span>x₃ (Col 3)</span>
                      <span className="font-bold">[-3, -10, 2]ᵀ</span>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-4 shadow-2xs space-y-2 text-teal-950 text-xs font-sans">
                  <div className="font-bold text-teal-800 flex items-center gap-1.5 font-mono text-[11px] border-b border-teal-200/60 pb-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
                    Exact Balance
                  </div>
                  <p className="text-[11px] leading-relaxed text-teal-900">
                    When X is subtracted from the polynomial A² − 5A + 4I, every vector in space is mapped to zero (the zero matrix O). Space collapses completely!
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================
          QUESTION 7: IDEMPOTENCY & PROJECTION PROOF
         ======================================================== */}
      {activeTab === 'q7' && (
        <div className="space-y-5">
          {/* Top Mode Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-slate-600 uppercase tracking-wider">
                Lab Mode:
              </span>
              <div className="flex items-center bg-white p-1 rounded-xl border border-slate-200 shadow-2xs">
                <button
                  type="button"
                  onClick={() => setViewModeQ7('proof')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    viewModeQ7 === 'proof'
                      ? 'bg-[#0F172A] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Grid className="w-3.5 h-3.5 text-teal-400" />
                  <span>Algebraic Idempotency Proof</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewModeQ7('geometry')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    viewModeQ7 === 'geometry'
                      ? 'bg-[#0F172A] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Compass className="w-3.5 h-3.5 text-teal-400" />
                  <span>Subspace Projection Geometry</span>
                </button>
              </div>
            </div>

            <div className="text-xs font-mono text-slate-500 font-bold">
              Given AB = B, BA = A ⟹ Prove A² + B² = A + B
            </div>
          </div>

          {/* VIEW 1: Algebraic Proof */}
          {viewModeQ7 === 'proof' ? (
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4 animate-in fade-in-50 duration-200 font-mono">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <span className="text-xs font-bold text-slate-700">
                  Step-by-Step Substitution Engine:
                </span>
                <div className="flex items-center gap-1.5 text-xs">
                  {['1. Idempotency of A (A²=A)', '2. Idempotency of B (B²=B)', '3. Combine Sum A²+B²=A+B'].map((stTitle, sIdx) => (
                    <button
                      key={stTitle}
                      type="button"
                      onClick={() => setProofStep(sIdx)}
                      className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                        proofStep === sIdx
                          ? 'bg-[#00A890] text-white font-bold shadow-xs'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {stTitle}
                    </button>
                  ))}
                </div>
              </div>

              {/* Step cards */}
              {proofStep === 0 && (
                <div className="p-4 rounded-xl bg-teal-50/70 border border-teal-200 space-y-2">
                  <div className="text-xs font-bold text-teal-900">
                    Step 1: Proving A² = A
                  </div>
                  <div className="text-xs text-slate-800 leading-relaxed space-y-1">
                    <div>Given: <code className="font-bold text-teal-800">BA = A</code> and <code className="font-bold text-teal-800">AB = B</code>.</div>
                    <div>Substitute BA in place of the second A:</div>
                    <div className="p-2 bg-white rounded-lg border border-teal-200 font-bold text-slate-900">
                      A² = A · A = A(BA)
                    </div>
                    <div>By Associativity of Matrix Multiplication:</div>
                    <div className="p-2 bg-white rounded-lg border border-teal-200 font-bold text-slate-900">
                      A(BA) = (AB)A
                    </div>
                    <div>Substitute AB = B:</div>
                    <div className="p-2 bg-emerald-600 text-white rounded-lg font-bold">
                      (AB)A = BA = A ⟹ A² = A! (A is idempotent)
                    </div>
                  </div>
                </div>
              )}

              {proofStep === 1 && (
                <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 space-y-2">
                  <div className="text-xs font-bold text-blue-900">
                    Step 2: Proving B² = B
                  </div>
                  <div className="text-xs text-slate-800 leading-relaxed space-y-1">
                    <div>Given: <code className="font-bold text-blue-800">AB = B</code> and <code className="font-bold text-blue-800">BA = A</code>.</div>
                    <div>Substitute AB in place of the second B:</div>
                    <div className="p-2 bg-white rounded-lg border border-blue-200 font-bold text-slate-900">
                      B² = B · B = B(AB)
                    </div>
                    <div>By Associativity:</div>
                    <div className="p-2 bg-white rounded-lg border border-blue-200 font-bold text-slate-900">
                      B(AB) = (BA)B
                    </div>
                    <div>Substitute BA = A:</div>
                    <div className="p-2 bg-blue-600 text-white rounded-lg font-bold">
                      (BA)B = AB = B ⟹ B² = B! (B is idempotent)
                    </div>
                  </div>
                </div>
              )}

              {proofStep === 2 && (
                <div className="p-4 rounded-xl bg-emerald-50 border-2 border-emerald-300 space-y-2">
                  <div className="text-xs font-bold text-emerald-950 flex items-center justify-between">
                    <span>Step 3: Summing the Idempotent Powers</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-200 text-emerald-900 font-bold text-[10px]">
                      Q.E.D.
                    </span>
                  </div>
                  <div className="text-xs text-slate-800 leading-relaxed space-y-1">
                    <div>From Step 1: <code className="font-bold text-emerald-800">A² = A</code></div>
                    <div>From Step 2: <code className="font-bold text-emerald-800">B² = B</code></div>
                    <div className="p-3 bg-white rounded-xl border border-emerald-300 text-center text-sm font-bold text-slate-900">
                      A² + B² = A + B
                    </div>
                    <p className="text-[11px] text-emerald-950 font-sans pt-1">
                      ✓ The algebraic identity is proven purely from associativity and the given reciprocal relations!
                    </p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* VIEW 2: Subspace Projection Geometry */
            <div className="space-y-4 animate-in fade-in-50 duration-200">
              {/* Controls bar */}
              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-white font-mono space-y-3">
                <div className="flex flex-wrap items-center justify-between text-xs border-b border-slate-800 pb-2.5 gap-2">
                  <span className="font-bold text-teal-400 flex items-center gap-1.5">
                    <Maximize2 className="w-4 h-4" />
                    Subspace Projection Ray-Caster: Why P² ≡ P Geometrically
                  </span>
                  <span className="text-xs text-slate-400">
                    Drag slider to test arbitrary point v = [cos θ, sin θ]
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-slate-400 shrink-0">Vector Angle θ:</span>
                  <input
                    type="range"
                    min={0}
                    max={6.28}
                    step={0.02}
                    value={q7VectorAngle}
                    onChange={(e) => setQ7VectorAngle(parseFloat(e.target.value))}
                    className="w-full accent-teal-400 cursor-pointer"
                  />
                  <span className="text-xs font-bold text-teal-300 w-12 text-right">
                    {(q7VectorAngle * 57.3).toFixed(0)}°
                  </span>
                </div>
              </div>

              {/* 2D Projection Canvas */}
              <div className="w-full h-[400px] sm:h-[440px] rounded-3xl bg-[#090D16] border border-slate-800 p-4 relative select-none overflow-hidden shadow-2xl flex items-center justify-center">
                {(() => {
                  const svgW = 760;
                  const svgH = 420;
                  const ox = 380;
                  const oy = 210;
                  const scale2D = 80;

                  // Arbitrary vector v
                  const vx = Math.cos(q7VectorAngle) * 1.5;
                  const vy = Math.sin(q7VectorAngle) * 1.5;

                  // Projection onto line y = 2x for A = [[1, 0], [2, 0]]
                  const avX = pA[0][0] * vx + pA[0][1] * vy;
                  const avY = pA[1][0] * vx + pA[1][1] * vy;

                  // Projection of A(v) under A (A^2 v)
                  const a2vX = pA2[0][0] * vx + pA2[0][1] * vy;
                  const a2vY = pA2[1][0] * vx + pA2[1][1] * vy;

                  // Projection onto line y = x for B = [[1, 0], [1, 0]]
                  const bvX = pB[0][0] * vx + pB[0][1] * vy;
                  const bvY = pB[1][0] * vx + pB[1][1] * vy;

                  // Sums
                  const sumLHS_X = pSumLHS[0][0] * vx + pSumLHS[0][1] * vy;
                  const sumLHS_Y = pSumLHS[1][0] * vx + pSumLHS[1][1] * vy;

                  return (
                    <svg data-simulation-preview viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-full">
                      <defs>
                        <marker id="arrow-v" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                          <path d="M 0 1 L 10 5 L 0 9 z" fill="#f8fafc" />
                        </marker>
                        <marker id="arrow-av" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                          <path d="M 0 1 L 10 5 L 0 9 z" fill="#2dd4bf" />
                        </marker>
                        <marker id="arrow-bv" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                          <path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b" />
                        </marker>
                        <marker id="arrow-sum" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                          <path d="M 0 1 L 10 5 L 0 9 z" fill="#a855f7" />
                        </marker>
                      </defs>

                      {/* Coordinate Axes */}
                      <line x1={0} y1={oy} x2={svgW} y2={oy} stroke="#334155" strokeWidth="1" />
                      <line x1={ox} y1={0} x2={ox} y2={svgH} stroke="#334155" strokeWidth="1" />

                      {/* Subspace Line A: y = 2x */}
                      <line
                        x1={ox - 120 * scale2D * 0.4}
                        y1={oy + 240 * scale2D * 0.4}
                        x2={ox + 120 * scale2D * 0.4}
                        y2={oy - 240 * scale2D * 0.4}
                        stroke="#0d9488"
                        strokeWidth="2"
                        strokeDasharray="4 4"
                      />
                      <text x={ox + 110} y={oy - 190} fill="#2dd4bf" fontSize="11" fontFamily="monospace" fontWeight="bold">
                        Subspace Line V_A (y = 2x)
                      </text>

                      {/* Subspace Line B: y = x */}
                      <line
                        x1={ox - 180 * scale2D * 0.4}
                        y1={oy + 180 * scale2D * 0.4}
                        x2={ox + 180 * scale2D * 0.4}
                        y2={oy - 180 * scale2D * 0.4}
                        stroke="#b45309"
                        strokeWidth="2"
                        strokeDasharray="4 4"
                      />
                      <text x={ox + 160} y={oy - 145} fill="#fbbf24" fontSize="11" fontFamily="monospace" fontWeight="bold">
                        Subspace Line V_B (y = x)
                      </text>

                      {/* Ray-cast dashed line from v to A(v) */}
                      <line
                        x1={ox + vx * scale2D}
                        y1={oy - vy * scale2D}
                        x2={ox + avX * scale2D}
                        y2={oy - avY * scale2D}
                        stroke="#2dd4bf"
                        strokeWidth="1.2"
                        strokeDasharray="3 3"
                        opacity="0.7"
                      />

                      {/* Ray-cast dashed line from v to B(v) */}
                      <line
                        x1={ox + vx * scale2D}
                        y1={oy - vy * scale2D}
                        x2={ox + bvX * scale2D}
                        y2={oy - bvY * scale2D}
                        stroke="#fbbf24"
                        strokeWidth="1.2"
                        strokeDasharray="3 3"
                        opacity="0.7"
                      />

                      {/* Original Vector v (White) */}
                      <line
                        x1={ox}
                        y1={oy}
                        x2={ox + vx * scale2D}
                        y2={oy - vy * scale2D}
                        stroke="#f8fafc"
                        strokeWidth="2.5"
                        markerEnd="url(#arrow-v)"
                      />
                      <text x={ox + vx * scale2D + 8} y={oy - vy * scale2D} fill="#f8fafc" fontSize="11" fontFamily="monospace" fontWeight="bold">
                        v (Arbitrary Vector)
                      </text>

                      {/* Projection A(v) ≡ A²(v) (Teal) */}
                      <line
                        x1={ox}
                        y1={oy}
                        x2={ox + avX * scale2D}
                        y2={oy - avY * scale2D}
                        stroke="#2dd4bf"
                        strokeWidth="3.5"
                        markerEnd="url(#arrow-av)"
                      />
                      <circle cx={ox + avX * scale2D} cy={oy - avY * scale2D} r="5" fill="#2dd4bf" />
                      <text x={ox + avX * scale2D + 10} y={oy - avY * scale2D - 4} fill="#2dd4bf" fontSize="11" fontFamily="monospace" fontWeight="bold">
                        A(v) ≡ A²(v) (Invariant!)
                      </text>

                      {/* Projection B(v) ≡ B²(v) (Amber) */}
                      <line
                        x1={ox}
                        y1={oy}
                        x2={ox + bvX * scale2D}
                        y2={oy - bvY * scale2D}
                        stroke="#f59e0b"
                        strokeWidth="3.5"
                        markerEnd="url(#arrow-bv)"
                      />
                      <circle cx={ox + bvX * scale2D} cy={oy - bvY * scale2D} r="5" fill="#f59e0b" />
                      <text x={ox + bvX * scale2D + 10} y={oy - bvY * scale2D + 14} fill="#fbbf24" fontSize="11" fontFamily="monospace" fontWeight="bold">
                        B(v) ≡ B²(v)
                      </text>

                      {/* Sum Vector (A² + B²)v ≡ (A + B)v (Purple) */}
                      <line
                        x1={ox}
                        y1={oy}
                        x2={ox + sumLHS_X * scale2D}
                        y2={oy - sumLHS_Y * scale2D}
                        stroke="#c084fc"
                        strokeWidth="3.5"
                        markerEnd="url(#arrow-sum)"
                      />
                      <text x={ox + sumLHS_X * scale2D + 8} y={oy - sumLHS_Y * scale2D} fill="#e9d5ff" fontSize="11" fontFamily="monospace" fontWeight="bold">
                        (A² + B²)v ≡ (A + B)v
                      </text>

                      <circle cx={ox} cy={oy} r="4" fill="#f8fafc" />
                    </svg>
                  );
                })()}

                {/* Overlaid Invariant Badge */}
                <div className="absolute bottom-3 left-3 bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-xl px-3 py-1.5 text-[11px] font-mono text-slate-300 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-teal-400 animate-pulse" />
                  <span>
                    Once vector v is projected onto subspace V_A, applying A a second time leaves it invariant: A²v ≡ Av!
                  </span>
                </div>
              </div>

              {/* 3 Metric cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-2">
                  <div className="border-b border-slate-100 pb-1.5 font-bold text-slate-700 uppercase">
                    Definition of Idempotency
                  </div>
                  <div className="text-sm font-bold text-teal-700">
                    P² = P ⟺ Projection
                  </div>
                  <p className="text-[11px] text-slate-500 font-sans leading-relaxed">
                    A projection operator maps all of space onto a subspace. Any point already on that subspace does not move when the operator is reapplied!
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-2">
                  <div className="border-b border-slate-100 pb-1.5 font-bold text-slate-700 uppercase">
                    Reciprocal Relations
                  </div>
                  <p className="text-[11px] text-slate-700 font-sans leading-relaxed">
                    Given AB = B and BA = A: A absorbs B on the right (leaving B intact), and B absorbs A on the right (leaving A intact). They act as mutual identity projections on each other's image!
                  </p>
                </div>

                <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-4 shadow-2xs space-y-2 text-teal-950 font-sans">
                  <div className="font-bold text-teal-800 flex items-center gap-1.5 font-mono text-[11px] border-b border-teal-200/60 pb-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
                    Exact Equality
                  </div>
                  <p className="text-[11px] leading-relaxed text-teal-900">
                    Because A² = A and B² = B, adding them yields A² + B² = A + B. The purple sum vector in the canvas matches identically!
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
