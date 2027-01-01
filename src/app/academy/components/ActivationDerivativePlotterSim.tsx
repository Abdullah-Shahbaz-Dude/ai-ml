"use client";

import SimulationIcon from "./SimulationIcon";
import React, { useState, useMemo, useRef, useCallback } from "react";
import { Sliders, Activity, Info, Sparkles } from "lucide-react";

export type ActivationMode = "standard-relu" | "leaky-relu" | "sigmoid";

export default function ActivationDerivativePlotterSim() {
  const [mode, setMode] = useState<ActivationMode>("leaky-relu");
  const [xVal, setXVal] = useState<number>(-0.4);
  const [alpha, setAlpha] = useState<number>(0.1);
  const [kVal, setKVal] = useState<number>(1.0);

  // SVG Chart Dimensions
  const width = 680;
  const height = 300;
  const padding = { top: 25, right: 30, bottom: 45, left: 55 };
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;

  // Domain & Range
  const xMin = -5.0;
  const xMax = 5.0;
  const yMin = -1.5;
  const yMax = 5.0;

  // Coordinate scales
  const scaleX = useCallback(
    (x: number) => padding.left + ((x - xMin) / (xMax - xMin)) * plotWidth,
    [plotWidth, padding.left, xMin, xMax]
  );

  const scaleY = useCallback(
    (y: number) => padding.top + ((yMax - y) / (yMax - yMin)) * plotHeight,
    [plotHeight, padding.top, yMin, yMax]
  );

  const unscaleX = useCallback(
    (pixelX: number) => {
      const clamped = Math.max(padding.left, Math.min(width - padding.right, pixelX));
      const ratio = (clamped - padding.left) / plotWidth;
      return xMin + ratio * (xMax - xMin);
    },
    [plotWidth, padding.left, padding.right, width, xMin, xMax]
  );

  // Math functions
  const evalFunc = useCallback(
    (x: number) => {
      if (mode === "standard-relu") {
        return Math.max(0, x);
      }
      if (mode === "leaky-relu") {
        return x > 0 ? x : alpha * x;
      }
      // Sigmoid with steepness k: sigma(kx) = 1 / (1 + e^(-kx))
      return 1 / (1 + Math.exp(-kVal * x));
    },
    [mode, alpha, kVal]
  );

  const evalDeriv = useCallback(
    (x: number) => {
      if (mode === "standard-relu") {
        return x > 0 ? 1 : 0;
      }
      if (mode === "leaky-relu") {
        return x > 0 ? 1 : alpha;
      }
      // Sigmoid derivative with steepness k: k * s(x) * (1 - s(x))
      const s = 1 / (1 + Math.exp(-kVal * x));
      return kVal * s * (1 - s);
    },
    [mode, alpha, kVal]
  );

  // Current values
  const currentFx = useMemo(() => evalFunc(xVal), [evalFunc, xVal]);
  const currentFprime = useMemo(() => evalDeriv(xVal), [evalDeriv, xVal]);

  // Generate paths
  const pathFx = useMemo(() => {
    const points: string[] = [];
    const steps = 200;
    for (let i = 0; i <= steps; i++) {
      const x = xMin + (i / steps) * (xMax - xMin);
      const y = evalFunc(x);
      const px = scaleX(x);
      const py = scaleY(y);
      points.push(`${i === 0 ? "M" : "L"} ${px.toFixed(1)},${py.toFixed(1)}`);
    }
    return points.join(" ");
  }, [xMin, xMax, evalFunc, scaleX, scaleY]);

  const pathFprime = useMemo(() => {
    if (mode === "standard-relu" || mode === "leaky-relu") {
      const leftVal = mode === "standard-relu" ? 0 : alpha;
      const rightVal = 1;
      const xZeroPx = scaleX(0);

      // Left segment: from xMin to 0
      const p1 = `M ${scaleX(xMin).toFixed(1)},${scaleY(leftVal).toFixed(1)} L ${xZeroPx.toFixed(1)},${scaleY(leftVal).toFixed(1)}`;
      // Right segment: from 0 to xMax
      const p2 = `M ${xZeroPx.toFixed(1)},${scaleY(rightVal).toFixed(1)} L ${scaleX(xMax).toFixed(1)},${scaleY(rightVal).toFixed(1)}`;
      // Vertical step line (dashed)
      const p3 = `M ${xZeroPx.toFixed(1)},${scaleY(leftVal).toFixed(1)} L ${xZeroPx.toFixed(1)},${scaleY(rightVal).toFixed(1)}`;
      return `${p1} ${p3} ${p2}`;
    }

    // Sigmoid derivative curve
    const points: string[] = [];
    const steps = 200;
    for (let i = 0; i <= steps; i++) {
      const x = xMin + (i / steps) * (xMax - xMin);
      const y = evalDeriv(x);
      const px = scaleX(x);
      const py = scaleY(y);
      points.push(`${i === 0 ? "M" : "L"} ${px.toFixed(1)},${py.toFixed(1)}`);
    }
    return points.join(" ");
  }, [mode, alpha, xMin, xMax, scaleX, scaleY, evalDeriv]);

  // Interactive mouse dragging on SVG
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    handlePointerMove(e);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const pixelX = e.clientX - rect.left;
    const newX = parseFloat(unscaleX(pixelX).toFixed(2));
    setXVal(Math.max(-5.0, Math.min(5.0, newX)));
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}
  };

  // Status message
  const statusInfo = useMemo(() => {
    if (mode === "standard-relu") {
      if (xVal > 0) {
        return {
          title: "Active State (Full Gradient Flow)",
          desc: "The neuron fires proportionally. The local gradient is exactly 1.0, passing backpropagation error signals unhindered.",
          color: "text-blue-600 dark:text-blue-400",
          badge: "bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300",
        };
      }
      return {
        title: "Dying / Inactive State (Zero Gradient)",
        desc: "Negative input collapses to zero. The local derivative is 0.0, completely blocking gradient updates from reaching earlier layers.",
        color: "text-amber-600 dark:text-amber-400",
        badge: "bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300",
      };
    }
    if (mode === "leaky-relu") {
      if (xVal > 0) {
        return {
          title: "Active Positive State (Gradient = 1.0)",
          desc: "Linear ramp with unit gradient, perfectly identical to standard ReLU in the positive domain.",
          color: "text-blue-600 dark:text-blue-400",
          badge: "bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300",
        };
      }
      return {
        title: `Leaky State (Slope α = ${alpha.toFixed(2)})`,
        desc: `Allows a slight negative signal through (${(alpha * xVal).toFixed(3)}). Preserves a constant non-zero derivative of ${alpha.toFixed(2)} so dying neurons can recover.`,
        color: "text-emerald-600 dark:text-emerald-400",
        badge: "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300",
      };
    }
    // Sigmoid
    const deriv = currentFprime;
    const peakSlope = (0.25 * kVal).toFixed(3);
    if (Math.abs(xVal) > (2.5 / Math.max(0.5, kVal))) {
      return {
        title: "Saturated Regime (Vanishing Gradient)",
        desc: `Sigmoid has flattened out near ${xVal > 0 ? "1.0" : "0.0"}. The derivative is crushed to ${deriv.toFixed(4)}, causing gradients to vanish across deep layers.`,
        color: "text-rose-600 dark:text-rose-400",
        badge: "bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-300",
      };
    }
    return {
      title: `Active Transition Regime (Peak Slope = ${peakSlope})`,
      desc: `Sigmoid smoothly squashes raw values into (0, 1). With steepness k = ${kVal.toFixed(1)}, the center derivative is σ'(0) = 0.25 × k = ${peakSlope}. Current slope: ${deriv.toFixed(3)}.`,
      color: "text-teal-600 dark:text-teal-400",
      badge: "bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300",
    };
  }, [mode, xVal, alpha, kVal, currentFprime]);

  return (
    <div className="not-prose my-8 rounded-3xl border border-slate-200 dark:border-neutral-800 bg-white dark:bg-[#070B14] p-5 sm:p-7 shadow-[0_12px_36px_rgba(15,23,42,0.06)] dark:shadow-none transition-all">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-5 border-b border-slate-100 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <Activity className="h-4 w-4" />
            </span>
            <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
              Activation Response & Local Derivative
            </h3>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
            <span>Domain: [-5.0, 5.0]</span>
            <span>•</span>
            <span className="text-blue-600 dark:text-blue-400 font-semibold">
              f({xVal.toFixed(1)}) = {currentFx.toFixed(3)}
            </span>
            <span>•</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
              f&apos;({xVal.toFixed(1)}) = {currentFprime.toFixed(3)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-fuchsia-100 dark:bg-fuchsia-950/60 text-fuchsia-700 dark:text-fuchsia-300 border border-fuchsia-200/60 dark:border-fuchsia-800/40">
            <span className="h-2 w-2 rounded-full bg-fuchsia-500 animate-pulse" />
            Cursor x = {xVal.toFixed(1)}
          </span>
        </div>
      </div>

      {/* SVG Interactive Chart */}
      <div className="mt-6 relative select-none rounded-2xl bg-slate-50/70 dark:bg-neutral-900/40 border border-slate-200/80 dark:border-neutral-800/80 p-2 sm:p-4">
        <svg data-simulation-preview
          ref={svgRef}
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto cursor-crosshair touch-none"
          onPointerDown={handlePointerDown}
          onPointerMove={isDragging ? handlePointerMove : undefined}
          onPointerUp={handlePointerUp}
        >
          {/* Grid lines */}
          {[-5, -2.5, 0, 2.5, 5].map((val) => (
            <line
              key={`x-grid-${val}`}
              x1={scaleX(val)}
              y1={padding.top}
              x2={scaleX(val)}
              y2={height - padding.bottom}
              stroke="currentColor"
              className="text-slate-200 dark:text-neutral-800"
              strokeDasharray={val === 0 ? undefined : "3,3"}
              strokeWidth={val === 0 ? 1.5 : 1}
            />
          ))}

          {[-1.5, 0, 2.0, 4.0, 5.0].map((val) => (
            <line
              key={`y-grid-${val}`}
              x1={padding.left}
              y1={scaleY(val)}
              x2={width - padding.right}
              y2={scaleY(val)}
              stroke="currentColor"
              className="text-slate-200 dark:text-neutral-800"
              strokeDasharray={val === 0 ? undefined : "3,3"}
              strokeWidth={val === 0 ? 1.5 : 1}
            />
          ))}

          {/* X Axis Labels */}
          {[-5.0, -2.5, 0.0, 2.5, 5.0].map((val) => (
            <text
              key={`lbl-x-${val}`}
              x={scaleX(val)}
              y={height - padding.bottom + 20}
              textAnchor="middle"
              className="text-[11px] font-mono fill-slate-500 dark:fill-slate-400 font-bold"
            >
              {val.toFixed(1)}
            </text>
          ))}

          {/* Y Axis Labels */}
          {[-1.5, 0.0, 2.0, 4.0, 5.0].map((val) => (
            <text
              key={`lbl-y-${val}`}
              x={padding.left - 12}
              y={scaleY(val) + 4}
              textAnchor="end"
              className="text-[11px] font-mono fill-slate-500 dark:fill-slate-400 font-bold"
            >
              {val.toFixed(1)}
            </text>
          ))}

          {/* Activation Curve f(x) */}
          <path
            d={pathFx}
            fill="none"
            stroke="#2563eb"
            strokeWidth={2.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Derivative Curve f'(x) */}
          <path
            d={pathFprime}
            fill="none"
            stroke="#10b981"
            strokeWidth={2.2}
            strokeDasharray="5,4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Cursor vertical indicator line */}
          <line
            x1={scaleX(xVal)}
            y1={padding.top}
            x2={scaleX(xVal)}
            y2={height - padding.bottom}
            stroke="#d946ef"
            strokeWidth={2}
            strokeDasharray="3,3"
          />

          {/* Point on Activation f(x) */}
          <circle
            cx={scaleX(xVal)}
            cy={scaleY(currentFx)}
            r={6}
            fill="#ffffff"
            stroke="#2563eb"
            strokeWidth={3}
          />

          {/* Point on Derivative f'(x) */}
          <circle
            cx={scaleX(xVal)}
            cy={scaleY(currentFprime)}
            r={5}
            fill="#ffffff"
            stroke="#10b981"
            strokeWidth={2.5}
          />

          {/* Point indicator at Cursor position on axis */}
          <circle
            cx={scaleX(xVal)}
            cy={scaleY(0)}
            r={5}
            fill="#d946ef"
            stroke="#ffffff"
            strokeWidth={2}
          />
        </svg>

        {/* Legend */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-5 pt-3 border-t border-slate-200/60 dark:border-neutral-800 text-xs font-semibold">
          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
            <span className="h-3 w-3 rounded-full bg-blue-600" />
            <span>Activation f(x)</span>
          </div>
          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
            <span className="w-4 h-0.5 border-t-2 border-dashed border-emerald-500" />
            <span>Derivative f&apos;(x)</span>
          </div>
          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
            <span className="h-3 w-3 rounded-full bg-fuchsia-500" />
            <span>Evaluation Point (x)</span>
          </div>
        </div>
      </div>

      {/* Control Panel */}
      <div className="mt-6 rounded-2xl bg-slate-50/80 dark:bg-neutral-900/60 p-4 sm:p-6 border border-slate-200/80 dark:border-neutral-800 space-y-6">
        {/* Function Mode Selector */}
        <div>
          <label className="text-xs font-mono font-bold tracking-wider uppercase text-slate-500 dark:text-slate-400">
            Activation Function
          </label>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {[
              { id: "standard-relu", label: "Standard ReLU" },
              { id: "leaky-relu", label: "Leaky ReLU" },
              { id: "sigmoid", label: "Sigmoid" },
            ].map((t) => {
              const active = mode === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setMode(t.id as ActivationMode)}
                  className={`py-2 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                    active
                      ? "bg-blue-600 text-white shadow-md shadow-blue-500/25"
                      : "bg-white dark:bg-neutral-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-neutral-700 hover:bg-slate-100 dark:hover:bg-neutral-700"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Sliders */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Slider: Input x */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="font-bold text-slate-700 dark:text-slate-300">Input x</span>
              <span className="px-2 py-0.5 rounded-md bg-white dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 font-bold text-slate-900 dark:text-white">
                {xVal.toFixed(1)}
              </span>
            </div>
            <input
              type="range"
              min="-5.0"
              max="5.0"
              step="0.1"
              value={xVal}
              onChange={(e) => setXVal(parseFloat(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-400">
              <span>-5.0</span>
              <span>0.0</span>
              <span>+5.0</span>
            </div>
          </div>

          {/* Dynamic Parameter Slider based on mode */}
          {mode === "sigmoid" ? (
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-mono">
                <span className="font-bold text-slate-700 dark:text-slate-300">
                  Steepness k (σ(kx))
                </span>
                <span className="px-2 py-0.5 rounded-md bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800/50 font-bold text-purple-600 dark:text-purple-400">
                  k = {kVal.toFixed(1)}
                </span>
              </div>
              <input
                type="range"
                min="0.2"
                max="5.0"
                step="0.1"
                value={kVal}
                onChange={(e) => setKVal(parseFloat(e.target.value))}
                className="w-full accent-purple-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-mono text-slate-400">
                <span>0.2 (Flatter S)</span>
                <span>1.0 (Standard)</span>
                <span>5.0 (Near-Step)</span>
              </div>
            </div>
          ) : mode === "leaky-relu" ? (
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-mono">
                <span className="font-bold text-slate-700 dark:text-slate-300">
                  Leaky Slope α (Leaky ReLU)
                </span>
                <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/50 font-bold text-emerald-600 dark:text-emerald-400">
                  α = {alpha.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min="0.01"
                max="0.50"
                step="0.01"
                value={alpha}
                onChange={(e) => setAlpha(parseFloat(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-mono text-slate-400">
                <span>0.01 (Gentle)</span>
                <span>0.10 (Standard)</span>
                <span>0.50 (Aggressive)</span>
              </div>
            </div>
          ) : (
            <div className="space-y-2 opacity-60">
              <div className="flex justify-between items-center text-xs font-mono">
                <span className="font-bold text-slate-700 dark:text-slate-300">
                  Slope Parameters (Fixed)
                </span>
                <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 font-bold text-slate-600 dark:text-slate-400">
                  f&apos;(x) ∈ &#123;0, 1&#125;
                </span>
              </div>
              <div className="h-5 flex items-center">
                <div className="w-full bg-slate-200 dark:bg-neutral-700 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-blue-600 h-full w-full" />
                </div>
              </div>
              <div className="flex justify-between text-[10px] font-mono text-slate-400">
                <span>x ≤ 0: Slope = 0</span>
                <span>x &gt; 0: Slope = 1</span>
              </div>
            </div>
          )}
        </div>

        {/* Live Diagnostics Card */}
        <div className="rounded-xl border border-slate-200 dark:border-neutral-800 bg-white dark:bg-neutral-950/70 p-4">
          <div className="flex items-start gap-3">
            <SimulationIcon name="info" className="text-blue-600 dark:text-blue-400 text-lg mt-0.5 shrink-0"/>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  State Analysis:
                </span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${statusInfo.badge}`}>
                  {statusInfo.title}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {statusInfo.desc}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
