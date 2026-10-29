"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";

export type LakeDecayPart = "i" | "ii" | "all";
export type ViewMode = "diagram" | "graph" | "both";

interface Props {
  initialPart?: LakeDecayPart;
  initialViewMode?: ViewMode;
  allowSwitching?: boolean;
}

export default function LakePollutionDecaySim({
  initialPart = "all",
  initialViewMode = "diagram",
  allowSwitching = true,
}: Props) {
  const [part, setPart] = useState<LakeDecayPart>(initialPart);
  const [viewMode, setViewMode] = useState<ViewMode>(initialViewMode);

  useEffect(() => {
    if (!allowSwitching && initialPart) {
      setPart(initialPart);
    }
  }, [initialPart, allowSwitching]);

  // Days elapsed t in [0, 120] days
  const [days, setDays] = useState<number>(initialPart === "ii" ? 99 : initialPart === "i" ? 4 : 0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1); // 1x, 2x, 5x

  const animRef = useRef<number | null>(null);
  const lastTimestampRef = useRef<number | null>(null);

  // Pollutant formula: C(t) = 100 / sqrt(t + 1)
  const currentPpm = useMemo(() => {
    const raw = 100 / Math.sqrt(days + 1);
    return Math.round(raw * 100) / 100;
  }, [days]);

  // Ecological safety status
  const safetyStatus = useMemo(() => {
    if (currentPpm <= 10) {
      return {
        label: "SAFE ECOSYSTEM (≤ 10 ppm) ✓",
        subtext: "Water is completely safe for fish, aquatic flora, and regional water supply reservoirs.",
        col: "bg-emerald-50 text-emerald-800 border-emerald-300",
        badgeCol: "bg-emerald-500",
        waterFill: "#0EA5E9",
        waterMurkiness: 0,
        fishVisible: true,
      };
    }
    if (currentPpm <= 50) {
      return {
        label: "MODERATE / ELEVATED (10–50 ppm) ⚠️",
        subtext: "Sediment settling in progress; natural aquatic breakdown underway.",
        col: "bg-amber-50 text-amber-800 border-amber-300",
        badgeCol: "bg-amber-500",
        waterFill: "#0284C7",
        waterMurkiness: 0.35,
        fishVisible: false,
      };
    }
    return {
      label: "CRITICAL CONTAMINATION (> 50 ppm) ⛔",
      subtext: "Heavy industrial pollutant concentration. High chemical toxicity for marine organisms.",
      col: "bg-rose-50 text-rose-800 border-rose-300",
      badgeCol: "bg-rose-500",
      waterFill: "#475569",
      waterMurkiness: 0.85,
      fishVisible: false,
    };
  }, [currentPpm]);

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

      // 1 second real-time = 15 days * playbackSpeed
      const daysPerSec = 15 * playbackSpeed;
      setDays((prev) => {
        const next = prev + deltaSec * daysPerSec;
        if (next >= 120) {
          setIsPlaying(false);
          return 120;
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
    if (days >= 120) {
      setDays(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((p) => !p);
    }
  };

  const handleReset = () => {
    setIsPlaying(false);
    setDays(0);
  };

  const handleSeek = (newDays: number) => {
    setIsPlaying(false);
    setDays(Math.max(0, Math.min(120, newDays)));
  };

  // Fixed milestones
  const milestones = [
    { t: 0, ppm: 100.0, label: "Day 0", desc: "Initial Spill: 100 ppm" },
    { t: 4, ppm: 44.72, label: "Day 4", desc: "Part (i): 44.72 ppm" },
    { t: 24, ppm: 20.0, label: "Day 24", desc: "Midpoint: 20 ppm" },
    { t: 99, ppm: 10.0, label: "Day 99", desc: "Part (ii): Safe 10 ppm" },
  ];

  // SVG coordinate system for the 2D Cartesian Decay Graph (Full-width 560x260)
  const svgW = 560;
  const svgH = 260;
  const padL = 50;
  const padR = 24;
  const padT = 20;
  const padB = 36;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const tMin = 0;
  const tMax = 120;
  const cMin = 0;
  const cMax = 110;

  const toGraphX = (t: number) => padL + ((t - tMin) / (tMax - tMin)) * plotW;
  const toGraphY = (c: number) => svgH - padB - ((c - cMin) / (cMax - cMin)) * plotH;

  // Generate curve path
  const curvePts = useMemo(() => {
    const pts: string[] = [];
    for (let t = 0; t <= 120; t += 1) {
      const c = 100 / Math.sqrt(t + 1);
      pts.push(`${toGraphX(t).toFixed(1)},${toGraphY(c).toFixed(1)}`);
    }
    return pts.join(" L ");
  }, []);

  // Pollutant particles generator for 460px wide lake
  const particles = useMemo(() => {
    const arr = [];
    const count = Math.round(currentPpm * 0.9); // 0 to 90 visible particles
    for (let i = 0; i < 90; i++) {
      const px = 20 + ((i * 47) % 420);
      const py = 60 + ((i * 31) % 115);
      arr.push({ x: px, y: py, visible: i < count });
    }
    return arr;
  }, [currentPpm]);

  // Render Component: Physical Lake Diagram
  const renderPhysicalDiagram = () => (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 flex flex-col justify-between space-y-4">
      <div className="flex items-center justify-between border-b border-slate-200/60 pb-2">
        <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
          <span className="material-symbols-outlined text-sm text-sky-600">nature</span>
          Physical Lake Cross-Section Diagram
        </span>
        <span className="font-mono text-xs font-black text-sky-700 bg-white px-2.5 py-0.5 rounded border border-sky-200">
          Day {days.toFixed(1)} • {currentPpm} ppm
        </span>
      </div>

      {/* Lake Canvas */}
      <div className="relative rounded-2xl border border-slate-200 overflow-hidden bg-gradient-to-b from-sky-100 via-sky-50 to-slate-100 shadow-inner">
        <svg viewBox="0 0 460 200" className="w-full h-auto select-none">
          {/* Sky and sun */}
          <circle cx="420" cy="25" r="14" fill="#FDE047" opacity="0.9" />
          <path d="M 0 45 Q 110 32, 230 40 T 460 38 L 460 50 L 0 50 Z" fill="#94A3B8" opacity="0.35" />

          {/* Distant Shoreline Trees */}
          <polygon points="20,50 32,28 44,50" fill="#15803D" />
          <polygon points="36,50 46,32 56,50" fill="#166534" />
          <polygon points="80,50 90,30 100,50" fill="#15803D" />
          <polygon points="360,50 372,28 384,50" fill="#15803D" />
          <polygon points="380,50 390,32 400,50" fill="#166534" />
          <polygon points="410,50 422,30 434,50" fill="#15803D" />

          {/* Water Body Surface & Depth */}
          <defs>
            <linearGradient id="lakeWaterWide" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={safetyStatus.waterFill} stopOpacity="0.8" />
              <stop offset="100%" stopColor="#0369A1" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="murkWide" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4C1D95" stopOpacity={safetyStatus.waterMurkiness * 0.75} />
              <stop offset="100%" stopColor="#1E1B4B" stopOpacity={safetyStatus.waterMurkiness * 0.95} />
            </linearGradient>
          </defs>

          {/* Lake Basin Water */}
          <rect x="0" y="50" width="460" height="135" fill="url(#lakeWaterWide)" />
          {/* Murky Contaminant Overlay */}
          <rect x="0" y="50" width="460" height="135" fill="url(#murkWide)" />

          {/* Water Surface Wave Lines */}
          <path
            d="M 0 50 Q 40 47, 80 50 T 160 50 T 240 50 T 320 50 T 400 50 T 460 50"
            fill="none"
            stroke="#BAE6FD"
            strokeWidth="2"
            opacity="0.8"
          />

          {/* Suspended Pollutant Particles */}
          {particles.map(
            (p, idx) =>
              p.visible && (
                <circle
                  key={`part-${idx}`}
                  cx={p.x}
                  cy={p.y}
                  r="2.2"
                  fill="#C084FC"
                  opacity="0.85"
                />
              )
          )}

          {/* Lakebed / Rocks & Flora */}
          <path
            d="M 0 185 Q 80 180, 160 184 T 320 182 T 460 185 L 460 200 L 0 200 Z"
            fill="#78716C"
          />
          <circle cx="55" cy="186" r="7" fill="#57534E" />
          <circle cx="95" cy="188" r="9" fill="#44403C" />
          <circle cx="210" cy="187" r="8" fill="#57534E" />
          <circle cx="330" cy="188" r="10" fill="#44403C" />
          <circle cx="410" cy="187" r="8" fill="#57534E" />

          {/* Aquatic Plants */}
          <path
            d="M 75 186 Q 70 155, 80 135"
            fill="none"
            stroke={safetyStatus.fishVisible ? "#22C55E" : "#A16207"}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M 260 186 Q 268 155, 255 130"
            fill="none"
            stroke={safetyStatus.fishVisible ? "#22C55E" : "#A16207"}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M 370 186 Q 378 158, 368 135"
            fill="none"
            stroke={safetyStatus.fishVisible ? "#22C55E" : "#A16207"}
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Swimming Fish (Visible when safe C <= 10 ppm) */}
          {safetyStatus.fishVisible && (
            <g className="animate-pulse">
              {/* Fish 1 */}
              <path d="M 140 105 Q 155 98, 170 105 L 178 100 L 178 110 Z" fill="#F97316" />
              <circle cx="145" cy="103" r="1.5" fill="#000" />
              {/* Fish 2 */}
              <path d="M 280 135 Q 295 128, 310 135 L 318 130 L 318 140 Z" fill="#EAB308" />
              <circle cx="285" cy="133" r="1.5" fill="#000" />
              {/* Fish 3 */}
              <path d="M 200 155 Q 212 149, 225 155 L 231 151 L 231 159 Z" fill="#38BDF8" />
              <circle cx="204" cy="153" r="1.5" fill="#000" />
            </g>
          )}

          {/* Safe Threshold Depth Line at C = 10 */}
          <line x1="0" y1="145" x2="460" y2="145" stroke="#10B981" strokeWidth="1.5" strokeDasharray="4 4" />
          <rect x="8" y="132" width="150" height="15" rx="3" fill="#0F172A" opacity="0.8" />
          <text x="14" y="143" fill="#10B981" fontSize="9" fontWeight="bold">
            10 ppm Safe Ecosystem Threshold
          </text>
        </svg>
      </div>

      {/* Live Ecological Status Card */}
      <div className={`p-4 rounded-xl border text-xs leading-relaxed space-y-1 transition-all ${safetyStatus.col}`}>
        <div className="font-bold flex items-center gap-1.5 text-sm">
          <span className={`h-2.5 w-2.5 rounded-full ${safetyStatus.badgeCol} inline-block animate-pulse`}></span>
          <span>{safetyStatus.label}</span>
        </div>
        <p className="text-xs opacity-95">{safetyStatus.subtext}</p>
      </div>
    </div>
  );

  // Render Component: Mathematical Decay Graph
  const renderMathematicalGraph = () => (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 flex flex-col justify-between space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
        <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
          <span className="material-symbols-outlined text-sm text-sky-600">show_chart</span>
          Mathematical Decay Graph: C(t) = 100 / √(t + 1)
        </span>
        <span className="font-mono text-xs font-black text-slate-800 bg-slate-100 px-2.5 py-0.5 rounded border border-slate-200">
          Point: ({days.toFixed(1)} d, {currentPpm} ppm)
        </span>
      </div>

      {/* SVG Cartesian Graph */}
      <div className="relative rounded-xl border border-slate-200 bg-slate-900 p-2 overflow-hidden shadow-inner">
        <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto select-none">
          {/* Grid lines */}
          {[0, 20, 40, 60, 80, 100].map((c) => (
            <g key={`grid-y-${c}`}>
              <line
                x1={padL}
                y1={toGraphY(c)}
                x2={svgW - padR}
                y2={toGraphY(c)}
                stroke="#1E293B"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
              <text
                x={padL - 8}
                y={toGraphY(c) + 3}
                fill="#64748B"
                fontSize="10"
                fontWeight="600"
                textAnchor="end"
              >
                {c}
              </text>
            </g>
          ))}

          {[0, 10, 20, 40, 60, 80, 99, 120].map((t) => (
            <g key={`grid-x-${t}`}>
              <line
                x1={toGraphX(t)}
                y1={padT}
                x2={toGraphX(t)}
                y2={svgH - padB}
                stroke="#1E293B"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
              <text
                x={toGraphX(t)}
                y={svgH - padB + 16}
                fill={t === 99 ? "#10B981" : "#64748B"}
                fontSize="10"
                fontWeight={t === 99 ? "bold" : "600"}
                textAnchor="middle"
              >
                {t}d
              </text>
            </g>
          ))}

          {/* Safe Threshold Line at C = 10 ppm */}
          <line
            x1={padL}
            y1={toGraphY(10)}
            x2={svgW - padR}
            y2={toGraphY(10)}
            stroke="#10B981"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <text
            x={svgW - padR - 6}
            y={toGraphY(10) - 5}
            fill="#10B981"
            fontSize="10"
            fontWeight="bold"
            textAnchor="end"
          >
            Safe Threshold: C = 10 ppm (t ≥ 99 days)
          </text>

          {/* Axes */}
          <line x1={padL} y1={svgH - padB} x2={svgW - padR} y2={svgH - padB} stroke="#475569" strokeWidth="1.5" />
          <line x1={padL} y1={padT} x2={padL} y2={svgH - padB} stroke="#475569" strokeWidth="1.5" />

          {/* Axis labels */}
          <text x={svgW - padR} y={svgH - padB - 8} fill="#94A3B8" fontSize="10" fontWeight="bold" textAnchor="end">
            Time t (Days) →
          </text>
          <text x={padL + 8} y={padT + 12} fill="#94A3B8" fontSize="10" fontWeight="bold">
            ↑ Concentration C (ppm)
          </text>

          {/* Decay Curve Path */}
          <path
            d={`M ${curvePts}`}
            fill="none"
            stroke="#38BDF8"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* Target Milestone Dots */}
          {milestones.map((m) => {
            const mx = toGraphX(m.t);
            const my = toGraphY(m.ppm);
            const isClose = Math.abs(days - m.t) <= 1.5;
            return (
              <g key={`m-${m.t}`}>
                <circle
                  cx={mx}
                  cy={my}
                  r={isClose ? 6.5 : 4.5}
                  fill={m.t === 99 ? "#10B981" : m.t === 4 ? "#F59E0B" : "#38BDF8"}
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
                <text
                  x={mx + (m.t > 80 ? -10 : 10)}
                  y={my - 8}
                  fill="#E2E8F0"
                  fontSize="10"
                  fontWeight="bold"
                  textAnchor={m.t > 80 ? "end" : "start"}
                >
                  {m.label} ({m.ppm} ppm)
                </text>
              </g>
            );
          })}

          {/* Current Active Probe Point with Dashed Crosshairs */}
          <line
            x1={padL}
            y1={toGraphY(currentPpm)}
            x2={toGraphX(days)}
            y2={toGraphY(currentPpm)}
            stroke="#F43F5E"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          <line
            x1={toGraphX(days)}
            y1={toGraphY(currentPpm)}
            x2={toGraphX(days)}
            y2={svgH - padB}
            stroke="#F43F5E"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          <circle
            cx={toGraphX(days)}
            cy={toGraphY(currentPpm)}
            r="6.5"
            fill="#F43F5E"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            className="animate-pulse"
          />
        </svg>
      </div>

      {/* Mathematical Substitution Step Box */}
      <div className="rounded-xl border border-sky-200/80 bg-sky-50/60 p-3 font-mono text-xs text-slate-800 space-y-1">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
          Algebraic Step Substitution:
        </span>
        <div className="font-semibold text-sky-950 break-all text-xs sm:text-sm">
          C({days.toFixed(1)}) = 100 / √({days.toFixed(1)} + 1) = 100 / √{(days + 1).toFixed(2)} ={" "}
          <span className="text-sky-600 font-black">{currentPpm} ppm</span>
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
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
              <span className="material-symbols-outlined text-[16px]">water_drop</span>
            </span>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-sky-600">
              Physical Modeling • Example 13
            </span>
          </div>
          <h3 className="text-lg sm:text-2xl font-bold text-[#0F172A] mt-0.5">
            Lake Pollutant Decay: C(t) = 100 / √(t + 1)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Lake purification cross-section synchronized with algebraic decay trajectory graph.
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
                handleSeek(4);
              }}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                part === "i"
                  ? "bg-[#0F172A] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Part (i): t = 4 d
            </button>
            <button
              type="button"
              onClick={() => {
                setPart("ii");
                handleSeek(99);
              }}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                part === "ii"
                  ? "bg-[#0F172A] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Part (ii): C &lt; 10
            </button>
          </div>
        )}
      </div>

      {/* View Mode Switcher: Physical Diagram vs Graph vs Both (Stacked) */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-100/90 p-1.5 rounded-2xl border border-slate-200/80">
        <span className="text-[11px] font-mono font-bold text-slate-500 uppercase px-2 flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[15px] text-sky-600">visibility</span>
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
            <span className="material-symbols-outlined text-sm">nature</span>
            <span>Physical Lake Diagram</span>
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
            <span>Mathematical Decay Graph</span>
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
            <span className="material-symbols-outlined text-sm">splitscreen</span>
            <span>Both (Stacked)</span>
          </button>
        </div>
      </div>

      {/* Main Display Area (Full-Width according to viewMode) */}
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
              <span>{isPlaying ? "Pause" : "Simulate Days"}</span>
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
                      ? "bg-[#00A890] text-white"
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
                  Math.abs(days - m.t) < 0.5
                    ? "bg-sky-500 text-white border-sky-600 shadow-xs"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {m.label} ({m.ppm} ppm)
              </button>
            ))}
          </div>
        </div>

        {/* Days Scrub Slider - Anti-vibration 3-row layout */}
        <div className="space-y-2">
          {/* Centered Live Readout Badge */}
          <div className="flex items-center justify-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white border border-sky-200/90 shadow-2xs font-mono text-xs font-bold text-sky-700 tabular-nums whitespace-nowrap">
              <span className="material-symbols-outlined text-sm text-sky-600">schedule</span>
              <span>t = {days.toFixed(1)} Days</span>
              <span className="text-slate-300">•</span>
              <span>Concentration: {currentPpm.toFixed(2)} ppm</span>
              <span className="text-slate-300">•</span>
              <span className="text-slate-500 font-semibold">{currentPpm <= 10 ? "Safe (≤10ppm)" : "Contaminated"}</span>
            </div>
          </div>

          <input
            type="range"
            min="0"
            max="120"
            step="0.2"
            value={days}
            onChange={(e) => handleSeek(parseFloat(e.target.value))}
            className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none accent-sky-500 cursor-pointer"
          />

          <div className="flex items-center justify-between text-[11px] font-mono font-semibold text-slate-500 select-none pt-0.5">
            <span>Day 0 (100 ppm)</span>
            <span className="text-emerald-700 font-bold">★ Day 99 (Safe: 10 ppm)</span>
            <span>Day 120 (9.1 ppm)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
