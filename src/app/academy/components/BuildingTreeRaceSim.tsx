"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion } from "motion/react";

export type BuildingTreePart = "i" | "ii" | "all";
export type ViewMode = "diagram" | "graph" | "both";

interface Props {
  initialPart?: BuildingTreePart;
  initialViewMode?: ViewMode;
  allowSwitching?: boolean;
}

export default function BuildingTreeRaceSim({
  initialPart = "all",
  initialViewMode = "diagram",
  allowSwitching = true,
}: Props) {
  const [part, setPart] = useState<BuildingTreePart>(initialPart);
  const [viewMode, setViewMode] = useState<ViewMode>(initialViewMode);

  useEffect(() => {
    if (!allowSwitching && initialPart) {
      setPart(initialPart);
    }
  }, [initialPart, allowSwitching]);

  // Timeline t in [0, 18] months
  const [months, setMonths] = useState<number>(
    initialPart === "i" || initialPart === "ii" ? 13.66 : 0
  );
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1); // 1x, 2x, 4x

  const animRef = useRef<number | null>(null);
  const lastTimestampRef = useRef<number | null>(null);

  // Formulas
  // Building: H(t) = 100 + 20t
  // Tree: T(t) = 50 + 10t + t^2
  const buildingHeight = useMemo(() => {
    return Math.round((100 + 20 * months) * 10) / 10;
  }, [months]);

  const treeHeight = useMemo(() => {
    return Math.round((50 + 10 * months + months * months) * 10) / 10;
  }, [months]);

  const heightDiff = useMemo(() => {
    return Math.round(Math.abs(buildingHeight - treeHeight) * 10) / 10;
  }, [buildingHeight, treeHeight]);

  const raceStatus = useMemo(() => {
    if (Math.abs(months - 13.66) <= 0.25) {
      return {
        label: "TIED HEIGHT! 373.2 METERS (Q4 INTERSECTION) ★",
        subtext: "Both the high-rise building and the giant tree reach exactly 373.2 m at 13.66 months.",
        col: "bg-emerald-50 text-emerald-800 border-emerald-300",
        badgeCol: "bg-emerald-500",
      };
    }
    if (buildingHeight > treeHeight) {
      return {
        label: `BUILDING LEADS BY +${heightDiff} METERS`,
        subtext: "Constant linear building construction velocity maintains an early advantage.",
        col: "bg-blue-50 text-blue-800 border-blue-300",
        badgeCol: "bg-blue-500",
      };
    }
    return {
      label: `TREE OVERTAKES BY +${heightDiff} METERS!`,
      subtext: "Quadratic growth acceleration outpaces the constant linear construction speed.",
      col: "bg-teal-50 text-teal-800 border-teal-300",
      badgeCol: "bg-teal-500",
    };
  }, [months, buildingHeight, treeHeight, heightDiff]);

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

      // 1 second real-time = 2.5 months * playbackSpeed
      const monthsPerSec = 2.5 * playbackSpeed;
      setMonths((prev) => {
        const next = prev + deltaSec * monthsPerSec;
        if (next >= 18) {
          setIsPlaying(false);
          return 18;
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
    if (months >= 18) {
      setMonths(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((p) => !p);
    }
  };

  const handleReset = () => {
    setIsPlaying(false);
    setMonths(0);
  };

  const handleSeek = (newMonths: number) => {
    setIsPlaying(false);
    setMonths(Math.max(0, Math.min(18, newMonths)));
  };

  // Fixed milestones
  const milestones = [
    { t: 0, label: "Month 0", desc: "Start: B=100m, T=50m" },
    { t: 5, label: "Month 5", desc: "B=200m, T=125m" },
    { t: 10, label: "Month 10", desc: "B=300m, T=250m" },
    { t: 13.66, label: "Month 13.66", desc: "Tied: 373.2m (Q4 Solution)" },
    { t: 16, label: "Month 16", desc: "Tree Overtaking" },
  ];

  // SVG coordinate system for the 2D Trajectory Graph (Full-width 560x260)
  const svgW = 560;
  const svgH = 260;
  const padL = 50;
  const padR = 24;
  const padT = 20;
  const padB = 36;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const tMin = 0;
  const tMax = 18;
  const hMin = 0;
  const hMax = 440;

  const toGraphX = (t: number) => padL + ((t - tMin) / (tMax - tMin)) * plotW;
  const toGraphY = (h: number) => svgH - padB - ((h - hMin) / (hMax - hMin)) * plotH;

  // Paths
  const buildingPath = useMemo(() => {
    const x1 = toGraphX(0);
    const y1 = toGraphY(100);
    const x2 = toGraphX(18);
    const y2 = toGraphY(100 + 20 * 18);
    return `M ${x1},${y1} L ${x2},${y2}`;
  }, []);

  const treePath = useMemo(() => {
    const pts: string[] = [];
    for (let t = 0; t <= 18; t += 0.5) {
      const h = 50 + 10 * t + t * t;
      pts.push(`${toGraphX(t).toFixed(1)},${toGraphY(h).toFixed(1)}`);
    }
    return `M ${pts.join(" L ")}`;
  }, []);

  // Physical Elevation View Scaling (0 to 420m) for 460px wide diagram
  const toElevY = (h: number) => 180 - (h / 420) * 160;

  // Render Component: Physical Elevation Diagram
  const renderPhysicalDiagram = () => (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 flex flex-col justify-between space-y-4">
      <div className="flex items-center justify-between border-b border-slate-200/60 pb-2">
        <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
          <span className="material-symbols-outlined text-sm text-[#00A890]">domain</span>
          Physical Construction vs. Nature Elevation View
        </span>
        <div className="flex items-center gap-2 text-xs font-mono font-bold">
          <span className="text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded border border-blue-200">
            Building: {buildingHeight}m
          </span>
          <span className="text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
            Tree: {treeHeight}m
          </span>
        </div>
      </div>

      {/* Elevation Canvas */}
      <div className="relative rounded-2xl border border-slate-200 overflow-hidden bg-gradient-to-b from-sky-100 via-sky-50 to-slate-100 shadow-inner">
        <svg viewBox="0 0 460 200" className="w-full h-auto select-none">
          {/* Sun */}
          <circle cx="430" cy="22" r="12" fill="#FDE047" opacity="0.8" />

          {/* Elevation Meter Scale (Left) */}
          <line x1="38" y1="20" x2="38" y2="180" stroke="#94A3B8" strokeWidth="1.5" />
          {[0, 100, 200, 300, 373.2, 400].map((hMark) => {
            const yPos = toElevY(hMark);
            return (
              <g key={`scale-${hMark}`}>
                <line x1="32" y1={yPos} x2="44" y2={yPos} stroke="#64748B" strokeWidth="1" />
                <text x="30" y={yPos + 3} fill="#64748B" fontSize="9" fontWeight="600" textAnchor="end">
                  {hMark === 373.2 ? "373m" : `${hMark}m`}
                </text>
              </g>
            );
          })}

          {/* Ground level */}
          <rect x="0" y="180" width="460" height="20" fill="#475569" />
          <line x1="0" y1="180" x2="460" y2="180" stroke="#334155" strokeWidth="2" />
          <text x="230" y="194" fill="#94A3B8" fontSize="9" fontWeight="bold" textAnchor="middle">
            Ground Level (0 Meters Baseline)
          </text>

          {/* High-Rise Building (Center-Left: x = 110 to 210) */}
          {(() => {
            const bY = toElevY(buildingHeight);
            const bH = 180 - bY;
            return (
              <g>
                {/* Tower Body */}
                <rect
                  x="110"
                  y={bY}
                  width="100"
                  height={bH}
                  fill="#0284C7"
                  stroke="#0F172A"
                  strokeWidth="2"
                />
                {/* Windows Grid */}
                <line x1="135" y1={bY} x2="135" y2="180" stroke="#38BDF8" strokeWidth="1.5" strokeDasharray="4 4" />
                <line x1="160" y1={bY} x2="160" y2="180" stroke="#38BDF8" strokeWidth="1.5" strokeDasharray="4 4" />
                <line x1="185" y1={bY} x2="185" y2="180" stroke="#38BDF8" strokeWidth="1.5" strokeDasharray="4 4" />

                {/* Construction Crane */}
                <path
                  d={`M 140 ${bY} L 140 ${bY - 18} L 200 ${bY - 18} L 200 ${bY - 8}`}
                  fill="none"
                  stroke="#EAB308"
                  strokeWidth="3"
                />
                <circle cx="140" cy={bY - 18} r="3" fill="#CA8A04" />
                <line x1="195" y1={bY - 18} x2="195" y2={bY} stroke="#71717A" strokeWidth="1.5" />

                {/* Building Height Callout */}
                <rect
                  x="110"
                  y={bY - 32}
                  width="100"
                  height="16"
                  rx="4"
                  fill="#0F172A"
                  opacity="0.9"
                />
                <text
                  x="160"
                  y={bY - 20}
                  fill="#38BDF8"
                  fontSize="9"
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  Building: {buildingHeight} m
                </text>
              </g>
            );
          })()}

          {/* Giant Bamboo Tree (Center-Right: x = 270 to 370) */}
          {(() => {
            const tY = toElevY(treeHeight);
            const tH = 180 - tY;
            return (
              <g>
                {/* Tree Trunk */}
                <rect
                  x="305"
                  y={tY}
                  width="22"
                  height={tH}
                  fill="#16A34A"
                  stroke="#14532D"
                  strokeWidth="2"
                  rx="4"
                />
                {/* Bamboo Segment Rings */}
                <line x1="303" y1={tY + tH * 0.2} x2="329" y2={tY + tH * 0.2} stroke="#14532D" strokeWidth="2" />
                <line x1="303" y1={tY + tH * 0.4} x2="329" y2={tY + tH * 0.4} stroke="#14532D" strokeWidth="2" />
                <line x1="303" y1={tY + tH * 0.6} x2="329" y2={tY + tH * 0.6} stroke="#14532D" strokeWidth="2" />
                <line x1="303" y1={tY + tH * 0.8} x2="329" y2={tY + tH * 0.8} stroke="#14532D" strokeWidth="2" />

                {/* Lush Foliage Canopy */}
                <circle cx="316" cy={tY} r="18" fill="#22C55E" opacity="0.95" />
                <circle cx="300" cy={tY + 6} r="14" fill="#15803D" opacity="0.9" />
                <circle cx="332" cy={tY + 6} r="14" fill="#15803D" opacity="0.9" />

                {/* Tree Height Callout */}
                <rect
                  x="266"
                  y={tY - 32}
                  width="100"
                  height="16"
                  rx="4"
                  fill="#064E3B"
                  opacity="0.9"
                />
                <text
                  x="316"
                  y={tY - 20}
                  fill="#4ADE80"
                  fontSize="9"
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  Tree: {treeHeight} m
                </text>
              </g>
            );
          })()}

          {/* Equal height dashed reference line when near 13.66 mo */}
          {Math.abs(months - 13.66) <= 1.0 && (
            <line
              x1="38"
              y1={toElevY(373.2)}
              x2="440"
              y2={toElevY(373.2)}
              stroke="#10B981"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
          )}
        </svg>
      </div>

      {/* Live Race Leader Status Card */}
      <div className={`p-4 rounded-xl border text-xs leading-relaxed space-y-1 transition-all ${raceStatus.col}`}>
        <div className="font-bold flex items-center gap-1.5 text-sm">
          <span className={`h-2.5 w-2.5 rounded-full ${raceStatus.badgeCol} inline-block animate-pulse`}></span>
          <span>{raceStatus.label}</span>
        </div>
        <p className="text-xs opacity-95">{raceStatus.subtext}</p>
      </div>
    </div>
  );

  // Render Component: Mathematical Trajectory Graph
  const renderMathematicalGraph = () => (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 flex flex-col justify-between space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
        <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
          <span className="material-symbols-outlined text-sm text-[#00A890]">show_chart</span>
          Mathematical Trajectory Curves: H(t) = 100+20t & T(t) = 50+10t+t²
        </span>
        <div className="flex items-center gap-2 text-xs font-mono font-bold">
          <span className="text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
            H: {buildingHeight}m
          </span>
          <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
            T: {treeHeight}m
          </span>
        </div>
      </div>

      {/* SVG Cartesian Graph */}
      <div className="relative rounded-xl border border-slate-200 bg-slate-900 p-2 overflow-hidden shadow-inner">
        <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto select-none">
          {/* Grid lines */}
          {[0, 100, 200, 300, 373.2, 400].map((h) => (
            <g key={`grid-h-${h}`}>
              <line
                x1={padL}
                y1={toGraphY(h)}
                x2={svgW - padR}
                y2={toGraphY(h)}
                stroke="#1E293B"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
              <text
                x={padL - 8}
                y={toGraphY(h) + 3}
                fill="#64748B"
                fontSize="10"
                fontWeight="600"
                textAnchor="end"
              >
                {h === 373.2 ? "373" : h}
              </text>
            </g>
          ))}

          {[0, 3, 6, 9, 12, 13.66, 15, 18].map((t) => (
            <g key={`grid-t-${t}`}>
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
                fill={t === 13.66 ? "#10B981" : "#64748B"}
                fontSize="10"
                fontWeight={t === 13.66 ? "bold" : "600"}
                textAnchor="middle"
              >
                {t === 13.66 ? "13.7m" : `${t}m`}
              </text>
            </g>
          ))}

          {/* Axes */}
          <line x1={padL} y1={svgH - padB} x2={svgW - padR} y2={svgH - padB} stroke="#475569" strokeWidth="1.5" />
          <line x1={padL} y1={padT} x2={padL} y2={svgH - padB} stroke="#475569" strokeWidth="1.5" />

          <text x={svgW - padR} y={svgH - padB - 8} fill="#94A3B8" fontSize="10" fontWeight="bold" textAnchor="end">
            Time t (Months) →
          </text>
          <text x={padL + 8} y={padT + 12} fill="#94A3B8" fontSize="10" fontWeight="bold">
            ↑ Height (Meters)
          </text>

          {/* Trajectory Curves */}
          <path d={buildingPath} fill="none" stroke="#38BDF8" strokeWidth="3" />
          <path d={treePath} fill="none" stroke="#22C55E" strokeWidth="3" />

          {/* Intersection Point: (13.66, 373.2) */}
          <circle
            cx={toGraphX(13.66)}
            cy={toGraphY(373.2)}
            r="6.5"
            fill="#F59E0B"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
          <text
            x={toGraphX(13.66) - 10}
            y={toGraphY(373.2) - 10}
            fill="#FDE047"
            fontSize="10"
            fontWeight="bold"
            textAnchor="end"
          >
            Tie: (13.66 mo, 373.2 m)
          </text>

          {/* Current Tracking Dots with Crosshair Line */}
          <line
            x1={toGraphX(months)}
            y1={toGraphY(buildingHeight)}
            x2={toGraphX(months)}
            y2={toGraphY(treeHeight)}
            stroke="#F43F5E"
            strokeWidth="1.5"
            strokeDasharray="2 2"
          />
          <circle cx={toGraphX(months)} cy={toGraphY(buildingHeight)} r="5.5" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx={toGraphX(months)} cy={toGraphY(treeHeight)} r="5.5" fill="#22C55E" stroke="#FFFFFF" strokeWidth="2" />
        </svg>
      </div>

      {/* Mathematical Step Box */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-800 space-y-1">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
          Equating Heights H(t) = T(t):
        </span>
        <div className="font-semibold text-slate-900 break-all text-xs sm:text-sm">
          100 + 20t = 50 + 10t + t² ⟹ t² - 10t - 50 = 0 ⟹{" "}
          <span className="text-[#00A890] font-black">t = 5 + 5√3 ≈ 13.66 months, H = 373.2 m</span>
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
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-teal-50 text-[#00A890]">
              <span className="material-symbols-outlined text-[16px]">apartment</span>
            </span>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#00A890]">
              Physical Race Modeling • Ex 2.2 Question 4
            </span>
          </div>
          <h3 className="text-lg sm:text-2xl font-bold text-[#0F172A] mt-0.5">
            Building vs. Growing Tree Race
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Synchronized physical elevation scene and quadratic-linear intersection trajectory graph.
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
                handleSeek(13.66);
              }}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                part === "i"
                  ? "bg-[#0F172A] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Part (i): Time t
            </button>
            <button
              type="button"
              onClick={() => {
                setPart("ii");
                handleSeek(13.66);
              }}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                part === "ii"
                  ? "bg-[#0F172A] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Part (ii): Height H
            </button>
          </div>
        )}
      </div>

      {/* View Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-100/90 p-1.5 rounded-2xl border border-slate-200/80">
        <span className="text-[11px] font-mono font-bold text-slate-500 uppercase px-2 flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[15px] text-[#00A890]">visibility</span>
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
            <span className="material-symbols-outlined text-sm">domain</span>
            <span>Physical Elevation View</span>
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
            <span>Trajectory Graph</span>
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
              <span>{isPlaying ? "Pause" : "Simulate Race"}</span>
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
              {[1, 2, 4].map((spd) => (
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
                  Math.abs(months - m.t) < 0.2
                    ? "bg-[#00A890] text-white border-[#00A890] shadow-xs"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Months Scrub Slider - Anti-vibration 3-row layout */}
        <div className="space-y-2">
          {/* Centered Live Readout Badge */}
          <div className="flex items-center justify-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white border border-teal-200/90 shadow-2xs font-mono text-xs font-bold text-[#00A890] tabular-nums whitespace-nowrap">
              <span className="material-symbols-outlined text-sm text-[#00A890]">schedule</span>
              <span>t = {months.toFixed(1)} Months</span>
              <span className="text-slate-300">•</span>
              <span>Building: {buildingHeight}m</span>
              <span className="text-slate-300">•</span>
              <span>Tree: {treeHeight}m</span>
            </div>
          </div>

          <input
            type="range"
            min="0"
            max="18"
            step="0.05"
            value={months}
            onChange={(e) => handleSeek(parseFloat(e.target.value))}
            className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none accent-[#00A890] cursor-pointer"
          />

          <div className="flex items-center justify-between text-[11px] font-mono font-semibold text-slate-500 select-none pt-0.5">
            <span>Month 0 (100m vs 50m)</span>
            <span className="text-amber-700 font-bold">★ Month 13.66 (Tied: 373.2m)</span>
            <span>Month 18 (460m vs 554m)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
