"use client";

import React, { useState, useMemo } from "react";
import Matrix3DSpaceViewer from "./Matrix3DSpaceViewer";
import {
  Layers,
  Box,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  TrendingUp,
  Activity,
  Target,
  Maximize2,
} from "lucide-react";

export type MatrixRootPreset =
  | "q5-i"
  | "q5-ii"
  | "q5-iii"
  | "q8-i"
  | "q8-ii"
  | "all";

interface MatrixDeterminantRootLabSimProps {
  preset?: MatrixRootPreset;
}

export default function MatrixDeterminantRootLabSim({
  preset = "q5-i",
}: MatrixDeterminantRootLabSimProps) {
  const isQ8 = preset === "q8-i" || preset === "q8-ii";

  // Selected sub-part
  const [activePartKey, setActivePartKey] = useState<string>(preset);

  // Cell overrides for interactive matrix manipulation
  const [customOverrides, setCustomOverrides] = useState<Record<string, number>>({});

  // Variable parameter state
  // Q5: parameter x
  const [valX, setValX] = useState<number>(() => {
    if (preset === "q5-i") return 0.5;
    if (preset === "q5-ii") return 2;
    if (preset === "q5-iii") return 2;
    return 0;
  });

  // Q8: parameter lambda
  const [valLambda, setValLambda] = useState<number>(() => {
    if (preset === "q8-i") return 0.5;
    if (preset === "q8-ii") return -4;
    return 0;
  });

  // View mode
  const [viewMode, setViewMode] = useState<"graph-and-matrix" | "3d-volume">("graph-and-matrix");

  // Determine current active subpart details
  const isPartQ8 = activePartKey.startsWith("q8");

  // Q5 Matrix definitions as function of x
  const q5Details = useMemo(() => {
    if (activePartKey === "q5-i") {
      const x = valX;
      const matrix = [
        [2, 1, x],
        [-1, -4, -3],
        [x, 1, 0],
      ];
      // Delta = 4x^2 - 4x + 6, Target = 5
      const det = 4 * x * x - 4 * x + 6;
      const target = 5;
      const roots = [0.5];
      const polyStr = "Δ(x) = 4x² - 4x + 6";
      const eqStr = "4x² - 4x + 6 = 5  ⇒  (2x - 1)² = 0";
      return { matrix, det, target, roots, polyStr, eqStr, range: [-2, 3], step: 0.1 };
    } else if (activePartKey === "q5-ii") {
      const x = valX;
      const matrix = [
        [1, x - 1, 3],
        [-1, x + 1, 2],
        [2, -3, x],
      ];
      // Delta = 2x^2 - 2x + 5, Target = 9
      const det = 2 * x * x - 2 * x + 5;
      const target = 9;
      const roots = [-1, 2];
      const polyStr = "Δ(x) = 2x² - 2x + 5";
      const eqStr = "2x² - 2x + 5 = 9  ⇒  (x - 2)(x + 1) = 0";
      return { matrix, det, target, roots, polyStr, eqStr, range: [-3, 4], step: 0.1 };
    } else {
      // q5-iii
      const x = valX;
      const matrix = [
        [1, 1, 1],
        [2, x, 2],
        [3, 6, x],
      ];
      // Delta = x^2 - 5x + 6, Target = 0
      const det = x * x - 5 * x + 6;
      const target = 0;
      const roots = [2, 3];
      const polyStr = "Δ(x) = x² - 5x + 6";
      const eqStr = "x² - 5x + 6 = 0  ⇒  (x - 2)(x - 3) = 0";
      return { matrix, det, target, roots, polyStr, eqStr, range: [0, 5], step: 0.1 };
    }
  }, [activePartKey, valX]);

  // Q8 Matrix definitions as function of lambda
  const q8Details = useMemo(() => {
    if (activePartKey === "q8-ii") {
      const l = valLambda;
      const matrix = [
        [-2, 4, 5],
        [1, -2, 1],
        [2, l, 0],
      ];
      // |B| = 7λ + 28, Target = 0
      const det = 7 * l + 28;
      const target = 0;
      const roots = [-4];
      const polyStr = "|B(λ)| = 7λ + 28";
      const eqStr = "7λ + 28 = 0  ⇒  λ = -4";
      return { matrix, det, target, roots, polyStr, eqStr, range: [-8, 2], step: 0.5 };
    } else {
      // q8-i
      const l = valLambda;
      const matrix = [
        [4, 2, 3],
        [7, l, 6],
        [2, 3, 1],
      ];
      // |A| = 1 - 2λ, Target = 0
      const det = 1 - 2 * l;
      const target = 0;
      const roots = [0.5];
      const polyStr = "|A(λ)| = 1 - 2λ";
      const eqStr = "1 - 2λ = 0  ⇒  λ = 1/2";
      return { matrix, det, target, roots, polyStr, eqStr, range: [-2, 3], step: 0.25 };
    }
  }, [activePartKey, valLambda]);

  const currentDetails = isPartQ8 ? q8Details : q5Details;
  const currentParam = isPartQ8 ? valLambda : valX;
  const setParam = isPartQ8 ? setValLambda : setValX;
  const paramLabel = isPartQ8 ? "λ" : "x";

  // Check if cell corresponds to variable parameter in current sub-part
  const isVariableCell = (r: number, c: number) => {
    if (activePartKey === "q5-i") return (r === 0 && c === 2) || (r === 2 && c === 0);
    if (activePartKey === "q5-ii") return (r === 0 && c === 1) || (r === 1 && c === 1) || (r === 2 && c === 2);
    if (activePartKey === "q5-iii") return (r === 1 && c === 1) || (r === 2 && c === 2);
    if (activePartKey === "q8-i") return r === 1 && c === 1;
    if (activePartKey === "q8-ii") return r === 2 && c === 1;
    return false;
  };

  const hasCustomOverrides = Object.keys(customOverrides).length > 0;

  // Real-time effective matrix reflecting either textbook parameter or student cell edits
  const effectiveMatrix = useMemo(() => {
    return currentDetails.matrix.map((row, r) =>
      row.map((val, c) => {
        const key = `${r}-${c}`;
        return customOverrides[key] !== undefined ? customOverrides[key] : val;
      })
    );
  }, [currentDetails.matrix, customOverrides]);

  // Real-time determinant calculation
  const effectiveDet = useMemo(() => {
    if (!hasCustomOverrides) return currentDetails.det;
    const m = effectiveMatrix;
    return (
      m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
      m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
      m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
    );
  }, [hasCustomOverrides, currentDetails.det, effectiveMatrix]);

  const handleCellAdjust = (r: number, c: number, delta: number) => {
    const isVar = isVariableCell(r, c);
    if (isVar && !hasCustomOverrides) {
      setParam((prev) => Math.round((prev + delta) * 10) / 10);
      return;
    }
    const key = `${r}-${c}`;
    const curr = effectiveMatrix[r][c];
    setCustomOverrides((prev) => ({
      ...prev,
      [key]: Math.round((curr + delta) * 10) / 10,
    }));
  };

  const handleResetOverrides = () => {
    setCustomOverrides({});
  };

  // Check if current state satisfies target (within small epsilon)
  const isAtRoot = Math.abs(effectiveDet - currentDetails.target) < 0.05;

  // SVG Graph Coordinate Generation
  const graphPoints = useMemo(() => {
    const [minX, maxX] = currentDetails.range;
    const samples = 40;
    const pts: { x: number; y: number }[] = [];

    let minY = Infinity;
    let maxY = -Infinity;

    for (let i = 0; i <= samples; i++) {
      const xVal = minX + (i / samples) * (maxX - minX);
      let yVal = 0;
      if (!isPartQ8) {
        if (activePartKey === "q5-i") yVal = 4 * xVal * xVal - 4 * xVal + 6;
        else if (activePartKey === "q5-ii") yVal = 2 * xVal * xVal - 2 * xVal + 5;
        else yVal = xVal * xVal - 5 * xVal + 6;
      } else {
        if (activePartKey === "q8-ii") yVal = 7 * xVal + 28;
        else yVal = 1 - 2 * xVal;
      }
      pts.push({ x: xVal, y: yVal });
      if (yVal < minY) minY = yVal;
      if (yVal > maxY) maxY = yVal;
    }

    // Include target in Y range
    const target = currentDetails.target;
    minY = Math.min(minY, target - 2);
    maxY = Math.max(maxY, target + 4);

    // Padding
    const rangeY = maxY - minY || 1;
    const rangeX = maxX - minX || 1;

    // SVG width: 440, height: 180
    const svgW = 440;
    const svgH = 180;
    const pad = 24;

    const toSvg = (x: number, y: number) => ({
      sx: pad + ((x - minX) / rangeX) * (svgW - 2 * pad),
      sy: svgH - pad - ((y - minY) / rangeY) * (svgH - 2 * pad),
    });

    const pathData = pts
      .map((p, idx) => {
        const { sx, sy } = toSvg(p.x, p.y);
        return `${idx === 0 ? "M" : "L"} ${sx.toFixed(1)} ${sy.toFixed(1)}`;
      })
      .join(" ");

    const targetYCoord = toSvg(0, target).sy;
    const currentPoint = toSvg(currentParam, currentDetails.det);
    const rootPoints = currentDetails.roots.map((r) => toSvg(r, target));

    return {
      pathData,
      targetYCoord,
      currentPoint,
      rootPoints,
      svgW,
      svgH,
      minX,
      maxX,
      minY,
      maxY,
    };
  }, [currentDetails, currentParam, activePartKey, isPartQ8]);

  const renderInteractiveMatrixGrid = (compact = false) => (
    <div className={`p-4 sm:p-5 rounded-3xl bg-slate-50 border border-slate-200 ${compact ? "space-y-2.5" : "space-y-3"}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700">
            Matrix Values ({paramLabel} = {currentParam}):
          </span>
          {hasCustomOverrides ? (
            <span className="px-2 py-0.5 rounded-lg bg-amber-100 text-amber-800 text-[11px] font-mono font-bold">
              Custom Values Active
            </span>
          ) : isAtRoot ? (
            <span className="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 text-[11px] font-mono font-bold flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              Target Reached
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-lg bg-slate-200 text-slate-700 text-[11px] font-mono">
              Off Target by {(effectiveDet - currentDetails.target).toFixed(2)}
            </span>
          )}
        </div>
        {hasCustomOverrides && (
          <button
            type="button"
            onClick={handleResetOverrides}
            className="text-[11px] font-mono text-teal-600 hover:text-teal-700 font-bold flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Matrix</span>
          </button>
        )}
      </div>

      {/* 3x3 Interactive Table */}
      <div className="grid grid-cols-3 gap-2.5 font-mono text-center max-w-sm mx-auto py-1">
        {effectiveMatrix.map((row, r) =>
          row.map((val, c) => {
            const isVar = isVariableCell(r, c);
            const isCustom = customOverrides[`${r}-${c}`] !== undefined;
            return (
              <div
                key={`${r}-${c}`}
                className={`relative group p-2.5 rounded-2xl border transition-all shadow-2xs flex flex-col items-center justify-center ${
                  isCustom
                    ? "bg-amber-50/90 border-amber-300 text-amber-950 ring-2 ring-amber-400/40"
                    : isVar
                    ? "bg-teal-50 border-teal-300 text-teal-950 ring-2 ring-teal-400/50"
                    : "bg-white border-slate-200 text-slate-800"
                }`}
              >
                {isVar && (
                  <span className="absolute -top-2 -right-1 px-1.5 py-0.2 rounded-full bg-teal-600 text-white text-[10px] font-mono font-bold shadow-xs">
                    {paramLabel}
                  </span>
                )}
                <div className="text-lg sm:text-xl font-bold font-mono text-[#0F172A] py-0.5">
                  {val}
                </div>
                <div className="flex items-center justify-center gap-1.5 mt-1">
                  <button
                    type="button"
                    onClick={() => handleCellAdjust(r, c, -1)}
                    title="Decrease by 1"
                    className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center justify-center text-sm font-bold cursor-pointer transition-all active:scale-95 shadow-2xs"
                  >
                    -
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCellAdjust(r, c, 1)}
                    title="Increase by 1"
                    className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center justify-center text-sm font-bold cursor-pointer transition-all active:scale-95 shadow-2xs"
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Equation breakdown */}
      <div className="p-3.5 rounded-2xl bg-white border border-slate-200 text-xs font-mono space-y-1.5">
        <div className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Algebraic Determinant:</div>
        <div className="font-bold text-[#0F172A] text-sm">{currentDetails.eqStr}</div>
        <div className="text-teal-600 font-bold text-sm pt-0.5 flex items-center justify-between">
          <span>Evaluated |M|: {effectiveDet.toFixed(2)}</span>
          <span className="text-slate-400 font-normal">Target: {currentDetails.target}</span>
        </div>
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
              <Target className="w-4 h-4" />
            </span>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#00A890]">
              {isPartQ8 ? "Singularity Lab • Exercise 4.2 Q8" : "Determinant Root Lab • Exercise 4.2 Q5"}
            </span>
          </div>
          <h3 className="text-lg sm:text-2xl font-bold text-[#0F172A] mt-0.5">
            {isPartQ8
              ? `Singular Matrix Tuning: |M(${paramLabel})| = 0`
              : `Solve Determinant Equation: Δ(${paramLabel}) = ${currentDetails.target}`}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {isPartQ8
              ? `Tune parameter λ until determinant equals 0 and column vectors collapse into a flat 2D plane.`
              : `Scrub parameter x to trace the polynomial curve Δ(x) and pinpoint the exact solution roots where Δ(x) = ${currentDetails.target}.`}
          </p>
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-2xl border border-slate-200 text-xs font-mono font-bold">
          <button
            type="button"
            onClick={() => setViewMode("graph-and-matrix")}
            className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all flex items-center gap-1.5 ${
              viewMode === "graph-and-matrix"
                ? "bg-[#0F172A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5 text-teal-400" />
            <span>2D Roots & Graph</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("3d-volume")}
            className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all flex items-center gap-1.5 ${
              viewMode === "3d-volume"
                ? "bg-[#0F172A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Box className="w-3.5 h-3.5 text-amber-400" />
            <span>3D Spatial Geometry</span>
          </button>
        </div>
      </div>

      {/* Preset Sub-Part Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-gradient-to-r from-teal-50/70 via-slate-50 to-blue-50/70 border border-slate-200">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold text-slate-600 uppercase tracking-wider">
            Sub-Part:
          </span>
          <div className="flex flex-wrap items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 shadow-2xs">
            {!isQ8 ? (
              <>
                {[
                  { key: "q5-i", label: "Part (i): Δ = 5" },
                  { key: "q5-ii", label: "Part (ii): Δ = 9" },
                  { key: "q5-iii", label: "Part (iii): Δ = 0" },
                ].map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      setActivePartKey(item.key);
                      if (item.key === "q5-i") setValX(0.5);
                      else if (item.key === "q5-ii") setValX(2);
                      else setValX(2);
                    }}
                    className={`px-3 py-1 text-xs font-mono font-bold rounded-lg cursor-pointer transition-all ${
                      activePartKey === item.key
                        ? "bg-[#00A890] text-white shadow-xs"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </>
            ) : (
              <>
                {[
                  { key: "q8-i", label: "Part (i): Matrix A (λ = 1/2)" },
                  { key: "q8-ii", label: "Part (ii): Matrix B (λ = -4)" },
                ].map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      setActivePartKey(item.key);
                      if (item.key === "q8-i") setValLambda(0.5);
                      else setValLambda(-4);
                    }}
                    className={`px-3 py-1 text-xs font-mono font-bold rounded-lg cursor-pointer transition-all ${
                      activePartKey === item.key
                        ? "bg-[#00A890] text-white shadow-xs"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </>
            )}
          </div>
        </div>

        {/* Snap to root button */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-slate-500">Snap to Solution:</span>
          {currentDetails.roots.map((root) => (
            <button
              key={root}
              type="button"
              onClick={() => setParam(root)}
              className="px-2.5 py-1 text-xs font-mono font-bold rounded-lg border border-teal-300 bg-teal-50 text-teal-800 hover:bg-teal-100 cursor-pointer transition-all shadow-2xs"
            >
              {paramLabel} = {root}
            </button>
          ))}
        </div>
      </div>

      {/* Main Interactive Controls: Parameter Slider */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#00A890]" />
            <span className="text-xs font-mono font-bold text-slate-700 uppercase tracking-wider">
              Scrub Parameter {paramLabel}:
            </span>
          </div>
          <p className="text-[11px] text-slate-500">
            Slide to dynamically update matrix entries, determinant volume, and graph intersection.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="range"
            min={currentDetails.range[0]}
            max={currentDetails.range[1]}
            step={currentDetails.step}
            value={currentParam}
            onChange={(e) => setParam(parseFloat(e.target.value))}
            className="w-44 sm:w-56 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#00A890]"
          />
          <div className="w-20 px-2.5 py-1 rounded-xl bg-white border border-slate-200 font-mono font-bold text-sm text-center text-[#0F172A] shadow-2xs">
            {paramLabel} = {currentParam}
          </div>
        </div>
      </div>

      {/* ===================== VIEW MODE 1: GRAPH & MATRIX ===================== */}
      {viewMode === "graph-and-matrix" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Dynamic 2D Graph */}
          <div className="lg:col-span-7 bg-slate-950 p-5 rounded-3xl border border-slate-800 shadow-inner space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-teal-400 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5" />
                <span>{currentDetails.polyStr}</span>
              </span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-teal-950 border border-teal-800/80 text-teal-300 font-bold">
                Target: {currentDetails.target}
              </span>
            </div>

            {/* SVG Graph Viewport */}
            <div className="relative w-full h-[200px] flex items-center justify-center overflow-hidden">
              <svg data-simulation-preview
                viewBox={`0 0 ${graphPoints.svgW} ${graphPoints.svgH}`}
                className="w-full h-full overflow-visible"
              >
                {/* Horizontal grid lines */}
                <line
                  x1="24"
                  y1={graphPoints.targetYCoord}
                  x2={graphPoints.svgW - 24}
                  y2={graphPoints.targetYCoord}
                  stroke="#F59E0B"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                  opacity="0.8"
                />
                <text
                  x={graphPoints.svgW - 20}
                  y={graphPoints.targetYCoord + 4}
                  fill="#F59E0B"
                  fontSize="10"
                  fontFamily="monospace"
                  textAnchor="start"
                >
                  y={currentDetails.target}
                </text>

                {/* Polynomial Curve */}
                <path
                  d={graphPoints.pathData}
                  fill="none"
                  stroke="#00A890"
                  strokeWidth="3"
                  strokeLinecap="round"
                />

                {/* Root points (Target Intersections) */}
                {graphPoints.rootPoints.map((pt, idx) => (
                  <g key={idx}>
                    <circle
                      cx={pt.sx}
                      cy={pt.sy}
                      r="6"
                      fill="#10B981"
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                    <text
                      x={pt.sx}
                      y={pt.sy - 10}
                      fill="#10B981"
                      fontSize="10"
                      fontFamily="monospace"
                      fontWeight="bold"
                      textAnchor="middle"
                    >
                      root: {currentDetails.roots[idx]}
                    </text>
                  </g>
                ))}

                {/* Current Parameter Tracer */}
                <circle
                  cx={graphPoints.currentPoint.sx}
                  cy={graphPoints.currentPoint.sy}
                  r="7"
                  fill="#EC4899"
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                />
                {/* Vertical drop line */}
                <line
                  x1={graphPoints.currentPoint.sx}
                  y1={graphPoints.currentPoint.sy}
                  x2={graphPoints.currentPoint.sx}
                  y2={graphPoints.svgH - 24}
                  stroke="#EC4899"
                  strokeWidth="1.5"
                  strokeDasharray="2 2"
                  opacity="0.7"
                />
              </svg>
            </div>

            {/* Graph Legend & Status */}
            <div className="flex flex-wrap items-center justify-between text-xs font-mono text-slate-400 pt-2 border-t border-slate-800">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-pink-500"></span>
                <span>
                  Current: Δ({paramLabel}) = {currentDetails.det.toFixed(2)}
                </span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
                <span>Solution Roots: [{currentDetails.roots.join(", ")}]</span>
              </span>
            </div>
          </div>

          {/* Right: Live Matrix & Expansion */}
          <div className="lg:col-span-5 space-y-4">
            {renderInteractiveMatrixGrid(false)}

            {/* Quick Solution Card */}
            <div
              className={`p-4 rounded-2xl border text-xs font-mono transition-all space-y-1.5 ${
                isAtRoot
                  ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                  : "bg-slate-50 border-slate-200 text-slate-700"
              }`}
            >
              <div className="font-bold flex items-center justify-between">
                <span>Verified Solution:</span>
                <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 font-bold">
                  {paramLabel} ∈ &#123;{currentDetails.roots.join(", ")}&#125;
                </span>
              </div>
              <p className="text-[11px] leading-relaxed opacity-80">
                {isPartQ8
                  ? `When λ = ${currentDetails.roots.join(" or ")}, determinant vanishes to exactly 0, rendering the matrix non-invertible / singular.`
                  : `Substituting ${paramLabel} = ${currentDetails.roots.join(" or ")} into the determinant yields the exact required value of ${currentDetails.target}.`}
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* ===================== VIEW MODE 2: 3D VOLUME MORPHING ===================== */
        <div className="space-y-6">
          {/* 1. Full-Width Expansive Interactive Matrix & Equation Bar */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
            <div className="md:col-span-6 lg:col-span-6">
              {renderInteractiveMatrixGrid(true)}
            </div>

            <div className="md:col-span-6 lg:col-span-6 flex flex-col justify-between p-5 rounded-3xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700">
                    Algebraic Target Constraint
                  </span>
                  <span
                    className={`px-3 py-1 rounded-xl text-xs font-mono font-bold ${
                      isAtRoot
                        ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                        : "bg-amber-100 text-amber-800 border border-amber-300"
                    }`}
                  >
                    {isAtRoot
                      ? "✓ Target Matched"
                      : `Off Target by ${Math.abs(effectiveDet - currentDetails.target).toFixed(2)}`}
                  </span>
                </div>
                <div className="text-sm sm:text-base font-bold font-mono text-[#0F172A] bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs">
                  {currentDetails.eqStr}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                  <span className="text-slate-500 block text-[10px] font-bold">CURRENT VOLUME / |M|:</span>
                  <span className="text-xl font-bold font-mono text-teal-600">|M| = {effectiveDet.toFixed(2)}</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                  <span className="text-slate-500 block text-[10px] font-bold">REQUIRED TARGET:</span>
                  <span className="text-xl font-bold font-mono text-amber-600">Target = {currentDetails.target}</span>
                </div>
              </div>

              <p className="text-[12px] text-slate-500 leading-relaxed font-sans">
                Tweak parameter <strong>{paramLabel}</strong> with the slider above or click <strong>-</strong> and <strong>+</strong> on any matrix cell to watch the 2D planar projection and 3D parallelepiped morph immediately in the spacious canvas below.
              </p>
            </div>
          </div>

          {/* 2. FULL WIDTH EXPANSIVE 2D / 3D CANVAS */}
          <div className="w-full shadow-lg rounded-3xl overflow-hidden">
            <Matrix3DSpaceViewer
              matrixA={effectiveMatrix}
              labelA={`Matrix (${paramLabel} = ${currentParam})`}
              subtitle={`Current Parallelepiped Volume = |${effectiveDet.toFixed(2)}|  ${
                isAtRoot ? "(Target Reached)" : ""
              }`}
            />
          </div>

          {/* 3-Column Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">
                Parallelepiped 3D Volume
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold font-mono text-[#0F172A]">
                  {Math.abs(effectiveDet).toFixed(2)}
                </span>
                <span className="text-xs font-mono text-slate-500">cubic units</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-tight">
                {effectiveDet === 0 || Math.abs(effectiveDet) < 0.05
                  ? "Volume is 0! The 3 column vectors are completely coplanar, flattening 3D space to 0 volume."
                  : `Represents absolute scaling factor |Δ(${paramLabel})| of the linear transformation.`}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">
                Target Volume Level
              </span>
              <div className="text-2xl font-bold font-mono text-amber-500">
                {currentDetails.target}
              </div>
              <p className="text-[11px] text-slate-500 leading-tight">
                Required determinant value stated in the problem equation.
              </p>
            </div>

            <div
              className={`p-4 rounded-2xl border space-y-1.5 ${
                isAtRoot
                  ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                  : "bg-slate-50 border-slate-200 text-slate-600"
              }`}
            >
              <span className="text-xs font-mono font-bold uppercase tracking-wider">
                Physical Geometric State
              </span>
              <div className="text-sm font-mono font-bold">
                {isAtRoot ? "✓ Exact Solution Match" : "Off-Target Deformation"}
              </div>
              <p className="text-[11px] leading-tight">
                {isAtRoot
                  ? `Parallelepiped geometry exactly matches problem constraint (Volume = ${currentDetails.target}).`
                  : `Discrepancy: ${Math.abs(effectiveDet - currentDetails.target).toFixed(2)} units.`}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
