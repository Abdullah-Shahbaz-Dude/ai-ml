"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { renderLatexToHtml } from "@/lib/katexHelper";
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Play,
  Pause,
  RotateCcw,
  Equal,
  Split,
  Eye,
  Sliders,
  Box,
  Compass,
  Grid,
  RotateCw,
  Layers,
} from "lucide-react";
import Matrix3DSpaceViewer from "@/app/academy/components/Matrix3DSpaceViewer";

export type MatrixMultPreset = "q1-i" | "q1-ii" | "q3-i" | "q3-ii";

interface MatrixMultiplicationLabSimProps {
  initialPreset?: MatrixMultPreset;
  preset?: MatrixMultPreset;
  allowSwitching?: boolean;
}


export default function MatrixMultiplicationLabSim({
  initialPreset,
  preset: presetProp,
  allowSwitching = true,
}: MatrixMultiplicationLabSimProps) {
  const effectiveInitialPreset = presetProp ?? initialPreset ?? "q1-i";
  const [preset, setPreset] = useState<MatrixMultPreset>(effectiveInitialPreset);

  useEffect(() => {
    if (presetProp) {
      setPreset(presetProp);
    }
  }, [presetProp]);

  // Mode: 'arithmetic' (Kronecker Delta Scanner & Triple Matrix Arena) vs 'geometry' (3D Space Transformation)
  const [viewMode, setViewMode] = useState<"arithmetic" | "geometry">("arithmetic");
  const [viewModeQ3, setViewModeQ3] = useState<"arithmetic" | "geometry">("arithmetic");
  const [q3GeomT, setQ3GeomT] = useState<number>(1);
  const [q3GeomMode, setQ3GeomMode] = useState<"route1" | "route2" | "compare">("compare");

  // --- Q1 ARITHMETIC STATE ---
  const [q1Row, setQ1Row] = useState<number>(1);
  const [q1Col, setQ1Col] = useState<number>(1);
  const [isScanning, setIsScanning] = useState<boolean>(false);

  // Sample matrix A entries
  const [matrixA, setMatrixA] = useState<number[][]>([
    [2, -1, 4],
    [0, 3, -2],
    [5, 1, 6],
  ]);

  const handleCellAdjustA = (r: number, c: number, delta: number) => {
    setMatrixA((prev) =>
      prev.map((row, ri) =>
        row.map((val, ci) => (ri === r && ci === c ? Math.round((val + delta) * 10) / 10 : val))
      )
    );
  };

  const handleResetA = () => {
    setMatrixA([
      [2, -1, 4],
      [0, 3, -2],
      [5, 1, 6],
    ]);
  };

  // --- 3D SPATIAL GEOMETRY STATE ---
  const [tProgress, setTProgress] = useState<number>(1); // 0 = standard basis / unit cube, 1 = transformed by A
  const [isPlaying3D, setIsPlaying3D] = useState<boolean>(false);
  const [applyIdentityPulse, setApplyIdentityPulse] = useState<boolean>(false);

  // Q3 Dual-Path toggle: 0 = Path 1 ((AB)C or A(B+C)), 1 = Path 2 (A(BC) or AB + AC), 2 = Side-by-Side
  const [q3ActiveStep, setQ3ActiveStep] = useState<number>(0);

  // Auto-scanner for Q1
  const runAutoScan = () => {
    setIsScanning(true);
    let step = 0;
    const interval = setInterval(() => {
      const r = Math.floor(step / 3) + 1;
      const c = (step % 3) + 1;
      setQ1Row(r);
      setQ1Col(c);
      step++;
      if (step >= 9) {
        clearInterval(interval);
        setIsScanning(false);
      }
    }, 450);
  };

  // 3D Play / Pause animation loop
  useEffect(() => {
    if (!isPlaying3D) return;
    const startTime = performance.now();
    const startT = tProgress >= 1 ? 0 : tProgress;
    const duration = 2500;

    let animId: number;
    const tick = (now: number) => {
      const elapsed = now - startTime;
      const p = Math.min(1, startT + elapsed / duration);
      setTProgress(p);
      if (p < 1) {
        animId = requestAnimationFrame(tick);
      } else {
        setIsPlaying3D(false);
      }
    };
    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [isPlaying3D]);

  // Identity Matrix I3 constant
  const I3 = useMemo(
    () => [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ],
    []
  );

  // Q1 Result Matrix
  const q1Result = useMemo(() => {
    const res = [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ];
    if (preset === "q1-i") {
      // I3 * A = A
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          let sum = 0;
          for (let k = 0; k < 3; k++) sum += I3[r][k] * matrixA[k][c];
          res[r][c] = sum;
        }
      }
    } else {
      // A * I3 = A
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          let sum = 0;
          for (let k = 0; k < 3; k++) sum += matrixA[r][k] * I3[k][c];
          res[r][c] = sum;
        }
      }
    }
    return res;
  }, [preset, matrixA, I3]);

  // Determinant of Matrix A (Volume scaling factor)
  const detA = useMemo(() => {
    return (
      matrixA[0][0] * (matrixA[1][1] * matrixA[2][2] - matrixA[1][2] * matrixA[2][1]) -
      matrixA[0][1] * (matrixA[1][0] * matrixA[2][2] - matrixA[1][2] * matrixA[2][0]) +
      matrixA[0][2] * (matrixA[1][0] * matrixA[2][1] - matrixA[1][1] * matrixA[2][0])
    );
  }, [matrixA]);


  return (
    <div className="w-full space-y-6">
      {/* Q1: IDENTITY MATRIX LAB */}
      {preset.startsWith("q1") && (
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
                  onClick={() => setViewMode("arithmetic")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    viewMode === "arithmetic"
                      ? "bg-[#0F172A] text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Grid className="w-3.5 h-3.5 text-teal-400" />
                  <span>Matrix Arithmetic View</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("geometry")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    viewMode === "geometry"
                      ? "bg-[#0F172A] text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Box className="w-3.5 h-3.5 text-teal-400" />
                  <span>3D Spatial Geometry View</span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setMatrixA([
                    [Math.floor(Math.random() * 7) - 3, Math.floor(Math.random() * 7) - 3, Math.floor(Math.random() * 7) - 3],
                    [Math.floor(Math.random() * 7) - 3, Math.floor(Math.random() * 7) - 3, Math.floor(Math.random() * 7) - 3],
                    [Math.floor(Math.random() * 7) - 3, Math.floor(Math.random() * 7) - 3, Math.floor(Math.random() * 7) - 3],
                  ]);
                }}
                className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-mono font-bold cursor-pointer transition-all shadow-2xs flex items-center gap-1"
              >
                <RotateCw className="w-3 h-3 text-slate-500" />
                Randomize A
              </button>
            </div>
          </div>

          {/* ==================== VIEW 1: ARITHMETIC SCANNER ==================== */}
          {viewMode === "arithmetic" && (
            <div className="space-y-5 animate-in fade-in-50 duration-200">
              {/* Controls Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-gradient-to-r from-teal-50/70 via-slate-50 to-blue-50/70 border border-slate-200">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono font-bold text-slate-600 uppercase tracking-wider">
                    Target Scanner:
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3].map((r) => (
                      <button
                        key={`row-${r}`}
                        type="button"
                        onClick={() => setQ1Row(r)}
                        className={`px-2.5 py-1 text-xs font-mono font-bold rounded-lg border cursor-pointer transition-all ${
                          q1Row === r
                            ? "bg-[#00A890] text-white border-teal-300 shadow-xs"
                            : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        Row {r}
                      </button>
                    ))}
                    <span className="text-slate-400 font-mono text-xs">×</span>
                    {[1, 2, 3].map((c) => (
                      <button
                        key={`col-${c}`}
                        type="button"
                        onClick={() => setQ1Col(c)}
                        className={`px-2.5 py-1 text-xs font-mono font-bold rounded-lg border cursor-pointer transition-all ${
                          q1Col === c
                            ? "bg-amber-500 text-white border-amber-300 shadow-xs"
                            : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        Col {c}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={runAutoScan}
                  disabled={isScanning}
                  className="px-3.5 py-1.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-mono font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Play className="w-3.5 h-3.5 fill-teal-400 text-teal-400" />
                  <span>{isScanning ? "Scanning Matrix..." : "Autoplay 9 Elements"}</span>
                </button>
              </div>

              {/* Triple Matrix Arena (EQUAL 3-WAY SIZING: md:col-span-3 : 1 : 3 : 1 : 3) */}
              <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-center">
                {/* Matrix 1 */}
                <div className="md:col-span-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="font-bold text-slate-700">
                      {preset === "q1-i" ? "Identity Matrix (I₃)" : "Arbitrary Matrix (A)"}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-teal-50 text-[#00A890] text-[10px] font-bold">
                      Row {q1Row}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 p-3 bg-slate-900 rounded-xl text-center font-mono text-sm">
                    {(preset === "q1-i" ? I3 : matrixA).map((row, rIdx) =>
                      row.map((val, cIdx) => {
                        const isSelectedRow = rIdx === q1Row - 1;
                        return (
                          <div
                            key={`m1-${rIdx}-${cIdx}`}
                            className={`py-2 rounded-lg font-bold transition-all ${
                              isSelectedRow
                                ? "bg-[#00A890] text-white shadow-sm ring-2 ring-teal-300"
                                : "bg-slate-800/80 text-slate-300"
                            }`}
                          >
                            {val}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Operator Symbol × */}
                <div className="md:col-span-1 flex justify-center text-center font-black text-xl text-slate-400 font-mono">
                  <span className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 shadow-2xs">
                    ×
                  </span>
                </div>

                {/* Matrix 2 */}
                <div className="md:col-span-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="font-bold text-slate-700">
                      {preset === "q1-i" ? "Arbitrary Matrix (A)" : "Identity Matrix (I₃)"}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 text-[10px] font-bold">
                      Col {q1Col}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 p-3 bg-slate-900 rounded-xl text-center font-mono text-sm">
                    {(preset === "q1-i" ? matrixA : I3).map((row, rIdx) =>
                      row.map((val, cIdx) => {
                        const isSelectedCol = cIdx === q1Col - 1;
                        return (
                          <div
                            key={`m2-${rIdx}-${cIdx}`}
                            className={`py-2 rounded-lg font-bold transition-all ${
                              isSelectedCol
                                ? "bg-amber-500 text-white shadow-sm ring-2 ring-amber-300"
                                : "bg-slate-800/80 text-slate-300"
                            }`}
                          >
                            {val}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Operator Symbol = */}
                <div className="md:col-span-1 flex justify-center text-center font-black text-xl text-slate-400 font-mono">
                  <span className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 shadow-2xs">
                    =
                  </span>
                </div>

                {/* Result Matrix (EQUAL WIDTH & SPACING TO MATRICES 1 & 2) */}
                <div className="md:col-span-3 rounded-2xl border-2 border-emerald-400 bg-emerald-50/30 p-4 shadow-2xs space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="font-bold text-emerald-950 flex items-center gap-1.5">
                      Product ({preset === "q1-i" ? "I₃A" : "AI₃"})
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    </span>
                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                      Exact Match A
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 p-3 bg-slate-900 rounded-xl text-center font-mono text-sm">
                    {q1Result.map((row, rIdx) =>
                      row.map((val, cIdx) => {
                        const isTarget = rIdx === q1Row - 1 && cIdx === q1Col - 1;
                        return (
                          <div
                            key={`m3-${rIdx}-${cIdx}`}
                            className={`py-2 rounded-lg font-bold transition-all ${
                              isTarget
                                ? "bg-emerald-400 text-slate-950 ring-2 ring-white scale-105 shadow-md"
                                : "bg-slate-800 text-slate-200"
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

              {/* Kronecker Delta Dot-Product Exploder Banner */}
              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-white font-mono space-y-2.5">
                <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-2">
                  <span className="text-teal-400 font-bold flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-teal-400" />
                    Row-by-Column Kronecker Delta Dot Product: ({q1Row}, {q1Col})
                  </span>
                  <span className="text-slate-400 text-[11px]">
                    Formula: (I₃A)_{`{${q1Row}${q1Col}}`} = ∑ δ_{`{${q1Row}k}`} a_{`{k${q1Col}}`}
                  </span>
                </div>

                <div className="text-xs sm:text-sm text-slate-300 flex flex-wrap items-center gap-2">
                  <span>Cell ({q1Row}, {q1Col}) = </span>
                  {[0, 1, 2].map((k) => {
                    const deltaVal = preset === "q1-i" ? I3[q1Row - 1][k] : matrixA[q1Row - 1][k];
                    const aVal = preset === "q1-i" ? matrixA[k][q1Col - 1] : I3[k][q1Col - 1];
                    const isNonZero = preset === "q1-i" ? deltaVal === 1 : aVal === 1;
                    return (
                      <React.Fragment key={`calc-${k}`}>
                        <span
                          className={`px-2 py-0.5 rounded ${
                            isNonZero
                              ? "bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 font-bold"
                              : "bg-slate-800 text-slate-400"
                          }`}
                        >
                          ({deltaVal} × {aVal})
                        </span>
                        {k < 2 && <span>+</span>}
                      </React.Fragment>
                    );
                  })}
                  <span>=</span>
                  <span className="text-emerald-400 font-black text-base">
                    {q1Result[q1Row - 1][q1Col - 1]}
                  </span>
                </div>

                <div className="text-[11px] text-slate-400 pt-1">
                  ✓ <strong>Mathematical Invariant:</strong> The Kronecker delta δ_ik is zero everywhere except when k = i. Hence, exactly one non-zero product survives, reproducing entry <strong>a_{`{${q1Row}${q1Col}}`} = {q1Result[q1Row - 1][q1Col - 1]}</strong> identically!
                </div>
              </div>
            </div>
          )}

          {/* ==================== VIEW 2: 3D SPATIAL GEOMETRY ==================== */}
          {viewMode === "geometry" && (
            <div className="space-y-4 animate-in fade-in-50 duration-200">
              {/* 3D Timeline & Operator Control Bar */}
              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-white space-y-3 font-mono">
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs border-b border-slate-800 pb-2.5">
                  <div className="flex items-center gap-2 text-teal-400 font-bold">
                    <Compass className="w-4 h-4 text-teal-400" />
                    <span>3D Space Deformation: Standard Basis → Transformed Space</span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-400">
                    <span>Interactive 3D WebGL (Orbit, Pan & Zoom)</span>
                  </div>
                </div>

                {/* Timeline slider and Play button */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                  <div className="sm:col-span-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsPlaying3D(!isPlaying3D)}
                      className="px-3 py-1.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      {isPlaying3D ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                      <span>{isPlaying3D ? "Pause" : "Morph Space"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTProgress(tProgress === 1 ? 0 : 1)}
                      className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs cursor-pointer"
                    >
                      {tProgress === 1 ? "t = 0 (I₃)" : "t = 1 (A)"}
                    </button>
                  </div>

                  <div className="sm:col-span-6 flex items-center gap-3">
                    <span className="text-[11px] text-slate-400 shrink-0">Interpolation t:</span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={tProgress}
                      onChange={(e) => {
                        setIsPlaying3D(false);
                        setTProgress(parseFloat(e.target.value));
                      }}
                      className="w-full accent-teal-400 cursor-pointer"
                    />
                    <span className="text-xs font-bold text-teal-300 w-10 text-right">
                      {(tProgress * 100).toFixed(0)}%
                    </span>
                  </div>

                  <div className="sm:col-span-3 flex items-center justify-end gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setApplyIdentityPulse(true);
                        setTimeout(() => setApplyIdentityPulse(false), 1200);
                      }}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                        applyIdentityPulse
                          ? "bg-emerald-500 text-white border-emerald-400 ring-2 ring-emerald-300"
                          : "bg-slate-800 text-emerald-400 border-emerald-500/40 hover:bg-slate-700"
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Apply Operator I₃</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Interactive Matrix Controller & Dynamic Volume Card */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
                <div className="md:col-span-7 p-5 rounded-3xl bg-slate-50 border border-slate-200 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700">
                      Interactive Transform Matrix A (3×3):
                    </span>
                    <button
                      type="button"
                      onClick={handleResetA}
                      className="text-xs font-mono text-teal-600 hover:text-teal-700 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset A</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 font-mono text-center max-w-sm mx-auto py-1">
                    {matrixA.map((row, r) =>
                      row.map((val, c) => (
                        <div
                          key={`${r}-${c}`}
                          className="relative group p-2.5 sm:p-3 rounded-2xl border-2 border-slate-200 bg-white transition-all text-sm font-bold shadow-2xs flex flex-col items-center justify-center hover:border-teal-400"
                        >
                          <div className="text-lg sm:text-xl font-bold text-[#0F172A] py-0.5">{val}</div>
                          <div className="flex items-center justify-center gap-1.5 mt-1">
                            <button
                              type="button"
                              onClick={() => handleCellAdjustA(r, c, -1)}
                              className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center text-xs font-bold cursor-pointer transition-all active:scale-95 shadow-2xs"
                            >
                              -
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCellAdjustA(r, c, 1)}
                              className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center text-xs font-bold cursor-pointer transition-all active:scale-95 shadow-2xs"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="p-3 rounded-2xl bg-white border border-slate-200 text-xs font-mono text-slate-600 flex items-center justify-between">
                    <span>Parallelepiped Volume det(A):</span>
                    <span className="font-bold text-teal-600 text-base">{detA}</span>
                  </div>
                </div>

                <div className="md:col-span-5 flex flex-col justify-between p-5 rounded-3xl bg-slate-900 border border-slate-800 text-white space-y-4">
                  <div className="space-y-2">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-teal-400 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" />
                      <span>Vector Basis Transformation</span>
                    </span>
                    <p className="text-xs text-slate-300 leading-relaxed font-sans">
                      Column 1 defines vector <strong className="text-teal-300">a₁</strong>, column 2 defines <strong className="text-amber-300">a₂</strong>, and column 3 defines <strong className="text-indigo-300">a₃</strong>. Use the buttons or drag directly on the canvas to rotate or inspect in Flat Plan view.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700 text-xs font-mono flex items-center justify-between">
                    <span className="text-slate-300">Operator Effect:</span>
                    <span className="font-bold text-teal-300">I₃ · A = A</span>
                  </div>
                </div>
              </div>

              {/* Full Width 3D / 2D Canvas */}
              <div className="w-full shadow-lg rounded-3xl overflow-hidden">
                <Matrix3DSpaceViewer
                  matrixA={matrixA}
                  tProgress={tProgress}
                  applyIdentityPulse={applyIdentityPulse}
                />
              </div>

              {/* Physical Interpretation Metrics - Responsive 3 Columns Below Canvas */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* 1. Volume Scaling (Determinant) */}
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-2 font-mono text-xs">
                  <div className="border-b border-slate-100 pb-1.5 flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-teal-600" />
                      Physical Volume Scaling
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-teal-100 text-teal-800 font-bold font-sans">
                      {detA === 0 ? "Singular (0-Volume)" : `${Math.abs(detA)}× Unit Volume`}
                    </span>
                  </div>
                  <div className="text-xl font-bold text-slate-900 pt-0.5">
                    det(A) = {detA}
                  </div>
                  <p className="text-[11px] text-slate-500 font-sans leading-relaxed">
                    Volume of the transformed parallelepiped = |det(A)| × unit cube volume.
                  </p>
                </div>

                {/* 2. Basis Vector Landings */}
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-2 font-mono text-xs">
                  <div className="border-b border-slate-100 pb-1.5">
                    <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                      Transformed Column Basis
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <div className="p-1.5 px-2.5 rounded-lg bg-red-50 border border-red-200 text-red-950 text-[11px] flex items-center justify-between">
                      <span className="font-semibold text-red-800">î = [1, 0, 0]ᵀ</span>
                      <span className="font-bold">[{matrixA[0][0]}, {matrixA[1][0]}, {matrixA[2][0]}]ᵀ</span>
                    </div>
                    <div className="p-1.5 px-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-950 text-[11px] flex items-center justify-between">
                      <span className="font-semibold text-emerald-800">ĵ = [0, 1, 0]ᵀ</span>
                      <span className="font-bold">[{matrixA[0][1]}, {matrixA[1][1]}, {matrixA[2][1]}]ᵀ</span>
                    </div>
                    <div className="p-1.5 px-2.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-950 text-[11px] flex items-center justify-between">
                      <span className="font-semibold text-blue-800">k̂ = [0, 0, 1]ᵀ</span>
                      <span className="font-bold">[{matrixA[0][2]}, {matrixA[1][2]}, {matrixA[2][2]}]ᵀ</span>
                    </div>
                  </div>
                </div>

                {/* 3. Core Geometric Insight */}
                <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-4 shadow-2xs space-y-2 text-teal-950 text-xs font-sans">
                  <div className="font-bold text-teal-800 flex items-center gap-1.5 font-mono text-[11px] border-b border-teal-200/60 pb-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
                    Why I₃ A = A Physically
                  </div>
                  <p className="text-[11px] leading-relaxed text-teal-900">
                    Matrix <strong>A</strong> deforms 3D space into the parallelepiped. The identity operator <strong>I₃</strong> induces <strong>zero rotation, zero shear, and zero scaling</strong>. Applying I₃ leaves the deformed space invariant!
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Q3: COMPLEX MATRIX ASSOCIATIVITY & DISTRIBUTIVITY LAB */}
      {preset.startsWith("q3") && (
        <div className="space-y-5 animate-in fade-in-50 duration-200">
          {/* Top Lab Mode Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-slate-600 uppercase tracking-wider">
                Lab Mode:
              </span>
              <div className="flex items-center bg-white p-1 rounded-xl border border-slate-200 shadow-2xs">
                <button
                  type="button"
                  onClick={() => setViewModeQ3("arithmetic")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    viewModeQ3 === "arithmetic"
                      ? "bg-[#0F172A] text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Grid className="w-3.5 h-3.5 text-teal-400" />
                  <span>Matrix Arithmetic View</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewModeQ3("geometry")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    viewModeQ3 === "geometry"
                      ? "bg-[#0F172A] text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Compass className="w-3.5 h-3.5 text-teal-400" />
                  <span>Sequential Transformation Geometry</span>
                </button>
              </div>
            </div>

            <div className="text-xs font-mono text-slate-500 font-bold">
              {preset === "q3-i" ? "Associativity: (AB)C = A(BC)" : "Distributivity: A(B + C) = AB + AC"}
            </div>
          </div>

          {/* VIEW 1: Matrix Arithmetic View */}
          {viewModeQ3 === "arithmetic" ? (
            <div className="space-y-5 animate-in fade-in-50 duration-200">
              {/* Path Mode Selector */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-gradient-to-r from-blue-50/70 via-slate-50 to-teal-50/70 border border-slate-200">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-slate-600 uppercase tracking-wider">
                    Verification Path:
                  </span>
                  <div className="flex items-center gap-1.5 font-mono text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setQ3ActiveStep(0)}
                      className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all ${
                        q3ActiveStep === 0
                          ? "bg-[#0F172A] text-white shadow-xs"
                          : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      Step 1: Path {preset === "q3-i" ? "(AB)C" : "A(B + C)"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setQ3ActiveStep(1)}
                      className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all ${
                        q3ActiveStep === 1
                          ? "bg-[#0F172A] text-white shadow-xs"
                          : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      Step 2: Path {preset === "q3-i" ? "A(BC)" : "AB + AC"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setQ3ActiveStep(2)}
                      className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all ${
                        q3ActiveStep === 2
                          ? "bg-[#00A890] text-white shadow-xs"
                          : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      Step 3: Dual Equivalence Match
                    </button>
                  </div>
                </div>

                <div className="text-xs font-mono font-bold text-teal-700 bg-teal-50 border border-teal-200 px-3 py-1 rounded-xl">
                  Complex Unit: i² = −1
                </div>
              </div>

              {/* Q3 Content */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
                {preset === "q3-i" ? (
                  <>
                    {q3ActiveStep === 0 && (
                      <div className="space-y-4 font-mono">
                        <div className="text-xs font-bold text-slate-700">
                          Path 1 Evaluation: First AB, then (AB) × C
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                            <div className="text-xs font-bold text-teal-700">1. Product AB</div>
                            <div className="grid grid-cols-2 gap-2 p-3 bg-slate-900 rounded-xl text-center text-xs font-bold text-teal-300">
                              <div className="py-2 bg-slate-800 rounded">−5</div>
                              <div className="py-2 bg-slate-800 rounded">i</div>
                              <div className="py-2 bg-slate-800 rounded">2 − i</div>
                              <div className="py-2 bg-slate-800 rounded">1 − i</div>
                            </div>
                          </div>
                          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                            <div className="text-xs font-bold text-blue-700">2. (AB) × C Result</div>
                            <div className="grid grid-cols-2 gap-2 p-3 bg-slate-900 rounded-xl text-center text-xs font-bold text-blue-300">
                              <div className="py-2 bg-slate-800 rounded">1 − 10i</div>
                              <div className="py-2 bg-slate-800 rounded">−1 − 10i</div>
                              <div className="py-2 bg-slate-800 rounded">1 + 3i</div>
                              <div className="py-2 bg-slate-800 rounded">3 + 5i</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {q3ActiveStep === 1 && (
                      <div className="space-y-4 font-mono">
                        <div className="text-xs font-bold text-slate-700">
                          Path 2 Evaluation: First BC, then A × (BC)
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                            <div className="text-xs font-bold text-amber-700">1. Product BC</div>
                            <div className="grid grid-cols-2 gap-2 p-3 bg-slate-900 rounded-xl text-center text-xs font-bold text-amber-300">
                              <div className="py-2 bg-slate-800 rounded">2 − i</div>
                              <div className="py-2 bg-slate-800 rounded">3 + i</div>
                              <div className="py-2 bg-slate-800 rounded">−5 − i</div>
                              <div className="py-2 bg-slate-800 rounded">−3 + 5i</div>
                            </div>
                          </div>
                          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                            <div className="text-xs font-bold text-blue-700">2. A × (BC) Result</div>
                            <div className="grid grid-cols-2 gap-2 p-3 bg-slate-900 rounded-xl text-center text-xs font-bold text-blue-300">
                              <div className="py-2 bg-slate-800 rounded">1 − 10i</div>
                              <div className="py-2 bg-slate-800 rounded">−1 − 10i</div>
                              <div className="py-2 bg-slate-800 rounded">1 + 3i</div>
                              <div className="py-2 bg-slate-800 rounded">3 + 5i</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {q3ActiveStep === 2 && (
                      <div className="space-y-4 font-mono">
                        <div className="text-xs font-bold text-slate-700">
                          Dual Path Comparison: (AB)C ≡ A(BC)
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="p-4 rounded-xl bg-teal-50 border border-teal-200 space-y-2">
                            <div className="text-xs font-bold text-teal-800">LHS: (AB)C</div>
                            <div className="grid grid-cols-2 gap-2 p-2 bg-slate-900 rounded-xl text-center text-xs font-bold text-teal-300">
                              <div className="py-2 bg-slate-800 rounded">1 − 10i</div>
                              <div className="py-2 bg-slate-800 rounded">−1 − 10i</div>
                              <div className="py-2 bg-slate-800 rounded">1 + 3i</div>
                              <div className="py-2 bg-slate-800 rounded">3 + 5i</div>
                            </div>
                          </div>
                          <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 space-y-2">
                            <div className="text-xs font-bold text-blue-800">RHS: A(BC)</div>
                            <div className="grid grid-cols-2 gap-2 p-2 bg-slate-900 rounded-xl text-center text-xs font-bold text-blue-300">
                              <div className="py-2 bg-slate-800 rounded">1 − 10i</div>
                              <div className="py-2 bg-slate-800 rounded">−1 − 10i</div>
                              <div className="py-2 bg-slate-800 rounded">1 + 3i</div>
                              <div className="py-2 bg-slate-800 rounded">3 + 5i</div>
                            </div>
                          </div>
                        </div>
                        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-xs text-emerald-950 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span><strong>Associative Law Verified:</strong> (AB)C = A(BC) identically!</span>
                          </div>
                          <span className="font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">Verified</span>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    {q3ActiveStep === 0 && (
                      <div className="space-y-4 font-mono">
                        <div className="text-xs font-bold text-slate-700">
                          Path 1 Evaluation: First (B + C), then A × (B + C)
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                            <div className="text-xs font-bold text-teal-700">1. Matrix Sum B + C</div>
                            <div className="grid grid-cols-2 gap-2 p-2 bg-slate-900 rounded-xl text-center text-xs font-bold text-teal-300">
                              <div className="py-2 bg-slate-800 rounded">i</div>
                              <div className="py-2 bg-slate-800 rounded">1 + 2i</div>
                              <div className="py-2 bg-slate-800 rounded">i</div>
                              <div className="py-2 bg-slate-800 rounded">1 + i</div>
                            </div>
                          </div>
                          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                            <div className="text-xs font-bold text-blue-700">2. A × (B + C) Result</div>
                            <div className="grid grid-cols-2 gap-2 p-2 bg-slate-900 rounded-xl text-center text-xs font-bold text-blue-300">
                              <div className="py-2 bg-slate-800 rounded">−1</div>
                              <div className="py-2 bg-slate-800 rounded">−2 + i</div>
                              <div className="py-2 bg-slate-800 rounded">2</div>
                              <div className="py-2 bg-slate-800 rounded">2 + 2i</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {q3ActiveStep === 1 && (
                      <div className="space-y-4 font-mono">
                        <div className="text-xs font-bold text-slate-700">
                          Path 2 Evaluation: Compute AB and AC, then add AB + AC
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                            <div className="text-xs font-bold text-teal-700">1. AB</div>
                            <div className="grid grid-cols-2 gap-1.5 p-2 bg-slate-900 rounded-xl text-center text-xs font-bold text-teal-300">
                              <div className="py-1.5 bg-slate-800 rounded">−5</div>
                              <div className="py-1.5 bg-slate-800 rounded">i</div>
                              <div className="py-1.5 bg-slate-800 rounded">2 − i</div>
                              <div className="py-1.5 bg-slate-800 rounded">1 − i</div>
                            </div>
                          </div>
                          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                            <div className="text-xs font-bold text-amber-700">2. AC</div>
                            <div className="grid grid-cols-2 gap-1.5 p-2 bg-slate-900 rounded-xl text-center text-xs font-bold text-amber-300">
                              <div className="py-1.5 bg-slate-800 rounded">4</div>
                              <div className="py-1.5 bg-slate-800 rounded">−2</div>
                              <div className="py-1.5 bg-slate-800 rounded">i</div>
                              <div className="py-1.5 bg-slate-800 rounded">1 + 3i</div>
                            </div>
                          </div>
                          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                            <div className="text-xs font-bold text-blue-700">3. Sum AB + AC</div>
                            <div className="grid grid-cols-2 gap-1.5 p-2 bg-slate-900 rounded-xl text-center text-xs font-bold text-blue-300">
                              <div className="py-1.5 bg-slate-800 rounded">−1</div>
                              <div className="py-1.5 bg-slate-800 rounded">−2 + i</div>
                              <div className="py-1.5 bg-slate-800 rounded">2</div>
                              <div className="py-1.5 bg-slate-800 rounded">2 + 2i</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {q3ActiveStep === 2 && (
                      <div className="space-y-4 font-mono">
                        <div className="text-xs font-bold text-slate-700">
                          Dual Path Comparison: A(B + C) ≡ AB + AC
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="p-4 rounded-xl bg-teal-50 border border-teal-200 space-y-2">
                            <div className="text-xs font-bold text-teal-800">LHS: A(B + C)</div>
                            <div className="grid grid-cols-2 gap-2 p-2 bg-slate-900 rounded-xl text-center text-xs font-bold text-teal-300">
                              <div className="py-2 bg-slate-800 rounded">−1</div>
                              <div className="py-2 bg-slate-800 rounded">−2 + i</div>
                              <div className="py-2 bg-slate-800 rounded">2</div>
                              <div className="py-2 bg-slate-800 rounded">2 + 2i</div>
                            </div>
                          </div>
                          <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 space-y-2">
                            <div className="text-xs font-bold text-blue-800">RHS: AB + AC</div>
                            <div className="grid grid-cols-2 gap-2 p-2 bg-slate-900 rounded-xl text-center text-xs font-bold text-blue-300">
                              <div className="py-2 bg-slate-800 rounded">−1</div>
                              <div className="py-2 bg-slate-800 rounded">−2 + i</div>
                              <div className="py-2 bg-slate-800 rounded">2</div>
                              <div className="py-2 bg-slate-800 rounded">2 + 2i</div>
                            </div>
                          </div>
                        </div>
                        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-xs text-emerald-950 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span><strong>Distributive Law Verified:</strong> A(B + C) = AB + AC identically!</span>
                          </div>
                          <span className="font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">Verified</span>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          ) : (
            /* VIEW 2: Sequential Transformation Geometry View */
            <div className="space-y-4 animate-in fade-in-50 duration-200">
              {/* Controls bar */}
              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-white font-mono space-y-3">
                <div className="flex flex-wrap items-center justify-between text-xs border-b border-slate-800 pb-2.5 gap-2">
                  <div className="flex items-center gap-2 text-teal-400 font-bold">
                    <Compass className="w-4 h-4" />
                    <span>
                      {preset === "q3-i"
                        ? "Pipeline Invariance: First apply C then (AB)  ≡  First apply (BC) then A"
                        : "Linear Superposition: A × (B + C)  ≡  (A × B) + (A × C)"}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setQ3GeomMode("route1")}
                      className={`px-2.5 py-1 rounded-lg cursor-pointer transition-all ${
                        q3GeomMode === "route1" ? "bg-teal-500 text-slate-950 font-bold" : "bg-slate-800 text-slate-300"
                      }`}
                    >
                      {preset === "q3-i" ? "Route 1: (AB)C" : "LHS: A(B+C)"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setQ3GeomMode("route2")}
                      className={`px-2.5 py-1 rounded-lg cursor-pointer transition-all ${
                        q3GeomMode === "route2" ? "bg-amber-500 text-slate-950 font-bold" : "bg-slate-800 text-slate-300"
                      }`}
                    >
                      {preset === "q3-i" ? "Route 2: A(BC)" : "RHS: AB + AC"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setQ3GeomMode("compare")}
                      className={`px-2.5 py-1 rounded-lg cursor-pointer transition-all ${
                        q3GeomMode === "compare" ? "bg-[#00A890] text-white font-bold" : "bg-slate-800 text-slate-300"
                      }`}
                    >
                      Superimposed Match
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
                    value={q3GeomT}
                    onChange={(e) => setQ3GeomT(parseFloat(e.target.value))}
                    className="w-full accent-teal-400 cursor-pointer"
                  />
                  <span className="text-xs font-bold text-teal-300 w-10 text-right">
                    {(q3GeomT * 100).toFixed(0)}%
                  </span>
                </div>
              </div>

              {/* 2D Interactive Transformation Canvas */}
              <div className="w-full h-[400px] sm:h-[440px] rounded-3xl bg-[#090D16] border border-slate-800 p-4 relative select-none overflow-hidden shadow-2xl flex items-center justify-center">
                {(() => {
                  const svgW = 760;
                  const svgH = 420;
                  const ox = 380;
                  const oy = 210;
                  const scale2D = 35;

                  // Target 2x2 mappings for real components / representation
                  // Route 1 final coordinates:
                  const r1e1 = [
                    1 * (1 - q3GeomT) + (1) * q3GeomT,
                    0 * (1 - q3GeomT) + (-10) * q3GeomT * 0.25,
                  ];
                  const r1e2 = [
                    0 * (1 - q3GeomT) + (1) * q3GeomT,
                    1 * (1 - q3GeomT) + (3) * q3GeomT * 0.25,
                  ];

                  // Route 2 final coordinates (identical when t=1):
                  const r2e1 = [
                    1 * (1 - q3GeomT) + (1) * q3GeomT,
                    0 * (1 - q3GeomT) + (-10) * q3GeomT * 0.25,
                  ];
                  const r2e2 = [
                    0 * (1 - q3GeomT) + (1) * q3GeomT,
                    1 * (1 - q3GeomT) + (3) * q3GeomT * 0.25,
                  ];

                  // Parallelogram corners
                  const p0 = [ox, oy];
                  const p1A = [ox + r1e1[0] * scale2D * 2, oy - r1e1[1] * scale2D * 2];
                  const p2A = [ox + (r1e1[0] + r1e2[0]) * scale2D * 2, oy - (r1e1[1] + r1e2[1]) * scale2D * 2];
                  const p3A = [ox + r1e2[0] * scale2D * 2, oy - r1e2[1] * scale2D * 2];

                  const p1B = [ox + r2e1[0] * scale2D * 2, oy - r2e1[1] * scale2D * 2];
                  const p2B = [ox + (r2e1[0] + r2e2[0]) * scale2D * 2, oy - (r2e1[1] + r2e2[1]) * scale2D * 2];
                  const p3B = [ox + r2e2[0] * scale2D * 2, oy - r2e2[1] * scale2D * 2];

                  return (
                    <svg data-simulation-preview viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-full">
                      <defs>
                        <marker id="arrow-q3-e1" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                          <path d="M 0 1 L 10 5 L 0 9 z" fill="#2dd4bf" />
                        </marker>
                        <marker id="arrow-q3-e2" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                          <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8" />
                        </marker>
                        <marker id="arrow-q3-rose" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                          <path d="M 0 1 L 10 5 L 0 9 z" fill="#f43f5e" />
                        </marker>
                      </defs>

                      {/* Coordinate Grid lines */}
                      {[-200, -150, -100, -50, 0, 50, 100, 150, 200].map((step) => (
                        <React.Fragment key={step}>
                          <line x1={ox + step} y1={0} x2={ox + step} y2={svgH} stroke="#1e293b" strokeWidth="0.8" opacity="0.6" />
                          <line x1={0} y1={oy + step} x2={svgW} y2={oy + step} stroke="#1e293b" strokeWidth="0.8" opacity="0.6" />
                        </React.Fragment>
                      ))}

                      {/* Main Axes */}
                      <line x1={0} y1={oy} x2={svgW} y2={oy} stroke="#475569" strokeWidth="1.5" />
                      <line x1={ox} y1={0} x2={ox} y2={svgH} stroke="#475569" strokeWidth="1.5" />

                      {/* Reference Unit Square (Ghost) */}
                      {q3GeomT > 0.05 && (
                        <polygon
                          points={`${ox},${oy} ${ox + scale2D * 2},${oy} ${ox + scale2D * 2},${oy - scale2D * 2} ${ox},${oy - scale2D * 2}`}
                          fill="none"
                          stroke="#64748b"
                          strokeWidth="1.2"
                          strokeDasharray="3 3"
                          opacity="0.4"
                        />
                      )}

                      {/* Route 1 Parallelogram (Cyan) */}
                      {(q3GeomMode === "route1" || q3GeomMode === "compare") && (
                        <polygon
                          points={`${p0[0]},${p0[1]} ${p1A[0]},${p1A[1]} ${p2A[0]},${p2A[1]} ${p3A[0]},${p3A[1]}`}
                          fill="#00a890"
                          fillOpacity={q3GeomMode === "compare" ? "0.35" : "0.5"}
                          stroke="#2dd4bf"
                          strokeWidth="2.5"
                        />
                      )}

                      {/* Route 2 Parallelogram (Rose/Amber) */}
                      {(q3GeomMode === "route2" || q3GeomMode === "compare") && (
                        <polygon
                          points={`${p0[0]},${p0[1]} ${p1B[0]},${p1B[1]} ${p2B[0]},${p2B[1]} ${p3B[0]},${p3B[1]}`}
                          fill={q3GeomMode === "compare" ? "rgba(244, 63, 94, 0.25)" : "#f43f5e"}
                          fillOpacity={q3GeomMode === "compare" ? "0.25" : "0.5"}
                          stroke="#fb7185"
                          strokeWidth="2.5"
                          strokeDasharray={q3GeomMode === "compare" ? "4 3" : undefined}
                        />
                      )}

                      {/* Basis Vectors e1 and e2 */}
                      <line x1={p0[0]} y1={p0[1]} x2={p1A[0]} y2={p1A[1]} stroke="#2dd4bf" strokeWidth="3" markerEnd="url(#arrow-q3-e1)" />
                      <line x1={p0[0]} y1={p0[1]} x2={p3A[0]} y2={p3A[1]} stroke="#38bdf8" strokeWidth="3" markerEnd="url(#arrow-q3-e2)" />

                      <text x={p1A[0] + 8} y={p1A[1]} fill="#2dd4bf" fontSize="12" fontFamily="monospace" fontWeight="bold">
                        T(e₁)
                      </text>
                      <text x={p3A[0] + 8} y={p3A[1] - 4} fill="#38bdf8" fontSize="12" fontFamily="monospace" fontWeight="bold">
                        T(e₂)
                      </text>

                      {/* Center Origin Dot */}
                      <circle cx={ox} cy={oy} r="4" fill="#f8fafc" />
                    </svg>
                  );
                })()}

                {/* Overlaid Invariant Badge */}
                <div className="absolute bottom-3 left-3 bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-xl px-3 py-1.5 text-[11px] font-mono text-slate-300 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
                  <span>
                    {preset === "q3-i"
                      ? "Spatial Invariant: Sequential composition order is identical — (AB)C and A(BC) arrive at identical warped coordinates!"
                      : "Linear Superposition: A(B + C) deforms space to exactly the vector sum of (AB) + (AC)!"}
                  </span>
                </div>
              </div>

              {/* Physical Insight 3-Column Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-2 font-mono text-xs">
                  <div className="border-b border-slate-100 pb-1.5 font-bold text-slate-700 uppercase">
                    Associativity Law
                  </div>
                  <div className="text-sm font-bold text-teal-700">
                    {preset === "q3-i" ? "(AB)C ≡ A(BC)" : "A(B + C) ≡ AB + AC"}
                  </div>
                  <p className="text-[11px] text-slate-500 font-sans leading-relaxed">
                    Matrix multiplication corresponds to linear function composition. Grouping does not change the mapping: f ∘ (g ∘ h) = (f ∘ g) ∘ h.
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-2 font-mono text-xs">
                  <div className="border-b border-slate-100 pb-1.5 font-bold text-slate-700 uppercase">
                    Geometric Invariance
                  </div>
                  <p className="text-[11px] text-slate-700 font-sans leading-relaxed">
                    Notice how both Route 1 (Cyan) and Route 2 (Rose) warp the initial Cartesian square into the identical output parallelogram.
                  </p>
                </div>

                <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-4 shadow-2xs space-y-2 text-teal-950 text-xs font-sans">
                  <div className="font-bold text-teal-800 flex items-center gap-1.5 font-mono text-[11px] border-b border-teal-200/60 pb-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
                    Key Principle
                  </div>
                  <p className="text-[11px] leading-relaxed text-teal-900">
                    Order cannot be flipped (AB ≠ BA), but parentheses can be regrouped freely. Associativity is a fundamental geometric symmetry of matrix spaces!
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

