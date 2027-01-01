"use client";

import { useState, useEffect } from "react";

export type GeometricPart = "a" | "b" | "c";

type Props = {
  initialPart?: GeometricPart;
  allowSwitching?: boolean;
};

export default function GeometricFunctionMachineSim({
  initialPart = "a",
  allowSwitching = false,
}: Props) {
  const [internalPart, setInternalPart] = useState<GeometricPart>(initialPart);

  // Synchronize internal state when prop changes
  useEffect(() => {
    setInternalPart(initialPart);
  }, [initialPart]);

  const part: GeometricPart = allowSwitching ? internalPart : initialPart;

  // States for each shape
  const [perimeterP, setPerimeterP] = useState<number>(16);
  const [areaA, setAreaA] = useState<number>(64);
  const [volumeV, setVolumeV] = useState<number>(27);

  const [isDropping, setIsDropping] = useState<boolean>(false);

  const triggerDrop = () => {
    setIsDropping(true);
    setTimeout(() => setIsDropping(false), 220);
  };

  const handleSelectP = (p: number) => {
    setPerimeterP(p);
    triggerDrop();
  };

  const handleSelectA = (a: number) => {
    setAreaA(a);
    triggerDrop();
  };

  const handleSelectV = (v: number) => {
    setVolumeV(v);
    triggerDrop();
  };

  const handleSwitchPart = (p: GeometricPart) => {
    setInternalPart(p);
    triggerDrop();
  };

  // Calculations for (a) Square: P -> s -> A
  const squareSide = perimeterP / 4;
  const squareArea = (perimeterP * perimeterP) / 16;

  // Calculations for (b) Circle: A -> r -> C
  const circleRadius = Math.sqrt(areaA / Math.PI);
  const circleCircumference = 2 * Math.sqrt(Math.PI * areaA);

  // Calculations for (c) Cube: V -> s -> S
  const cubeSide = Math.cbrt(volumeV);
  const cubeSurfaceArea = 6 * Math.pow(volumeV, 2 / 3);

  // Quick preset buttons
  const pPresets = [8, 12, 16, 20, 24, 32];
  const aPresets = [16, 36, 64, 100, 144];
  const vPresets = [1, 8, 27, 64, 125];

  return (
    <div className="my-6 not-prose w-full max-w-2xl mx-auto rounded-3xl border-2 border-slate-200/90 bg-white p-5 sm:p-7 shadow-sm space-y-6">
      {/* Header & Shape Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#00A890]">
            Interactive Function Machine
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] mt-0.5">
            {part === "a" && "Square: Area as f(Perimeter)"}
            {part === "b" && "Circle: Circumference as f(Area)"}
            {part === "c" && "Cube: Surface Area as f(Volume)"}
          </h3>
        </div>

        {/* Part Tabs (only shown when allowSwitching is true) */}
        {allowSwitching ? (
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold font-mono">
            <button
              type="button"
              onClick={() => handleSwitchPart("a")}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                part === "a"
                  ? "bg-[#0F172A] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              (a) Square
            </button>
            <button
              type="button"
              onClick={() => handleSwitchPart("b")}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                part === "b"
                  ? "bg-[#0F172A] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              (b) Circle
            </button>
            <button
              type="button"
              onClick={() => handleSwitchPart("c")}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                part === "c"
                  ? "bg-[#0F172A] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              (c) Cube
            </button>
          </div>
        ) : null}
      </div>

      {/* PART A: SQUARE */}
      {part === "a" && (
        <div className="space-y-6">
          {/* Controls: Pick Perimeter P */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-bold text-[#0F172A]">
                1. Select Input Perimeter <span className="font-mono text-[#00A890]">P</span>:
              </span>
              <span className="font-mono text-xs font-extrabold text-[#00A890] bg-[#E6FAF7] border border-[#00D2B4]/40 px-2.5 py-1 rounded-lg">
                P = {perimeterP} units
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {pPresets.map((val) => {
                const isSelected = perimeterP === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => handleSelectP(val)}
                    className={`h-13 w-14 sm:h-14 sm:w-16 rounded-xl font-mono border-2 transition-all cursor-pointer flex flex-col items-center justify-center ${
                      isSelected
                        ? "border-[#00D2B4] bg-[#0F172A] shadow-md scale-105"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <span
                      className={`text-[9px] uppercase font-sans font-bold -mb-0.5 ${
                        isSelected ? "text-slate-300" : "text-slate-400"
                      }`}
                    >
                      P =
                    </span>
                    <span
                      className={`text-base sm:text-lg font-extrabold ${
                        isSelected ? "text-white" : "text-[#0F172A]"
                      }`}
                    >
                      {val}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Visual Canvas: Scalable SVG Square */}
          <div className="rounded-2xl border-2 border-slate-200 bg-slate-50/70 p-4 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="w-full sm:w-1/2 flex items-center justify-center">
              {(() => {
                const svgSide = Math.min(140, Math.max(80, 70 + squareSide * 7));
                const offset = (220 - svgSide) / 2;

                return (
                  <svg data-simulation-preview
                    className="w-52 h-52 sm:w-56 sm:h-56 drop-shadow-xs transition-all duration-300"
                    viewBox="0 0 220 220"
                  >
                    {/* Square Boundary */}
                    <rect
                      x={offset}
                      y={offset}
                      width={svgSide}
                      height={svgSide}
                      rx="12"
                      fill="#00D2B4"
                      fillOpacity="0.14"
                      stroke="#00A890"
                      strokeWidth="3"
                    />

                    {/* Top Side Label Dimension */}
                    <line
                      x1={offset + 6}
                      y1={offset - 12}
                      x2={offset + svgSide - 6}
                      y2={offset - 12}
                      stroke="#0F172A"
                      strokeWidth="1.5"
                    />
                    <line
                      x1={offset + 6}
                      y1={offset - 16}
                      x2={offset + 6}
                      y2={offset - 8}
                      stroke="#0F172A"
                      strokeWidth="1.5"
                    />
                    <line
                      x1={offset + svgSide - 6}
                      y1={offset - 16}
                      x2={offset + svgSide - 6}
                      y2={offset - 8}
                      stroke="#0F172A"
                      strokeWidth="1.5"
                    />
                    {/* Top Badge */}
                    <rect
                      x={110 - 24}
                      y={offset - 22}
                      width="48"
                      height="18"
                      rx="6"
                      fill="#0F172A"
                    />
                    <text
                      x="110"
                      y={offset - 10}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      className="text-[11px] font-mono font-bold"
                    >
                      s = {squareSide}
                    </text>

                    {/* Right Side Dimension */}
                    <line
                      x1={offset + svgSide + 12}
                      y1={offset + 6}
                      x2={offset + svgSide + 12}
                      y2={offset + svgSide - 6}
                      stroke="#0F172A"
                      strokeWidth="1.5"
                    />
                    {/* Right Badge */}
                    <rect
                      x={offset + svgSide + 4}
                      y={110 - 9}
                      width="44"
                      height="18"
                      rx="6"
                      fill="#0F172A"
                    />
                    <text
                      x={offset + svgSide + 26}
                      y={110 + 3}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      className="text-[11px] font-mono font-bold"
                    >
                      s = {squareSide}
                    </text>

                    {/* Inside Center Area Value */}
                    <text
                      x="110"
                      y={104}
                      textAnchor="middle"
                      fill="#64748B"
                      className="text-[10px] font-mono font-bold uppercase tracking-wider"
                    >
                      AREA (A)
                    </text>
                    <text
                      x="110"
                      y={128}
                      textAnchor="middle"
                      fill="#0F172A"
                      className="text-2xl font-mono font-black"
                    >
                      {Number.isInteger(squareArea) ? squareArea : squareArea.toFixed(1)}
                    </text>
                  </svg>
                );
              })()}
            </div>

            {/* 2-Stage Pipeline explanation */}
            <div className="w-full sm:w-1/2 space-y-2.5">
              <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-1">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#E6FAF7] text-[#00A890] text-[10px] font-mono font-bold uppercase">
                  Stage 1: Solve for Side (s)
                </span>
                <div className="text-sm font-bold text-[#0F172A]">
                  P = 4s &rarr; s = P / 4 = <span className="text-[#00A890] font-black">{squareSide}</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-1">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#E6FAF7] text-[#00A890] text-[10px] font-mono font-bold uppercase">
                  Stage 2: Substitute into Area
                </span>
                <div className="text-sm font-bold text-[#0F172A]">
                  A = s² = (P/4)² = <span className="text-[#00A890] font-black">P² / 16</span>
                </div>
              </div>
            </div>
          </div>

          {/* Machine Output Tray */}
          <div className="rounded-2xl border-2 border-slate-300 bg-gradient-to-b from-slate-100 to-slate-200/80 p-4 sm:p-5 text-center shadow-inner relative overflow-hidden">
            <div className="text-[11px] font-mono font-bold tracking-widest text-slate-500 uppercase mb-2">
              ▼ FUNCTION MACHINE OUTPUT (A as f(P)) ▼
            </div>

            <div className="h-20 flex items-center justify-center">
              <div
                className={`transition-all duration-300 transform ${
                  isDropping
                    ? "-translate-y-8 opacity-0 scale-75"
                    : "translate-y-0 opacity-100 scale-100"
                }`}
              >
                <div className="inline-flex items-center gap-4 px-6 py-2.5 rounded-2xl bg-white border-2 border-slate-200 shadow-md">
                  <span className="text-3xl sm:text-4xl font-mono font-black text-[#00A890]">
                    A = {Number.isInteger(squareArea) ? squareArea : squareArea.toFixed(1)}
                  </span>
                  <div className="text-left font-mono border-l-2 pl-3 border-slate-200">
                    <div className="text-sm sm:text-base font-extrabold text-[#0F172A]">
                      A(P) = P² / 16
                    </div>
                    <div className="text-xs text-slate-500 font-bold">
                      ({perimeterP})² / 16 = {Number.isInteger(squareArea) ? squareArea : squareArea.toFixed(1)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PART B: CIRCLE */}
      {part === "b" && (
        <div className="space-y-6">
          {/* Controls: Pick Area A */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-bold text-[#0F172A]">
                1. Select Input Area <span className="font-mono text-[#00A890]">A</span>:
              </span>
              <span className="font-mono text-xs font-extrabold text-[#00A890] bg-[#E6FAF7] border border-[#00D2B4]/40 px-2.5 py-1 rounded-lg">
                A = {areaA} units²
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {aPresets.map((val) => {
                const isSelected = areaA === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => handleSelectA(val)}
                    className={`h-13 w-14 sm:h-14 sm:w-16 rounded-xl font-mono border-2 transition-all cursor-pointer flex flex-col items-center justify-center ${
                      isSelected
                        ? "border-[#00D2B4] bg-[#0F172A] shadow-md scale-105"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <span
                      className={`text-[9px] uppercase font-sans font-bold -mb-0.5 ${
                        isSelected ? "text-slate-300" : "text-slate-400"
                      }`}
                    >
                      A =
                    </span>
                    <span
                      className={`text-base sm:text-lg font-extrabold ${
                        isSelected ? "text-white" : "text-[#0F172A]"
                      }`}
                    >
                      {val}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Visual Canvas: Scalable SVG Circle */}
          <div className="rounded-2xl border-2 border-slate-200 bg-slate-50/70 p-4 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="w-full sm:w-1/2 flex items-center justify-center">
              {(() => {
                const svgRadius = Math.min(80, Math.max(48, 40 + circleRadius * 6));

                return (
                  <svg data-simulation-preview
                    className="w-52 h-52 sm:w-56 sm:h-56 drop-shadow-xs transition-all duration-300"
                    viewBox="0 0 220 220"
                  >
                    {/* Circle */}
                    <circle
                      cx="110"
                      cy="110"
                      r={svgRadius}
                      fill="#00D2B4"
                      fillOpacity="0.14"
                      stroke="#00A890"
                      strokeWidth="3"
                    />

                    {/* Center Point */}
                    <circle cx="110" cy="110" r="3.5" fill="#0F172A" />

                    {/* Radius Line */}
                    <line
                      x1="110"
                      y1="110"
                      x2={110 + svgRadius}
                      y2="110"
                      stroke="#0F172A"
                      strokeWidth="2"
                    />
                    <circle cx={110 + svgRadius} cy="110" r="2.5" fill="#0F172A" />

                    {/* Radius Badge Above Line */}
                    <rect
                      x={110 + svgRadius / 2 - 26}
                      y="88"
                      width="52"
                      height="18"
                      rx="6"
                      fill="#0F172A"
                    />
                    <text
                      x={110 + svgRadius / 2}
                      y="100"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      className="text-[10px] font-mono font-bold"
                    >
                      r = {circleRadius.toFixed(2)}
                    </text>

                    {/* Center Area Value */}
                    <text
                      x="110"
                      y="136"
                      textAnchor="middle"
                      fill="#0F172A"
                      className="text-lg font-mono font-black"
                    >
                      A = {areaA}
                    </text>
                  </svg>
                );
              })()}
            </div>

            {/* 2-Stage Pipeline explanation */}
            <div className="w-full sm:w-1/2 space-y-2.5">
              <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-1">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#E6FAF7] text-[#00A890] text-[10px] font-mono font-bold uppercase">
                  Stage 1: Solve for Radius (r)
                </span>
                <div className="text-sm font-bold text-[#0F172A]">
                  A = &pi;r² &rarr; r = &radic;(A/&pi;) ={" "}
                  <span className="text-[#00A890] font-black">{circleRadius.toFixed(2)}</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-1">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#E6FAF7] text-[#00A890] text-[10px] font-mono font-bold uppercase">
                  Stage 2: Substitute into Circumference
                </span>
                <div className="text-sm font-bold text-[#0F172A]">
                  C = 2&pi;r = <span className="text-[#00A890] font-black">2&radic;(&pi;A)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Machine Output Tray */}
          <div className="rounded-2xl border-2 border-slate-300 bg-gradient-to-b from-slate-100 to-slate-200/80 p-4 sm:p-5 text-center shadow-inner relative overflow-hidden">
            <div className="text-[11px] font-mono font-bold tracking-widest text-slate-500 uppercase mb-2">
              ▼ FUNCTION MACHINE OUTPUT (C as f(A)) ▼
            </div>

            <div className="h-20 flex items-center justify-center">
              <div
                className={`transition-all duration-300 transform ${
                  isDropping
                    ? "-translate-y-8 opacity-0 scale-75"
                    : "translate-y-0 opacity-100 scale-100"
                }`}
              >
                <div className="inline-flex items-center gap-4 px-6 py-2.5 rounded-2xl bg-white border-2 border-slate-200 shadow-md">
                  <span className="text-3xl sm:text-4xl font-mono font-black text-[#00A890]">
                    C &asymp; {circleCircumference.toFixed(2)}
                  </span>
                  <div className="text-left font-mono border-l-2 pl-3 border-slate-200">
                    <div className="text-sm sm:text-base font-extrabold text-[#0F172A]">
                      C(A) = 2&radic;(&pi;A)
                    </div>
                    <div className="text-xs text-slate-500 font-bold">
                      2&radic;(&pi; &times; {areaA}) &asymp; {circleCircumference.toFixed(2)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PART C: CUBE */}
      {part === "c" && (
        <div className="space-y-6">
          {/* Controls: Pick Volume V */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-bold text-[#0F172A]">
                1. Select Input Volume <span className="font-mono text-[#00A890]">V</span>:
              </span>
              <span className="font-mono text-xs font-extrabold text-[#00A890] bg-[#E6FAF7] border border-[#00D2B4]/40 px-2.5 py-1 rounded-lg">
                V = {volumeV} units³
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {vPresets.map((val) => {
                const isSelected = volumeV === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => handleSelectV(val)}
                    className={`h-13 w-14 sm:h-14 sm:w-16 rounded-xl font-mono border-2 transition-all cursor-pointer flex flex-col items-center justify-center ${
                      isSelected
                        ? "border-[#00D2B4] bg-[#0F172A] shadow-md scale-105"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <span
                      className={`text-[9px] uppercase font-sans font-bold -mb-0.5 ${
                        isSelected ? "text-slate-300" : "text-slate-400"
                      }`}
                    >
                      V =
                    </span>
                    <span
                      className={`text-base sm:text-lg font-extrabold ${
                        isSelected ? "text-white" : "text-[#0F172A]"
                      }`}
                    >
                      {val}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Visual Canvas: Scalable 3D Isometric SVG Cube */}
          <div className="rounded-2xl border-2 border-slate-200 bg-slate-50/70 p-4 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="w-full sm:w-1/2 flex items-center justify-center">
              {(() => {
                const s = Math.min(62, Math.max(38, 32 + cubeSide * 6));
                const cx = 110;
                const cy = 110;
                const dx = s * 0.866;
                const dy = s * 0.5;

                return (
                  <svg data-simulation-preview
                    className="w-52 h-52 sm:w-56 sm:h-56 drop-shadow-xs transition-all duration-300"
                    viewBox="0 0 220 220"
                  >
                    {/* Top Face */}
                    <polygon
                      points={`${cx},${cy - s} ${cx + dx},${cy - s + dy} ${cx},${cy} ${cx - dx},${cy - s + dy}`}
                      fill="#00D2B4"
                      fillOpacity="0.38"
                      stroke="#00A890"
                      strokeWidth="2.5"
                    />
                    {/* Left Face */}
                    <polygon
                      points={`${cx - dx},${cy - s + dy} ${cx},${cy} ${cx},${cy + s} ${cx - dx},${cy + dy}`}
                      fill="#00D2B4"
                      fillOpacity="0.22"
                      stroke="#00A890"
                      strokeWidth="2.5"
                    />
                    {/* Right Face */}
                    <polygon
                      points={`${cx},${cy} ${cx + dx},${cy - s + dy} ${cx + dx},${cy + dy} ${cx},${cy + s}`}
                      fill="#00D2B4"
                      fillOpacity="0.12"
                      stroke="#00A890"
                      strokeWidth="2.5"
                    />

                    {/* Edge Label for Side s */}
                    <rect
                      x={cx + dx + 4}
                      y={cy + dy / 2 - 9}
                      width="48"
                      height="18"
                      rx="6"
                      fill="#0F172A"
                    />
                    <text
                      x={cx + dx + 28}
                      y={cy + dy / 2 + 3}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      className="text-[10px] font-mono font-bold"
                    >
                      s = {cubeSide.toFixed(1)}
                    </text>

                    {/* Bottom Indicator for 6 faces */}
                    <text
                      x="110"
                      y="200"
                      textAnchor="middle"
                      fill="#64748B"
                      className="text-[10px] font-mono font-bold uppercase tracking-wider"
                    >
                      6 IDENTICAL SQUARE FACES
                    </text>
                  </svg>
                );
              })()}
            </div>

            {/* 2-Stage Pipeline explanation */}
            <div className="w-full sm:w-1/2 space-y-2.5">
              <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-1">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#E6FAF7] text-[#00A890] text-[10px] font-mono font-bold uppercase">
                  Stage 1: Solve for Edge (s)
                </span>
                <div className="text-sm font-bold text-[#0F172A]">
                  V = s³ &rarr; s = &sup3;&radic;V ={" "}
                  <span className="text-[#00A890] font-black">{cubeSide.toFixed(1)}</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-1">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#E6FAF7] text-[#00A890] text-[10px] font-mono font-bold uppercase">
                  Stage 2: 6 Square Faces Total Area
                </span>
                <div className="text-sm font-bold text-[#0F172A]">
                  S = 6s² = 6(&sup3;&radic;V)² = <span className="text-[#00A890] font-black">6V<sup>2/3</sup></span>
                </div>
              </div>
            </div>
          </div>

          {/* Machine Output Tray */}
          <div className="rounded-2xl border-2 border-slate-300 bg-gradient-to-b from-slate-100 to-slate-200/80 p-4 sm:p-5 text-center shadow-inner relative overflow-hidden">
            <div className="text-[11px] font-mono font-bold tracking-widest text-slate-500 uppercase mb-2">
              ▼ FUNCTION MACHINE OUTPUT (S as f(V)) ▼
            </div>

            <div className="h-20 flex items-center justify-center">
              <div
                className={`transition-all duration-300 transform ${
                  isDropping
                    ? "-translate-y-8 opacity-0 scale-75"
                    : "translate-y-0 opacity-100 scale-100"
                }`}
              >
                <div className="inline-flex items-center gap-4 px-6 py-2.5 rounded-2xl bg-white border-2 border-slate-200 shadow-md">
                  <span className="text-3xl sm:text-4xl font-mono font-black text-[#00A890]">
                    S = {Number.isInteger(cubeSurfaceArea) ? cubeSurfaceArea : cubeSurfaceArea.toFixed(1)}
                  </span>
                  <div className="text-left font-mono border-l-2 pl-3 border-slate-200">
                    <div className="text-sm sm:text-base font-extrabold text-[#0F172A]">
                      S(V) = 6V<sup>2/3</sup>
                    </div>
                    <div className="text-xs text-slate-500 font-bold">
                      6 &times; ({volumeV})<sup>2/3</sup> = {Number.isInteger(cubeSurfaceArea) ? cubeSurfaceArea : cubeSurfaceArea.toFixed(1)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
