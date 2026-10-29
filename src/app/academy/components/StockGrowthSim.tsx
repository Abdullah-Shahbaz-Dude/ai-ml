"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion } from "motion/react";

export type StockGrowthPart = "i" | "ii" | "all";
export type ViewMode = "diagram" | "graph" | "both";

interface Props {
  initialPart?: StockGrowthPart;
  initialViewMode?: ViewMode;
  allowSwitching?: boolean;
}

export default function StockGrowthSim({
  initialPart = "all",
  initialViewMode = "diagram",
  allowSwitching = true,
}: Props) {
  const [part, setPart] = useState<StockGrowthPart>(initialPart);
  const [viewMode, setViewMode] = useState<ViewMode>(initialViewMode);

  useEffect(() => {
    if (!allowSwitching && initialPart) {
      setPart(initialPart);
    }
  }, [initialPart, allowSwitching]);

  // Time in years t in [0, 25]
  const [years, setYears] = useState<number>(
    initialPart === "ii" ? 13.86 : initialPart === "i" ? 10 : 0
  );
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1); // 1x, 2x, 5x

  const animRef = useRef<number | null>(null);
  const lastTimestampRef = useRef<number | null>(null);

  // Model: P(t) = 5000 * e^(0.05 * t)
  const initialCapital = 5000;
  const growthRate = 0.05;

  const currentPrice = useMemo(() => {
    return Math.round(initialCapital * Math.exp(growthRate * years));
  }, [years]);

  const capitalGain = useMemo(() => {
    return Math.max(0, currentPrice - initialCapital);
  }, [currentPrice]);

  const growthMultiplier = useMemo(() => {
    return (currentPrice / initialCapital).toFixed(2);
  }, [currentPrice]);

  // Animation loop
  useEffect(() => {
    if (!isPlaying) {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      lastTimestampRef.current = null;
      return;
    }

    const step = (timestamp: number) => {
      if (!lastTimestampRef.current) {
        lastTimestampRef.current = timestamp;
      }
      const deltaSec = (timestamp - lastTimestampRef.current) / 1000;
      lastTimestampRef.current = timestamp;

      // 1 second real-time = 3 years * playbackSpeed
      const yearsPerSec = 3 * playbackSpeed;
      setYears((prev) => {
        const next = prev + deltaSec * yearsPerSec;
        if (next >= 25) {
          setIsPlaying(false);
          return 25;
        }
        return next;
      });

      animRef.current = requestAnimationFrame(step);
    };

    animRef.current = requestAnimationFrame(step);

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [isPlaying, playbackSpeed]);

  const handlePlayPause = () => {
    if (years >= 25) {
      setYears(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((p) => !p);
    }
  };

  const handleReset = () => {
    setIsPlaying(false);
    setYears(0);
  };

  const handleSeek = (newYears: number) => {
    setIsPlaying(false);
    setYears(Math.max(0, Math.min(25, newYears)));
  };

  // Fixed milestones
  const milestones = [
    { t: 0, price: 5000, label: "Year 0", desc: "Initial Investment: Rs. 5,000" },
    { t: 10, price: 8244, label: "Year 10", desc: "Part (i): Rs. 8,244" },
    { t: 13.86, price: 10000, label: "Year 13.86", desc: "Part (ii): 2x Doubling (Rs. 10,000)" },
    { t: 20, price: 13591, label: "Year 20", desc: "Long-term: Rs. 13,591" },
  ];

  // SVG coordinate system for the 2D Exponential Graph (Full-width high resolution)
  const svgW = 540;
  const svgH = 250;
  const padL = 55;
  const padR = 25;
  const padT = 25;
  const padB = 40;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const tMin = 0;
  const tMax = 25;
  const pMin = 0;
  const pMax = 18000;

  const toGraphX = (t: number) => padL + ((t - tMin) / (tMax - tMin)) * plotW;
  const toGraphY = (p: number) => svgH - padB - ((p - pMin) / (pMax - pMin)) * plotH;

  // Path for Exponential Curve
  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let t = 0; t <= 25; t += 0.5) {
      const p = initialCapital * Math.exp(growthRate * t);
      pts.push(`${toGraphX(t).toFixed(1)},${toGraphY(p).toFixed(1)}`);
    }
    return `M ${pts.join(" L ")}`;
  }, []);

  // Render 1: Capital Vault & Portfolio Diagram (Full-Width Spacious Showcase Canvas)
  const renderPhysicalDiagram = () => {
    // Dynamic vertical coordinate scaling: Rs. 0 at y=275, Rs. 18,000 at y=75
    const floorY = 275;
    const topLimitY = 75;
    const maxVal = 18000;
    const toVaultY = (val: number) => floorY - (Math.min(maxVal, val) / maxVal) * (floorY - topLimitY);

    const baseDepositY = toVaultY(5000); // ~y=219.4 (height = 55.6px)
    const doublingY = toVaultY(10000);   // ~y=163.9
    const currentTopY = toVaultY(currentPrice);
    const gainBlockH = Math.max(0, baseDepositY - currentTopY);

    return (
      <div className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6 shadow-xs space-y-5">
        {/* Visual Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/60 pb-3">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <span className="material-symbols-outlined text-lg">account_balance</span>
            </span>
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700">
              Portfolio Capital Vault • Physical Asset Accumulation
            </span>
          </div>
          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-emerald-700 font-bold shadow-2xs">
              {growthMultiplier}x Capital
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 font-semibold shadow-2xs">
              t = {years.toFixed(1)} Years
            </span>
          </div>
        </div>

        {/* 100% Full-Width Panoramic Vault Canvas */}
        <div className="relative rounded-2xl border border-slate-200 overflow-hidden bg-gradient-to-b from-emerald-50/50 via-slate-50 to-slate-100 shadow-inner p-2 sm:p-4">
          <svg viewBox="0 0 680 320" className="w-full h-auto select-none overflow-visible">
            {/* Vault Chamber Background Frame */}
            <rect x="15" y="12" width="650" height="296" rx="16" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
            <rect x="20" y="17" width="640" height="286" rx="12" fill="#F8FAFC" />

            {/* Ceiling Arch Bar */}
            <rect x="20" y="17" width="640" height="28" rx="8" fill="#0F172A" />
            <text x="340" y="35" fill="#94A3B8" fontSize="10" fontWeight="bold" textAnchor="middle" letterSpacing="2">
              BANK CAPITAL VAULT ACCUMULATION • CONTINUOUS EXPONENTIAL COMPOUNDING
            </text>

            {/* Currency Axis & Guidelines */}
            {[0, 5000, 10000, 15000, 18000].map((val) => {
              const yPos = toVaultY(val);
              const isDoubling = val === 10000;
              return (
                <g key={`vault-guideline-${val}`}>
                  <line
                    x1="68"
                    y1={yPos}
                    x2="635"
                    y2={yPos}
                    stroke={isDoubling ? "#F59E0B" : "#E2E8F0"}
                    strokeWidth={isDoubling ? "2" : "1"}
                    strokeDasharray={isDoubling ? "5 4" : "3 3"}
                  />
                  <text
                    x="62"
                    y={yPos + 4}
                    fill={isDoubling ? "#D97706" : "#64748B"}
                    fontSize={isDoubling ? "11" : "10"}
                    fontWeight={isDoubling ? "bold" : "600"}
                    textAnchor="end"
                  >
                    {val === 0 ? "Rs. 0" : `Rs. ${(val / 1000)}k`}
                  </text>
                </g>
              );
            })}

            {/* 2x Doubling Target Golden Tag */}
            <g transform={`translate(635, ${doublingY})`}>
              <rect x="-240" y="-18" width="240" height="18" rx="4" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1" />
              <text x="-120" y="-5" fill="#B45309" fontSize="10" fontWeight="bold" textAnchor="middle">
                ★ 2x DOUBLING TARGET: Rs. 10,000 (t = 13.86y)
              </text>
            </g>

            {/* Vault Solid Floor Platform */}
            <rect x="25" y={floorY} width="630" height="26" rx="4" fill="#334155" />
            <text x="340" y={floorY + 17} fill="#94A3B8" fontSize="10" fontWeight="bold" textAnchor="middle" letterSpacing="1">
              VAULT REPOSITORY FLOOR (t = 0 BASELINE)
            </text>

            {/* Pillar 1: Initial Deposit Stack (Rs. 5,000) */}
            <g transform="translate(130, 0)">
              {/* Pedestal Footing */}
              <rect x="-10" y={floorY - 2} width="200" height="6" rx="2" fill="#1E293B" />
              {/* Pillar Body */}
              <rect
                x="0"
                y={baseDepositY}
                width="180"
                height={floorY - baseDepositY}
                rx="6"
                fill="#0284C7"
                stroke="#0369A1"
                strokeWidth="1.5"
              />
              <text x="90" y={baseDepositY + 24} fill="#FFFFFF" fontSize="13" fontWeight="bold" textAnchor="middle">
                Initial: Rs. 5,000
              </text>
              <text x="90" y={baseDepositY + 41} fill="#BAE6FD" fontSize="10" fontWeight="medium" textAnchor="middle">
                Principal Deposited (t = 0)
              </text>
            </g>

            {/* Pillar 2: Dynamic Compounding Wealth Stack */}
            <g transform="translate(370, 0)">
              {/* Ghost Outline Guide for Max Potential Growth */}
              <rect
                x="-10"
                y="65"
                width="230"
                height={floorY - 65}
                rx="8"
                fill="none"
                stroke="#CBD5E1"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />

              {/* Pedestal Footing */}
              <rect x="-10" y={floorY - 2} width="230" height="6" rx="2" fill="#1E293B" />

              {/* Lower Section: Base Principal Rs. 5,000 */}
              <rect
                x="0"
                y={baseDepositY}
                width="210"
                height={floorY - baseDepositY}
                rx="6"
                fill="#0284C7"
                stroke="#0369A1"
                strokeWidth="1.5"
              />
              <text x="105" y={baseDepositY + 32} fill="#FFFFFF" fontSize="13" fontWeight="bold" textAnchor="middle">
                Principal: Rs. 5,000
              </text>

              {/* Upper Section: Dynamic Compounding Growth Block */}
              {gainBlockH > 2 && (
                <g>
                  <rect
                    x="0"
                    y={currentTopY}
                    width="210"
                    height={gainBlockH}
                    rx="6"
                    fill="#10B981"
                    stroke="#059669"
                    strokeWidth="1.5"
                  />
                  {gainBlockH > 25 && (
                    <>
                      <text
                        x="105"
                        y={currentTopY + gainBlockH / 2 + 3}
                        fill="#FFFFFF"
                        fontSize="14"
                        fontWeight="900"
                        textAnchor="middle"
                      >
                        +Rs. {capitalGain.toLocaleString()}
                      </text>
                      {gainBlockH > 45 && (
                        <text
                          x="105"
                          y={currentTopY + gainBlockH / 2 + 18}
                          fill="#D1FAE5"
                          fontSize="10"
                          fontWeight="bold"
                          textAnchor="middle"
                        >
                          Compounded Yield
                        </text>
                      )}
                    </>
                  )}
                </g>
              )}

              {/* Valuation Crown Badge at the Top of Stack */}
              <g transform={`translate(105, ${currentTopY - 28})`}>
                <rect x="-85" y="0" width="170" height="24" rx="6" fill="#0F172A" stroke="#10B981" strokeWidth="1.5" />
                <text x="0" y="16" fill="#10B981" fontSize="12" fontWeight="bold" textAnchor="middle">
                  Total: Rs. {currentPrice.toLocaleString()}
                </text>
              </g>
            </g>
          </svg>
        </div>

        {/* 3-Column Responsive Stats Row Underneath Diagram */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Card 1: Valuation */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-3.5 space-y-1">
            <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <span className="material-symbols-outlined text-sm text-emerald-600">payments</span>
              Current Market Value
            </span>
            <div className="font-mono text-2xl font-black text-emerald-800">
              Rs. {currentPrice.toLocaleString()}
            </div>
            <div className="flex items-center justify-between text-xs text-slate-600 font-mono pt-1 border-t border-emerald-200/60">
              <span>Net Profit Gain:</span>
              <span className="text-emerald-700 font-bold">+Rs. {capitalGain.toLocaleString()}</span>
            </div>
          </div>

          {/* Card 2: Growth Multiplier */}
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-1 shadow-2xs font-mono">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <span className="material-symbols-outlined text-sm text-blue-600">trending_up</span>
              Capital Multiple
            </span>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-black text-blue-600">{growthMultiplier}x</span>
              <span className="text-xs font-bold text-slate-500">of initial Rs. 5k</span>
            </div>
            {/* Progress to doubling (1.0x to 2.0x) */}
            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden mt-1">
              <div
                className={`h-2 rounded-full transition-all duration-75 ${
                  currentPrice >= 10000 ? "bg-amber-500" : "bg-blue-600"
                }`}
                style={{ width: `${Math.min(100, (currentPrice / 10000) * 100)}%` }}
              />
            </div>
          </div>

          {/* Card 3: Scenario Rule Summary */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-xs text-slate-600 space-y-1 font-mono">
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Compounding Law:
            </div>
            <div className="text-[11px] leading-relaxed">
              • Initial: P(0) = Rs. 5,000<br />
              • Continuous rate: r = 5% per annum<br />
              • Doubling time: ln(2) / 0.05 ≈ 13.86 years
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Render 2: Mathematical Exponential Graph (Full-Width High-Resolution Canvas)
  const renderMathematicalGraph = () => (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
      {/* Graph Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <span className="material-symbols-outlined text-lg">show_chart</span>
          </span>
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700">
            Exponential Curve: P(t) = 5000 e^(0.05t)
          </span>
        </div>
        <span className="font-mono text-xs font-black text-slate-800 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
          Probe: ({years.toFixed(1)} yr, Rs. {currentPrice.toLocaleString()})
        </span>
      </div>

      {/* SVG Cartesian Graph */}
      <div className="relative rounded-2xl border border-slate-200 bg-slate-900 p-3 sm:p-4 overflow-hidden shadow-inner">
        <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto select-none overflow-visible">
          {/* Horizontal Grid lines */}
          {[0, 5000, 10000, 15000].map((pVal) => (
            <g key={`grid-p-${pVal}`}>
              <line
                x1={padL}
                y1={toGraphY(pVal)}
                x2={svgW - padR}
                y2={toGraphY(pVal)}
                stroke="#1E293B"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
              <text
                x={padL - 8}
                y={toGraphY(pVal) + 3}
                fill="#64748B"
                fontSize="10"
                fontWeight="600"
                textAnchor="end"
              >
                {pVal === 0 ? "0" : `${pVal / 1000}k`}
              </text>
            </g>
          ))}

          {/* Vertical Grid lines */}
          {[0, 5, 10, 13.86, 15, 20, 25].map((tVal) => (
            <g key={`grid-t-${tVal}`}>
              <line
                x1={toGraphX(tVal)}
                y1={padT}
                x2={toGraphX(tVal)}
                y2={svgH - padB}
                stroke="#1E293B"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
              <text
                x={toGraphX(tVal)}
                y={svgH - padB + 16}
                fill={tVal === 13.86 ? "#F59E0B" : tVal === 10 ? "#38BDF8" : "#64748B"}
                fontSize="10"
                fontWeight={tVal === 13.86 || tVal === 10 ? "bold" : "600"}
                textAnchor="middle"
              >
                {tVal === 13.86 ? "13.9y" : `${tVal}y`}
              </text>
            </g>
          ))}

          {/* Doubling Target Line at Rs. 10,000 */}
          <line
            x1={padL}
            y1={toGraphY(10000)}
            x2={svgW - padR}
            y2={toGraphY(10000)}
            stroke="#F59E0B"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <text
            x={svgW - padR - 6}
            y={toGraphY(10000) - 5}
            fill="#F59E0B"
            fontSize="10"
            fontWeight="bold"
            textAnchor="end"
          >
            Doubling Target: Rs. 10,000 (t = 13.86y)
          </text>

          {/* Axes */}
          <line x1={padL} y1={svgH - padB} x2={svgW - padR} y2={svgH - padB} stroke="#475569" strokeWidth="1.5" />
          <line x1={padL} y1={padT} x2={padL} y2={svgH - padB} stroke="#475569" strokeWidth="1.5" />

          {/* Axis Labels */}
          <text x={svgW - padR} y={svgH - padB - 8} fill="#94A3B8" fontSize="10" fontWeight="bold" textAnchor="end">
            Time t (Years) →
          </text>
          <text x={padL + 8} y={padT - 8} fill="#94A3B8" fontSize="10" fontWeight="bold">
            ↑ Stock Price P (Rs.)
          </text>

          {/* Exponential Curve */}
          <path d={curvePath} fill="none" stroke="#10B981" strokeWidth="3.5" strokeLinecap="round" />

          {/* Milestone Dots */}
          {milestones.map((m) => {
            const mx = toGraphX(m.t);
            const my = toGraphY(m.price);
            const isMatch = Math.abs(years - m.t) <= 0.6;
            return (
              <g key={`m-${m.t}`}>
                <circle
                  cx={mx}
                  cy={my}
                  r={isMatch ? 6.5 : 4.5}
                  fill={m.t === 13.86 ? "#F59E0B" : m.t === 10 ? "#38BDF8" : "#10B981"}
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
                <text
                  x={mx + (m.t > 15 ? -10 : 10)}
                  y={my - 8}
                  fill="#E2E8F0"
                  fontSize="10"
                  fontWeight="bold"
                  textAnchor={m.t > 15 ? "end" : "start"}
                >
                  {m.label} (Rs. {m.price.toLocaleString()})
                </text>
              </g>
            );
          })}

          {/* Active Tracking Dot with Crosshairs */}
          <line
            x1={padL}
            y1={toGraphY(currentPrice)}
            x2={toGraphX(years)}
            y2={toGraphY(currentPrice)}
            stroke="#F43F5E"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          <line
            x1={toGraphX(years)}
            y1={toGraphY(currentPrice)}
            x2={toGraphX(years)}
            y2={svgH - padB}
            stroke="#F43F5E"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          <circle
            cx={toGraphX(years)}
            cy={toGraphY(currentPrice)}
            r="6.5"
            fill="#F43F5E"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            className="animate-pulse"
          />
        </svg>
      </div>

      {/* Mathematical Step Box */}
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 font-mono text-xs text-slate-800 space-y-1">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
          Algebraic Step Evaluation:
        </span>
        <div className="font-semibold text-emerald-950 break-all text-xs sm:text-sm">
          P({years.toFixed(1)}) = 5000 × e^(0.05 × {years.toFixed(1)}) = 5000 × e^{((0.05 * years)).toFixed(3)} ={" "}
          <span className="text-emerald-700 font-black">Rs. {currentPrice.toLocaleString()}</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="my-6 not-prose w-full rounded-3xl border-2 border-slate-200/90 bg-white p-5 sm:p-7 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <span className="material-symbols-outlined text-[16px]">trending_up</span>
            </span>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-600">
              Financial Modeling • Example 12
            </span>
          </div>
          <h3 className="text-lg sm:text-2xl font-bold text-[#0F172A] mt-0.5">
            Stock Exponential Growth: P(t) = 5000 e^(0.05t)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Capital growth portfolio vault synchronized with continuous compounding exponential curve.
          </p>
        </div>

        {/* Subpart Tabs */}
        {allowSwitching && (
          <div className="flex items-center bg-slate-100/90 p-1 rounded-xl border border-slate-200 text-xs font-bold font-mono self-start sm:self-auto gap-1">
            <button
              type="button"
              onClick={() => {
                setPart("all");
                handleSeek(0);
              }}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                part === "all"
                  ? "bg-[#0F172A] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => {
                setPart("i");
                handleSeek(10);
              }}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                part === "i"
                  ? "bg-[#0F172A] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Part (i): 10 Years
            </button>
            <button
              type="button"
              onClick={() => {
                setPart("ii");
                handleSeek(13.86);
              }}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                part === "ii"
                  ? "bg-[#0F172A] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Part (ii): 2x Doubling
            </button>
          </div>
        )}
      </div>

      {/* View Mode Switcher: Physical Diagram vs Graph vs Both (Stacked) */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-100/90 p-1.5 rounded-2xl border border-slate-200/80">
        <span className="text-[11px] font-mono font-bold text-slate-500 uppercase px-2 flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[15px] text-emerald-600">visibility</span>
          Arrange Display View:
        </span>
        <div className="flex items-center gap-1 font-mono text-xs font-bold">
          <button
            type="button"
            onClick={() => setViewMode("diagram")}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
              viewMode === "diagram"
                ? "bg-[#0F172A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 bg-white/60 hover:bg-white border border-transparent"
            }`}
          >
            <span className="material-symbols-outlined text-sm">account_balance</span>
            <span>Portfolio Vault</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode("graph")}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
              viewMode === "graph"
                ? "bg-[#0F172A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 bg-white/60 hover:bg-white border border-transparent"
            }`}
          >
            <span className="material-symbols-outlined text-sm">show_chart</span>
            <span>Exponential Graph</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode("both")}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
              viewMode === "both"
                ? "bg-[#0F172A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 bg-white/60 hover:bg-white border border-transparent"
            }`}
          >
            <span className="material-symbols-outlined text-sm">view_agenda</span>
            <span>Both (Stacked)</span>
          </button>
        </div>
      </div>

      {/* Main Interactive Stage: Render selected view full-width */}
      <div className="space-y-6">
        {viewMode === "diagram" && renderPhysicalDiagram()}
        {viewMode === "graph" && renderMathematicalGraph()}
        {viewMode === "both" && (
          <div className="space-y-6">
            {renderPhysicalDiagram()}
            {renderMathematicalGraph()}
          </div>
        )}
      </div>

      {/* Bottom Controls Bar */}
      <div className="space-y-4 bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Play/Pause & Reset */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePlayPause}
              className={`px-4 py-2 rounded-xl text-xs font-bold font-mono transition-all cursor-pointer flex items-center gap-1.5 shadow-xs ${
                isPlaying
                  ? "bg-amber-600 text-white hover:bg-amber-700"
                  : "bg-[#0F172A] text-white hover:bg-slate-800"
              }`}
            >
              <span className="material-symbols-outlined text-sm">
                {isPlaying ? "pause" : "play_arrow"}
              </span>
              <span>{isPlaying ? "Pause" : "Simulate Growth"}</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="px-3 py-2 rounded-xl text-xs font-bold font-mono bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 transition-all cursor-pointer flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-sm">restart_alt</span>
              <span>Reset</span>
            </button>

            {/* Speed Toggle */}
            <div className="flex items-center bg-white p-0.5 rounded-lg border border-slate-200 text-[11px] font-mono font-bold">
              {[1, 2, 5].map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => setPlaybackSpeed(spd)}
                  className={`px-2 py-1 rounded transition-all cursor-pointer ${
                    playbackSpeed === spd
                      ? "bg-emerald-600 text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>

          {/* Quick Subpart Snap Buttons */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono font-bold">
            <span className="text-slate-400 text-[11px] mr-1">Snap To:</span>
            {milestones.map((m) => (
              <button
                key={m.t}
                type="button"
                onClick={() => handleSeek(m.t)}
                className={`px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                  Math.abs(years - m.t) < 0.3
                    ? "bg-emerald-600 text-white border-emerald-700 shadow-xs"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {m.label} (Rs. {m.price.toLocaleString()})
              </button>
            ))}
          </div>
        </div>

        {/* Years Scrub Slider - Anti-vibration 3-row layout */}
        <div className="space-y-2">
          {/* Centered Live Readout Badge */}
          <div className="flex items-center justify-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white border border-emerald-200/90 shadow-2xs font-mono text-xs font-bold text-emerald-700 tabular-nums whitespace-nowrap">
              <span className="material-symbols-outlined text-sm text-emerald-600">schedule</span>
              <span>t = {years.toFixed(1)} Years</span>
              <span className="text-slate-300">•</span>
              <span>Valuation: Rs. {currentPrice.toLocaleString()}</span>
              <span className="text-slate-300">•</span>
              <span className="text-slate-500 font-semibold">{growthMultiplier}x Capital</span>
            </div>
          </div>

          <input
            type="range"
            min="0"
            max="25"
            step="0.05"
            value={years}
            onChange={(e) => handleSeek(parseFloat(e.target.value))}
            className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none accent-emerald-600 cursor-pointer"
          />

          <div className="flex items-center justify-between text-[11px] font-mono font-semibold text-slate-500 select-none pt-0.5">
            <span>Year 0 (Rs. 5k)</span>
            <span className="text-amber-700 font-bold">★ Year 13.9 (Doubled: Rs. 10k)</span>
            <span>Year 25 (Rs. 17.5k)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
