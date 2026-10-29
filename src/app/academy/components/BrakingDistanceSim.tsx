"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import { motion } from "motion/react";
import { renderLatexToHtml } from "@/lib/katexHelper";
import { ShieldCheck, AlertTriangle, Disc3, Gauge, OctagonAlert, Play, RotateCcw } from "lucide-react";

export type BrakingViewMode = "runway" | "graph" | "both";

function CarVectorSvg({
  isBraking,
  isCrash,
}: {
  isBraking: boolean;
  isCrash: boolean;
}) {
  return (
    <svg
      viewBox="0 0 76 34"
      className="w-18 h-8 sm:w-20 sm:h-9 drop-shadow-md select-none overflow-visible"
    >
      <circle
        cx="18"
        cy="25"
        r="6.5"
        fill="#0F172A"
        stroke="#475569"
        strokeWidth="1.5"
      />
      <circle cx="18" cy="25" r="3" fill="#94A3B8" />
      <circle
        cx="58"
        cy="25"
        r="6.5"
        fill="#0F172A"
        stroke="#475569"
        strokeWidth="1.5"
      />
      <circle cx="58" cy="25" r="3" fill="#94A3B8" />

      <path
        d="M 6 22 L 11 16 L 24 14 L 34 6 L 56 6 L 68 15 L 72 19 L 72 23 Z"
        fill={isCrash ? "#E11D48" : "#0284C7"}
        stroke={isCrash ? "#9F1239" : "#0369A1"}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />

      <polygon
        points="35,8 54,8 64,14 35,14"
        fill="#E0F2FE"
        opacity="0.9"
      />
      <polygon
        points="26,14 33,8 33,14"
        fill="#BAE6FD"
        opacity="0.9"
      />

      <path
        d="M 70 17 L 74 18 L 72 21 L 69 20 Z"
        fill="#FEF08A"
        stroke="#EAB308"
        strokeWidth="0.8"
      />

      <rect
        x="5"
        y="17"
        width="3"
        height="5"
        rx="1"
        fill={isBraking ? "#EF4444" : "#991B1B"}
      />
      {isBraking && (
        <circle
          cx="4"
          cy="19.5"
          r="6"
          fill="#EF4444"
          opacity="0.75"
          className="animate-ping"
        />
      )}

      {isCrash && (
        <g className="animate-pulse">
          <line
            x1="74"
            y1="12"
            x2="80"
            y2="7"
            stroke="#F59E0B"
            strokeWidth="2"
          />
          <line
            x1="76"
            y1="20"
            x2="83"
            y2="20"
            stroke="#EF4444"
            strokeWidth="2"
          />
          <line
            x1="74"
            y1="26"
            x2="81"
            y2="31"
            stroke="#F59E0B"
            strokeWidth="2"
          />
        </g>
      )}
    </svg>
  );
}

