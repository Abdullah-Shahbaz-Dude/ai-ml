"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";

export type FallingStonePart = "i" | "ii" | "all";
export type ViewMode = "diagram" | "graph" | "both";

interface Props {
  initialPart?: FallingStonePart;
  initialViewMode?: ViewMode;
  allowSwitching?: boolean;
}

export default function FallingStoneSim({
  initialPart = "all",
  initialViewMode = "diagram",
  allowSwitching = true,
}: Props) {
  // If switching is locked by MDX, strictly bind part to initialPart
  const [part, setPart] = useState<FallingStonePart>(initialPart);
  const [viewMode, setViewMode] = useState<ViewMode>(initialViewMode);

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

  // SVG Coordinates for the Parabola Graph (Full-width high resolution)
  // Graph bounds: t in [0, 2.2], h in [0, 45]
  const svgWidth = 540;
  const svgHeight = 260;
  const padL = 55;
  const padR = 30;
  const padT = 25;
  const padB = 40;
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
    const steps = 60;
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

  // Specific ruler tick landmarks matching exact mathematical heights in Question 6
  const rulerTicks = [
    { h: 40, label: "40 m", f: 0, tag: "Start (t=0s)" },
    { h: 30, label: "30 m", f: (40 - 30) / 40, tag: "Part (i-a) t=1s" },
    { h: 17.5, label: "17.5 m", f: (40 - 17.5) / 40, tag: "Part (i-b) t=1.5s" },
    { h: 11.1, label: "11.1 m", f: (40 - 11.1) / 40, tag: "Part (i-c) t=1.7s" },
    { h: 0, label: "0 m", f: 1, tag: "Part (ii) Ground" },
  ];

  // Dynamic Contact Shadow on Ground (underneath drop track)
  const shadowWidth = 44 - dropProgress * 16;
  const shadowOpacity = 0.12 + dropProgress * 0.73;
  const shadowBlur = Math.max(1, 5 - dropProgress * 4);

  // Squash-and-stretch on ground impact
  const isImpacted = time >= 1.98;
  const scaleXVal = isImpacted ? 1.25 : 1;
  const scaleYVal = isImpacted ? 0.78 : 1;

  // Render 1: Physical Drop Column (Full-Width Spacious Canvas)
  const renderPhysicalDiagram = () => (
    <div className="flex flex-col rounded-2xl border border-slate-200/90 bg-gradient-to-b from-slate-50/90 via-slate-50/50 to-slate-100/70 p-5 sm:p-6 shadow-xs space-y-4">
      {/* Visual Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/60 pb-3">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-teal-50 text-[#00A890]">
            <span className="material-symbols-outlined text-lg">height</span>
          </span>
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700">
            Physical Free-Fall Stage (Tower Height = 40 m)
          </span>
        </div>
        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[#00A890] font-bold shadow-2xs">
            Altitude: {currentHeight} m
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 font-semibold shadow-2xs">
            Velocity: {currentSpeed} m/s
          </span>
        </div>
      </div>

      {/* 100% Full-Width Drop Shaft Canvas */}
      <div className="relative min-h-[380px] sm:min-h-[420px] w-full select-none overflow-hidden rounded-2xl border border-slate-200/80 bg-white/95 p-4 shadow-inner">
        {/* Ruler Vertical Axis Line */}
        <div
          className="absolute top-[28px] w-0.5 border-r border-dashed border-slate-300 pointer-events-none"
          style={{ left: "80px", height: "calc(100% - 80px)" }}
        />

        {/* Mathematically Proportional Ruler Ticks & Dashed Guidelines */}
        {rulerTicks.map((tick) => {
          const isTargetNow = Math.abs(currentHeight - tick.h) < 0.6;
          return (
            <div
              key={`ruler-${tick.h}`}
              className="absolute flex items-center pointer-events-none z-0"
              style={{
                left: "14px",
                top: `calc(28px + (100% - 80px) * ${tick.f})`,
                transform: "translateY(-50%)",
              }}
            >
              {/* Height Label */}
              <span
                className={`w-14 text-right font-mono text-xs font-bold transition-colors ${
                  isTargetNow ? "text-[#00A890] scale-105" : "text-slate-500"
                }`}
              >
                {tick.label}
              </span>

              {/* Pip on Ruler Axis */}
              <span
                className={`ml-2 h-0.5 transition-all ${
                  isTargetNow ? "w-3.5 bg-[#00A890]" : "w-2 bg-slate-400"
                }`}
              />

              {/* Guideline connecting ruler to drop track */}
              <div
                className={`border-b border-dashed transition-all ${
                  isTargetNow ? "border-[#00A890] opacity-80" : "border-slate-300/70 opacity-40"
                }`}
                style={{ width: "120px" }}
              />

              {/* Milestone Tag */}
              <span
                className={`ml-3 font-mono text-[11px] px-2.5 py-0.5 rounded-md border transition-colors ${
                  isTargetNow
                    ? "bg-teal-50 text-[#00A890] border-teal-200 font-bold"
                    : "text-slate-400 border-transparent"
                }`}
              >
                {tick.tag}
              </span>
            </div>
          );
        })}

        {/* Top Launch Ledge at 40m */}
        <div
          className="absolute top-[44px] -translate-x-1/2 w-20 h-2 rounded-full bg-slate-400/90 pointer-events-none shadow-2xs"
          style={{ left: "220px" }}
          title="Release Ledge (40 m)"
        />

        {/* Vertical Drop Track Guide Line */}
        <div
          className="absolute top-[28px] -translate-x-1/2 w-0.5 bg-slate-200 pointer-events-none"
          style={{ left: "220px", height: "calc(100% - 80px)" }}
        />

        {/* Dynamic Ground Contact Shadow (directly underneath ball track at 220px) */}
        <div
          className="absolute -translate-x-1/2 pointer-events-none transition-all duration-75"
          style={{
            left: "220px",
            bottom: "33px",
            width: `${shadowWidth}px`,
            height: "8px",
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
              animate={{ opacity: 0, scale: 2.6 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="absolute -translate-x-1/2 w-20 h-6 rounded-full border-2 border-[#00D2B4] pointer-events-none"
              style={{ left: "220px", bottom: "31px" }}
            />
          )}
        </AnimatePresence>

        {/* Animated 3D Ball & Live Badge */}
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2 transition-none z-10"
          style={{
            left: "220px",
            top: `calc(28px + (100% - 80px) * ${dropProgress})`,
          }}
        >
          {/* Aerodynamic Air Flow / Wind Wake (Streaks upward proportionally to v = 20t) */}
          {currentSpeed > 2 && !isImpacted && (
            <div
              className="absolute bottom-[32px] left-1/2 -translate-x-1/2 pointer-events-none flex justify-center items-end"
              style={{
                height: `${Math.min(65, 18 + (currentSpeed / 40) * 47)}px`,
                width: "56px",
                opacity: Math.min(0.85, 0.25 + (currentSpeed / 40) * 0.6),
              }}
            >
              <svg width="56" height="65" viewBox="0 0 56 65" fill="none" className="overflow-visible">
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
                <line x1="28" y1="65" x2="28" y2="6" stroke="url(#windStreamCenter)" strokeWidth="2.6" strokeLinecap="round" />
                <path d="M 16 60 C 14 42, 12 26, 14 10" stroke="url(#windStreamFlank)" strokeWidth="1.8" strokeLinecap="round" />
                <path d="M 40 60 C 42 42, 44 26, 42 10" stroke="url(#windStreamFlank)" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </div>
          )}

          {/* Realistic 3D Physical Sphere */}
          <div
            className="relative flex items-center justify-center transition-transform duration-75"
            style={{
              transform: `scale(${scaleXVal}, ${scaleYVal})`,
              transformOrigin: "center bottom",
            }}
          >
            <svg width="42" height="42" viewBox="0 0 42 42" className="overflow-visible select-none drop-shadow-md">
              <defs>
                <radialGradient id="ball3DGrad" cx="32%" cy="28%" r="68%" fx="30%" fy="25%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                  <stop offset="14%" stopColor="#CBD5E1" stopOpacity="0.9" />
                  <stop offset="42%" stopColor="#475569" />
                  <stop offset="80%" stopColor="#1E293B" />
                  <stop offset="100%" stopColor="#0B0F19" />
                </radialGradient>
              </defs>
              <circle cx="21" cy="21" r="19" fill="url(#ball3DGrad)" stroke="#334155" strokeWidth="0.8" />
            </svg>
          </div>
        </div>

        {/* Bottom Ground Platform */}
        <div className="absolute bottom-0 left-0 right-0 h-9 bg-gradient-to-t from-slate-200 to-slate-100 border-t border-slate-300 flex items-center px-4">
          <div className="flex items-center gap-1.5 text-xs font-mono text-slate-700 font-bold">
            <span className="material-symbols-outlined text-sm text-emerald-600">terrain</span>
            <span>Ground Level: h = 0 m</span>
          </div>
          {/* Dedicated Impact Target Plate directly below track line (at 220px) */}
          <div
            className="absolute top-0 -translate-y-1/2 h-2.5 w-20 rounded-full bg-slate-600 border border-slate-500 shadow-xs pointer-events-none"
            style={{ left: "220px", transform: "translateX(-50%) translateY(-50%)" }}
            title="Impact Plate"
          />
        </div>
      </div>

      {/* 3-Column Stats Row Underneath Drop Stage */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Altimeter Card */}
        <div className="rounded-xl border border-teal-200/90 bg-[#F0FDFB] p-3.5 space-y-1.5">
          <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
            <span className="material-symbols-outlined text-sm text-[#00A890]">vertical_align_bottom</span>
            Altimeter Elevation
          </span>
          <div className="flex items-baseline justify-between font-mono">
            <span className="text-2xl font-black text-[#0F172A]">{currentHeight}</span>
            <span className="text-xs font-bold text-slate-500">/ 40.0 m</span>
          </div>
          {/* Elevation meter bar */}
          <div className="w-full bg-teal-100 rounded-full h-2 overflow-hidden">
            <div
              className="bg-[#00A890] h-2 rounded-full transition-all duration-75"
              style={{ width: `${(currentHeight / 40) * 100}%` }}
            />
          </div>
        </div>

        {/* Speedometer Card */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-1.5 shadow-2xs">
          <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
            <span className="material-symbols-outlined text-sm text-blue-600">speed</span>
            Downward Speed v = 20t
          </span>
          <div className="flex items-baseline justify-between font-mono">
            <span className="text-2xl font-black text-blue-600">{currentSpeed}</span>
            <span className="text-xs font-bold text-slate-500">m/s</span>
          </div>
          {/* Speed bar (max 40 m/s = 144 km/h) */}
          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-75"
              style={{ width: `${(currentSpeed / 40) * 100}%` }}
            />
          </div>
        </div>

        {/* Quick Scenario Facts */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs text-slate-600 space-y-1 font-mono">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            Physical Law Summary:
          </div>
          <div className="text-[11px] leading-relaxed space-y-1">
            <div>• Initial release from rest: h(0) = 40 m</div>
            <div>• Constant acceleration: a = 20 m/s²</div>
            <div>• Ground impact strike: t = 2.0 s (h = 0 m)</div>
          </div>
        </div>
      </div>
    </div>
  );

  // Render 2: Mathematical Parabola Graph (Full-Width High-Resolution Canvas)
  const renderMathematicalGraph = () => (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
      {/* Graph Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-teal-50 text-[#00A890]">
            <span className="material-symbols-outlined text-lg">show_chart</span>
          </span>
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700">
            Trajectory Graph: h(x) = 40 - 10x²
          </span>
        </div>
        <span className="font-mono text-xs font-black text-[#00A890] bg-[#E6FAF7] px-2.5 py-1 rounded-lg border border-teal-200">
          Probe: (x = {time.toFixed(2)} s, h = {currentHeight} m)
        </span>
      </div>

      {/* SVG Parabola Plot */}
      <div className="relative rounded-2xl border border-slate-200 bg-slate-900 p-3 sm:p-4 overflow-hidden shadow-inner">
        <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-auto select-none overflow-visible">
          {/* Horizontal Grid Lines */}
          {[0, 10, 20, 30, 40].map((hVal) => (
            <g key={`grid-h-${hVal}`}>
              <line
                x1={padL}
                y1={scaleY(hVal)}
                x2={padL + plotW}
                y2={scaleY(hVal)}
                stroke="#1E293B"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <text
                x={padL - 10}
                y={scaleY(hVal) + 3}
                textAnchor="end"
                className="text-[10px] fill-slate-400 font-mono"
              >
                {hVal}m
              </text>
            </g>
          ))}

          {/* Vertical Grid Lines */}
          {[0.0, 0.5, 1.0, 1.5, 1.7, 2.0].map((tVal) => (
            <g key={`grid-t-${tVal}`}>
              <line
                x1={scaleX(tVal)}
                y1={padT}
                x2={scaleX(tVal)}
                y2={padT + plotH}
                stroke="#1E293B"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <text
                x={scaleX(tVal)}
                y={padT + plotH + 18}
                textAnchor="middle"
                className={`text-[10px] font-mono ${
                  tVal === 1.0 || tVal === 1.5 || tVal === 1.7
                    ? "fill-[#00D2B4] font-bold"
                    : tVal === 2.0
                    ? "fill-amber-400 font-bold"
                    : "fill-slate-400"
                }`}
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
            stroke="#475569"
            strokeWidth="1.5"
          />
          <line
            x1={padL}
            y1={padT}
            x2={padL}
            y2={scaleY(0)}
            stroke="#475569"
            strokeWidth="1.5"
          />

          {/* Axis Labels */}
          <text
            x={padL + plotW}
            y={scaleY(0) + 28}
            textAnchor="end"
            className="text-[11px] font-bold fill-slate-400"
          >
            Time x (s) →
          </text>
          <text
            x={padL + 8}
            y={padT - 8}
            textAnchor="start"
            className="text-[11px] font-bold fill-slate-400"
          >
            ↑ Height h (m)
          </text>

          {/* Shaded Area under Curve */}
          <path
            d={`${pathD} L ${scaleX(2)} ${scaleY(0)} L ${scaleX(0)} ${scaleY(0)} Z`}
            fill="#00D2B4"
            fillOpacity="0.1"
          />

          {/* Parabolic Curve */}
          <path
            d={pathD}
            fill="none"
            stroke="#00D2B4"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* Key Milestone Landmark Points */}
          {[
            { tVal: 1.0, hVal: 30.0, label: "(1s, 30m) • Part (i-a)" },
            { tVal: 1.5, hVal: 17.5, label: "(1.5s, 17.5m) • Part (i-b)" },
            { tVal: 1.7, hVal: 11.1, label: "(1.7s, 11.1m) • Part (i-c)" },
            { tVal: 2.0, hVal: 0.0, label: "(2s, 0m) • Ground Strike" },
          ].map((pt) => {
            const cx = scaleX(pt.tVal);
            const cy = scaleY(pt.hVal);
            const isCurrent = Math.abs(time - pt.tVal) < 0.05;
            return (
              <g key={pt.label}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={isCurrent ? 7 : 4.5}
                  fill={isCurrent ? "#FFFFFF" : pt.tVal === 2.0 ? "#F59E0B" : "#00D2B4"}
                  stroke="#0F172A"
                  strokeWidth="2"
                />
                <text
                  x={cx + (pt.tVal >= 1.6 ? -10 : 10)}
                  y={cy - 8}
                  textAnchor={pt.tVal >= 1.6 ? "end" : "start"}
                  className={`text-[10px] font-mono font-bold ${
                    isCurrent ? "fill-white" : "fill-slate-300"
                  }`}
                >
                  {pt.label}
                </text>
              </g>
            );
          })}

          {/* Live Projections to Axes */}
          <line
            x1={tracerX}
            y1={scaleY(0)}
            x2={tracerX}
            y2={tracerY}
            stroke="#F43F5E"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <line
            x1={padL}
            y1={tracerY}
            x2={tracerX}
            y2={tracerY}
            stroke="#F43F5E"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />

          {/* Live Tracer Point with Pulse */}
          <circle
            cx={tracerX}
            cy={tracerY}
            r="7"
            fill="#F43F5E"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            className="animate-pulse"
          />
        </svg>
      </div>

      {/* Algebraic Calculation Breakdown */}
      <div className="rounded-xl border border-teal-200/90 bg-[#F0FDFB] p-4 font-mono text-xs text-slate-800 space-y-1">
        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
          Algebraic Step Evaluation at Time x = {time.toFixed(2)} s:
        </div>
        <div className="text-sm font-semibold text-[#0F172A] break-all">
          h({time.toFixed(2)}) = 40 - 10 · ({time.toFixed(2)})² = 40 - 10 · {(time * time).toFixed(3)} ={" "}
          <span className="text-[#00A890] font-black">{currentHeight} meters</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="not-prose my-6 rounded-3xl border-2 border-slate-200/90 bg-white p-5 sm:p-7 shadow-sm space-y-6">
      {/* Header with Title and Mode Switcher */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#E6FAF7] text-[#00A890]">
              <span className="material-symbols-outlined text-[16px]">arrow_downward</span>
            </span>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#00A890]">
              Physics Application • Question 6
            </span>
          </div>
          <h3 className="text-lg sm:text-2xl font-bold text-[#0F172A] mt-0.5">
            Stone Free-Fall: h(x) = 40 - 10x²
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Synchronized physics drop column and Cartesian parabolic trajectory graph.
          </p>
        </div>

        {/* Tab switcher if allowed */}
        {allowSwitching && (
          <div className="inline-flex items-center rounded-xl bg-slate-100 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setPart("i");
                handleSeek(1.0);
              }}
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
              onClick={() => {
                setPart("ii");
                handleSeek(2.0);
              }}
              className={`rounded-lg px-3 py-1.5 transition-all cursor-pointer ${
                part === "ii"
                  ? "bg-[#0F172A] text-white shadow-2xs font-bold"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Part (ii): Impact
            </button>
            <button
              type="button"
              onClick={() => {
                setPart("all");
                handleSeek(0);
              }}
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

      {/* View Mode Switcher: Physical Diagram vs Graph vs Both (Stacked) */}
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
            <span className="material-symbols-outlined text-sm">height</span>
            <span>Physical Drop Column</span>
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

      {/* Interactive Controls & Playback Bar */}
      <div className="rounded-2xl border border-slate-200/90 bg-slate-50/80 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Play/Pause & Reset buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePlayPause}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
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

          {/* Quick jump presets */}
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs font-bold">
            <span className="text-slate-400 text-[11px] mr-1">Snap To:</span>
            {partIPresets.map((preset) => {
              const isActive = Math.abs(time - preset.t) < 0.03;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => handleSeek(preset.t)}
                  className={`px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                    isActive
                      ? "bg-[#00A890] text-white border-teal-700 shadow-xs"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {preset.label} ({preset.h}m)
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleSeek(2.0)}
              className={`px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                Math.abs(time - 2.0) < 0.03
                  ? "bg-amber-600 text-white border-amber-700 shadow-xs"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
              }`}
            >
              x = 2.0s (Impact)
            </button>
          </div>
        </div>

        {/* Time Slider - Anti-vibration 3-row layout */}
        <div className="space-y-2">
          {/* Centered Live Readout Badge */}
          <div className="flex items-center justify-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white border border-teal-200/90 shadow-2xs font-mono text-xs font-bold text-[#00A890] tabular-nums whitespace-nowrap">
              <span className="material-symbols-outlined text-sm text-[#00A890]">schedule</span>
              <span>Time: x = {time.toFixed(2)} s</span>
              <span className="text-slate-300">•</span>
              <span>Height: {currentHeight} m</span>
              <span className="text-slate-300">•</span>
              <span>Velocity: {currentSpeed} m/s</span>
            </div>
          </div>

          <input
            type="range"
            min="0"
            max="2.0"
            step="0.01"
            value={time}
            onChange={(e) => handleSeek(parseFloat(e.target.value))}
            className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#00A890]"
          />

          <div className="flex items-center justify-between text-[11px] font-mono font-semibold text-slate-500 select-none pt-0.5">
            <span>x = 0.0s (40m)</span>
            <span className="text-amber-700 font-bold">★ x = 2.0s (Ground Strike: 0m)</span>
            <span>x = 2.0s (0m)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
