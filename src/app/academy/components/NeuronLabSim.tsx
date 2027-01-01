"use client";

import React, { useState, useMemo } from "react";
import { Sliders, RotateCcw, Activity, ArrowRight, Zap, Info } from "lucide-react";

export type ActivationType = "relu" | "sigmoid" | "tanh" | "linear";

export default function NeuronLabSim() {
  // Inputs (default matching textbook example: x1 = 2, x2 = 4, x3 = 3)
  const [x1, setX1] = useState<number>(2);
  const [x2, setX2] = useState<number>(4);
  const [x3, setX3] = useState<number>(3);

  // Weights (defaults: w1 = 0.5, w2 = 0.2, w3 = 0.8)
  const [w1, setW1] = useState<number>(0.5);
  const [w2, setW2] = useState<number>(0.2);
  const [w3, setW3] = useState<number>(0.8);

  // Bias (default: b = 0.5)
  const [bias, setBias] = useState<number>(0.5);

  // Activation function
  const [activation, setActivation] = useState<ActivationType>("relu");

  // Calculations
  const term1 = useMemo(() => x1 * w1, [x1, w1]);
  const term2 = useMemo(() => x2 * w2, [x2, w2]);
  const term3 = useMemo(() => x3 * w3, [x3, w3]);
  const weightedSum = useMemo(() => term1 + term2 + term3, [term1, term2, term3]);
  const z = useMemo(() => weightedSum + bias, [weightedSum, bias]);

  const output = useMemo(() => {
    switch (activation) {
      case "relu":
        return Math.max(0, z);
      case "sigmoid":
        return 1 / (1 + Math.exp(-z));
      case "tanh":
        return Math.tanh(z);
      case "linear":
      default:
        return z;
    }
  }, [z, activation]);

  // Preset handlers
  const handleReset = () => {
    setX1(2);
    setX2(4);
    setX3(3);
    setW1(0.5);
    setW2(0.2);
    setW3(0.8);
    setBias(0.5);
    setActivation("relu");
  };

  const handlePresetZeroBias = () => {
    setX1(2);
    setX2(4);
    setX3(3);
    setW1(0.5);
    setW2(0.2);
    setW3(0.8);
    setBias(0);
    setActivation("relu");
  };

  const handlePresetInhibitory = () => {
    setX1(2);
    setX2(4);
    setX3(3);
    setW1(0.5);
    setW2(0.2);
    setW3(-1.2);
    setBias(0.2);
    setActivation("relu");
  };

  const handlePresetZeroInputs = () => {
    setX1(0);
    setX2(0);
    setX3(0);
    setW1(0.5);
    setW2(0.2);
    setW3(0.8);
    setBias(0.7);
    setActivation("relu");
  };

  // Helper for dynamic SVG connection styling
  const lineStyle = (w: number) => {
    const isPos = w >= 0;
    const stroke = isPos ? "#0d9488" : "#f43f5e";
    const width = Math.max(2, Math.min(6, Math.abs(w) * 3 + 1));
    return { stroke, strokeWidth: width };
  };

  return (
    <div className="not-prose my-8 rounded-3xl border border-slate-200/80 dark:border-neutral-800 bg-white dark:bg-[#080d19] shadow-sm overflow-hidden">
      {/* Top Header & Presets Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 dark:border-neutral-800 bg-slate-50/70 dark:bg-[#0c1424] px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span>Interactive Artificial Neuron Studio</span>
              <span className="rounded-full bg-teal-500/15 px-2.5 py-0.5 text-[11px] font-mono font-bold text-teal-600 dark:text-teal-400">
                LIVE VISUALIZER
              </span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Manipulate weights and bias to trace signal propagation: y = f(wᵀx + b)
            </p>
          </div>
        </div>

        {/* Quick Presets */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-neutral-700 transition shadow-2xs"
          >
            <RotateCcw className="h-3.5 w-3.5 text-teal-500" />
            <span>Default (z = 4.70)</span>
          </button>
          <button
            onClick={handlePresetZeroBias}
            className="rounded-xl border border-slate-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-neutral-700 transition shadow-2xs"
          >
            Zero Bias (b = 0)
          </button>
          <button
            onClick={handlePresetInhibitory}
            className="rounded-xl border border-slate-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-neutral-700 transition shadow-2xs"
          >
            Inhibitory Synapse
          </button>
          <button
            onClick={handlePresetZeroInputs}
            className="rounded-xl border border-slate-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-neutral-700 transition shadow-2xs"
          >
            Zero Inputs (x = 0)
          </button>
        </div>
      </div>

      {/* =========================================================================
          SECTION 1: EXPANSIVE FULL-WIDTH SIGNAL PROPAGATION CANVAS
         ========================================================================= */}
      <div className="border-b border-slate-200/80 dark:border-neutral-800 bg-radial from-slate-50 to-white dark:from-[#0a1120] dark:to-[#080d19] p-6">
        <div className="flex items-center justify-between text-xs font-mono font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3">
          <span className="flex items-center gap-1.5 text-teal-600 dark:text-teal-400">
            <Zap className="h-4 w-4" />
            Live Signal Flow Schematic
          </span>
          <span>Feed-Forward Propagation</span>
        </div>

        {/* Large SVG Visual Studio */}
        <div className="w-full overflow-x-auto rounded-2xl border border-slate-200/70 dark:border-neutral-800 bg-white/70 dark:bg-[#070b14]/70 p-4 shadow-2xs">
          <svg data-simulation-preview
            viewBox="0 0 940 260"
            className="w-full h-auto min-w-[700px] select-none"
            style={{ maxHeight: "300px" }}
          >
            <defs>
              <filter id="simGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#0f172a" floodOpacity="0.12" />
              </filter>
              <marker
                id="simArrowTeal"
                viewBox="0 0 10 10"
                refX="6"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#0d9488" />
              </marker>
              <marker
                id="simArrowRose"
                viewBox="0 0 10 10"
                refX="6"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#f43f5e" />
              </marker>
            </defs>

            {/* SYNAPSE CONNECTING PATHS */}
            {/* Synapse 1: x1 -> Sum */}
            <path
              d="M 125 50 C 260 50, 280 130, 420 130"
              fill="none"
              stroke={lineStyle(w1).stroke}
              strokeWidth={lineStyle(w1).strokeWidth}
              strokeLinecap="round"
            />
            {/* Synapse 2: x2 -> Sum */}
            <path
              d="M 125 130 L 420 130"
              fill="none"
              stroke={lineStyle(w2).stroke}
              strokeWidth={lineStyle(w2).strokeWidth}
              strokeLinecap="round"
            />
            {/* Synapse 3: x3 -> Sum */}
            <path
              d="M 125 210 C 260 210, 280 130, 420 130"
              fill="none"
              stroke={lineStyle(w3).stroke}
              strokeWidth={lineStyle(w3).strokeWidth}
              strokeLinecap="round"
            />

            {/* WEIGHT FLOATING PILLS */}
            {/* Pill 1 */}
            <g transform="translate(230, 68)">
              <rect x="-55" y="-14" width="110" height="28" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" filter="url(#simGlow)" />
              <text x="0" y="4" fontFamily="monospace" fontSize="11" fontWeight="700" fill={w1 >= 0 ? "#0f766e" : "#e11d48"} textAnchor="middle">
                w₁={w1 >= 0 ? `+${w1.toFixed(2)}` : w1.toFixed(2)} (→{term1 >= 0 ? `+${term1.toFixed(1)}` : term1.toFixed(1)})
              </text>
            </g>
            {/* Pill 2 */}
            <g transform="translate(230, 130)">
              <rect x="-55" y="-14" width="110" height="28" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" filter="url(#simGlow)" />
              <text x="0" y="4" fontFamily="monospace" fontSize="11" fontWeight="700" fill={w2 >= 0 ? "#0f766e" : "#e11d48"} textAnchor="middle">
                w₂={w2 >= 0 ? `+${w2.toFixed(2)}` : w2.toFixed(2)} (→{term2 >= 0 ? `+${term2.toFixed(1)}` : term2.toFixed(1)})
              </text>
            </g>
            {/* Pill 3 */}
            <g transform="translate(230, 192)">
              <rect x="-55" y="-14" width="110" height="28" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" filter="url(#simGlow)" />
              <text x="0" y="4" fontFamily="monospace" fontSize="11" fontWeight="700" fill={w3 >= 0 ? "#0f766e" : "#e11d48"} textAnchor="middle">
                w₃={w3 >= 0 ? `+${w3.toFixed(2)}` : w3.toFixed(2)} (→{term3 >= 0 ? `+${term3.toFixed(1)}` : term3.toFixed(1)})
              </text>
            </g>

            {/* INPUT NODES (x) */}
            {/* x1 */}
            <g transform="translate(75, 50)" filter="url(#simGlow)">
              <circle cx="0" cy="0" r="34" fill="#fee2e2" stroke="#ef4444" strokeWidth="2.5" />
              <text x="0" y="-4" fontFamily="system-ui, sans-serif" fontSize="14" fontWeight="800" fill="#991b1b" textAnchor="middle">x₁</text>
              <text x="0" y="15" fontFamily="monospace" fontSize="14" fontWeight="800" fill="#b91c1c" textAnchor="middle">= {x1}</text>
            </g>
            {/* x2 */}
            <g transform="translate(75, 130)" filter="url(#simGlow)">
              <circle cx="0" cy="0" r="34" fill="#fee2e2" stroke="#ef4444" strokeWidth="2.5" />
              <text x="0" y="-4" fontFamily="system-ui, sans-serif" fontSize="14" fontWeight="800" fill="#991b1b" textAnchor="middle">x₂</text>
              <text x="0" y="15" fontFamily="monospace" fontSize="14" fontWeight="800" fill="#b91c1c" textAnchor="middle">= {x2}</text>
            </g>
            {/* x3 */}
            <g transform="translate(75, 210)" filter="url(#simGlow)">
              <circle cx="0" cy="0" r="34" fill="#fee2e2" stroke="#ef4444" strokeWidth="2.5" />
              <text x="0" y="-4" fontFamily="system-ui, sans-serif" fontSize="14" fontWeight="800" fill="#991b1b" textAnchor="middle">x₃</text>
              <text x="0" y="15" fontFamily="monospace" fontSize="14" fontWeight="800" fill="#b91c1c" textAnchor="middle">= {x3}</text>
            </g>

            {/* BIAS INPUT (b) from Top */}
            <g transform="translate(470, 30)">
              <circle cx="0" cy="0" r="24" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2" filter="url(#simGlow)" />
              <text x="0" y="-3" fontFamily="system-ui, sans-serif" fontSize="11" fontWeight="800" fill="#92400e" textAnchor="middle">Bias (b)</text>
              <text x="0" y="11" fontFamily="monospace" fontSize="11" fontWeight="800" fill="#b45309" textAnchor="middle">{bias >= 0 ? `+${bias.toFixed(1)}` : bias.toFixed(1)}</text>
              <path d="M 0 24 L 0 70" stroke="#f59e0b" strokeWidth="2" strokeDasharray="3 3" markerEnd="url(#simArrowTeal)" />
            </g>

            {/* SUMMATION UNIT (z) */}
            <g transform="translate(470, 130)" filter="url(#simGlow)">
              <circle cx="0" cy="0" r="54" fill="#ccfbf1" stroke="#0d9488" strokeWidth="3" />
              <text x="0" y="-12" fontFamily="system-ui, sans-serif" fontSize="26" fontWeight="900" fill="#0f766e" textAnchor="middle">∑</text>
              <text x="0" y="10" fontFamily="monospace" fontSize="12" fontWeight="700" fill="#134e4a" textAnchor="middle">
                Σ={weightedSum.toFixed(2)}
              </text>
              <text x="0" y="28" fontFamily="monospace" fontSize="13" fontWeight="900" fill="#0f766e" textAnchor="middle">
                z={z.toFixed(2)}
              </text>
            </g>

            {/* ARROW: Sum -> Activation */}
            <line x1="524" y1="130" x2="620" y2="130" stroke="#0d9488" strokeWidth="3" markerEnd="url(#simArrowTeal)" />
            <g transform="translate(572, 115)">
              <rect x="-35" y="-10" width="70" height="20" rx="6" fill="#f0fdfa" stroke="#99f6e4" strokeWidth="1" />
              <text x="0" y="4" fontFamily="monospace" fontSize="10" fontWeight="800" fill="#0f766e" textAnchor="middle">
                z = {z.toFixed(2)}
              </text>
            </g>

            {/* ACTIVATION FUNCTION GATE */}
            <g transform="translate(670, 130)" filter="url(#simGlow)">
              <rect x="-48" y="-48" width="96" height="96" rx="20" fill="#e0e7ff" stroke="#6366f1" strokeWidth="2.5" />
              <text x="0" y="-16" fontFamily="system-ui, sans-serif" fontSize="11" fontWeight="800" fill="#4338ca" textAnchor="middle" letterSpacing="0.5">
                ACTIVATION
              </text>
              <text x="0" y="8" fontFamily="monospace" fontSize="18" fontWeight="900" fill="#312e81" textAnchor="middle">
                {activation.toUpperCase()}
              </text>
              <text x="0" y="28" fontFamily="monospace" fontSize="11" fontWeight="700" fill="#4f46e5" textAnchor="middle">
                f({z.toFixed(1)})
              </text>
            </g>

            {/* ARROW: Activation -> Output */}
            <line x1="718" y1="130" x2="795" y2="130" stroke="#0d9488" strokeWidth="3" markerEnd="url(#simArrowTeal)" />

            {/* FINAL OUTPUT NODE (y) */}
            <g transform="translate(850, 130)" filter="url(#simGlow)">
              <rect x="-50" y="-45" width="100" height="90" rx="20" fill="#0d9488" stroke="#115e59" strokeWidth="2.5" />
              <text x="0" y="-12" fontFamily="system-ui, sans-serif" fontSize="13" fontWeight="800" fill="#ccfbf1" textAnchor="middle">
                OUTPUT y
              </text>
              <text x="0" y="18" fontFamily="monospace" fontSize="22" fontWeight="900" fill="#ffffff" textAnchor="middle">
                {output.toFixed(2)}
              </text>
            </g>
          </svg>
        </div>
      </div>

      {/* =========================================================================
          SECTION 2: BALANCED 2-COLUMN CONTROL DECK & MATHEMATICAL BREAKDOWN
         ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6">
        {/* Left Column (Span 6): Parameter Sliders */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 pb-1">
            <Sliders className="h-4 w-4 text-teal-500" />
            <span>Neuron Parameters &amp; Synapse Weights</span>
          </div>

          {/* Weight 1 Card */}
          <div className="space-y-2.5 rounded-2xl border border-slate-200/80 dark:border-neutral-800 bg-slate-50/50 dark:bg-neutral-900/40 p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 font-mono text-xs font-bold">
                  w₁
                </span>
                <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  Weight 1
                </span>
                <span className="rounded-md bg-slate-200/60 dark:bg-neutral-800 px-2 py-0.5 text-xs font-mono font-medium text-slate-600 dark:text-slate-400">
                  x₁ = {x1}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-mono text-slate-500">
                  Contrib: <strong className={term1 >= 0 ? "text-teal-600 dark:text-teal-400" : "text-rose-500"}>{term1 >= 0 ? `+${term1.toFixed(2)}` : term1.toFixed(2)}</strong>
                </span>
                <span className="rounded-lg bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800/60 px-2.5 py-0.5 font-mono text-xs font-bold text-teal-700 dark:text-teal-300">
                  {w1 >= 0 ? `+${w1.toFixed(2)}` : w1.toFixed(2)}
                </span>
              </div>
            </div>
            <input
              type="range"
              min="-2"
              max="2"
              step="0.05"
              value={w1}
              onChange={(e) => setW1(parseFloat(e.target.value))}
              className="w-full accent-teal-500 cursor-pointer h-2 bg-slate-200 dark:bg-neutral-700 rounded-lg"
            />
            <div className="flex justify-between items-center text-[11px] text-slate-400 font-mono">
              <span>-2.0 (Inhibitory)</span>
              <span className="text-slate-600 dark:text-slate-300 font-medium">w₁ · x₁ = {term1 >= 0 ? `+${term1.toFixed(2)}` : term1.toFixed(2)}</span>
              <span>+2.0 (Excitatory)</span>
            </div>
          </div>

          {/* Weight 2 Card */}
          <div className="space-y-2.5 rounded-2xl border border-slate-200/80 dark:border-neutral-800 bg-slate-50/50 dark:bg-neutral-900/40 p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 font-mono text-xs font-bold">
                  w₂
                </span>
                <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  Weight 2
                </span>
                <span className="rounded-md bg-slate-200/60 dark:bg-neutral-800 px-2 py-0.5 text-xs font-mono font-medium text-slate-600 dark:text-slate-400">
                  x₂ = {x2}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-mono text-slate-500">
                  Contrib: <strong className={term2 >= 0 ? "text-teal-600 dark:text-teal-400" : "text-rose-500"}>{term2 >= 0 ? `+${term2.toFixed(2)}` : term2.toFixed(2)}</strong>
                </span>
                <span className="rounded-lg bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800/60 px-2.5 py-0.5 font-mono text-xs font-bold text-teal-700 dark:text-teal-300">
                  {w2 >= 0 ? `+${w2.toFixed(2)}` : w2.toFixed(2)}
                </span>
              </div>
            </div>
            <input
              type="range"
              min="-2"
              max="2"
              step="0.05"
              value={w2}
              onChange={(e) => setW2(parseFloat(e.target.value))}
              className="w-full accent-teal-500 cursor-pointer h-2 bg-slate-200 dark:bg-neutral-700 rounded-lg"
            />
            <div className="flex justify-between items-center text-[11px] text-slate-400 font-mono">
              <span>-2.0 (Inhibitory)</span>
              <span className="text-slate-600 dark:text-slate-300 font-medium">w₂ · x₂ = {term2 >= 0 ? `+${term2.toFixed(2)}` : term2.toFixed(2)}</span>
              <span>+2.0 (Excitatory)</span>
            </div>
          </div>

          {/* Weight 3 Card */}
          <div className="space-y-2.5 rounded-2xl border border-slate-200/80 dark:border-neutral-800 bg-slate-50/50 dark:bg-neutral-900/40 p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 font-mono text-xs font-bold">
                  w₃
                </span>
                <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  Weight 3
                </span>
                <span className="rounded-md bg-slate-200/60 dark:bg-neutral-800 px-2 py-0.5 text-xs font-mono font-medium text-slate-600 dark:text-slate-400">
                  x₃ = {x3}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-mono text-slate-500">
                  Contrib: <strong className={term3 >= 0 ? "text-teal-600 dark:text-teal-400" : "text-rose-500"}>{term3 >= 0 ? `+${term3.toFixed(2)}` : term3.toFixed(2)}</strong>
                </span>
                <span className="rounded-lg bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800/60 px-2.5 py-0.5 font-mono text-xs font-bold text-teal-700 dark:text-teal-300">
                  {w3 >= 0 ? `+${w3.toFixed(2)}` : w3.toFixed(2)}
                </span>
              </div>
            </div>
            <input
              type="range"
              min="-2"
              max="2"
              step="0.05"
              value={w3}
              onChange={(e) => setW3(parseFloat(e.target.value))}
              className="w-full accent-teal-500 cursor-pointer h-2 bg-slate-200 dark:bg-neutral-700 rounded-lg"
            />
            <div className="flex justify-between items-center text-[11px] text-slate-400 font-mono">
              <span>-2.0 (Inhibitory)</span>
              <span className="text-slate-600 dark:text-slate-300 font-medium">w₃ · x₃ = {term3 >= 0 ? `+${term3.toFixed(2)}` : term3.toFixed(2)}</span>
              <span>+2.0 (Excitatory)</span>
            </div>
          </div>

          {/* Bias Card */}
          <div className="space-y-2.5 rounded-2xl border border-amber-200/80 dark:border-amber-900/50 bg-amber-50/40 dark:bg-amber-950/20 p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 font-mono text-xs font-bold">
                  b
                </span>
                <span className="text-sm font-bold text-amber-900 dark:text-amber-200">
                  Neuron Bias (b)
                </span>
                <span className="rounded-md bg-amber-100/70 dark:bg-amber-900/40 px-2 py-0.5 text-xs font-mono font-medium text-amber-700 dark:text-amber-300">
                  Threshold Offset
                </span>
              </div>
              <span className="rounded-lg bg-amber-100 dark:bg-amber-900/60 border border-amber-300 dark:border-amber-700 px-2.5 py-0.5 font-mono text-xs font-bold text-amber-800 dark:text-amber-200">
                {bias >= 0 ? `+${bias.toFixed(2)}` : bias.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min="-5"
              max="5"
              step="0.1"
              value={bias}
              onChange={(e) => setBias(parseFloat(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer h-2 bg-amber-200/80 dark:bg-amber-900/60 rounded-lg"
            />
            <div className="flex justify-between items-center text-[11px] text-amber-700/80 dark:text-amber-400/80 font-mono">
              <span>-5.0 (Inhibitory shift)</span>
              <span className="font-semibold text-amber-800 dark:text-amber-300">Threshold Shift = {bias >= 0 ? `+${bias.toFixed(2)}` : bias.toFixed(2)}</span>
              <span>+5.0 (Excitatory shift)</span>
            </div>
          </div>
        </div>

        {/* Right Column (Span 6): Activation Selector & Mathematical Trace */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-5">
          {/* Activation Function Selector */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              <span>Non-Linear Activation Function f(z)</span>
              <span className="text-teal-600 dark:text-teal-400 font-mono">Select Transfer Curve</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: "relu", label: "ReLU", desc: "max(0, z)" },
                  { id: "sigmoid", label: "Sigmoid", desc: "1/(1 + e⁻ᶻ)" },
                  { id: "tanh", label: "Tanh", desc: "tanh(z)" },
                  { id: "linear", label: "Linear", desc: "f(z) = z" },
                ] as const
              ).map((act) => (
                <button
                  key={act.id}
                  onClick={() => setActivation(act.id)}
                  className={`p-3 rounded-xl text-xs font-semibold transition text-left flex flex-col gap-1 cursor-pointer border ${
                    activation === act.id
                      ? "bg-[#0F172A] dark:bg-teal-600 border-[#0F172A] dark:border-teal-500 text-white shadow-xs"
                      : "bg-white dark:bg-neutral-800/80 border-slate-200 dark:border-neutral-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-neutral-700"
                  }`}
                >
                  <span className="font-bold text-sm">{act.label}</span>
                  <span className={`text-[10px] font-mono ${activation === act.id ? "text-teal-200" : "text-slate-400"}`}>
                    {act.desc}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Mathematical Trace Breakdown */}
          <div className="rounded-2xl border border-slate-200 dark:border-neutral-800 bg-white dark:bg-[#0c1424] p-5 text-xs font-mono shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-neutral-800 pb-2 text-[11px] uppercase tracking-wider text-slate-400 font-bold">
              <span>Step-by-Step Mathematical Calculation</span>
              <span className="text-teal-600 dark:text-teal-400 font-mono font-bold">Formula Trace</span>
            </div>

            <div className="space-y-3 text-slate-700 dark:text-slate-300">
              {/* Step 1 */}
              <div className="rounded-xl bg-slate-50 dark:bg-neutral-900/60 p-3 border border-slate-100 dark:border-neutral-800/80">
                <div className="text-[10px] text-slate-400 uppercase tracking-wider mb-1">
                  1. Weighted Evidence Sum (Σ wᵢ · xᵢ)
                </div>
                <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex flex-wrap items-center justify-between gap-1">
                  <span>({x1} × {w1.toFixed(2)}) + ({x2} × {w2.toFixed(2)}) + ({x3} × {w3.toFixed(2)})</span>
                  <span className="text-teal-600 dark:text-teal-400">= {weightedSum.toFixed(2)}</span>
                </div>
              </div>

              {/* Step 2 */}
              <div className="rounded-xl bg-amber-50/40 dark:bg-amber-950/20 p-3 border border-amber-200/50 dark:border-amber-900/40">
                <div className="text-[10px] text-amber-700 dark:text-amber-400 uppercase tracking-wider mb-1">
                  2. Add Bias Offset (z = Σ + b)
                </div>
                <div className="text-xs sm:text-sm font-bold text-amber-900 dark:text-amber-200 flex flex-wrap items-center justify-between gap-1">
                  <span>{weightedSum.toFixed(2)} + ({bias >= 0 ? `+${bias.toFixed(2)}` : bias.toFixed(2)})</span>
                  <span className="text-amber-600 dark:text-amber-400">z = {z.toFixed(2)}</span>
                </div>
              </div>

              {/* Step 3 */}
              <div className="rounded-xl bg-teal-50/50 dark:bg-teal-950/30 p-3 border border-teal-200/60 dark:border-teal-800/60">
                <div className="text-[10px] text-teal-700 dark:text-teal-400 uppercase tracking-wider mb-1">
                  3. Non-Linear Activation (y = {activation.toUpperCase()}(z))
                </div>
                <div className="text-xs sm:text-sm font-extrabold text-teal-700 dark:text-teal-300 flex flex-wrap items-center justify-between gap-1">
                  <span>{activation.toUpperCase()}({z.toFixed(2)})</span>
                  <span className="text-base font-black text-teal-600 dark:text-teal-400">y = {output.toFixed(4)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Contextual Insight Callout */}
          <div className="rounded-2xl bg-slate-50 dark:bg-neutral-900/50 border border-slate-200/80 dark:border-neutral-800 p-4 text-xs text-slate-700 dark:text-slate-300 flex items-start gap-3">
            <Info className="h-5 w-5 text-teal-500 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <strong className="text-slate-900 dark:text-white">Conceptual Takeaway: </strong>
              {z <= 0 && activation === "relu" ? (
                <span>The pre-activation sum z = {z.toFixed(2)} is negative, so ReLU clipped the signal to <strong>0.00</strong> (the neuron is silenced / did not fire).</span>
              ) : bias === 0 ? (
                <span>With bias b = 0, the neuron is constrained to pass through the origin when inputs are zero. The bias term allows the firing threshold to shift independently.</span>
              ) : (
                <span>The neuron is actively firing with output y = {output.toFixed(2)}. In deep neural networks and Transformer FFNs, millions of these units compute simultaneously via matrix multiplication.</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
