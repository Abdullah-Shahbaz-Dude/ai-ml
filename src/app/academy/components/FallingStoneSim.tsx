"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";

export type FallingStonePart = "i" | "ii" | "all";

interface Props {
  initialPart?: FallingStonePart;
  allowSwitching?: boolean;
}

export default function FallingStoneSim({
  initialPart = "all",
  allowSwitching = true,
}: Props) {
  // If switching is locked by MDX, strictly bind part to initialPart
  const [part, setPart] = useState<FallingStonePart>(initialPart);
  useEffect(() => {
    if (!allowSwitching && initialPart) {
      setPart(initialPart);
    }
  }, [initialPart, allowSwitching]);

  // Simulation time t in [0, 2.0] seconds
  const [time, setTime] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1); // 1x, 0.5x, 0.25x

  const animRef = useRef<number | null>(null);
  const lastTimestampRef = useRef<number | null>(null);

  // Height formula: h(t) = 40 - 10*t^2, clamped to >= 0
  const currentHeight = useMemo(() => {
    const raw = 40 - 10 * time * time;
    return Math.max(0, Number(raw.toFixed(2)));
  }, [time]);

  // Downward speed: v(t) = 20*t m/s
  const currentSpeed = useMemo(() => {
    return Number((20 * time).toFixed(1));
  }, [time]);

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
      const deltaSec = ((timestamp - lastTimestampRef.current) / 1000) * playbackSpeed;
      lastTimestampRef.current = timestamp;

      setTime((prev) => {
        const next = prev + deltaSec;
        if (next >= 2.0) {
          setIsPlaying(false);
          return 2.0;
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
    if (time >= 2.0) {
      setTime(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((p) => !p);
    }
  };

  const handleReset = () => {
    setIsPlaying(false);
    setTime(0);
  };

  const handleSeek = (newTime: number) => {
    setIsPlaying(false);
    setTime(Math.max(0, Math.min(2.0, newTime)));
  };

  // Specific preset points for Part (i)
  const partIPresets = [
    { t: 1.0, h: 30.0, label: "x = 1.0 s", desc: "h(1) = 30 m" },
    { t: 1.5, h: 17.5, label: "x = 1.5 s", desc: "h(1.5) = 17.5 m" },
    { t: 1.7, h: 11.1, label: "x = 1.7 s", desc: "h(1.7) = 11.1 m" },
  ];

  // SVG Coordinates for the Parabola Graph
  // Graph bounds: t in [0, 2.2], h in [0, 45]
  const svgWidth = 360;
  const svgHeight = 220;
  const padL = 48;
  const padR = 24;
  const padT = 20;
  const padB = 34;
  const plotW = svgWidth - padL - padR;
  const plotH = svgHeight - padT - padB;

  const tMin = 0;
  const tMax = 2.2;
  const hMin = 0;
  const hMax = 45;

  const scaleX = (tVal: number) => padL + ((tVal - tMin) / (tMax - tMin)) * plotW;
  const scaleY = (hVal: number) => padT + plotH - ((hVal - hMin) / (hMax - hMin)) * plotH;

  // Generate smooth path for h(t) = 40 - 10t^2 from t=0 to t=2
  const pathD = useMemo(() => {
    const points: string[] = [];
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const tVal = (i / steps) * 2.0;
      const hVal = 40 - 10 * tVal * tVal;
      const x = scaleX(tVal);
      const y = scaleY(hVal);
      points.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return points.join(" ");
  }, []);

  const tracerX = scaleX(time);
  const tracerY = scaleY(currentHeight);

  // Tower vertical visual position (0 m to 40 m mapped to tower height)
  // Height = 40m -> top = 0%
  // Height = 0m  -> top = 100%
  const dropProgress = (40 - currentHeight) / 40; // 0 at top, 1 at ground
  const stoneTopPercent = dropProgress * 100;

  // Specific ruler tick landmarks matching exact mathematical heights in Question 6
  const rulerTicks = [
    { h: 40, label: "40 m", f: 0, tag: "Start (t=0s)" },
    { h: 30, label: "30 m", f: (40 - 30) / 40, tag: "Part (i-a) t=1s" },
    { h: 17.5, label: "17.5 m", f: (40 - 17.5) / 40, tag: "Part (i-b) t=1.5s" },
    { h: 11.1, label: "11.1 m", f: (40 - 11.1) / 40, tag: "Part (i-c) t=1.7s" },
    { h: 0, label: "0 m", f: 1, tag: "Part (ii) Ground" },
  ];

  // Dynamic Contact Shadow on Ground (underneath drop track)
  // At top (40m): wide (40px), blurry (5px), faint (0.12 opacity)
  // At ground (0m): compact (26px), sharp (1px), dark (0.85 opacity)
  const shadowWidth = 40 - dropProgress * 14;
  const shadowOpacity = 0.12 + dropProgress * 0.73;
  const shadowBlur = Math.max(1, 5 - dropProgress * 4);

  // Squash-and-stretch on ground impact
  const isImpacted = time >= 1.98;
  const scaleXVal = isImpacted ? 1.22 : 1;
  const scaleYVal = isImpacted ? 0.8 : 1;

  return (
    <div className="not-prose my-6 rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-sm">
      {/* Header with Title and Mode Switcher */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6FAF7] text-[#00A890]">
            <span className="material-symbols-outlined text-2xl">arrow_downward</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-base font-bold text-[#0F172A]">
                Stone Free-Fall Simulation
              </h4>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                h(x) = 40 - 10x²
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Interactive physics drop column synchronized with height-time trajectory graph
            </p>
          </div>
        </div>

        {/* Tab switcher if allowed */}
        {allowSwitching && (
          <div className="inline-flex items-center rounded-xl bg-slate-100 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setPart("i")}
              className={`rounded-lg px-3 py-1.5 transition-all cursor-pointer ${
                part === "i"
                  ? "bg-[#0F172A] text-white shadow-2xs font-bold"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Part (i): Heights
            </button>
            <button
              type="button"
              onClick={() => setPart("ii")}
              className={`rounded-lg px-3 py-1.5 transition-all cursor-pointer ${
                part === "ii"
                  ? "bg-[#0F172A] text-white shadow-2xs font-bold"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Part (ii): Ground Impact
            </button>
            <button
              type="button"
              onClick={() => setPart("all")}
              className={`rounded-lg px-3 py-1.5 transition-all cursor-pointer ${
                part === "all"
                  ? "bg-[#0F172A] text-white shadow-2xs font-bold"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Full Lab
            </button>
          </div>
        )}
      </div>

      {/* Main Interactive Stage: Tower Drop Column & Parabola Graph */}
      <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column: Tower & Stone Fall Visual (6 cols) */}
        <div className="lg:col-span-6 flex flex-col rounded-xl border border-slate-200/80 bg-gradient-to-b from-slate-50/90 via-slate-50/50 to-slate-100/70 p-4 relative overflow-hidden">
          <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-2">
            <span className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-[#00A890]">height</span>
              <span>Physical Drop Column</span>
            </span>
            <div className="flex items-center gap-1.5 font-mono text-[11px]">
              <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[#00A890] font-bold shadow-2xs">
                h = {currentHeight} m
              </span>
              <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600 font-semibold shadow-2xs">
                v = {currentSpeed} m/s
              </span>
            </div>
          </div>

          {/* Vertical Drop Stage */}
          <div className="relative flex-1 min-h-[320px] w-full select-none overflow-hidden rounded-lg">
            {/* Ruler Vertical Axis Line */}
            <div
              className="absolute top-[28px] w-0.5 border-r border-dashed border-slate-300 pointer-events-none"
              style={{ left: "58px", height: "calc(100% - 78px)" }}
            />

            {/* Mathematically Proportional Ruler Ticks & Dashed Guidelines */}
            {rulerTicks.map((tick) => {
              const isTargetNow = Math.abs(currentHeight - tick.h) < 0.6;
              return (
                <div
                  key={`ruler-${tick.h}`}
                  className="absolute flex items-center pointer-events-none z-0"
                  style={{
                    left: "8px",
                    top: `calc(28px + (100% - 78px) * ${tick.f})`,
                    transform: "translateY(-50%)",
                  }}
                >
                  {/* Height Label */}
                  <span
                    className={`w-11 text-right font-mono text-[11px] font-bold transition-colors ${
                      isTargetNow ? "text-[#00A890] scale-105" : "text-slate-500"
                    }`}
                  >
                    {tick.label}
                  </span>

                  {/* Pip on Ruler Axis */}
                  <span
                    className={`ml-1.5 h-0.5 transition-all ${
                      isTargetNow ? "w-2.5 bg-[#00A890]" : "w-1.5 bg-slate-400"
                    }`}
                  />

                  {/* Guideline connecting ruler to drop track */}
                  <div
                    className={`border-b border-dashed transition-all ${
                      isTargetNow ? "border-[#00A890] opacity-80" : "border-slate-300/70 opacity-40"
                    }`}
                    style={{ width: "62px" }}
                  />
                </div>
              );
            })}

            {/* Top Launch Ledge at 40m */}
            <div
              className="absolute top-[46px] -translate-x-1/2 w-12 h-1.5 rounded-full bg-slate-300/90 pointer-events-none shadow-2xs"
              style={{ left: "130px" }}
              title="Release Ledge (40 m)"
            />

            {/* Vertical Drop Track Guide Line */}
            <div
              className="absolute top-[28px] -translate-x-1/2 w-0.5 bg-slate-200/90 pointer-events-none"
              style={{ left: "130px", height: "calc(100% - 78px)" }}
            />

            {/* Dynamic Ground Contact Shadow (directly underneath the ball track) */}
            <div
              className="absolute -translate-x-1/2 pointer-events-none transition-all duration-75"
              style={{
                left: "130px",
                bottom: "31px",
                width: `${shadowWidth}px`,
                height: "6px",
                borderRadius: "50%",
                backgroundColor: "#0F172A",
                opacity: shadowOpacity,
                filter: `blur(${shadowBlur}px)`,
              }}
            />

            {/* Ground Impact Burst Ring when hitting ground */}
            <AnimatePresence>
              {isImpacted && (
                <motion.div
                  initial={{ opacity: 0.9, scale: 0.4 }}
                  animate={{ opacity: 0, scale: 2.2 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                  className="absolute -translate-x-1/2 w-12 h-4 rounded-full border-2 border-[#00D2B4] pointer-events-none"
                  style={{ left: "130px", bottom: "30px" }}
                />
              )}
            </AnimatePresence>

            {/* Animated 3D Ball & Live Badge */}
            <div
              className="absolute -translate-x-1/2 -translate-y-1/2 transition-none z-10"
              style={{
                left: "130px",
                top: `calc(28px + (100% - 78px) * ${dropProgress})`,
              }}
            >
              {/* Smooth Aerodynamic Air Flow / Wind Wake (Streaks upward proportionally to v = 20t) */}
              {currentSpeed > 2 && !isImpacted && (
                <div
                  className="absolute bottom-[28px] left-1/2 -translate-x-1/2 pointer-events-none flex justify-center items-end"
                  style={{
                    height: `${Math.min(54, 14 + (currentSpeed / 40) * 40)}px`,
                    width: "48px",
                    opacity: Math.min(0.85, 0.25 + (currentSpeed / 40) * 0.6),
                  }}
                >
                  <svg
                    width="48"
                    height="54"
                    viewBox="0 0 48 54"
                    fill="none"
                    className="overflow-visible"
                  >
                    <defs>
                      <linearGradient id="windStreamCenter" x1="0" y1="1" x2="0" y2="0">
                        <stop offset="0%" stopColor="#00D2B4" stopOpacity="0.85" />
                        <stop offset="60%" stopColor="#00A890" stopOpacity="0.45" />
                        <stop offset="100%" stopColor="#00A890" stopOpacity="0" />
                      </linearGradient>
                      <linearGradient id="windStreamFlank" x1="0" y1="1" x2="0" y2="0">
                        <stop offset="0%" stopColor="#64748B" stopOpacity="0.65" />
                        <stop offset="50%" stopColor="#94A3B8" stopOpacity="0.35" />
                        <stop offset="100%" stopColor="#CBD5E1" stopOpacity="0" />
                      </linearGradient>
                    </defs>

                    {/* Central Upward Wind Stream */}
                    <line
                      x1="24"
                      y1="54"
                      x2="24"
                      y2="6"
                      stroke="url(#windStreamCenter)"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />

                    {/* Left Flank Wind Streamline */}
                    <path
                      d="M 14 52 C 12 36, 10 22, 12 10"
                      stroke="url(#windStreamFlank)"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />

                    {/* Right Flank Wind Streamline */}
                    <path
                      d="M 34 52 C 36 36, 38 22, 36 10"
                      stroke="url(#windStreamFlank)"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />

                    {/* Outer Gentle Speed Streamlets */}
                    <line
                      x1="6"
                      y1="50"
                      x2="6"
                      y2="24"
                      stroke="url(#windStreamFlank)"
                      strokeWidth="1.1"
                      strokeLinecap="round"
                      strokeDasharray="4 3"
                    />
                    <line
                      x1="42"
                      y1="50"
                      x2="42"
                      y2="24"
                      stroke="url(#windStreamFlank)"
                      strokeWidth="1.1"
                      strokeLinecap="round"
                      strokeDasharray="4 3"
                    />
                  </svg>
                </div>
              )}

              {/* Realistic 3D Physical Sphere (Solid, Silky Smooth, No Jitter) */}
              <div
                className="relative flex items-center justify-center transition-transform duration-75"
                style={{
                  transform: `scale(${scaleXVal}, ${scaleYVal})`,
                  transformOrigin: "center bottom",
                }}
              >
                <svg
                  width="36"
                  height="36"
                  viewBox="0 0 36 36"
                  className="overflow-visible select-none drop-shadow-md"
                >
                  <defs>
                    {/* 3D Radial Core Gradient: Specular point at Top-Left (32%, 28%) */}
                    <radialGradient id="ball3DGrad" cx="32%" cy="28%" r="68%" fx="30%" fy="25%">
                      <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                      <stop offset="14%" stopColor="#CBD5E1" stopOpacity="0.9" />
                      <stop offset="42%" stopColor="#475569" />
                      <stop offset="80%" stopColor="#1E293B" />
                      <stop offset="100%" stopColor="#0B0F19" />
                    </radialGradient>

                    {/* Ambient Rim Bounce Light from ground (subtle teal glow) */}
                    <radialGradient id="rimBounce" cx="50%" cy="85%" r="45%">
                      <stop offset="0%" stopColor="#00D2B4" stopOpacity="0.35" />
                      <stop offset="100%" stopColor="#00D2B4" stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  {/* Main Sphere Body */}
                  <circle cx="18" cy="18" r="16" fill="url(#ball3DGrad)" />

                  {/* Ambient Bottom Rim Light */}
                  <circle cx="18" cy="18" r="16" fill="url(#rimBounce)" />

                  {/* Crisp Specular Highlight Glint */}
                  <ellipse
                    cx="12.5"
                    cy="11.5"
                    rx="3.5"
                    ry="2.2"
                    fill="#FFFFFF"
                    fillOpacity="0.85"
                    transform="rotate(-25 12.5 11.5)"
                  />
                </svg>

                {/* Impact Flare Overlay when at ground */}
                {isImpacted && (
                  <div className="absolute inset-0 rounded-full bg-amber-400/30 ring-2 ring-amber-300 pointer-events-none" />
                )}
              </div>

              {/* Floating Altitude Badge - absolute to the right, DOES NOT alter ball center! */}
              <div
                className="absolute left-11 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded-md border border-slate-200/90 bg-white/95 backdrop-blur-xs shadow-2xs font-mono text-[11px] font-bold text-[#00A890] transition-opacity duration-150 pointer-events-none whitespace-nowrap"
                style={{
                  opacity: currentHeight < 3.0 ? 0 : 1,
                }}
              >
                {currentHeight} m
              </div>
            </div>

            {/* Realistic Ground Platform at bottom (with steel landing pad directly beneath track) */}
            <div className="absolute left-2 right-2 bottom-0 h-8 rounded-lg bg-emerald-50/80 border border-emerald-200/90 flex items-center justify-between px-3 text-[11px] font-bold text-emerald-800 shadow-2xs">
              <div className="flex items-center gap-1.5 text-emerald-700">
                <span className="material-symbols-outlined text-[15px] text-emerald-600">grass</span>
                <span className="hidden sm:inline">Ground Level</span>
              </div>

              {/* Dedicated Impact Target Plate directly below track line (at 130px) */}
              <div
                className="absolute top-0 -translate-y-1/2 h-2 w-12 rounded-full bg-slate-600 border border-slate-500 shadow-xs pointer-events-none"
                style={{ left: "130px", transform: "translateX(-50%) translateY(-50%)" }}
                title="Impact Plate"
              />

              <span className="font-mono text-[10px] text-emerald-700 bg-white/90 px-2 py-0.5 rounded border border-emerald-200 font-semibold ml-auto">
                0 m (Impact)
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Coordinate Graph of h(x) = 40 - 10x^2 (6 cols) */}
        <div className="lg:col-span-6 flex flex-col rounded-xl border border-slate-200/80 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1">
            <span className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-[#00A890]">show_chart</span>
              <span>Trajectory Graph: h(x) = 40 - 10x²</span>
            </span>
            <span className="font-mono text-xs font-bold text-[#00A890] bg-[#E6FAF7] px-2 py-0.5 rounded-md">
              ({time.toFixed(2)}s, {currentHeight}m)
            </span>
          </div>

          {/* SVG Parabola Plot */}
          <div className="relative flex-1 flex items-center justify-center">
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full h-auto select-none overflow-visible"
            >
              {/* Grid Lines */}
              {[10, 20, 30, 40].map((hVal) => (
                <g key={`grid-h-${hVal}`}>
                  <line
                    x1={padL}
                    y1={scaleY(hVal)}
                    x2={padL + plotW}
                    y2={scaleY(hVal)}
                    stroke="#E2E8F0"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={padL - 8}
                    y={scaleY(hVal) + 4}
                    textAnchor="end"
                    className="text-[10px] fill-slate-400 font-mono"
                  >
                    {hVal}m
                  </text>
                </g>
              ))}

              {[0.5, 1.0, 1.5, 2.0].map((tVal) => (
                <g key={`grid-t-${tVal}`}>
                  <line
                    x1={scaleX(tVal)}
                    y1={padT}
                    x2={scaleX(tVal)}
                    y2={padT + plotH}
                    stroke="#E2E8F0"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={scaleX(tVal)}
                    y={padT + plotH + 16}
                    textAnchor="middle"
                    className="text-[10px] fill-slate-400 font-mono"
                  >
                    {tVal}s
                  </text>
                </g>
              ))}

              {/* Axes */}
              <line
                x1={padL}
                y1={scaleY(0)}
                x2={padL + plotW}
                y2={scaleY(0)}
                stroke="#64748B"
                strokeWidth="1.5"
              />
              <line
                x1={padL}
                y1={padT}
                x2={padL}
                y2={scaleY(0)}
                stroke="#64748B"
                strokeWidth="1.5"
              />

              {/* Axis Labels */}
              <text
                x={padL + plotW - 4}
                y={scaleY(0) + 26}
                textAnchor="end"
                className="text-[11px] font-bold fill-slate-600"
              >
                Time x (s) →
              </text>
              <text
                x={padL - 4}
                y={padT - 6}
                textAnchor="start"
                className="text-[11px] font-bold fill-slate-600"
              >
                ↑ Height h (m)
              </text>

              {/* Shaded Area under Curve */}
              <path
                d={`${pathD} L ${scaleX(2)} ${scaleY(0)} L ${scaleX(0)} ${scaleY(0)} Z`}
                fill="#00D2B4"
                fillOpacity="0.08"
              />

              {/* Parabolic Curve */}
              <path
                d={pathD}
                fill="none"
                stroke="#00A890"
                strokeWidth="3"
                strokeLinecap="round"
              />

              {/* Landmark points on Curve */}
              {[
                { tVal: 1.0, hVal: 30.0, label: "(1, 30)" },
                { tVal: 1.5, hVal: 17.5, label: "(1.5, 17.5)" },
                { tVal: 1.7, hVal: 11.1, label: "(1.7, 11.1)" },
                { tVal: 2.0, hVal: 0.0, label: "(2, 0) Strike" },
              ].map((pt) => {
                const cx = scaleX(pt.tVal);
                const cy = scaleY(pt.hVal);
                const isCurrent = Math.abs(time - pt.tVal) < 0.05;
                return (
                  <g key={pt.label}>
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isCurrent ? 6 : 4}
                      fill={isCurrent ? "#0F172A" : "#00D2B4"}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                    <text
                      x={cx + (pt.tVal >= 1.8 ? -10 : 8)}
                      y={cy - 8}
                      textAnchor={pt.tVal >= 1.8 ? "end" : "start"}
                      className={`text-[10px] font-mono font-bold ${
                        isCurrent ? "fill-[#0F172A]" : "fill-slate-500"
                      }`}
                    >
                      {pt.label}
                    </text>
                  </g>
                );
              })}

              {/* Live Projections */}
              <line
                x1={tracerX}
                y1={scaleY(0)}
                x2={tracerX}
                y2={tracerY}
                stroke="#0F172A"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <line
                x1={padL}
                y1={tracerY}
                x2={tracerX}
                y2={tracerY}
                stroke="#0F172A"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />

              {/* Live Tracer Point with Pulse */}
              <circle
                cx={tracerX}
                cy={tracerY}
                r="7"
                fill="#0F172A"
                stroke="#00D2B4"
                strokeWidth="3"
              />
              {isImpacted && (
                <circle
                  cx={tracerX}
                  cy={tracerY}
                  r="12"
                  fill="none"
                  stroke="#00D2B4"
                  strokeWidth="2"
                  opacity="0.8"
                />
              )}
            </svg>
          </div>
        </div>
      </div>

      {/* Interactive Controls & Playback Bar */}
      <div className="mt-5 rounded-xl border border-slate-200/90 bg-slate-50/80 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Play/Pause & Reset buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePlayPause}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">
                {isPlaying ? "pause" : "play_arrow"}
              </span>
              <span>{isPlaying ? "Pause" : time >= 2.0 ? "Replay" : "Drop Stone"}</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[17px]">replay</span>
              <span>Reset</span>
            </button>

            {/* Speed toggle with 1x, 0.5x, 0.25x options */}
            <div className="flex items-center rounded-xl border border-slate-200 bg-white p-0.5 text-xs font-mono font-semibold">
              {[1, 0.5, 0.25].map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => setPlaybackSpeed(spd)}
                  className={`px-2 py-1 rounded-lg transition-all cursor-pointer ${
                    playbackSpeed === spd
                      ? "bg-[#0F172A] text-white font-bold"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                  title={`${spd}x playback speed`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>

          {/* Live Values Readout */}
          <div className="flex items-center gap-3 font-mono text-xs">
            <span className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 font-semibold">
              Time: <strong className="text-[#0F172A]">{time.toFixed(2)} s</strong>
            </span>
            <span className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 font-semibold">
              Height: <strong className="text-[#00A890]">{currentHeight} m</strong>
            </span>
          </div>
        </div>

        {/* Time Slider */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-[11px] text-slate-500 font-medium">
            <span>t = 0.0 s (Start, 40 m)</span>
            <span>Drag slider to scrub time</span>
            <span>t = 2.0 s (Ground strike, 0 m)</span>
          </div>
          <input
            type="range"
            min="0"
            max="2.0"
            step="0.01"
            value={time}
            onChange={(e) => handleSeek(parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#00A890]"
          />
        </div>
      </div>

      {/* Part-Specific Calculation & Learning Cards */}
      <div className="mt-5">
        {part === "i" && (
          <div className="rounded-xl border border-teal-200 bg-[#F0FDFB] p-4.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#00A890] uppercase tracking-wider flex items-center gap-1.5">
                <span className="material-symbols-outlined text-base">task_alt</span>
                Part (i): Heights at Given Times
              </span>
              <span className="text-[11px] text-slate-500 font-medium">
                Click a time to test
              </span>
            </div>

            {/* Quick jump presets */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {partIPresets.map((preset) => {
                const isActive = Math.abs(time - preset.t) < 0.03;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => handleSeek(preset.t)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      isActive
                        ? "bg-[#0F172A] text-white border-[#0F172A] shadow-xs"
                        : "bg-white text-slate-800 border-teal-100 hover:border-[#00D2B4]"
                    }`}
                  >
                    <div className="font-mono text-xs font-bold">{preset.label}</div>
                    <div
                      className={`text-sm font-extrabold mt-0.5 ${
                        isActive ? "text-[#00D2B4]" : "text-[#00A890]"
                      }`}
                    >
                      {preset.desc}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Calculation Breakdown */}
            <div className="rounded-lg bg-white p-3.5 border border-teal-100 font-mono text-xs text-slate-800">
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                Algebraic Evaluation at current time t = {time.toFixed(2)} s:
              </div>
              <div className="text-sm font-semibold text-[#0F172A]">
                h({time.toFixed(2)}) = 40 - 10 · ({time.toFixed(2)})² = 40 - 10 · {(time * time).toFixed(3)} ={" "}
                <span className="text-[#00A890] font-bold">{currentHeight} meters</span>
              </div>
            </div>
          </div>
        )}

        {part === "ii" && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1.5">
                <span className="material-symbols-outlined text-base">emergency</span>
                Part (ii): When Does the Stone Strike the Ground?
              </span>
              <button
                type="button"
                onClick={() => handleSeek(2.0)}
                className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Jump to Impact (t = 2.0s)
              </button>
            </div>

            <div className="rounded-lg bg-white p-3.5 border border-amber-200 text-xs text-slate-800 space-y-2">
              <p className="font-medium text-slate-600">
                The stone strikes the ground when its height above the ground is zero:{" "}
                <strong className="text-[#0F172A] font-mono">h(x) = 0</strong>.
              </p>
              <div className="rounded-md bg-slate-50 p-2.5 font-mono text-xs sm:text-[13px] text-[#0F172A] border border-slate-200 space-y-1">
                <div>40 - 10x² = 0</div>
                <div>10x² = 40  ⟹  x² = 4</div>
                <div className="font-bold text-emerald-700">
                  x = √4 = 2 seconds <span className="text-xs font-normal text-slate-500">(since time x ≥ 0)</span>
                </div>
              </div>
              {time >= 1.99 ? (
                <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs bg-emerald-50 p-2 rounded-md border border-emerald-200">
                  <span className="material-symbols-outlined text-base">check_circle</span>
                  <span>Impact verified! At x = 2 s, h(2) = 40 - 10(4) = 0 meters.</span>
                </div>
              ) : null}
            </div>
          </div>
        )}

        {part === "all" && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <div className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <span className="material-symbols-outlined text-base text-[#00A890]">menu_book</span>
              Summary of Both Parts
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg bg-white p-3 border border-slate-200 space-y-1">
                <div className="font-bold text-[#0F172A]">Part (i) Heights</div>
                <div className="font-mono text-slate-600">h(1.0) = 30.0 m</div>
                <div className="font-mono text-slate-600">h(1.5) = 17.5 m</div>
                <div className="font-mono text-slate-600">h(1.7) = 11.1 m</div>
              </div>
              <div className="rounded-lg bg-white p-3 border border-slate-200 space-y-1">
                <div className="font-bold text-[#0F172A]">Part (ii) Ground Strike</div>
                <div className="text-slate-600">Set h(x) = 0:</div>
                <div className="font-mono font-bold text-[#00A890]">
                  40 - 10x² = 0 ⟹ x = 2 seconds
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
