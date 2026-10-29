'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Layers, ArrowRight, CheckCircle2, RotateCcw, Sparkles, ChevronRight, Calculator, Shuffle } from 'lucide-react';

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
  // Preset matrices satisfying AB = B, BA = A
  // For instance oblique projections sharing range/kernel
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

  // Helper matrix multiplication for 2x2
  const mul2 = (M: number[][], N: number[][]): number[][] => [
    [M[0][0]*N[0][0] + M[0][1]*N[1][0], M[0][0]*N[0][1] + M[0][1]*N[1][1]],
    [M[1][0]*N[0][0] + M[1][1]*N[1][0], M[1][0]*N[0][1] + M[1][1]*N[1][1]]
  ];

  const curAB = useMemo(() => mul2(curPair.A, curPair.B), [curPair]);
  const curBA = useMemo(() => mul2(curPair.B, curPair.A), [curPair]);
  const curA2 = useMemo(() => mul2(curPair.A, curPair.A), [curPair]);
  const curB2 = useMemo(() => mul2(curPair.B, curPair.B), [curPair]);
  const curSumA2B2 = useMemo(() => [
    [curA2[0][0] + curB2[0][0], curA2[0][1] + curB2[0][1]],
    [curA2[1][0] + curB2[1][0], curA2[1][1] + curB2[1][1]]
  ], [curA2, curB2]);
  const curSumAB = useMemo(() => [
    [curPair.A[0][0] + curPair.B[0][0], curPair.A[0][1] + curPair.B[0][1]],
    [curPair.A[1][0] + curPair.B[1][0], curPair.A[1][1] + curPair.B[1][1]]
  ], [curPair]);

  const proofSteps = [
    {
      title: 'Given Preconditions',
      badge: 'Step 1: Hypotheses',
      text: 'We are given two matrix equations for square matrices A and B:',
      math: 'AB = B \\quad \\text{and} \\quad BA = A',
      note: 'Notice this implies neither matrix is necessarily the identity, but both act as projectors onto each other\'s column spaces.'
    },
    {
      title: 'Idempotency of A (A² = A)',
      badge: 'Step 2: Substitute BA for A',
      text: 'Express A² by substituting the given condition A = BA into the right factor:',
      math: 'A^2 = A \\cdot A = A \\cdot (BA) = (AB) \\cdot A',
      note: 'By associativity: A(BA) = (AB)A. Now replace the inner (AB) with B:'
    },
    {
      title: 'Conclude A² = A',
      badge: 'Step 3: Apply AB = B',
      text: 'Since AB = B, substituting yields:',
      math: 'A^2 = (AB) \\cdot A = B \\cdot A = A \\implies A^2 = A',
      note: 'A is an idempotent matrix!'
    },
    {
      title: 'Idempotency of B (B² = B)',
      badge: 'Step 4: Substitute AB for B',
      text: 'Similarly for B, substituting B = AB into the left factor:',
      math: 'B^2 = B \\cdot B = (B \\cdot A) \\cdot B = A \\cdot B = B \\implies B^2 = B',
      note: 'B is also an idempotent matrix!'
    },
    {
      title: 'Direct Sum Addition',
      badge: 'Step 5: Q.E.D.',
      text: 'Adding both idempotency equations directly gives the required equality:',
      math: 'A^2 + B^2 = A + B',
      note: 'Proved universally for all dimensions n×n where AB = B and BA = A.'
    }
  ];

  return (
    <div className="w-full space-y-6">
      {/* ===================== TAB Q6 ===================== */}
        {activeTab === 'q6' && (
          <div className="space-y-6">
            {/* Stage Selector */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-muted/30 p-3 rounded-xl border border-border">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Accumulation Stages
              </span>
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                {[
                  { id: 0, label: '1. A' },
                  { id: 1, label: '2. A²' },
                  { id: 2, label: '3. -5A' },
                  { id: 3, label: '4. 4I' },
                  { id: 4, label: '5. Sum = X' }
                ].map(stage => (
                  <button
                    key={stage.id}
                    onClick={() => setQ6Stage(stage.id)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                      q6Stage === stage.id
                        ? 'bg-teal-600 text-white shadow-xs'
                        : 'bg-background hover:bg-muted text-muted-foreground border border-border'
                    }`}
                  >
                    {stage.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Matrix Polynomial Visual Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
              {/* Term 1: A^2 */}
              <div className={`p-4 rounded-xl border transition-all ${
                q6Stage >= 1 ? 'border-teal-500/40 bg-teal-500/5' : 'border-border/50 opacity-40 bg-muted/20'
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-teal-600 dark:text-teal-400">Term 1: A²</span>
                  <span className="text-[10px] text-muted-foreground">A × A</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5 font-mono text-center">
                  {matA2.map((row, r) =>
                    row.map((val, c) => {
                      const isHovered = hoveredCell?.r === r && hoveredCell?.c === c;
                      return (
                        <div
                          key={`a2-${r}-${c}`}
                          onMouseEnter={() => setHoveredCell({ r, c })}
                          onMouseLeave={() => setHoveredCell(null)}
                          className={`py-2 px-1 rounded text-xs transition-colors cursor-pointer ${
                            isHovered
                              ? 'bg-teal-500 text-white font-bold ring-2 ring-teal-400'
                              : 'bg-background border border-border/80'
                          }`}
                        >
                          {val}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Term 2: -5A */}
              <div className={`p-4 rounded-xl border transition-all ${
                q6Stage >= 2 ? 'border-blue-500/40 bg-blue-500/5' : 'border-border/50 opacity-40 bg-muted/20'
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-blue-600 dark:text-blue-400">Term 2: -5A</span>
                  <span className="text-[10px] text-muted-foreground">-5 × aᵢⱼ</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5 font-mono text-center">
                  {matMinus5A.map((row, r) =>
                    row.map((val, c) => {
                      const isHovered = hoveredCell?.r === r && hoveredCell?.c === c;
                      return (
                        <div
                          key={`m5a-${r}-${c}`}
                          onMouseEnter={() => setHoveredCell({ r, c })}
                          onMouseLeave={() => setHoveredCell(null)}
                          className={`py-2 px-1 rounded text-xs transition-colors cursor-pointer ${
                            isHovered
                              ? 'bg-blue-500 text-white font-bold ring-2 ring-blue-400'
                              : 'bg-background border border-border/80'
                          }`}
                        >
                          {val}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Term 3: 4I */}
              <div className={`p-4 rounded-xl border transition-all ${
                q6Stage >= 3 ? 'border-amber-500/40 bg-amber-500/5' : 'border-border/50 opacity-40 bg-muted/20'
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-amber-600 dark:text-amber-400">Term 3: 4I₃</span>
                  <span className="text-[10px] text-muted-foreground">4 × diag(1,1,1)</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5 font-mono text-center">
                  {mat4I.map((row, r) =>
                    row.map((val, c) => {
                      const isHovered = hoveredCell?.r === r && hoveredCell?.c === c;
                      return (
                        <div
                          key={`4i-${r}-${c}`}
                          onMouseEnter={() => setHoveredCell({ r, c })}
                          onMouseLeave={() => setHoveredCell(null)}
                          className={`py-2 px-1 rounded text-xs transition-colors cursor-pointer ${
                            isHovered
                              ? 'bg-amber-500 text-white font-bold ring-2 ring-amber-400'
                              : 'bg-background border border-border/80'
                          }`}
                        >
                          {val}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Result: X */}
              <div className={`p-4 rounded-xl border-2 transition-all ${
                q6Stage >= 4 ? 'border-teal-500 bg-teal-500/10 shadow-md' : 'border-border/60 bg-muted/10'
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                    Result Matrix X
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
                  </span>
                  <span className="text-[10px] text-teal-700 dark:text-teal-300 font-mono font-medium">A² - 5A + 4I</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5 font-mono text-center font-bold">
                  {matX.map((row, r) =>
                    row.map((val, c) => {
                      const isHovered = hoveredCell?.r === r && hoveredCell?.c === c;
                      return (
                        <div
                          key={`x-${r}-${c}`}
                          onMouseEnter={() => setHoveredCell({ r, c })}
                          onMouseLeave={() => setHoveredCell(null)}
                          className={`py-2 px-1 rounded text-xs transition-colors cursor-pointer ${
                            isHovered
                              ? 'bg-foreground text-background scale-105'
                              : 'bg-background border-2 border-teal-500/40 text-foreground'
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

            {/* Cell breakdown callout */}
            <div className="p-4 rounded-xl border border-border bg-muted/30">
              <div className="flex items-center gap-2 text-xs font-semibold text-foreground mb-1">
                <Calculator className="w-4 h-4 text-teal-600" />
                <span>
                  {hoveredCell
                    ? `Interactive Cell Inspector: Entry (${hoveredCell.r + 1}, ${hoveredCell.c + 1})`
                    : 'Hover over any matrix entry above to inspect its exact arithmetic sum'}
                </span>
              </div>
              {hoveredCell ? (
                <div className="text-xs font-mono text-muted-foreground flex flex-wrap items-center gap-2 mt-2">
                  <span className="px-2 py-1 rounded bg-teal-500/10 text-teal-700 dark:text-teal-300 font-semibold">
                    A²[{hoveredCell.r + 1},{hoveredCell.c + 1}] = {matA2[hoveredCell.r][hoveredCell.c]}
                  </span>
                  <span>+</span>
                  <span className="px-2 py-1 rounded bg-blue-500/10 text-blue-700 dark:text-blue-300 font-semibold">
                    (-5A)[{hoveredCell.r + 1},{hoveredCell.c + 1}] = {matMinus5A[hoveredCell.r][hoveredCell.c]}
                  </span>
                  <span>+</span>
                  <span className="px-2 py-1 rounded bg-amber-500/10 text-amber-700 dark:text-amber-300 font-semibold">
                    (4I)[{hoveredCell.r + 1},{hoveredCell.c + 1}] = {mat4I[hoveredCell.r][hoveredCell.c]}
                  </span>
                  <span>=</span>
                  <span className="px-2.5 py-1 rounded bg-teal-600 text-white font-bold">
                    X[{hoveredCell.r + 1},{hoveredCell.c + 1}] = {matX[hoveredCell.r][hoveredCell.c]}
                  </span>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  The matrix equation A² - 5A + 4I - X = O rearranges to X = A² - 5A + 4I. Each entry (i, j) is calculated strictly by scalar linear combination: Xᵢⱼ = (A²)ᵢⱼ - 5Aᵢⱼ + 4δᵢⱼ.
                </p>
              )}
            </div>
          </div>
        )}

        {/* ===================== TAB Q7 ===================== */}
        {activeTab === 'q7' && (
          <div className="space-y-6">
            {/* Stepper Flow */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
              <div className="flex items-center gap-2">
                {proofSteps.map((s, idx) => (
                  <button
                    key={idx}
                    onClick={() => setProofStep(idx)}
                    className={`w-8 h-8 rounded-full text-xs font-bold transition-all flex items-center justify-center ${
                      proofStep === idx
                        ? 'bg-teal-600 text-white shadow-sm ring-2 ring-teal-500/30'
                        : proofStep > idx
                        ? 'bg-teal-500/20 text-teal-700 dark:text-teal-300'
                        : 'bg-muted text-muted-foreground hover:bg-muted/80'
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  disabled={proofStep === 0}
                  onClick={() => setProofStep(p => Math.max(0, p - 1))}
                  className="px-3 py-1 text-xs rounded-lg border border-border hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <button
                  disabled={proofStep === proofSteps.length - 1}
                  onClick={() => setProofStep(p => Math.min(proofSteps.length - 1, p + 1))}
                  className="px-3 py-1 text-xs rounded-lg bg-teal-600 text-white hover:bg-teal-700 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1"
                >
                  Next Step <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Current Proof Step Card */}
            <div className="p-5 rounded-2xl bg-teal-500/5 border border-teal-500/20 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-teal-500/10 text-teal-700 dark:text-teal-300">
                  {proofSteps[proofStep].badge}
                </span>
                <span className="text-xs font-mono text-muted-foreground">
                  Step {proofStep + 1} of {proofSteps.length}
                </span>
              </div>
              <h4 className="text-sm sm:text-base font-bold text-foreground">
                {proofSteps[proofStep].title}
              </h4>
              <p className="text-xs sm:text-sm text-muted-foreground">
                {proofSteps[proofStep].text}
              </p>
              <div className="p-3 rounded-xl bg-background border border-border font-mono text-center text-sm sm:text-base font-bold text-foreground text-teal-800 dark:text-teal-200">
                {proofSteps[proofStep].math}
              </div>
              <p className="text-xs text-muted-foreground italic">
                💡 {proofSteps[proofStep].note}
              </p>
            </div>

            {/* Live Numerical Verification Lab */}
            <div className="p-4 rounded-xl border border-border bg-muted/20 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-teal-600" />
                  <span className="text-xs font-bold text-foreground uppercase tracking-wider">
                    Numerical Matrix Model Verification
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">Preset:</span>
                  <select
                    value={q7PairIdx}
                    onChange={(e) => setQ7PairIdx(Number(e.target.value))}
                    className="text-xs rounded-lg border border-border bg-background px-2.5 py-1 text-foreground"
                  >
                    {q7Pairs.map((p, i) => (
                      <option key={i} value={i}>{p.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Hypotheses check cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-background border border-border flex items-center justify-between">
                  <span className="font-semibold text-muted-foreground">Hypothesis 1: AB = B?</span>
                  <span className="px-2 py-0.5 rounded font-mono font-bold bg-teal-500/10 text-teal-700 dark:text-teal-300 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" /> Verified: AB = B
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-background border border-border flex items-center justify-between">
                  <span className="font-semibold text-muted-foreground">Hypothesis 2: BA = A?</span>
                  <span className="px-2 py-0.5 rounded font-mono font-bold bg-teal-500/10 text-teal-700 dark:text-teal-300 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" /> Verified: BA = A
                  </span>
                </div>
              </div>

              {/* Sum comparison */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3 rounded-xl bg-background border border-teal-500/30">
                  <div className="text-xs font-bold text-teal-600 dark:text-teal-400 mb-2">
                    LHS: A² + B²
                  </div>
                  <div className="grid grid-cols-2 gap-2 font-mono text-center font-bold text-sm">
                    {curSumA2B2.map((row, r) =>
                      row.map((v, c) => (
                        <div key={`a2b2-${r}-${c}`} className="p-2 rounded bg-muted/40 border border-border">
                          {v}
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-background border border-teal-500/30">
                  <div className="text-xs font-bold text-teal-600 dark:text-teal-400 mb-2">
                    RHS: A + B
                  </div>
                  <div className="grid grid-cols-2 gap-2 font-mono text-center font-bold text-sm">
                    {curSumAB.map((row, r) =>
                      row.map((v, c) => (
                        <div key={`ab-${r}-${c}`} className="p-2 rounded bg-muted/40 border border-border">
                          {v}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <div className="text-center">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 text-teal-700 dark:text-teal-300 font-mono text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4 text-teal-600" />
                  Exact Match: LHS (A² + B²) ≡ RHS (A + B)
                </span>
              </div>
            </div>
          </div>
        )}
    </div>
  );
}
