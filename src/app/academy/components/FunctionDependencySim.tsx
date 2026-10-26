"use client";

import { useState } from "react";
import { motion } from "motion/react";

export type DependencyMode = "square" | "sphere" | "rule";

type Props = {
  initialMode?: DependencyMode;
  allowSwitching?: boolean;
};

export default function FunctionDependencySim({
  initialMode = "square",
  allowSwitching = true,
}: Props) {
  const [mode, setMode] = useState<DependencyMode>(initialMode);

  // Interactive slider states
  const [sideX, setSideX] = useState<number>(4);
  const [radiusR, setRadiusR] = useState<number>(3);
  const [testGlitch, setTestGlitch] = useState<boolean>(false);

  // Exact calculations
  const squareArea = (sideX * sideX).toFixed(2).replace(/\.00$/, "");
  const sphereVolume = ((4 / 3) * Math.PI * Math.pow(radiusR, 3)).toFixed(2);

  // Quick preset chips
  const squarePresets = [2, 3, 4, 5, 6, 8];
  const spherePresets = [1.5, 2, 3, 4, 5];

  // SVG Scalings for perfect responsive rendering without text wrapping or clipping
  const sqS = 65 + ((sideX - 1) / 9) * 110; // 65px (at x=1) to 175px (at x=10)
  const sqCx = 135;
  const sqCy = 118;

  const spR = 36 + ((radiusR - 1) / 5) * 54; // 36px (at r=1) to 90px (at r=6)
  const spCx = 130;
  const spCy = 112;

  return (
    <div className="my-6 not-prose w-full rounded-3xl border-2 border-slate-200/90 bg-white p-5 sm:p-7 shadow-sm space-y-5">
      {/* Header Bar with Subtitle and Responsive Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="text-[11px] sm:text-xs font-mono font-bold uppercase tracking-wider text-[#00A890]">
            Leibniz Machine • Geometric Dependency
          </div>
          <h3 className="text-lg sm:text-2xl font-bold text-[#0F172A] mt-0.5">
            Quantities Changing Together
          </h3>
        </div>

        {/* Responsive Tab Switcher */}
        {allowSwitching && (
          <div className="flex flex-wrap sm:flex-nowrap items-center bg-slate-100/90 p-1 rounded-2xl border border-slate-200/80 text-xs font-bold font-mono gap-1">
            <button
              type="button"
              onClick={() => {
                setMode("square");
                setTestGlitch(false);
              }}
              className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                mode === "square"
                  ? "bg-[#0F172A] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <span className="material-symbols-outlined text-sm">crop_square</span>
              <span>Square: A = x²</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("sphere");
                setTestGlitch(false);
              }}
              className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                mode === "sphere"
                  ? "bg-[#0F172A] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <span className="material-symbols-outlined text-sm">sports_volleyball</span>
              <span>Sphere: V = ⁴⁄₃πr³</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("rule");
                setTestGlitch(false);
              }}
              className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                mode === "rule"
                  ? "bg-[#0F172A] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <span className="material-symbols-outlined text-sm">verified</span>
              <span>Rule Test</span>
            </button>
          </div>
        )}
      </div>

      {/* MODE 1: AREA OF A SQUARE AS A FUNCTION OF SIDE x */}
      {mode === "square" && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
          {/* Left: Scaled Geometric Stage (SVG with responsive viewBox) */}
          <div className="md:col-span-6 flex flex-col items-center justify-between p-4 sm:p-5 rounded-2xl border border-slate-200/80 bg-gradient-to-b from-slate-50/90 via-white to-slate-50/60 shadow-inner overflow-hidden">
            {/* Top Indicator Pill */}
            <div className="inline-flex items-center gap-1.5 bg-white/95 backdrop-blur-xs px-3 py-1 rounded-full border border-slate-200/90 shadow-2xs text-[11px] sm:text-xs font-mono whitespace-nowrap">
              <span className="text-slate-500">Side</span>
              <span className="font-bold text-[#0F172A]">x = {sideX} cm</span>
              <span className="text-slate-300">→</span>
              <span className="text-slate-500">Area</span>
              <span className="font-bold text-[#00A890]">A(x) = {squareArea} cm²</span>
            </div>

            {/* SVG Visual Stage */}
            <div className="w-full max-w-[280px] sm:max-w-[320px] aspect-[260/220] flex items-center justify-center my-auto">
              <svg
                viewBox="0 0 260 220"
                className="w-full h-full overflow-visible select-none drop-shadow-sm"
              >
                <defs>
                  <linearGradient id="sqGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#E6FAF7" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#CCF7F0" stopOpacity="0.8" />
                  </linearGradient>
                  <pattern id="sqGrid" width="16" height="16" patternUnits="userSpaceOnUse">
                    <path
                      d="M 16 0 L 0 0 0 16"
                      fill="none"
                      stroke="#00A890"
                      strokeWidth="0.8"
                      strokeOpacity="0.18"
                    />
                  </pattern>
                </defs>

                {/* Top Dimension Caliper */}
                <g>
                  <line
                    x1={sqCx - sqS / 2}
                    y1={sqCy - sqS / 2 - 12}
                    x2={sqCx + sqS / 2}
                    y2={sqCy - sqS / 2 - 12}
                    stroke="#94A3B8"
                    strokeWidth="1.2"
                  />
                  <line
                    x1={sqCx - sqS / 2}
                    y1={sqCy - sqS / 2 - 16}
                    x2={sqCx - sqS / 2}
                    y2={sqCy - sqS / 2 - 8}
                    stroke="#94A3B8"
                    strokeWidth="1.2"
                  />
                  <line
                    x1={sqCx + sqS / 2}
                    y1={sqCy - sqS / 2 - 16}
                    x2={sqCx + sqS / 2}
                    y2={sqCy - sqS / 2 - 8}
                    stroke="#94A3B8"
                    strokeWidth="1.2"
                  />
                  <rect
                    x={sqCx - 36}
                    y={sqCy - sqS / 2 - 22}
                    width="72"
                    height="18"
                    rx="9"
                    fill="#0F172A"
                  />
                  <text
                    x={sqCx}
                    y={sqCy - sqS / 2 - 10}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="10"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    x = {sideX} cm
                  </text>
                </g>

                {/* Left Dimension Caliper */}
                <g>
                  <line
                    x1={sqCx - sqS / 2 - 12}
                    y1={sqCy - sqS / 2}
                    x2={sqCx - sqS / 2 - 12}
                    y2={sqCy + sqS / 2}
                    stroke="#94A3B8"
                    strokeWidth="1.2"
                  />
                  <line
                    x1={sqCx - sqS / 2 - 16}
                    y1={sqCy - sqS / 2}
                    x2={sqCx - sqS / 2 - 8}
                    y2={sqCy - sqS / 2}
                    stroke="#94A3B8"
                    strokeWidth="1.2"
                  />
                  <line
                    x1={sqCx - sqS / 2 - 16}
                    y1={sqCy + sqS / 2}
                    x2={sqCx - sqS / 2 - 8}
                    y2={sqCy + sqS / 2}
                    stroke="#94A3B8"
                    strokeWidth="1.2"
                  />
                  <text
                    x={sqCx - sqS / 2 - 18}
                    y={sqCy + 3}
                    textAnchor="end"
                    fill="#334155"
                    fontSize="11"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    {sideX}
                  </text>
                </g>

                {/* The Geometric Square */}
                <rect
                  x={sqCx - sqS / 2}
                  y={sqCy - sqS / 2}
                  width={sqS}
                  height={sqS}
                  rx="12"
                  fill="url(#sqGrad)"
                  stroke="#00A890"
                  strokeWidth="2.2"
                />
                <rect
                  x={sqCx - sqS / 2}
                  y={sqCy - sqS / 2}
                  width={sqS}
                  height={sqS}
                  rx="12"
                  fill="url(#sqGrid)"
                  pointerEvents="none"
                />

                {/* Centered Area Badge */}
                <g transform={`translate(${sqCx}, ${sqCy})`}>
                  <rect
                    x="-44"
                    y="-18"
                    width="88"
                    height="36"
                    rx="10"
                    fill="rgba(255,255,255,0.92)"
                    stroke="#99F6E4"
                    strokeWidth="1"
                  />
                  <text
                    x="0"
                    y="-4"
                    textAnchor="middle"
                    fill="#64748B"
                    fontSize="9.5"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    Area A = x²
                  </text>
                  <text
                    x="0"
                    y="11"
                    textAnchor="middle"
                    fill="#00A890"
                    fontSize="12.5"
                    fontWeight="900"
                    fontFamily="monospace"
                  >
                    {squareArea} cm²
                  </text>
                </g>
              </svg>
            </div>
            <div className="text-[10px] text-slate-400 font-mono">
              Square scales strictly with input side x
            </div>
          </div>

          {/* Right: Controls & Leibniz Formula Breakdown */}
          <div className="md:col-span-6 flex flex-col justify-between space-y-4">
            {/* Slider Card */}
            <div className="rounded-2xl border border-slate-200/90 bg-slate-50/60 p-4 sm:p-5 space-y-3.5">
              <div className="flex justify-between items-center text-xs font-mono font-bold text-slate-700">
                <span className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-sm text-[#00A890]">tune</span>
                  Adjust Side Length (x):
                </span>
                <span className="text-[#00A890] bg-white px-2.5 py-0.5 rounded-lg border border-teal-200/80 font-bold whitespace-nowrap">
                  {sideX} cm
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                step="0.5"
                value={sideX}
                onChange={(e) => setSideX(parseFloat(e.target.value))}
                className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#00A890]"
              />
              <div className="flex justify-between text-[10px] font-mono text-slate-400">
                <span>1 cm</span>
                <span>3 cm</span>
                <span>5 cm</span>
                <span>7 cm</span>
                <span>10 cm</span>
              </div>

              {/* Quick Preset Buttons */}
              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200/60">
                <span className="text-xs font-medium text-slate-500 mr-1">Presets:</span>
                {squarePresets.map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setSideX(val)}
                    className={`px-2.5 py-1 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer whitespace-nowrap ${
                      sideX === val
                        ? "bg-[#0F172A] text-white shadow-2xs"
                        : "bg-white text-slate-700 border border-slate-200 hover:border-[#00D2B4]"
                    }`}
                  >
                    {val} cm
                  </button>
                ))}
              </div>
            </div>

            {/* Mathematical Evaluation Callout */}
            <div className="rounded-2xl border border-teal-200/80 bg-white p-4 sm:p-4.5 font-mono text-xs space-y-2 shadow-2xs">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <span>Leibniz Dependency Rule</span>
                <span className="text-[#00A890] font-mono font-bold whitespace-nowrap">
                  A = f(x) = x²
                </span>
              </div>
              <div className="text-sm font-semibold text-[#0F172A]">
                A({sideX}) = ({sideX})² ={" "}
                <span className="text-[#00A890] font-black">{squareArea} cm²</span>
              </div>
              <p className="text-xs text-slate-600 font-sans leading-relaxed pt-1">
                Because a square with a given side{" "}
                <strong className="text-[#0F172A] font-mono">{sideX} cm</strong> has{" "}
                <em>only one area</em> ({squareArea} cm²), the area is a <strong>function</strong>{" "}
                of side length <span className="font-mono text-[#0F172A]">x</span>.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: VOLUME OF A SPHERE AS A FUNCTION OF RADIUS r */}
      {mode === "sphere" && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
          {/* Left: Scaled Geometric Stage (SVG with responsive viewBox) */}
          <div className="md:col-span-6 flex flex-col items-center justify-between p-4 sm:p-5 rounded-2xl border border-slate-200/80 bg-gradient-to-b from-slate-50/90 via-white to-slate-50/60 shadow-inner overflow-hidden">
            {/* Top Indicator Pill */}
            <div className="inline-flex items-center gap-1.5 bg-white/95 backdrop-blur-xs px-3 py-1 rounded-full border border-slate-200/90 shadow-2xs text-[11px] sm:text-xs font-mono whitespace-nowrap">
              <span className="text-slate-500">Radius</span>
              <span className="font-bold text-[#0F172A]">r = {radiusR} cm</span>
              <span className="text-slate-300">→</span>
              <span className="text-slate-500">Volume</span>
              <span className="font-bold text-[#00A890]">V(r) ≈ {sphereVolume} cm³</span>
            </div>

            {/* SVG Visual Stage */}
            <div className="w-full max-w-[280px] sm:max-w-[320px] aspect-[260/220] flex items-center justify-center my-auto">
              <svg
                viewBox="0 0 260 220"
                className="w-full h-full overflow-visible select-none drop-shadow-md"
              >
                <defs>
                  <radialGradient id="sphereGrad" cx="30%" cy="26%" r="72%" fx="28%" fy="24%">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                    <stop offset="16%" stopColor="#A7F3D0" stopOpacity="0.9" />
                    <stop offset="46%" stopColor="#00A890" />
                    <stop offset="80%" stopColor="#0F766E" />
                    <stop offset="100%" stopColor="#115E59" />
                  </radialGradient>
                  <radialGradient id="rimGrad" cx="50%" cy="88%" r="45%">
                    <stop offset="0%" stopColor="#00D2B4" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#00D2B4" stopOpacity="0" />
                  </radialGradient>
                  <filter id="shadowBlur" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="4" />
                  </filter>
                </defs>

                {/* Ground Ambient Shadow */}
                <ellipse
                  cx={spCx}
                  cy={spCy + spR + 8}
                  rx={spR * 0.88}
                  ry={Math.max(6, spR * 0.18)}
                  fill="rgba(15,23,42,0.14)"
                  filter="url(#shadowBlur)"
                />

                {/* Sphere Body */}
                <circle cx={spCx} cy={spCy} r={spR} fill="url(#sphereGrad)" />
                <circle cx={spCx} cy={spCy} r={spR} fill="url(#rimGrad)" />

                {/* 3D Depth Equator Line */}
                <ellipse
                  cx={spCx}
                  cy={spCy}
                  rx={spR}
                  ry={spR * 0.3}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                  strokeOpacity="0.65"
                />

                {/* Specular Highlight */}
                <ellipse
                  cx={spCx - spR * 0.35}
                  cy={spCy - spR * 0.35}
                  rx={spR * 0.28}
                  ry={spR * 0.18}
                  fill="#FFFFFF"
                  fillOpacity="0.82"
                  transform={`rotate(-25 ${spCx - spR * 0.35} ${spCy - spR * 0.35})`}
                />

                {/* Center Core Point */}
                <circle cx={spCx} cy={spCy} r="3.5" fill="#FFFFFF" />

                {/* Radius Dashed Vector Arrow */}
                <line
                  x1={spCx}
                  y1={spCy}
                  x2={spCx + spR}
                  y2={spCy}
                  stroke="#FFFFFF"
                  strokeWidth="2.2"
                  strokeDasharray="3 2"
                />
                <circle cx={spCx + spR} cy={spCy} r="3" fill="#FFFFFF" />

                {/* Radius Label Pill (SVG - Guaranteed Single Line, No Wrapping) */}
                <g transform={`translate(${spCx + spR * 0.5}, ${spCy - 15})`}>
                  <rect
                    x="-32"
                    y="-10"
                    width="64"
                    height="20"
                    rx="10"
                    fill="#0F172A"
                    stroke="rgba(255,255,255,0.25)"
                    strokeWidth="1"
                  />
                  <text
                    x="0"
                    y="3.5"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="10"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    r = {radiusR} cm
                  </text>
                </g>
              </svg>
            </div>
            <div className="text-[10px] text-slate-400 font-mono">
              Sphere volume scales with radius r cubed (r³)
            </div>
          </div>

          {/* Right: Controls & Leibniz Formula Breakdown */}
          <div className="md:col-span-6 flex flex-col justify-between space-y-4">
            {/* Slider Card */}
            <div className="rounded-2xl border border-slate-200/90 bg-slate-50/60 p-4 sm:p-5 space-y-3.5">
              <div className="flex justify-between items-center text-xs font-mono font-bold text-slate-700">
                <span className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-sm text-[#00A890]">tune</span>
                  Adjust Sphere Radius (r):
                </span>
                <span className="text-[#00A890] bg-white px-2.5 py-0.5 rounded-lg border border-teal-200/80 font-bold whitespace-nowrap">
                  {radiusR} cm
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="6"
                step="0.2"
                value={radiusR}
                onChange={(e) => setRadiusR(parseFloat(e.target.value))}
                className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#00A890]"
              />
              <div className="flex justify-between text-[10px] font-mono text-slate-400">
                <span>1 cm</span>
                <span>2.5 cm</span>
                <span>4 cm</span>
                <span>6 cm</span>
              </div>

              {/* Quick Preset Buttons */}
              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200/60">
                <span className="text-xs font-medium text-slate-500 mr-1">Presets:</span>
                {spherePresets.map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setRadiusR(val)}
                    className={`px-2.5 py-1 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer whitespace-nowrap ${
                      radiusR === val
                        ? "bg-[#0F172A] text-white shadow-2xs"
                        : "bg-white text-slate-700 border border-slate-200 hover:border-[#00D2B4]"
                    }`}
                  >
                    {val} cm
                  </button>
                ))}
              </div>
            </div>

            {/* Mathematical Evaluation Callout */}
            <div className="rounded-2xl border border-teal-200/80 bg-white p-4 sm:p-4.5 font-mono text-xs space-y-2 shadow-2xs">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <span>Leibniz Dependency Rule</span>
                <span className="text-[#00A890] font-mono font-bold whitespace-nowrap">
                  V = f(r) = ⁴⁄₃πr³
                </span>
              </div>
              <div className="text-sm font-semibold text-[#0F172A]">
                V({radiusR}) = ⁴⁄₃ · π · ({radiusR})³ ≈{" "}
                <span className="text-[#00A890] font-black">{sphereVolume} cm³</span>
              </div>
              <p className="text-xs text-slate-600 font-sans leading-relaxed pt-1">
                Because a sphere with a given radius{" "}
                <strong className="text-[#0F172A] font-mono">{radiusR} cm</strong> has{" "}
                <em>only one volume</em> ({sphereVolume} cm³), the volume is a <strong>function</strong>{" "}
                of radius <span className="font-mono text-[#0F172A]">r</span>.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* MODE 3: UNIQUE CORRESPONDENCE RULE TEST */}
      {mode === "rule" && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-5 sm:p-6 space-y-5">
            {/* Header & Toggle */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200/60">
              <div>
                <h5 className="text-base font-bold text-[#0F172A]">
                  The Golden Rule: Unique Correspondence
                </h5>
                <p className="text-xs text-slate-500 mt-0.5">
                  Each element in the first set (domain) corresponds to one and only one element in the second set (range).
                </p>
              </div>

              {/* Test Glitch Toggle */}
              <button
                type="button"
                onClick={() => setTestGlitch((g) => !g)}
                className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap ${
                  testGlitch
                    ? "bg-rose-600 text-white shadow-sm ring-2 ring-rose-300"
                    : "bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
                }`}
              >
                <span>{testGlitch ? "⚡ Reset to Valid Rule" : "⚡ Trigger Multi-Output Conflict"}</span>
              </button>
            </div>

            {/* Visual Mapping Diagram */}
            <div className="grid grid-cols-1 sm:grid-cols-11 gap-3 items-center">
              {/* Set X (Inputs) */}
              <div className="sm:col-span-4 rounded-2xl border-2 border-indigo-200 bg-white p-4 sm:p-5 text-center space-y-3 shadow-2xs">
                <div className="text-[11px] sm:text-xs font-mono font-bold uppercase tracking-wider text-indigo-700 whitespace-nowrap">
                  Domain (Inputs X)
                </div>
                <div className="space-y-2 font-mono text-xs sm:text-sm">
                  <div className="py-2.5 px-3 rounded-xl bg-indigo-50/80 border border-indigo-200 font-bold text-indigo-900 whitespace-nowrap overflow-hidden text-ellipsis">
                    Side x = 4 cm
                  </div>
                  <div className="py-2.5 px-3 rounded-xl bg-indigo-50/80 border border-indigo-200 font-bold text-indigo-900 whitespace-nowrap overflow-hidden text-ellipsis">
                    Radius r = 3 cm
                  </div>
                </div>
              </div>

              {/* Transformation Machine */}
              <div className="sm:col-span-3 flex flex-col items-center justify-center p-1 text-center space-y-1.5">
                <div className="w-9 h-9 rounded-full bg-[#E6FAF7] border border-[#00D2B4]/40 flex items-center justify-center text-[#00A890]">
                  <span className="material-symbols-outlined text-lg sm:rotate-0 rotate-90">
                    arrow_forward
                  </span>
                </div>
                <span className="font-mono text-xs font-bold text-slate-800 bg-white px-3 py-1 rounded-xl border border-slate-200 shadow-2xs whitespace-nowrap">
                  Rule: y = f(x)
                </span>
                <span className="text-[10px] text-slate-500 font-sans whitespace-nowrap">
                  Assigns 1 output
                </span>
              </div>

              {/* Set Y (Outputs) */}
              <div className="sm:col-span-4 rounded-2xl border-2 border-emerald-200 bg-white p-4 sm:p-5 text-center space-y-3 shadow-2xs">
                <div className="text-[11px] sm:text-xs font-mono font-bold uppercase tracking-wider text-emerald-700 whitespace-nowrap">
                  Range (Outputs Y)
                </div>
                <div className="space-y-2 font-mono text-xs sm:text-sm">
                  {testGlitch ? (
                    <>
                      <div className="py-2.5 px-2.5 rounded-xl bg-rose-50 border-2 border-rose-400 font-bold text-rose-800 animate-pulse whitespace-nowrap overflow-hidden text-ellipsis">
                        16 cm² AND 25 cm² ❌
                      </div>
                      <div className="text-[11px] font-sans text-rose-600 font-semibold whitespace-nowrap">
                        Conflict: 1 input → 2 outputs!
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="py-2.5 px-3 rounded-xl bg-emerald-50/80 border border-emerald-200 font-bold text-emerald-900 whitespace-nowrap overflow-hidden text-ellipsis">
                        Area A = 16 cm² ✅
                      </div>
                      <div className="py-2.5 px-3 rounded-xl bg-emerald-50/80 border border-emerald-200 font-bold text-emerald-900 whitespace-nowrap overflow-hidden text-ellipsis">
                        Volume V ≈ 113.10 cm³ ✅
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Explanation Note */}
            <div
              className={`rounded-2xl p-4 border text-xs leading-relaxed transition-all ${
                testGlitch
                  ? "bg-rose-50/90 border-rose-200 text-rose-900"
                  : "bg-emerald-50/90 border-emerald-200 text-emerald-900"
              }`}
            >
              {testGlitch ? (
                <div>
                  <strong className="font-bold">❌ NOT A FUNCTION (VIOLATION):</strong> Leibniz emphasized that a square of a given side cannot produce two different areas at the same time. Because the input maps to more than one output, it fails the definition of a function!
                </div>
              ) : (
                <div>
                  <strong className="font-bold">✅ VALID FUNCTION:</strong> Every input produces exactly one unique output. A square of side 4 cm has only one area (16 cm²). A sphere of radius 3 cm has only one volume (113.10 cm³).
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
