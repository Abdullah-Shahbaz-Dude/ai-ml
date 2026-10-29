"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";

export type RadioactiveViewMode = "chamber" | "graph" | "both";

interface Props {
  initialViewMode?: RadioactiveViewMode;
}

export default function RadioactiveDecaySim({
  initialViewMode = "chamber",
}: Props) {
  const [viewMode, setViewMode] = useState<RadioactiveViewMode>(initialViewMode);
  const [time, setTime] = useState<number>(6); // Default to target 6 years
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1); // 1x, 2x, 5x
  const animFrameRef = useRef<number | null>(null);
  const lastTimestampRef = useRef<number | null>(null);

  // Constants
  const q0 = 200;
  const halfLife = 2; // years
  const maxTime = 10;
  const maxQ = 220;

  // Current calculation
  const remainingGrams = Math.round(q0 * Math.pow(0.5, time / halfLife) * 10) / 10;
  const remainingPercent = Math.round((remainingGrams / q0) * 100 * 10) / 10;
  const activeAtomsCount = Math.min(200, Math.max(0, Math.round(remainingGrams)));
  const halfLivesElapsed = Number((time / halfLife).toFixed(2));

  // Animation playback loop
  useEffect(() => {
    if (!isPlaying) {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      lastTimestampRef.current = null;
      return;
    }

    const animate = (timestamp: number) => {
      if (lastTimestampRef.current !== null) {
        const deltaSeconds = (timestamp - lastTimestampRef.current) / 1000;
        // Advance time: 1 year per 1.5 seconds at 1x
        const advance = (deltaSeconds / 1.5) * speed;
        setTime((prev) => {
          const next = prev + advance;
          if (next >= maxTime) {
            setIsPlaying(false);
            return maxTime;
          }
          return next;
        });
      }
      lastTimestampRef.current = timestamp;
      animFrameRef.current = requestAnimationFrame(animate);
    };

    animFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isPlaying, speed]);

  // Coordinate transforms for Full-Width High-Resolution Graph
  const svgW = 680;
  const svgH = 320;
  const padL = 55;
  const padR = 25;
  const padT = 25;
  const padB = 40;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const toSvgX = (t: number) => padL + (t / maxTime) * plotW;
  const toSvgY = (q: number) => padT + plotH - (q / maxQ) * plotH;

  // Build full exponential decay curve points
  const curvePoints: string[] = [];
  const areaPoints: string[] = [];
  areaPoints.push(`${toSvgX(0)},${toSvgY(0)}`);

  for (let t = 0; t <= maxTime; t += 0.1) {
    const q = q0 * Math.pow(0.5, t / halfLife);
    const sx = toSvgX(t);
    const sy = toSvgY(q);
    curvePoints.push(`${sx},${sy}`);
    if (t <= time) {
      areaPoints.push(`${sx},${sy}`);
    }
  }
  areaPoints.push(`${toSvgX(time)},${toSvgY(0)}`);

  // Key half-life milestone points
  const milestones = [
    { t: 0, q: 200, label: "0y: 200g (100%)", isTarget: false },
    { t: 2, q: 100, label: "2y: 100g (50%)", isTarget: false },
    { t: 4, q: 50, label: "4y: 50g (25%)", isTarget: false },
    { t: 6, q: 25, label: "6y: 25g (12.5% TARGET)", isTarget: true },
    { t: 8, q: 12.5, label: "8y: 12.5g (6.25%)", isTarget: false },
  ];

  const currentX = toSvgX(time);
  const currentY = toSvgY(remainingGrams);

  // Render 1: Atomic Particle Chamber (100% Full-Width Showcase Canvas)
  const renderParticleChamber = () => (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6 shadow-xs space-y-5">
      {/* Visual Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/60 pb-3">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
            <span className="material-symbols-outlined text-lg">science</span>
          </span>
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700">
            Atomic Particle Chamber • 200 Gram Radioactive Sample
          </span>
        </div>
        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="px-2.5 py-1 rounded-lg bg-white border border-rose-200 text-rose-600 font-bold shadow-2xs">
            {activeAtomsCount} / 200 Active Atoms
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 font-semibold shadow-2xs">
            t = {time.toFixed(1)} Years
          </span>
        </div>
      </div>

      {/* 100% Full-Width Particle Matrix Stage */}
      <div className="rounded-2xl border border-slate-800 bg-[#090D16] p-5 sm:p-6 shadow-inner space-y-4">
        <div className="flex items-center justify-between text-xs font-mono text-slate-400">
          <span>Each dot represents <strong>1 gram</strong> of radioactive matter</span>
          <span className="text-rose-400 font-bold">{remainingPercent}% Active Remaining</span>
        </div>

        {/* 200 Particle Grid (20 columns x 10 rows) */}
        <div className="p-3 sm:p-4 rounded-xl bg-slate-950/90 border border-slate-800/80">
          <div className="grid grid-cols-10 sm:grid-cols-20 gap-1.5 sm:gap-2 justify-items-center">
            {Array.from({ length: 200 }).map((_, idx) => {
              const isActive = idx < activeAtomsCount;
              const isTargetAtom = idx < 25;
              return (
                <div
                  key={`atom-${idx}`}
                  className={`h-3 w-3 sm:h-3.5 sm:w-3.5 rounded-full transition-all duration-300 ${
                    isActive
                      ? isTargetAtom
                        ? "bg-cyan-400 shadow-[0_0_8px_#38BDF8]"
                        : "bg-rose-500 shadow-[0_0_6px_#F43F5E]"
                      : "bg-slate-800/50 opacity-25"
                  }`}
                  title={
                    isActive
                      ? `Active atom #${idx + 1}`
                      : `Decayed atom #${idx + 1}`
                  }
                />
              );
            })}
          </div>

          {/* Legend - Static labels with no dynamic text to prevent flex-wrap jumping */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3.5 mt-3.5 border-t border-slate-800/80 text-[11px] font-mono text-slate-400">
            <span className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="h-2.5 w-2.5 rounded-full bg-cyan-400 shadow-[0_0_6px_#38BDF8]" />
              <strong className="text-cyan-300">Target Sample (25g at 6y)</strong>
            </span>
            <span className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500 shadow-[0_0_4px_#F43F5E]" />
              <span>Active Isotopes</span>
            </span>
            <span className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
              <span>Decayed Daughters</span>
            </span>
          </div>
        </div>

        {/* Dynamic Decay Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-400">Decay Accumulation:</span>
            <span className="font-bold text-rose-400 tabular-nums whitespace-nowrap">
              {(100 - remainingPercent).toFixed(1)}% Disintegrated
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-rose-500 via-pink-500 to-cyan-400 transition-none"
              style={{ width: `${remainingPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* 3-Column Stats Row Underneath Chamber - Rigid min-heights and whitespace-nowrap prevent height vibration */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Card 1: Remaining Mass */}
        <div className="rounded-xl border border-rose-200 bg-rose-50/80 p-3.5 font-mono min-h-[110px] flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1 whitespace-nowrap">
            <span className="material-symbols-outlined text-sm text-rose-600">scale</span>
            Remaining Mass Q(t)
          </span>
          <div className="text-2xl font-black text-rose-800 tabular-nums whitespace-nowrap my-1">
            {remainingGrams.toFixed(1)} <span className="text-sm font-bold text-rose-600">grams</span>
          </div>
          <div className="flex items-center justify-between text-xs text-slate-600 pt-1.5 border-t border-rose-200/60 whitespace-nowrap">
            <span>Original Sample:</span>
            <span className="font-bold text-slate-800 tabular-nums">200g (100%)</span>
          </div>
        </div>

        {/* Card 2: Half-Lives Elapsed */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs font-mono min-h-[110px] flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1 whitespace-nowrap">
            <span className="material-symbols-outlined text-sm text-blue-600">timelapse</span>
            Half-Lives Elapsed
          </span>
          <div className="flex items-baseline gap-1 tabular-nums whitespace-nowrap my-1">
            <span className="text-2xl font-black text-blue-600">{halfLivesElapsed.toFixed(2)}</span>
            <span className="text-xs font-bold text-slate-500">cycles</span>
          </div>
          <div className="text-[11px] text-slate-500 pt-1.5 border-t border-slate-100 whitespace-nowrap">
            Each cycle cuts mass by 50%
          </div>
        </div>

        {/* Card 3: Model Summary */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs text-slate-600 font-mono min-h-[110px] flex flex-col justify-between">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">
            Decay Formula:
          </div>
          <div className="text-[11px] leading-relaxed">
            Q(t) = 200 · (½)^(t/2)<br />
            t½ = 2.0 years
          </div>
          <div className="text-[11px] text-cyan-700 font-bold pt-1.5 border-t border-slate-200/60 whitespace-nowrap">
            ★ Target: Q(6) = 25 grams
          </div>
        </div>
      </div>
    </div>
  );

  // Render 2: Mathematical Radioactive Decay Graph (Full-Width High-Resolution Canvas)
  const renderMathematicalGraph = () => (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
      {/* Graph Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <span className="material-symbols-outlined text-lg">show_chart</span>
          </span>
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700">
            Decay Curve: Q(t) = 200 · (½)^(t/2)
          </span>
        </div>
        <span className="font-mono text-xs font-black text-rose-600 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200">
          Probe: (t = {time.toFixed(1)} yr, Q = {remainingGrams} g)
        </span>
      </div>

      {/* SVG Cartesian Graph */}
      <div className="relative rounded-2xl border border-slate-800 bg-[#090D16] p-3 sm:p-4 overflow-hidden shadow-inner">
        <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto select-none overflow-visible">
          <defs>
            <linearGradient id="decayCurveGradWide" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F43F5E" />
              <stop offset="50%" stopColor="#FB7185" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>
            <linearGradient id="areaFillGradWide" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#F43F5E" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grid Lines */}
          {[0, 2, 4, 6, 8, 10].map((t) => (
            <line
              key={`grid-x-${t}`}
              x1={toSvgX(t)}
              y1={padT}
              x2={toSvgX(t)}
              y2={svgH - padB}
              stroke="#1E293B"
              strokeDasharray="3 3"
            />
          ))}
          {[0, 25, 50, 100, 150, 200].map((q) => (
            <line
              key={`grid-y-${q}`}
              x1={padL}
              y1={toSvgY(q)}
              x2={svgW - padR}
              y2={toSvgY(q)}
              stroke="#1E293B"
              strokeDasharray="3 3"
            />
          ))}

          {/* Shaded Area Under Curve up to current time */}
          <polygon points={areaPoints.join(" ")} fill="url(#areaFillGradWide)" />

          {/* Target 6-Year Graphical Projection Guideline Lines */}
          <g opacity={Math.abs(time - 6) < 0.6 ? 1 : 0.5}>
            {/* Vertical Projection: (6, 0) -> (6, 25) */}
            <line
              x1={toSvgX(6)}
              y1={svgH - padB}
              x2={toSvgX(6)}
              y2={toSvgY(25)}
              stroke="#38BDF8"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            {/* Horizontal Projection: (0, 25) -> (6, 25) */}
            <line
              x1={padL}
              y1={toSvgY(25)}
              x2={toSvgX(6)}
              y2={toSvgY(25)}
              stroke="#38BDF8"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            {/* Target Landmark Badge */}
            <rect
              x={toSvgX(6) + 10}
              y={toSvgY(25) - 22}
              width="150"
              height="20"
              rx="4"
              fill="#0F172A"
              stroke="#38BDF8"
              strokeWidth="1.2"
            />
            <text
              x={toSvgX(6) + 85}
              y={toSvgY(25) - 8}
              fill="#38BDF8"
              fontSize="10"
              fontWeight="bold"
              textAnchor="middle"
            >
              ★ Target: (6y, 25g)
            </text>
          </g>

          {/* Axes */}
          <line
            x1={padL}
            y1={svgH - padB}
            x2={svgW - padR}
            y2={svgH - padB}
            stroke="#475569"
            strokeWidth="1.5"
          />
          <line
            x1={padL}
            y1={padT}
            x2={padL}
            y2={svgH - padB}
            stroke="#475569"
            strokeWidth="1.5"
          />

          {/* Axis Ticks & Labels */}
          {[0, 2, 4, 6, 8, 10].map((t) => (
            <g key={`tick-x-${t}`}>
              <line
                x1={toSvgX(t)}
                y1={svgH - padB}
                x2={toSvgX(t)}
                y2={svgH - padB + 5}
                stroke="#64748B"
              />
              <text
                x={toSvgX(t)}
                y={svgH - padB + 18}
                fill={t === 6 ? "#38BDF8" : "#94A3B8"}
                fontSize="11"
                fontFamily="monospace"
                fontWeight={t === 6 ? "bold" : "600"}
                textAnchor="middle"
              >
                {t}y
              </text>
            </g>
          ))}

          {[0, 25, 50, 100, 200].map((q) => (
            <g key={`tick-y-${q}`}>
              <line
                x1={padL - 5}
                y1={toSvgY(q)}
                x2={padL}
                y2={toSvgY(q)}
                stroke="#64748B"
              />
              <text
                x={padL - 8}
                y={toSvgY(q) + 4}
                fill={q === 25 ? "#38BDF8" : "#94A3B8"}
                fontSize="10"
                fontFamily="monospace"
                fontWeight={q === 25 ? "bold" : "600"}
                textAnchor="end"
              >
                {q}g
              </text>
            </g>
          ))}

          {/* Axis Titles */}
          <text
            x={svgW - padR}
            y={svgH - padB - 8}
            fill="#94A3B8"
            fontSize="10"
            fontWeight="bold"
            textAnchor="end"
          >
            Time t (Years) →
          </text>
          <text
            x={padL + 8}
            y={padT - 8}
            fill="#94A3B8"
            fontSize="10"
            fontWeight="bold"
            textAnchor="start"
          >
            ↑ Mass Q(t) (grams)
          </text>

          {/* Continuous Exponential Curve */}
          <polyline
            points={curvePoints.join(" ")}
            fill="none"
            stroke="url(#decayCurveGradWide)"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Half-Life Milestone Markers on Curve */}
          {milestones.map((m) => (
            <g key={`m-wide-${m.t}`}>
              <circle
                cx={toSvgX(m.t)}
                cy={toSvgY(m.q)}
                r={m.isTarget ? 6 : 4}
                fill={m.isTarget ? "#38BDF8" : "#FB7185"}
                stroke="#FFFFFF"
                strokeWidth="1.5"
              />
            </g>
          ))}

          {/* Active Animated Tracer Dot with Dashed Crosshairs */}
          <line
            x1={currentX}
            y1={svgH - padB}
            x2={currentX}
            y2={currentY}
            stroke="#F43F5E"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          <line
            x1={padL}
            y1={currentY}
            x2={currentX}
            y2={currentY}
            stroke="#F43F5E"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          <circle
            cx={currentX}
            cy={currentY}
            r="6.5"
            fill="#F43F5E"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            className="animate-pulse"
          />
        </svg>
      </div>

      {/* Algebraic Step Substitution Box */}
      <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-4 font-mono text-xs text-slate-800 space-y-1">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
          Algebraic Step Evaluation:
        </span>
        <div className="font-semibold text-rose-950 break-all text-xs sm:text-sm">
          Q({time.toFixed(1)}) = 200 · (½)^({time.toFixed(1)} / 2) = 200 · {(Math.pow(0.5, time / halfLife)).toFixed(4)} ={" "}
          <span className="text-rose-600 font-black">{remainingGrams} grams</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="not-prose my-6 w-full rounded-3xl border-2 border-slate-200/90 bg-white p-5 sm:p-7 shadow-sm space-y-6">
      {/* Top Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
              <span className="material-symbols-outlined text-[16px]">science</span>
            </span>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-rose-600">
              Exponential Decay Laboratory • Exercise 2.2 Question 5
            </span>
          </div>
          <h3 className="text-lg sm:text-2xl font-bold text-[#0F172A] mt-0.5">
            Radioactive Half-Life Graphical Model
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Initial mass Q₀ = 200g, half-life t½ = 2 years. Find Q(6) graphically.
          </p>
        </div>

        {/* Live Status Pill - Fixed min-width and tabular-nums prevent horizontal twitching */}
        <div className="flex items-center gap-2 font-mono text-xs self-start sm:self-auto">
          <span className="px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 font-bold tabular-nums whitespace-nowrap min-w-[175px] text-center">
            Q = {remainingGrams.toFixed(1)}g ({remainingPercent.toFixed(1)}%)
          </span>
        </div>
      </div>

      {/* View Mode Switcher: Atomic Chamber vs Decay Graph vs Both (Stacked) */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-100/90 p-1.5 rounded-2xl border border-slate-200/80">
        <span className="text-[11px] font-mono font-bold text-slate-500 uppercase px-2 flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[15px] text-rose-600">visibility</span>
          Arrange Display View:
        </span>
        <div className="flex items-center gap-1 font-mono text-xs font-bold">
          <button
            type="button"
            onClick={() => setViewMode("chamber")}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
              viewMode === "chamber"
                ? "bg-[#0F172A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 bg-white/60 hover:bg-white border border-transparent"
            }`}
          >
            <span className="material-symbols-outlined text-sm">science</span>
            <span>Atomic Chamber</span>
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
            <span>Decay Graph</span>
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
        {viewMode === "chamber" && renderParticleChamber()}
        {viewMode === "graph" && renderMathematicalGraph()}
        {viewMode === "both" && (
          <div className="space-y-6">
            {renderParticleChamber()}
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
              onClick={() => {
                if (time >= maxTime) setTime(0);
                setIsPlaying((prev) => !prev);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold font-mono transition-all cursor-pointer flex items-center gap-1.5 shadow-xs ${
                isPlaying
                  ? "bg-amber-600 text-white hover:bg-amber-700"
                  : "bg-rose-600 text-white hover:bg-rose-700"
              }`}
            >
              <span className="material-symbols-outlined text-sm">
                {isPlaying ? "pause" : "play_arrow"}
              </span>
              <span>{isPlaying ? "Pause Decay" : "Play Decay"}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setTime(0);
              }}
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
                  onClick={() => setSpeed(spd)}
                  className={`px-2 py-1 rounded transition-all cursor-pointer ${
                    speed === spd
                      ? "bg-rose-600 text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>

          {/* Quick Half-Life Milestone Snap Buttons */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono font-bold">
            <span className="text-slate-400 text-[11px] mr-1">Snap To:</span>
            {milestones.map((m) => {
              const isSelected = Math.abs(time - m.t) < 0.2;
              return (
                <button
                  key={`btn-m-${m.t}`}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setTime(m.t);
                  }}
                  className={`px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                    isSelected
                      ? m.isTarget
                        ? "bg-[#0284C7] text-white border-cyan-600 shadow-xs ring-2 ring-cyan-200"
                        : "bg-rose-600 text-white border-rose-700 shadow-xs"
                      : m.isTarget
                        ? "bg-cyan-50 text-cyan-800 border-cyan-300 hover:bg-cyan-100"
                        : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {m.isTarget ? "★" : ""} {m.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Years Scrub Slider - 3-Row Layout completely eliminates layout shifting and height vibration */}
        <div className="space-y-2">
          {/* Row 1: Live Time & Remaining Mass Pill (Centered, fixed height, whitespace-nowrap, tabular-nums) */}
          <div className="flex items-center justify-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white border border-rose-200/90 shadow-2xs font-mono text-xs font-bold text-rose-600 tabular-nums whitespace-nowrap">
              <span className="material-symbols-outlined text-sm text-rose-500">schedule</span>
              <span>t = {time.toFixed(1)} Years</span>
              <span className="text-slate-300">•</span>
              <span>Q(t) = {remainingGrams.toFixed(1)} g</span>
              <span className="text-slate-300">•</span>
              <span className="text-slate-500 font-semibold">{remainingPercent.toFixed(1)}% remaining</span>
            </div>
          </div>

          {/* Row 2: Range Scrubber */}
          <input
            type="range"
            min="0"
            max="10"
            step="0.05"
            value={time}
            onChange={(e) => {
              setIsPlaying(false);
              setTime(parseFloat(e.target.value));
            }}
            className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none accent-rose-600 cursor-pointer"
          />

          {/* Row 3: Static Endpoints (Purely static, never changes or wraps) */}
          <div className="flex items-center justify-between text-[11px] font-mono font-semibold text-slate-500 select-none pt-0.5">
            <span>Year 0 (200g)</span>
            <span className="text-cyan-700 font-bold">★ Year 6 (Target: 25g)</span>
            <span>Year 10 (6.25g)</span>
          </div>
        </div>
      </div>

      {/* Graphical Reading Callout Card */}
      <div className="rounded-2xl border border-cyan-200/90 bg-gradient-to-r from-cyan-50/80 via-teal-50/40 to-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-cyan-800 flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[16px]">verified</span>
            <span>Graphical Reading at Target t = 6 Years</span>
          </div>
          <p className="text-xs text-slate-700 leading-relaxed">
            Locate $t = 6$ on the horizontal time axis, follow the vertical dashed projection to point <strong className="font-mono text-cyan-900">(6, 25)</strong> on the decay curve, then project horizontally to read <strong className="font-mono text-cyan-900">25 grams</strong> on the vertical axis.
          </p>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between shrink-0 bg-white sm:bg-transparent p-3 sm:p-0 rounded-xl border sm:border-0 border-cyan-200">
          <span className="text-[11px] font-mono text-slate-500">Remaining Quantity</span>
          <span className="text-xl sm:text-2xl font-black text-cyan-700 font-mono">
            25 grams
          </span>
          <span className="text-[11px] font-mono text-cyan-600 font-bold">
            (12.5% of original 200g)
          </span>
        </div>
      </div>
    </div>
  );
}
