"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { motion } from "motion/react";
import { renderLatexToHtml } from "@/lib/katexHelper";
import { ShieldCheck, Navigation, Sparkles, Star } from "lucide-react";

export type RocketViewMode = "launch" | "graph" | "both";

function RocketVectorSvg({ isThrusting }: { isThrusting: boolean }) {
  return (
    <svg
      viewBox="0 0 36 64"
      className="w-9 h-14 sm:w-10 sm:h-16 select-none overflow-visible drop-shadow-xl"
    >
      <defs>
        <linearGradient id="rocketBody" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#F1F5F9" />
          <stop offset="50%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </linearGradient>
        <linearGradient id="rocketFlame" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="25%" stopColor="#FBBF24" />
          <stop offset="65%" stopColor="#F97316" />
          <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon
        points="10,40 2,52 10,48"
        fill="#0284C7"
        stroke="#0369A1"
        strokeWidth="1"
      />
      <polygon
        points="26,40 34,52 26,48"
        fill="#0284C7"
        stroke="#0369A1"
        strokeWidth="1"
      />
      <polygon points="13,46 23,46 25,50 11,50" fill="#334155" />
      <path
        d="M 18 4 C 24 12, 26 24, 26 46 L 10 46 C 10 24, 12 12, 18 4 Z"
        fill="url(#rocketBody)"
        stroke="#475569"
        strokeWidth="1.2"
      />
      <path
        d="M 18 4 C 21 8, 22 13, 22 15 L 14 15 C 14 13, 15 8, 18 4 Z"
        fill="#EF4444"
      />
      <circle
        cx="18"
        cy="23"
        r="4"
        fill="#38BDF8"
        stroke="#0369A1"
        strokeWidth="1"
      />
      <circle cx="16.5" cy="21.5" r="1.2" fill="#FFFFFF" opacity="0.9" />
      <rect x="10" y="34" width="16" height="2.5" fill="#0284C7" />
      {isThrusting && (
        <path
          d="M 13 50 Q 18 68 23 50 Q 18 56 13 50 Z"
          fill="url(#rocketFlame)"
          className="animate-pulse"
        />
      )}
    </svg>
  );
}

