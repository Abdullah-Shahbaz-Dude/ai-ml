"use client";

import React, { useState, useEffect, useRef } from "react";

export default function RadioactiveDecaySim() {
  const [time, setTime] = useState<number>(6); // Default to target 6 years
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1); // 1x or 2x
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
        // Advance time: 1 year per 1.8 seconds at 1x
        const advance = (deltaSeconds / 1.8) * speed;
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

  // Coordinate transforms
  const svgW = 600;
  const svgH = 320;
  const pad = 48;

  const toSvgX = (t: number) => pad + (t / maxTime) * (svgW - 2 * pad);
  const toSvgY = (q: number) => svgH - pad - (q / maxQ) * (svgH - 2 * pad);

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

  return (
    <div className="space-y-6">
      {/* Top Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
              <span className="material-symbols-outlined text-[16px]">radioactive</span>
            </span>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-rose-600">
              Exponential Decay Laboratory • Section 2.2 Question 5
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] mt-1">
            Radioactive Half-Life Graphical Model
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Initial mass Q₀ = 200g, half-life t½ = 2 years. Find Q(6) graphically.
          </p>
        </div>

        {/* Playback Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (time >= maxTime) setTime(0);
              setIsPlaying((prev) => !prev);
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs ${
              isPlaying
                ? "bg-amber-500 text-white hover:bg-amber-600"
                : "bg-rose-600 text-white hover:bg-rose-700"
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">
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
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200 cursor-pointer"
            title="Reset to t = 0"
          >
            <span className="material-symbols-outlined text-[15px]">replay</span>
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={() => setSpeed((s) => (s === 1 ? 2 : 1))}
            className="px-2.5 py-1.5 rounded-xl text-xs font-mono font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200 cursor-pointer"
            title="Toggle animation playback speed"
          >
            {speed}x
          </button>
        </div>
      </div>

      {/* Main Dual-Pane Visualization */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Pane: SVG 2D Cartesian Coordinate Graph (7 cols) */}
        <div className="lg:col-span-7 rounded-2xl bg-[#090D16] p-4 border border-slate-800 shadow-md flex flex-col justify-between">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800 text-xs">
            <span className="text-slate-400 font-mono flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
              <span>Decay Curve: Q(t) = 200 · (½)^(t/2)</span>
            </span>
            <span className="text-rose-400 font-mono font-bold">
              t = {time.toFixed(1)}y ➔ Q = {remainingGrams}g
            </span>
          </div>

          <div className="relative w-full aspect-16/10">
            <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-full select-none">
              <defs>
                <linearGradient id="decayCurveGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F43F5E" />
                  <stop offset="50%" stopColor="#FB7185" />
                  <stop offset="100%" stopColor="#38BDF8" />
                </linearGradient>
                <linearGradient id="areaFillGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#F43F5E" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              {[0, 2, 4, 6, 8, 10].map((t) => (
                <line
                  key={`grid-x-${t}`}
                  x1={toSvgX(t)}
                  y1={pad}
                  x2={toSvgX(t)}
                  y2={svgH - pad}
                  stroke="#1E293B"
                  strokeDasharray="2 3"
                />
              ))}
              {[25, 50, 100, 150, 200].map((q) => (
                <line
                  key={`grid-y-${q}`}
                  x1={pad}
                  y1={toSvgY(q)}
                  x2={svgW - pad}
                  y2={toSvgY(q)}
                  stroke="#1E293B"
                  strokeDasharray="2 3"
                />
              ))}

              {/* Shaded Area Under Curve up to current time */}
              <polygon points={areaPoints.join(" ")} fill="url(#areaFillGrad)" />

              {/* Axes */}
              <line
                x1={pad}
                y1={svgH - pad}
                x2={svgW - pad + 15}
                y2={svgH - pad}
                stroke="#64748B"
                strokeWidth="1.5"
              />
              <line
                x1={pad}
                y1={pad - 10}
                x2={pad}
                y2={svgH - pad}
                stroke="#64748B"
                strokeWidth="1.5"
              />

              {/* Axis Ticks & Labels */}
              {[0, 2, 4, 6, 8, 10].map((t) => (
                <g key={`tick-x-${t}`}>
                  <line
                    x1={toSvgX(t)}
                    y1={svgH - pad}
                    x2={toSvgX(t)}
                    y2={svgH - pad + 5}
                    stroke="#94A3B8"
                  />
                  <text
                    x={toSvgX(t)}
                    y={svgH - pad + 18}
                    fill={t === 6 ? "#38BDF8" : "#94A3B8"}
                    fontSize="11"
                    fontFamily="monospace"
                    fontWeight={t === 6 ? "bold" : "normal"}
                    textAnchor="middle"
                  >
                    {t}y
                  </text>
                </g>
              ))}

              {[25, 50, 100, 200].map((q) => (
                <g key={`tick-y-${q}`}>
                  <line
                    x1={pad - 5}
                    y1={toSvgY(q)}
                    x2={pad}
                    y2={toSvgY(q)}
                    stroke="#94A3B8"
                  />
                  <text
                    x={pad - 8}
                    y={toSvgY(q) + 4}
                    fill={q === 25 ? "#38BDF8" : "#94A3B8"}
                    fontSize="10"
                    fontFamily="monospace"
                    fontWeight={q === 25 ? "bold" : "normal"}
                    textAnchor="end"
                  >
                    {q}g
                  </text>
                </g>
              ))}

              {/* Axis Titles */}
              <text
                x={svgW - pad}
                y={svgH - pad + 32}
                fill="#CBD5E1"
                fontSize="11"
                fontFamily="sans-serif"
                fontWeight="bold"
                textAnchor="end"
              >
                Time t (Years) ➔
              </text>
              <text
                x={pad}
                y={pad - 20}
                fill="#CBD5E1"
                fontSize="11"
                fontFamily="sans-serif"
                fontWeight="bold"
                textAnchor="start"
              >
                ↑ Mass Q(t) (grams)
              </text>

              {/* Target 6-Year Graphical Projection Lines */}
              <g opacity={Math.abs(time - 6) < 0.5 ? 1 : 0.45}>
                {/* Vertical Projection: (6, 0) -> (6, 25) */}
                <line
                  x1={toSvgX(6)}
                  y1={svgH - pad}
                  x2={toSvgX(6)}
                  y2={toSvgY(25)}
                  stroke="#38BDF8"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
                {/* Horizontal Projection: (0, 25) -> (6, 25) */}
                <line
                  x1={pad}
                  y1={toSvgY(25)}
                  x2={toSvgX(6)}
                  y2={toSvgY(25)}
                  stroke="#38BDF8"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
                {/* Target Point on Curve */}
                <circle
                  cx={toSvgX(6)}
                  cy={toSvgY(25)}
                  r="6"
                  fill="#38BDF8"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
                <circle
                  cx={toSvgX(6)}
                  cy={toSvgY(25)}
                  r="12"
                  fill="#38BDF8"
                  fillOpacity="0.25"
                  className="animate-ping"
                />
              </g>

              {/* The Continuous Decay Polyline */}
              <polyline
                points={curvePoints.join(" ")}
                fill="none"
                stroke="url(#decayCurveGrad)"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Half-Life Milestone Markers on Curve */}
              {milestones.map((m) => (
                <g key={`m-${m.t}`}>
                  <circle
                    cx={toSvgX(m.t)}
                    cy={toSvgY(m.q)}
                    r={m.isTarget ? 5 : 3.5}
                    fill={m.isTarget ? "#38BDF8" : "#FB7185"}
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                </g>
              ))}

              {/* Active Animated Tracer Dot */}
              <line
                x1={currentX}
                y1={svgH - pad}
                x2={currentX}
                y2={currentY}
                stroke="#F43F5E"
                strokeWidth="1.5"
                strokeDasharray="3 3"
              />
              <line
                x1={pad}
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
                r="7"
                fill="#F43F5E"
                stroke="#FFFFFF"
                strokeWidth="2"
              />
            </svg>
          </div>

          {/* Coordinate Readout Footer */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-[11px] font-mono text-slate-400">
            <span>
              Target Point: <strong className="text-[#38BDF8]">(6, 25)</strong>
            </span>
            <span>
              Status:{" "}
              {Math.abs(time - 6) < 0.2 ? (
                <strong className="text-emerald-400">✓ Exactly at 6 Years (25g)</strong>
              ) : time < 6 ? (
                <span className="text-amber-400">Decaying towards 6y</span>
              ) : (
                <span className="text-slate-400">Past 6y target</span>
              )}
            </span>
          </div>
        </div>

        {/* Right Pane: 200 Nuclei Disintegration Chamber (5 cols) */}
        <div className="lg:col-span-5 rounded-2xl bg-slate-900 p-4.5 border border-slate-800 shadow-md flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="text-xs font-bold text-slate-200 flex items-center gap-2">
                <span className="material-symbols-outlined text-rose-400 text-sm">hub</span>
                <span>Atomic Particle Chamber (200 Grams)</span>
              </span>
              <span className="font-mono text-xs font-bold text-rose-400">
                {activeAtomsCount} / 200 Atoms
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">
              Each circle represents <strong>1 gram</strong> of substance. At each 2-year half-life, exactly half the active atoms disintegrate.
            </p>
          </div>

          {/* Particle Matrix: 200 dots (20 cols x 10 rows) */}
          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80">
            <div className="grid grid-cols-20 gap-1 sm:gap-1.5 justify-items-center">
              {Array.from({ length: 200 }).map((_, idx) => {
                const isActive = idx < activeAtomsCount;
                const isTargetAtom = idx < 25;
                return (
                  <div
                    key={`atom-${idx}`}
                    className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${
                      isActive
                        ? isTargetAtom
                          ? "bg-cyan-400 shadow-[0_0_6px_#38BDF8]"
                          : "bg-rose-500 shadow-[0_0_4px_#F43F5E]"
                        : "bg-slate-800/60 opacity-30"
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

            <div className="flex items-center justify-between pt-2.5 mt-2.5 border-t border-slate-800/60 text-[10px] font-mono text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_4px_#38BDF8]" />
                <span>25g Surviving Target</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-rose-500" />
                <span>Active</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-slate-800" />
                <span>Decayed</span>
              </span>
            </div>
          </div>

          {/* Live Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Decay Progress:</span>
              <span className="font-mono font-bold text-rose-400">
                {(100 - remainingPercent).toFixed(1)}% Decayed
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-rose-500 to-cyan-400 transition-all duration-150"
                style={{ width: `${remainingPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Controls & Half-Life Milestone Buttons */}
      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-4">
        {/* Continuous Time Slider */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-rose-600">schedule</span>
              <span>Scrub Elapsed Time (t in years):</span>
            </span>
            <span className="font-mono font-bold text-sm text-rose-600 bg-white px-2.5 py-0.5 rounded-lg border border-slate-200">
              {time.toFixed(1)} Years ({activeAtomsCount} grams remaining)
            </span>
          </div>

          <input
            type="range"
            min="0"
            max="10"
            step="0.1"
            value={time}
            onChange={(e) => {
              setIsPlaying(false);
              setTime(parseFloat(e.target.value));
            }}
            className="w-full accent-rose-600 cursor-pointer"
          />
        </div>

        {/* Milestone Stage Snap Buttons */}
        <div className="space-y-1.5 pt-2 border-t border-slate-200">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500">
            Jump to Half-Life Milestone:
          </span>
          <div className="flex flex-wrap items-center gap-2">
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
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    isSelected
                      ? m.isTarget
                        ? "bg-[#0284C7] text-white shadow-xs ring-2 ring-cyan-300"
                        : "bg-rose-600 text-white shadow-xs"
                      : m.isTarget
                        ? "bg-cyan-50 text-cyan-800 border border-cyan-300 hover:bg-cyan-100"
                        : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200"
                  }`}
                >
                  <span>{m.isTarget ? "★" : "●"}</span>
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Graphical Answer Callout Banner */}
      <div className="rounded-2xl border border-cyan-200/90 bg-gradient-to-r from-cyan-50/70 via-teal-50/40 to-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-cyan-800 flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[15px]">verified</span>
            <span>Graphical Reading at t = 6 Years</span>
          </div>
          <p className="text-xs text-slate-700 leading-relaxed">
            Locate $t = 6$ on the horizontal axis, follow vertically to the curve at point <strong className="font-mono text-cyan-900">(6, 25)</strong>, then follow horizontally across to read <strong className="font-mono text-cyan-900">25 grams</strong> on the vertical axis.
          </p>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between shrink-0 bg-white sm:bg-transparent p-3 sm:p-0 rounded-xl border sm:border-0 border-cyan-200">
          <span className="text-[11px] font-mono text-slate-500">Remaining Mass</span>
          <span className="text-xl sm:text-2xl font-extrabold text-cyan-700 font-mono">
            25 grams
          </span>
          <span className="text-[11px] font-mono text-cyan-600">
            (12.5% of original 200g)
          </span>
        </div>
      </div>
    </div>
  );
}