export default function BrakingDistanceSim({
  initialSpeed = 40,
  initialMode = "both",
}: {
  initialSpeed?: number;
  initialMode?: BrakingViewMode;
}) {
  const [speed, setSpeed] = useState<number>(initialSpeed);
  const [viewMode, setViewMode] = useState<BrakingViewMode>(initialMode);
  const [isBraking, setIsBraking] = useState<boolean>(false);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [currentCarDistance, setCurrentCarDistance] = useState<number | null>(null);
  const [instantSpeed, setInstantSpeed] = useState<number | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Exact maximum safe speed threshold: (-5 + sqrt(10025)) / 2 ≈ 47.5619 km/h
  const maxSafeSpeed = useMemo(() => (-5 + Math.sqrt(10025)) / 2, []);

  // Distance function d(s) = 0.02*s^2 + 0.1*s
  const brakingDistance = useMemo(() => {
    return 0.02 * speed * speed + 0.1 * speed;
  }, [speed]);

  const isSafe = brakingDistance <= 50;
  const margin = 50 - brakingDistance;

  const displayDistance = currentCarDistance !== null ? currentCarDistance : brakingDistance;
  const currentSpeedDisplay = instantSpeed !== null ? instantSpeed : speed;

  const runBrakeTest = () => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    setIsSimulating(true);
    setIsBraking(true);

    const targetDistance = 0.02 * speed * speed + 0.1 * speed;
    const duration = Math.min(2400, Math.max(900, speed * 28));
    const start = performance.now();

    const step = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      // Kinematic uniform deceleration: s(t) = d_final * (2*t - t^2)
      const kinematicFraction = 2 * progress - progress * progress;
      const curDist = targetDistance * kinematicFraction;
      const curSpd = Math.max(0, speed * (1 - progress));

      setCurrentCarDistance(curDist);
      setInstantSpeed(curSpd);

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(step);
      } else {
        setIsSimulating(false);
        setIsBraking(false);
        setCurrentCarDistance(targetDistance);
        setInstantSpeed(0);
      }
    };

    animFrameRef.current = requestAnimationFrame(step);
  };

  const resetBrakeTest = () => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    setIsSimulating(false);
    setIsBraking(false);
    setCurrentCarDistance(0);
    setInstantSpeed(speed);
  };

  useEffect(() => {
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  // When speed changes manually, sync car distance to new target
  useEffect(() => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    setIsSimulating(false);
    setIsBraking(false);
    setCurrentCarDistance(null);
    setInstantSpeed(null);
  }, [speed]);

  const svgWidth = 600;
  const svgHeight = 250;
  const padding = 38;
  const xMin = 0;
  const xMax = 70;
  const yMin = 0;
  const yMax = 100;

  const toSvgX = (s: number) => padding + (s / (xMax - xMin)) * (svgWidth - 2 * padding);
  const toSvgY = (d: number) =>
    svgHeight - padding - (Math.min(yMax, Math.max(yMin, d)) / (yMax - yMin)) * (svgHeight - 2 * padding);

  const curvePath = useMemo(() => {
    const points: string[] = [];
    const pts = 80;
    for (let i = 0; i <= pts; i++) {
      const s = (i / pts) * xMax;
      const d = 0.02 * s * s + 0.1 * s;
      const sx = toSvgX(s);
      const sy = toSvgY(d);
      if (i === 0) points.push(`M ${sx.toFixed(1)} ${sy.toFixed(1)}`);
      else points.push(`L ${sx.toFixed(1)} ${sy.toFixed(1)}`);
    }
    return points.join(" ");
  }, []);

  return (
    <div className="not-prose my-6 w-full rounded-3xl border-2 border-slate-200/90 bg-white p-5 sm:p-7 shadow-sm space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-teal-50 text-[#00A890]">
              <span className="material-symbols-outlined text-[16px]">speed</span>
            </span>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#00A890]">
              Kinematics Modeling Lab • Exercise 3.2
            </span>
          </div>
          <h3 className="text-lg sm:text-2xl font-bold text-[#0F172A] mt-0.5">
            Q6: Vehicle Safe Braking Distance Modeling
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
            <span>Quadratic inequality safe speed threshold:</span>
            <span
              className="font-mono text-slate-700"
              dangerouslySetInnerHTML={{
                __html: renderLatexToHtml("d(s) = 0.02s^2 + 0.1s \\le 50\\text{ m}"),
              }}
            />
          </p>
        </div>

        {/* Status / Solution Badge */}
        <div className="flex items-center gap-2 font-mono text-xs self-start sm:self-auto">
          <span className="px-3 py-1.5 rounded-xl border font-bold tabular-nums whitespace-nowrap bg-emerald-50 text-emerald-700 border-emerald-200">
            Safe Speed: s ≤ 47.56 km/h
          </span>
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
            onClick={() => setViewMode("runway")}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
              viewMode === "runway"
                ? "bg-[#0F172A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 bg-white/60 hover:bg-white border border-transparent"
            }`}
          >
            <span className="material-symbols-outlined text-sm">directions_car</span>
            <span>Car Runway</span>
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
            <span>Parabolic Graph</span>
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
        {/* Anti-Vibration Speed Scrubber */}
        <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/80 space-y-3 font-sans">
          <div className="flex items-center justify-between text-xs sm:text-sm text-slate-700">
            <span className="font-bold text-[#0F172A] flex items-center gap-2 font-mono">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#00A890]"></span>
              Vehicle Speed (s):
            </span>
            <div className="flex items-center gap-2">
              <span className="font-mono tabular-nums text-[#00A890] font-black bg-white px-2.5 py-0.5 rounded-lg border border-teal-200 shadow-2xs">
                s = {speed.toFixed(1)} km/h
              </span>
              <button
                type="button"
                onClick={runBrakeTest}
                disabled={isSimulating}
                className="px-3.5 py-1 text-xs rounded-xl bg-[#0F172A] text-white hover:bg-slate-800 font-bold cursor-pointer transition-all shadow-xs flex items-center gap-1.5 disabled:opacity-75"
              >
                {isSimulating ? (
                  <>
                    <Disc3 className="w-3.5 h-3.5 animate-spin text-teal-400" />
                    <span>Braking ({displayDistance.toFixed(1)}m)...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-teal-400 text-teal-400" />
                    <span>Test Brake</span>
                  </>
                )}
              </button>
              {currentCarDistance !== null && (
                <button
                  type="button"
                  onClick={resetBrakeTest}
                  title="Reset Car to 0m Start"
                  className="p-1 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 cursor-pointer transition-all"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <input
            type="range"
            min={0}
            max={70}
            step={0.5}
            value={speed}
            onChange={(e) => setSpeed(parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#00A890] focus:outline-none"
          />

          <div className="flex justify-between text-[11px] text-slate-500 font-mono">
            <span>0 km/h</span>
            <span className="text-[#00A890] font-bold">
              Safe Speed Limit: {maxSafeSpeed.toFixed(2)} km/h
            </span>
            <span>70 km/h</span>
          </div>

          {/* Quick-Jump Presets */}
          <div className="flex items-center gap-2 pt-1 flex-wrap text-xs">
            <span className="text-xs text-slate-500 font-mono font-bold uppercase tracking-wider">Presets:</span>
            <button
              type="button"
              onClick={() => setSpeed(30)}
              className="px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100/70 font-mono font-bold cursor-pointer transition-all"
            >
              30 km/h (Safe City)
            </button>
            <button
              type="button"
              onClick={() => setSpeed(parseFloat(maxSafeSpeed.toFixed(2)))}
              className="px-2.5 py-1 rounded-xl bg-teal-50 text-[#00A890] border border-teal-200 hover:bg-teal-100/70 font-mono font-bold cursor-pointer transition-all"
            >
              47.56 km/h (Maximum Safe Limit)
            </button>
            <button
              type="button"
              onClick={() => setSpeed(60)}
              className="px-2.5 py-1 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100/70 font-mono font-bold cursor-pointer transition-all"
            >
              60 km/h (Crash Hazard)
            </button>
          </div>

          {/* Metric Diagnostic Readout */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-200 font-mono">
            <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs text-center">
              <div className="text-slate-500 text-[11px] font-bold uppercase tracking-wider">Braking Distance d(s)</div>
              <div
                className={`text-xl font-mono font-black mt-1 ${
                  isSafe ? "text-[#00A890]" : "text-rose-600"
                }`}
              >
                {brakingDistance.toFixed(2)} m
              </div>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs text-center">
              <div className="text-slate-500 text-[11px] font-bold uppercase tracking-wider">Buffer to 50m Barrier</div>
              <div
                className={`text-xl font-mono font-black mt-1 ${
                  margin >= 0 ? "text-blue-600" : "text-rose-600"
                }`}
              >
                {margin >= 0 ? `+${margin.toFixed(2)} m spare` : `${margin.toFixed(2)} m overshoot`}
              </div>
            </div>

            <div
              className={`p-3.5 rounded-xl border text-center flex flex-col justify-center items-center shadow-2xs ${
                isSafe
                  ? "bg-[#F0FDFB] border-teal-200 text-[#00A890]"
                  : "bg-rose-50 border-rose-200 text-rose-700"
              }`}
            >
              <div className="text-[11px] font-bold uppercase tracking-wider">Roadway Safety</div>
              <div className="text-xs font-bold mt-1 flex items-center gap-1.5">
                {isSafe ? (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>SAFE STOP (d ≤ 50m)</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                    <span>COLLISION HAZARD (d &gt; 50m)</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* View Layout */}
        <div className="space-y-6">
          {/* Runway Animation */}
          {(viewMode === "runway" || viewMode === "both") && (
            <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between text-xs border-b border-slate-100 pb-3 gap-2">
                <span className="font-bold text-slate-800 flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-teal-50 text-[#00A890]">
                    <span className="material-symbols-outlined text-[15px]">directions_car</span>
                  </span>
                  Asphalt Roadway Runway &amp; Deceleration Track
                </span>
                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className="px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    <span>Safe Zone: 0m to 50m</span>
                  </span>
                  <span className="px-2.5 py-0.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 font-bold flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    <span>Hazard: &gt; 50m</span>
                  </span>
                </div>
              </div>

              {/* Runway Live Telemetry & Quick Action Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white font-mono text-xs">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5">
                    <Gauge className="w-3.5 h-3.5 text-teal-400" />
                    <span className="text-slate-400">Velocity:</span>
                    <span className="text-teal-300 font-bold tabular-nums">
                      {currentSpeedDisplay.toFixed(1)} km/h
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Disc3 className="w-3.5 h-3.5 text-amber-400" />
                    <span className="text-slate-400">Position:</span>
                    <span className="text-amber-300 font-bold tabular-nums">
                      {displayDistance.toFixed(2)} m / 50m
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={runBrakeTest}
                    disabled={isSimulating}
                    className="px-3 py-1 rounded-lg bg-[#00A890] hover:bg-teal-600 text-white text-[11px] font-bold transition-all cursor-pointer shadow-xs flex items-center gap-1.5 disabled:opacity-60"
                  >
                    {isSimulating ? (
                      <>
                        <Disc3 className="w-3 h-3 animate-spin" />
                        <span>Decelerating...</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3 h-3 fill-white" />
                        <span>Drive &amp; Test Brake</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={resetBrakeTest}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>0m</span>
                  </button>
                </div>
              </div>

              {/* Realistic Asphalt Road Runway */}
              <div className="relative w-full h-36 bg-[#090D16] rounded-2xl border border-slate-800 overflow-hidden flex flex-col justify-between p-3 select-none shadow-inner">
                {/* Road lanes & center dash */}
                <div className="absolute inset-0 pointer-events-none">
                  {/* Top asphalt curb */}
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-slate-800 border-b border-slate-700" />
                  {/* Center dashed line */}
                  <div className="absolute top-1/2 left-0 right-0 h-0.5 border-t-2 border-dashed border-amber-400/50 -translate-y-1/2" />
                  {/* Bottom curb */}
                  <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-slate-800 border-t border-slate-700" />

                  {/* Safe Zone Underglow [0 to 50m] */}
                  <div
                    className="absolute top-1.5 bottom-1.5 left-0 bg-emerald-500/10 border-r-2 border-emerald-500/40"
                    style={{ width: `${(50 / 70) * 100}%` }}
                  />

                  {/* Impact Danger Zone [50m to 70m] */}
                  <div
                    className="absolute top-1.5 bottom-1.5 right-0 bg-rose-500/10 border-l border-rose-500/30"
                    style={{ width: `${(20 / 70) * 100}%` }}
                  />
                </div>

                {/* 50m Red Hazard Barrier */}
                <div
                  className="absolute top-0 bottom-0 w-2.5 z-20 flex flex-col items-center justify-between"
                  style={{ left: `${(50 / 70) * 100}%` }}
                >
                  <div className="w-full h-full bg-repeating-linear-gradient-to-b from-rose-500 via-white to-rose-500 border-x border-rose-600 shadow-[0_0_15px_rgba(244,63,94,0.9)]" />
                  <div className="absolute -top-1 -left-14 px-2 py-0.5 rounded bg-rose-600 text-white font-mono font-black text-[9px] uppercase tracking-wider shadow-xs whitespace-nowrap flex items-center gap-1">
                    <OctagonAlert className="w-2.5 h-2.5" />
                    <span>50m Barrier</span>
                  </div>
                </div>

                {/* Tire Skid Marks Trailing the Vehicle */}
                <div
                  className="absolute top-1/2 -translate-y-1/2 left-3 h-2 pointer-events-none"
                  style={{
                    width: `${Math.min(94, (displayDistance / 70) * 100)}%`,
                    transition: isSimulating ? "none" : "width 0.2s ease-out",
                  }}
                >
                  <div className="w-full h-0.5 bg-slate-950/90 shadow-sm border-b border-black" />
                  <div className="w-full h-0.5 bg-slate-950/90 shadow-sm mt-1.5 border-b border-black" />
                </div>

                {/* Animated Vehicle Sprite (Vector SVG) */}
                <div
                  className="absolute top-1/2 -translate-y-1/2 z-30 flex items-center gap-1.5"
                  style={{
                    left: `${Math.min(92, Math.max(2, (displayDistance / 70) * 100 - 4))}%`,
                    transition: isSimulating ? "none" : "left 0.2s ease-out",
                  }}
                >
                  <CarVectorSvg
                    isBraking={isBraking || isSimulating}
                    isCrash={!isSafe && displayDistance >= 50}
                  />
                  {(isBraking || isSimulating) && (
                    <span
                      className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border shadow-xs ${
                        displayDistance >= 50 && !isSafe
                          ? "bg-rose-600 text-white border-rose-400 animate-bounce"
                          : "text-amber-300 bg-black/80 border-amber-500/50"
                      }`}
                    >
                      {displayDistance >= 50 && !isSafe ? "BARRIER CRASH!" : "SKID"}
                    </span>
                  )}
                </div>

                {/* Roadway Distance Milestone Ticks */}
                <div className="absolute bottom-2 left-3 right-3 flex justify-between text-[10px] text-slate-400 font-mono pointer-events-none z-10">
                  <span>0m</span>
                  <span>10m</span>
                  <span>20m</span>
                  <span>30m</span>
                  <span>40m</span>
                  <span className="text-rose-400 font-bold">50m (Barrier)</span>
                  <span>60m</span>
                  <span>70m</span>
                </div>
              </div>

              {/* Status Outcome Banner */}
              <div
                className={`p-3.5 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs font-mono ${
                  isSafe
                    ? "bg-emerald-50/90 border-emerald-300 text-emerald-950"
                    : "bg-rose-50/90 border-rose-300 text-rose-950"
                }`}
              >
                <div className="flex items-center gap-2">
                  {isSafe ? (
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  )}
                  <span>
                    <strong>Vehicle Deceleration:</strong>{" "}
                    {isSafe
                      ? `Stops safely at ${brakingDistance.toFixed(2)}m (Leaves +${margin.toFixed(2)}m buffer before barrier)`
                      : `Collision! Overruns barrier at ${brakingDistance.toFixed(2)}m by ${Math.abs(margin).toFixed(2)}m!`}
                  </span>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-lg font-bold text-[11px] ${
                    isSafe
                      ? "bg-emerald-200/70 text-emerald-900"
                      : "bg-rose-200/70 text-rose-900"
                  }`}
                >
                  {isSafe ? "SAFE SPEED ZONE" : "HAZARD: SPEED TOO HIGH"}
                </span>
              </div>
            </div>
          )}

          {/* Parabolic Graph */}
          {(viewMode === "graph" || viewMode === "both") && (
            <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-2 border-b border-slate-100 pb-3">
                <span className="font-bold text-slate-800 flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-teal-50 text-[#00A890]">
                    <span className="material-symbols-outlined text-[15px]">show_chart</span>
                  </span>
                  Parabolic Distance Curve vs 50m Threshold
                </span>
                <div className="flex items-center gap-4 text-xs font-mono">
                  <span className="flex items-center gap-1.5 text-amber-600 font-bold">
                    <span className="w-3 h-0.5 bg-amber-500 inline-block"></span>
                    <span
                      dangerouslySetInnerHTML={{
                        __html: renderLatexToHtml("d(s) = 0.02s^2 + 0.1s"),
                      }}
                    />
                  </span>
                  <span className="flex items-center gap-1.5 text-rose-600 font-bold">
                    <span className="w-3 h-0.5 bg-rose-500 inline-block"></span>
                    <span
                      dangerouslySetInnerHTML={{
                        __html: renderLatexToHtml("d = 50\\text{ m}"),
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
                  {[10, 20, 30, 40, 50, 60].map((gx) => {
                    const sx = toSvgX(gx);
                    return (
                      <g key={`gx-${gx}`}>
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
                          {gx}
                        </text>
                      </g>
                    );
                  })}

                  <line
                    x1={padding}
                    y1={toSvgY(50)}
                    x2={svgWidth - padding}
                    y2={toSvgY(50)}
                    stroke="#ef4444"
                    strokeWidth="1.8"
                    strokeDasharray="4 3"
                  />

                  {/* Shaded Safe Interval Region */}
                  <rect
                    x={toSvgX(0)}
                    y={padding}
                    width={toSvgX(maxSafeSpeed) - toSvgX(0)}
                    height={svgHeight - 2 * padding}
                    fill="#10b981"
                    opacity="0.08"
                  />

                  <path d={curvePath} fill="none" stroke="#f59e0b" strokeWidth="2.5" />

                  <circle
                    cx={toSvgX(maxSafeSpeed)}
                    cy={toSvgY(50)}
                    r="5"
                    fill="#10b981"
                    stroke="#ffffff"
                    strokeWidth="1.8"
                  />
                  <text
                    x={toSvgX(maxSafeSpeed)}
                    y={toSvgY(50) - 10}
                    fill="#6ee7b7"
                    fontSize="10"
                    textAnchor="middle"
                    fontFamily="monospace"
                    fontWeight="bold"
                  >
                    ({maxSafeSpeed.toFixed(2)} km/h, 50m)
                  </text>

                  <g>
                    <line
                      x1={toSvgX(speed)}
                      y1={padding}
                      x2={toSvgX(speed)}
                      y2={svgHeight - padding}
                      stroke="#38bdf8"
                      strokeWidth="1"
                      strokeDasharray="2 2"
                    />
                    <circle
                      cx={toSvgX(speed)}
                      cy={toSvgY(brakingDistance)}
                      r="5"
                      fill={isSafe ? "#10b981" : "#ef4444"}
                      stroke="#0f172a"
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