export default function RocketTrajectorySim({
  initialTime = 2.0,
  initialMode = "both",
}: {
  initialTime?: number;
  initialMode?: RocketViewMode;
}) {
  const [time, setTime] = useState<number>(initialTime);
  const [viewMode, setViewMode] = useState<RocketViewMode>(initialMode);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const animRef = useRef<number | null>(null);

  // Exact roots for h(t) = 40 => t^2 - 4t + 2 = 0 => t = 2 ± √2
  const tEnter = useMemo(() => 2 - Math.SQRT2, []); // ≈ 0.5858 s
  const tExit = useMemo(() => 2 + Math.SQRT2, []); // ≈ 3.4142 s
  const tImpact = useMemo(() => 2 + Math.sqrt(10), []); // ≈ 5.1623 s

  const height = useMemo(() => {
    return Math.max(0, -5 * time * time + 20 * time + 30);
  }, [time]);

  const isAtOrAbove40 = height >= 40;

  // Animation loop
  useEffect(() => {
    if (!isPlaying) {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      return;
    }

    let lastTimestamp = performance.now();
    const updateFlight = (timestamp: number) => {
      const deltaSec = (timestamp - lastTimestamp) / 1000;
      lastTimestamp = timestamp;

      setTime((prev) => {
        const next = prev + deltaSec * 0.9;
        if (next > tImpact) {
          setIsPlaying(false);
          return tImpact;
        }
        return next;
      });

      animRef.current = requestAnimationFrame(updateFlight);
    };

    animRef.current = requestAnimationFrame(updateFlight);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [isPlaying, tImpact]);

  const svgWidth = 600;
  const svgHeight = 250;
  const padding = 38;
  const tMin = 0;
  const tMax = 5.5;
  const hMin = 0;
  const hMax = 55;

  const toSvgX = (t: number) => padding + (t / (tMax - tMin)) * (svgWidth - 2 * padding);
  const toSvgY = (h: number) =>
    svgHeight - padding - (Math.min(hMax, Math.max(hMin, h)) / (hMax - hMin)) * (svgHeight - 2 * padding);

  const trajectoryPath = useMemo(() => {
    const points: string[] = [];
    const pts = 80;
    for (let i = 0; i <= pts; i++) {
      const t = (i / pts) * tImpact;
      const h = Math.max(0, -5 * t * t + 20 * t + 30);
      const sx = toSvgX(t);
      const sy = toSvgY(h);
      if (i === 0) points.push(`M ${sx.toFixed(1)} ${sy.toFixed(1)}`);
      else points.push(`L ${sx.toFixed(1)} ${sy.toFixed(1)}`);
    }
    return points.join(" ");
  }, [tImpact]);

  return (
    <div className="not-prose my-6 w-full rounded-3xl border-2 border-slate-200/90 bg-white p-5 sm:p-7 shadow-sm space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-teal-50 text-[#00A890]">
              <span className="material-symbols-outlined text-[16px]">rocket_launch</span>
            </span>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#00A890]">
              Projectile Dynamics Lab • Exercise 3.2
            </span>
          </div>
          <h3 className="text-lg sm:text-2xl font-bold text-[#0F172A] mt-0.5">
            Q7: Rocket Altitude Flight Window
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
            <span>Target altitude window:</span>
            <span
              className="font-mono text-slate-700"
              dangerouslySetInnerHTML={{
                __html: renderLatexToHtml("h(t) = -5t^2 + 20t + 30 \\ge 40\\text{ m}"),
              }}
            />
          </p>
        </div>

        {/* Status / Solution Badge */}
        <div className="flex items-center gap-2 font-mono text-xs self-start sm:self-auto">
          <span
            className="px-3 py-1.5 rounded-xl border font-bold tabular-nums whitespace-nowrap bg-emerald-50 text-emerald-700 border-emerald-200"
            dangerouslySetInnerHTML={{
              __html: renderLatexToHtml("t \\in [2-\\sqrt{2}, \\; 2+\\sqrt{2}]"),
            }}
          />
        </div>
      </div>

      {/* 3-Way Responsive View Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-100/90 p-1.5 rounded-2xl border border-slate-200/80">
        <span className="text-[11px] font-mono font-bold text-slate-500 uppercase px-2 flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[15px] text-[#00A890]">visibility</span>
          Arrange Display View:
        </span>
        <div className="flex items-center gap-1 font-mono text-xs font-bold">
          <button
            type="button"
            onClick={() => setViewMode("launch")}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
              viewMode === "launch"
                ? "bg-[#0F172A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 bg-white/60 hover:bg-white border border-transparent"
            }`}
          >
            <span className="material-symbols-outlined text-sm">rocket</span>
            <span>Launch Column</span>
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
            <span>Trajectory Parabola</span>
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

      {/* Main Container */}
      <div className="space-y-6">
        {/* Anti-Vibration Time Scrubber */}
        <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/80 space-y-3 font-sans">
          <div className="flex items-center justify-between text-xs sm:text-sm text-slate-700">
            <span className="font-bold text-[#0F172A] flex items-center gap-2 font-mono">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#00A890]"></span>
              Flight Elapsed Time (t):
            </span>
            <div className="flex items-center gap-3">
              <span className="font-mono tabular-nums text-[#00A890] font-black bg-white px-2.5 py-0.5 rounded-lg border border-teal-200 shadow-2xs">
                t = {time.toFixed(2)} s
              </span>
              <button
                type="button"
                onClick={() => setIsPlaying(!isPlaying)}
                className={`px-3 py-1 text-xs rounded-xl font-bold cursor-pointer transition-all shadow-xs ${
                  isPlaying
                    ? "bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
                    : "bg-[#0F172A] text-white hover:bg-slate-800"
                }`}
              >
                {isPlaying ? "Pause ⏸" : "Launch & Animate 🚀"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setTime(0);
                }}
                className="text-xs text-slate-500 hover:text-teal-700 underline underline-offset-2 cursor-pointer font-medium"
              >
                Reset
              </button>
            </div>
          </div>

          <input
            type="range"
            min={0}
            max={5.2}
            step={0.02}
            value={time}
            onChange={(e) => {
              setIsPlaying(false);
              setTime(parseFloat(e.target.value));
            }}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#00A890] focus:outline-none"
          />

          <div className="flex justify-between text-[11px] text-slate-500 font-mono">
            <span>0.00 s (Launch at 30m)</span>
            <span className="text-[#00A890] font-bold">
              Apex: 2.00 s (Peak 50m) | Target Window: [0.59 s, 3.41 s]
            </span>
            <span>5.16 s (Ground Impact)</span>
          </div>

          {/* Quick-Jump Milestone Buttons */}
          <div className="flex items-center gap-2 pt-1 flex-wrap text-xs">
            <span className="text-xs text-slate-500 font-mono font-bold uppercase tracking-wider">Milestones:</span>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setTime(0);
              }}
              className="px-2.5 py-1 rounded-xl bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 font-mono font-bold cursor-pointer transition-all"
            >
              t = 0s (Liftoff)
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setTime(parseFloat(tEnter.toFixed(2)));
              }}
              className="px-2.5 py-1 rounded-xl bg-teal-50 text-[#00A890] border border-teal-200 hover:bg-teal-100/70 font-mono font-bold cursor-pointer transition-all"
            >
              t₁ = 0.59s (Crosses 40m ↑)
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setTime(2.0);
              }}
              className="px-2.5 py-1 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100/70 font-mono font-bold cursor-pointer transition-all"
            >
              t = 2.00s (Apex: 50m)
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setTime(parseFloat(tExit.toFixed(2)));
              }}
              className="px-2.5 py-1 rounded-xl bg-teal-50 text-[#00A890] border border-teal-200 hover:bg-teal-100/70 font-mono font-bold cursor-pointer transition-all"
            >
              t₂ = 3.41s (Crosses 40m ↓)
            </button>
          </div>

          {/* Metric Diagnostic Readout */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-200 font-mono">
            <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs text-center">
              <div className="text-slate-500 text-[11px] font-bold uppercase tracking-wider">Instantaneous Altitude h(t)</div>
              <div
                className={`text-xl font-mono font-black mt-1 ${
                  isAtOrAbove40 ? "text-[#00A890]" : "text-slate-800"
                }`}
              >
                {height.toFixed(2)} m
              </div>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs text-center">
              <div className="text-slate-500 text-[11px] font-bold uppercase tracking-wider">Flight Phase</div>
              <div className="text-xs font-bold text-blue-600 mt-2">
                {time < 2.0 ? "Ascent (Climbing)" : time === 2.0 ? "Apex Summit" : "Descent (Falling)"}
              </div>
            </div>

            <div
              className={`p-3.5 rounded-xl border text-center flex flex-col justify-center items-center shadow-2xs ${
                isAtOrAbove40
                  ? "bg-[#F0FDFB] border-teal-200 text-[#00A890]"
                  : "bg-white border-slate-200 text-slate-500"
              }`}
            >
              <div className="text-[11px] font-bold uppercase tracking-wider">Altitude Status</div>
              <div className="text-xs font-bold mt-1">
                {isAtOrAbove40 ? "✓ INSIDE TARGET ZONE (h ≥ 40m)" : "Below 40m Threshold"}
              </div>
            </div>
          </div>
        </div>

        {/* View Layout */}
        <div className="space-y-6">
          {/* Atmospheric Launch Scenario */}
          {(viewMode === "launch" || viewMode === "both") && (
            <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between text-xs border-b border-slate-100 pb-3">
                <span className="font-bold text-slate-800 flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-teal-50 text-[#00A890]">
                    <span className="material-symbols-outlined text-[15px]">rocket</span>
                  </span>
                  Atmospheric Altitude Tower &amp; Flight Column
                </span>
                <span className="text-[#00A890] font-mono text-xs font-bold bg-[#E6FAF7] px-2.5 py-1 rounded-lg border border-teal-200">
                  Target Window: ≥ 40m (Apex: 50m)
                </span>
              </div>

              {/* 2D Panoramic Atmospheric Flight Arena */}
              <div className="relative w-full h-64 sm:h-72 bg-gradient-to-b from-[#050814] via-[#091326] to-[#05111F] rounded-2xl border border-slate-800 overflow-hidden flex flex-col justify-between p-4 select-none shadow-inner">
                {/* Background Grid & Stars */}
                <div className="absolute inset-0 pointer-events-none">
                  {/* Glowing 40m Target Altitude Ceiling Band */}
                  <div
                    className="absolute left-0 right-0 bg-emerald-500/15 border-y-2 border-emerald-400/50 shadow-[0_0_20px_rgba(16,185,129,0.2)]"
                    style={{
                      bottom: `${(40 / 55) * 100}%`,
                      top: `${((55 - 50) / 55) * 100}%`,
                    }}
                  >
                    <div className="flex items-center justify-between px-3 py-1">
                      <span className="text-[10px] font-mono font-black text-emerald-300 uppercase tracking-wider flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block" />
                        Target Zone: h(t) ≥ 40m (Active Interval: 0.59s to 3.41s)
                      </span>
                      <span className="text-[10px] font-mono font-bold text-emerald-400">
                        Peak: 50m
                      </span>
                    </div>
                  </div>

                  {/* 40m Threshold Line */}
                  <div
                    className="absolute left-0 right-0 border-t border-dashed border-emerald-400/70"
                    style={{ bottom: `${(40 / 55) * 100}%` }}
                  />

                  {/* Ground line */}
                  <div className="absolute bottom-6 left-0 right-0 h-1.5 bg-slate-800 border-t border-slate-700" />
                </div>

                {/* Launch Tower Gantry at t=0, h=30m */}
                <div
                  className="absolute bottom-6 left-6 w-8 z-10 flex flex-col items-center pointer-events-none"
                  style={{ height: `${(30 / 55) * 85}%` }}
                >
                  <div className="w-full h-full border-r-2 border-l-2 border-slate-700 bg-slate-900/60 flex flex-col justify-between py-1">
                    <div className="w-full h-0.5 bg-slate-700" />
                    <div className="w-full h-0.5 bg-slate-700" />
                    <div className="w-full h-0.5 bg-slate-700" />
                    <div className="w-full h-0.5 bg-slate-700" />
                  </div>
                  <span className="absolute -top-4 -left-2 text-[9px] font-mono font-bold text-amber-400 whitespace-nowrap">
                    Pad: 30m
                  </span>
                </div>

                {/* Milestone Indicators along the Parabola */}
                <div
                  className="absolute z-10 pointer-events-none"
                  style={{
                    left: `${(tEnter / 5.5) * 88 + 5}%`,
                    bottom: `${(40 / 55) * 85}%`,
                  }}
                >
                  <div className="w-2 h-2 rounded-full bg-teal-400 shadow-[0_0_8px_rgba(45,212,191,1)]" />
                  <span className="text-[9px] font-mono text-teal-300 whitespace-nowrap block -translate-x-3 mt-1 font-bold">
                    t₁: 0.59s
                  </span>
                </div>

                <div
                  className="absolute z-10 pointer-events-none"
                  style={{
                    left: `${(2.0 / 5.5) * 88 + 5}%`,
                    bottom: `${(50 / 55) * 85}%`,
                  }}
                >
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,1)]" />
                  <span className="text-[9px] font-mono text-amber-300 whitespace-nowrap block -translate-x-4 -mt-5 font-black flex items-center gap-0.5">
                    <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                    <span>Apex: 50m</span>
                  </span>
                </div>

                <div
                  className="absolute z-10 pointer-events-none"
                  style={{
                    left: `${(tExit / 5.5) * 88 + 5}%`,
                    bottom: `${(40 / 55) * 85}%`,
                  }}
                >
                  <div className="w-2 h-2 rounded-full bg-teal-400 shadow-[0_0_8px_rgba(45,212,191,1)]" />
                  <span className="text-[9px] font-mono text-teal-300 whitespace-nowrap block -translate-x-3 mt-1 font-bold">
                    t₂: 3.41s
                  </span>
                </div>

                {/* 2D Moving Rocket Sprite (Custom Vector SVG) */}
                <motion.div
                  className="absolute z-30 flex flex-col items-center pointer-events-none"
                  style={{
                    left: `${(time / 5.5) * 88 + 5}%`,
                    bottom: `${Math.max(6, (height / 55) * 85)}%`,
                  }}
                  animate={{
                    rotate:
                      time < 1.8
                        ? 25
                        : time < 2.2
                        ? 0
                        : -35,
                  }}
                  transition={{ type: "spring", stiffness: 140, damping: 20 }}
                >
                  <RocketVectorSvg isThrusting={isPlaying || (time < 2.0 && height > 5)} />
                  <span
                    className={`text-[9px] font-mono font-black px-1.5 py-0.2 rounded-md shadow-xs mt-1 whitespace-nowrap ${
                      isAtOrAbove40
                        ? "bg-emerald-500 text-white"
                        : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    {height.toFixed(1)}m
                  </span>
                </motion.div>

                {/* Ground Footer with Timeline */}
                <div className="w-full flex items-center justify-between text-[10px] text-slate-400 font-mono z-10 pt-2 border-t border-slate-800">
                  <span>Liftoff (t = 0s)</span>
                  <span>t = 1.0s</span>
                  <span className="text-amber-400 font-bold">Apex (t = 2.0s)</span>
                  <span>t = 3.0s</span>
                  <span>t = 4.0s</span>
                  <span>Impact (t ≈ 5.16s)</span>
                </div>
              </div>

              {/* Status Outcome Banner */}
              <div
                className={`p-3.5 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs font-mono ${
                  isAtOrAbove40
                    ? "bg-emerald-50/90 border-emerald-300 text-emerald-950"
                    : "bg-slate-50 border-slate-200 text-slate-700"
                }`}
              >
                <div className="flex items-center gap-2">
                  {isAtOrAbove40 ? (
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <Navigation className="w-4 h-4 text-slate-500 shrink-0" />
                  )}
                  <span>
                    <strong>Flight Condition:</strong> At t = {time.toFixed(2)}s, height is{" "}
                    <strong>{height.toFixed(2)}m</strong>{" "}
                    {isAtOrAbove40
                      ? `(Inside target window: +${(height - 40).toFixed(2)}m above 40m ceiling)`
                      : `(Below threshold: ${(40 - height).toFixed(2)}m beneath 40m ceiling)`}
                  </span>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-lg font-bold text-[11px] ${
                    isAtOrAbove40
                      ? "bg-emerald-200/70 text-emerald-900"
                      : "bg-slate-200 text-slate-700"
                  }`}
                >
                  {isAtOrAbove40 ? "INSIDE TARGET INTERVAL [0.59s, 3.41s]" : "OUTSIDE TARGET INTERVAL"}
                </span>
              </div>
            </div>
          )}

          {/* Parabolic Trajectory Graph */}
          {(viewMode === "graph" || viewMode === "both") && (
            <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-2 border-b border-slate-100 pb-3">
                <span className="font-bold text-slate-800 flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-teal-50 text-[#00A890]">
                    <span className="material-symbols-outlined text-[15px]">show_chart</span>
                  </span>
                  Trajectory Parabola h(t) vs 40m Altitude Threshold
                </span>
                <div className="flex items-center gap-4 text-xs font-mono">
                  <span className="flex items-center gap-1.5 text-cyan-600 font-bold">
                    <span className="w-3 h-0.5 bg-cyan-500 inline-block"></span>
                    <span
                      dangerouslySetInnerHTML={{
                        __html: renderLatexToHtml("h(t) = -5t^2 + 20t + 30"),
                      }}
                    />
                  </span>
                  <span className="flex items-center gap-1.5 text-amber-600 font-bold">
                    <span className="w-3 h-0.5 bg-amber-500 inline-block"></span>
                    <span
                      dangerouslySetInnerHTML={{
                        __html: renderLatexToHtml("h = 40\\text{ m}"),
                      }}
                    />
                  </span>
                </div>
              </div>

              {/* SVG Plane */}
              <div className="relative w-full overflow-hidden rounded-2xl bg-[#090D16] border border-slate-800 shadow-inner">
                <svg
                  viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                  className="w-full h-56 sm:h-64 select-none"
                >
                  {[1, 2, 3, 4, 5].map((gt) => {
                    const sx = toSvgX(gt);
                    return (
                      <g key={`gt-${gt}`}>
                        <line
                          x1={sx}
                          y1={padding}
                          x2={sx}
                          y2={svgHeight - padding}
                          stroke="#334155"
                          strokeWidth="0.5"
                          strokeDasharray="3 3"
                        />
                        <text
                          x={sx}
                          y={svgHeight - padding + 14}
                          fill="#64748b"
                          fontSize="9"
                          textAnchor="middle"
                          fontFamily="monospace"
                        >
                          {gt}s
                        </text>
                      </g>
                    );
                  })}

                  <line
                    x1={padding}
                    y1={toSvgY(40)}
                    x2={svgWidth - padding}
                    y2={toSvgY(40)}
                    stroke="#fbbf24"
                    strokeWidth="1.8"
                    strokeDasharray="4 3"
                  />

                  <rect
                    x={toSvgX(tEnter)}
                    y={padding}
                    width={toSvgX(tExit) - toSvgX(tEnter)}
                    height={svgHeight - 2 * padding}
                    fill="#06b6d4"
                    opacity="0.1"
                  />

                  <path d={trajectoryPath} fill="none" stroke="#22d3ee" strokeWidth="2.5" />

                  <circle
                    cx={toSvgX(2)}
                    cy={toSvgY(50)}
                    r="5"
                    fill="#f59e0b"
                    stroke="#ffffff"
                    strokeWidth="1.8"
                  />
                  <text
                    x={toSvgX(2)}
                    y={toSvgY(50) - 10}
                    fill="#fbbf24"
                    fontSize="10"
                    textAnchor="middle"
                    fontFamily="monospace"
                    fontWeight="bold"
                  >
                    Apex (2s, 50m)
                  </text>

                  <circle
                    cx={toSvgX(tEnter)}
                    cy={toSvgY(40)}
                    r="4.5"
                    fill="#06b6d4"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                  <text
                    x={toSvgX(tEnter)}
                    y={toSvgY(40) + 16}
                    fill="#67e8f9"
                    fontSize="9"
                    textAnchor="middle"
                    fontFamily="monospace"
                  >
                    2-√2 ≈ 0.59s
                  </text>

                  <circle
                    cx={toSvgX(tExit)}
                    cy={toSvgY(40)}
                    r="4.5"
                    fill="#06b6d4"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                  <text
                    x={toSvgX(tExit)}
                    y={toSvgY(40) + 16}
                    fill="#67e8f9"
                    fontSize="9"
                    textAnchor="middle"
                    fontFamily="monospace"
                  >
                    2+√2 ≈ 3.41s
                  </text>

                  <g>
                    <line
                      x1={toSvgX(time)}
                      y1={padding}
                      x2={toSvgX(time)}
                      y2={svgHeight - padding}
                      stroke="#38bdf8"
                      strokeWidth="1"
                      strokeDasharray="2 2"
                    />
                    <circle
                      cx={toSvgX(time)}
                      cy={toSvgY(height)}
                      r="5.5"
                      fill={isAtOrAbove40 ? "#06b6d4" : "#94a3b8"}
                      stroke="#ffffff"
                      strokeWidth="1.5"
                    />
                  </g>
                </svg>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
