"use client";

import { useState, useEffect } from "react";

export type Q1Part = "i" | "ii" | "iii" | "iv" | "v" | "vi" | "vii" | "viii";

type Props = {
  initialPart?: Q1Part;
  allowSwitching?: boolean;
};

export default function FunctionEvaluationGraphSim({
  initialPart = "i",
  allowSwitching = false,
}: Props) {
  const [internalPart, setInternalPart] = useState<Q1Part>(initialPart);

  useEffect(() => {
    setInternalPart(initialPart);
  }, [initialPart]);

  const part: Q1Part = allowSwitching ? internalPart : initialPart;

  // Interactive slider/button state for evaluation parts
  const [interactiveX, setInteractiveX] = useState<number>(() => {
    if (part === "i") return -3;
    if (part === "ii") return 0;
    if (part === "vi") return 0;
    return 0;
  });

  useEffect(() => {
    if (part === "i") setInteractiveX(-3);
    else if (part === "ii") setInteractiveX(0);
    else if (part === "vi") setInteractiveX(0);
  }, [part]);

  const [isDropping, setIsDropping] = useState<boolean>(false);

  const triggerDrop = () => {
    setIsDropping(true);
    setTimeout(() => setIsDropping(false), 220);
  };

  const handleSelectX = (x: number) => {
    setInteractiveX(x);
    triggerDrop();
  };

  const handleSwitchPart = (p: Q1Part) => {
    setInternalPart(p);
    triggerDrop();
  };

  // Helper coordinate mappers
  // Coordinate plane 1 (Parabola): x in [-4, 4], y in [-2, 10]
  // viewBox="0 0 320 250", origin: (160, 200)
  const mapParabolaX = (x: number) => 160 + x * 34;
  const mapParabolaY = (y: number) => 200 - y * 18;

  // Coordinate plane 2 (Square Root): x in [-4, 4], y in [-1, 5]
  // viewBox="0 0 320 250", origin: (160, 195)
  const mapRootX = (x: number) => 160 + x * 34;
  const mapRootY = (y: number) => 195 - y * 32;

  // Preset button options for parabola evaluation
  const parabolaPresets = [-3, -2, -1, 0, 1, 2, 3];
  // Preset button options for root evaluation
  const rootPresets = [-1.5, -1, 0, 0.5, 1.5, 3];

  return (
    <div className="my-6 not-prose w-full max-w-2xl mx-auto rounded-3xl border-2 border-slate-200/90 bg-white p-5 sm:p-7 shadow-sm space-y-6">
      {/* Header & Part Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#00A890]">
            Interactive Function Graph
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] mt-0.5">
            {(part === "i" || part === "ii" || part === "iii" || part === "iv") && (
              <>f(x) = x² &minus; 1 (Parabola)</>
            )}
            {(part === "v" || part === "vi" || part === "vii" || part === "viii") && (
              <>f(x) = &radic;(2x + 3) (Square Root)</>
            )}
          </h3>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            {part === "i" && "Part (i): Evaluating point f(-3) = 8"}
            {part === "ii" && "Part (ii): Vertex & Y-Intercept f(0) = -1"}
            {part === "iii" && "Part (iii): Horizontal Shift f(x - 2) = x² - 4x + 3"}
            {part === "iv" && "Part (iv): Quartic Transformation f(x² + 3) = x⁴ + 6x² + 8"}
            {part === "v" && "Part (v): Domain Boundary (x = -3 outside domain)"}
            {part === "vi" && "Part (vi): Y-Intercept f(0) = √3 ≈ 1.732"}
            {part === "vii" && "Part (vii): Shifted Root Curve f(x - 2) = √(2x - 1)"}
            {part === "viii" && "Part (viii): Symmetric Root Curve f(x² + 3) = √(2x² + 9)"}
          </p>
        </div>

        {/* Part Tabs (only shown when allowSwitching is true) */}
        {allowSwitching ? (
          <div className="flex flex-wrap items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold font-mono gap-1">
            {(["i", "ii", "iii", "iv", "v", "vi", "vii", "viii"] as Q1Part[]).map((pLabel) => (
              <button
                key={pLabel}
                type="button"
                onClick={() => handleSwitchPart(pLabel)}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  part === pLabel
                    ? "bg-[#0F172A] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                ({pLabel})
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {/* ============================================================== */}
      {/* PART (i) & (ii): PARABOLA EVALUATION f(-3) = 8 OR f(0) = -1   */}
      {/* ============================================================== */}
      {(part === "i" || part === "ii") && (
        <div className="space-y-6">
          {/* Interactive x selector */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-bold text-[#0F172A]">
                1. Select Input Value <span className="font-mono text-[#00A890]">x</span>:
              </span>
              <span className="font-mono text-xs font-extrabold text-[#00A890] bg-[#E6FAF7] border border-[#00D2B4]/40 px-2.5 py-1 rounded-lg">
                x = {interactiveX} &rarr; f({interactiveX}) = {interactiveX * interactiveX - 1}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {parabolaPresets.map((val) => {
                const isSelected = interactiveX === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => handleSelectX(val)}
                    className={`h-11 w-13 sm:h-12 sm:w-14 rounded-xl font-mono border-2 transition-all cursor-pointer flex flex-col items-center justify-center ${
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
                      x =
                    </span>
                    <span
                      className={`text-base font-extrabold ${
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

          {/* SVG Coordinate Graph */}
          <div className="rounded-2xl border-2 border-slate-200 bg-slate-50/70 p-4 sm:p-5 flex flex-col items-center justify-center">
            {(() => {
              const currentY = interactiveX * interactiveX - 1;
              const ptX = mapParabolaX(interactiveX);
              const ptY = mapParabolaY(currentY);

              // Generate smooth parabola path for x in [-3.4, 3.4]
              const pathSegments: string[] = [];
              for (let x = -3.4; x <= 3.45; x += 0.1) {
                const y = x * x - 1;
                const px = mapParabolaX(x);
                const py = mapParabolaY(y);
                pathSegments.push(`${x === -3.4 ? "M" : "L"} ${px.toFixed(1)} ${py.toFixed(1)}`);
              }
              const parabolaPath = pathSegments.join(" ");

              return (
                <svg data-simulation-preview
                  className="w-full max-w-[420px] h-60 drop-shadow-xs transition-all duration-300"
                  viewBox="0 0 320 250"
                >
                  {/* Subtle Grid Lines */}
                  {[-3, -2, -1, 1, 2, 3].map((gx) => (
                    <line
                      key={`gx-${gx}`}
                      x1={mapParabolaX(gx)}
                      y1="20"
                      x2={mapParabolaX(gx)}
                      y2="230"
                      stroke="#E2E8F0"
                      strokeWidth="1"
                    />
                  ))}
                  {[-1, 2, 4, 6, 8, 10].map((gy) => (
                    <line
                      key={`gy-${gy}`}
                      x1="20"
                      y1={mapParabolaY(gy)}
                      x2="300"
                      y2={mapParabolaY(gy)}
                      stroke="#E2E8F0"
                      strokeWidth="1"
                    />
                  ))}

                  {/* Axes */}
                  {/* X Axis (y = 0) */}
                  <line
                    x1="15"
                    y1={mapParabolaY(0)}
                    x2="305"
                    y2={mapParabolaY(0)}
                    stroke="#0F172A"
                    strokeWidth="1.8"
                  />
                  {/* Y Axis (x = 0) */}
                  <line
                    x1={mapParabolaX(0)}
                    y1="15"
                    x2={mapParabolaX(0)}
                    y2="235"
                    stroke="#0F172A"
                    strokeWidth="1.8"
                  />

                  {/* Axis Arrowheads */}
                  <polygon points="305,200 297,196 297,204" fill="#0F172A" />
                  <polygon points="160,15 156,23 164,23" fill="#0F172A" />

                  {/* Axis Labels */}
                  <text x="306" y="214" fill="#0F172A" className="text-[11px] font-mono font-bold">
                    x
                  </text>
                  <text x="146" y="16" fill="#0F172A" className="text-[11px] font-mono font-bold">
                    y
                  </text>

                  {/* Tick Labels */}
                  {[-3, -2, -1, 1, 2, 3].map((gx) => (
                    <text
                      key={`tx-${gx}`}
                      x={mapParabolaX(gx)}
                      y={mapParabolaY(0) + 14}
                      textAnchor="middle"
                      fill="#64748B"
                      className="text-[9px] font-mono font-semibold"
                    >
                      {gx}
                    </text>
                  ))}
                  {[2, 4, 6, 8].map((gy) => (
                    <text
                      key={`ty-${gy}`}
                      x={mapParabolaX(0) - 8}
                      y={mapParabolaY(gy) + 3}
                      textAnchor="end"
                      fill="#64748B"
                      className="text-[9px] font-mono font-semibold"
                    >
                      {gy}
                    </text>
                  ))}

                  {/* Parabola Curve */}
                  <path
                    d={parabolaPath}
                    fill="none"
                    stroke="#00A890"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />

                  {/* Dashed Projections from Active Point to Axes */}
                  <line
                    x1={ptX}
                    y1={ptY}
                    x2={ptX}
                    y2={mapParabolaY(0)}
                    stroke="#00D2B4"
                    strokeWidth="1.8"
                    strokeDasharray="4 3"
                  />
                  <line
                    x1={ptX}
                    y1={ptY}
                    x2={mapParabolaX(0)}
                    y2={ptY}
                    stroke="#00D2B4"
                    strokeWidth="1.8"
                    strokeDasharray="4 3"
                  />

                  {/* Active Point Pulsing Ring */}
                  <circle cx={ptX} cy={ptY} r="10" fill="#00D2B4" fillOpacity="0.25" />
                  <circle cx={ptX} cy={ptY} r="5" fill="#0F172A" stroke="#00D2B4" strokeWidth="2.5" />

                  {/* Point Coordinate Badge */}
                  <g
                    transform={`translate(${
                      interactiveX < 0 ? ptX + 8 : ptX - 74
                    }, ${ptY - 24})`}
                  >
                    <rect width="66" height="20" rx="6" fill="#0F172A" />
                    <text
                      x="33"
                      y="14"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      className="text-[10px] font-mono font-bold"
                    >
                      ({interactiveX}, {currentY})
                    </text>
                  </g>

                  {/* Curve Title Badge */}
                  <text
                    x="24"
                    y="36"
                    fill="#00A890"
                    className="text-xs font-mono font-extrabold"
                  >
                    y = x² &minus; 1
                  </text>
                </svg>
              );
            })()}
          </div>

          {/* Machine Output Tray */}
          <div className="rounded-2xl border-2 border-slate-300 bg-gradient-to-b from-slate-100 to-slate-200/80 p-4 sm:p-5 text-center shadow-inner relative overflow-hidden">
            <div className="text-[11px] font-mono font-bold tracking-widest text-slate-500 uppercase mb-2">
              ▼ FUNCTION EVALUATION RESULT ▼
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
                    f({interactiveX}) = {interactiveX * interactiveX - 1}
                  </span>
                  <div className="text-left font-mono border-l-2 pl-3 border-slate-200">
                    <div className="text-sm font-extrabold text-[#0F172A]">
                      ({interactiveX})² &minus; 1 = {interactiveX * interactiveX - 1}
                    </div>
                    <div className="text-xs text-slate-500 font-bold">
                      Plotted Point: ({interactiveX}, {interactiveX * interactiveX - 1})
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* PART (iii): HORIZONTAL SHIFT f(x - 2) = x² - 4x + 3            */}
      {/* ============================================================== */}
      {part === "iii" && (
        <div className="space-y-6">
          <div className="rounded-2xl border-2 border-slate-200 bg-slate-50/70 p-4 sm:p-5 flex flex-col items-center justify-center">
            {(() => {
              // Original curve path f(x) = x^2 - 1
              const origSegments: string[] = [];
              for (let x = -3.2; x <= 3.25; x += 0.1) {
                origSegments.push(
                  `${x === -3.2 ? "M" : "L"} ${mapParabolaX(x).toFixed(1)} ${mapParabolaY(
                    x * x - 1,
                  ).toFixed(1)}`,
                );
              }

              // Shifted curve path g(x) = f(x - 2) = (x - 2)^2 - 1
              const shiftedSegments: string[] = [];
              for (let x = -1.2; x <= 5.25; x += 0.1) {
                shiftedSegments.push(
                  `${x === -1.2 ? "M" : "L"} ${mapParabolaX(x).toFixed(1)} ${mapParabolaY(
                    (x - 2) * (x - 2) - 1,
                  ).toFixed(1)}`,
                );
              }

              return (
                <svg data-simulation-preview
                  className="w-full max-w-[420px] h-60 drop-shadow-xs transition-all duration-300"
                  viewBox="0 0 320 250"
                >
                  {/* Axes */}
                  <line
                    x1="15"
                    y1={mapParabolaY(0)}
                    x2="305"
                    y2={mapParabolaY(0)}
                    stroke="#0F172A"
                    strokeWidth="1.8"
                  />
                  <line
                    x1={mapParabolaX(0)}
                    y1="15"
                    x2={mapParabolaX(0)}
                    y2="235"
                    stroke="#0F172A"
                    strokeWidth="1.8"
                  />

                  {/* Ticks */}
                  {[-2, -1, 1, 2, 3, 4].map((gx) => (
                    <text
                      key={`tx-${gx}`}
                      x={mapParabolaX(gx)}
                      y={mapParabolaY(0) + 14}
                      textAnchor="middle"
                      fill="#64748B"
                      className="text-[9px] font-mono font-semibold"
                    >
                      {gx}
                    </text>
                  ))}

                  {/* Original Curve (dashed slate) */}
                  <path
                    d={origSegments.join(" ")}
                    fill="none"
                    stroke="#94A3B8"
                    strokeWidth="2.5"
                    strokeDasharray="5 4"
                  />

                  {/* Shifted Curve (vibrant teal) */}
                  <path
                    d={shiftedSegments.join(" ")}
                    fill="none"
                    stroke="#00A890"
                    strokeWidth="3.2"
                  />

                  {/* Original Vertex (0, -1) */}
                  <circle
                    cx={mapParabolaX(0)}
                    cy={mapParabolaY(-1)}
                    r="4"
                    fill="#64748B"
                  />
                  {/* Shifted Vertex (2, -1) */}
                  <circle
                    cx={mapParabolaX(2)}
                    cy={mapParabolaY(-1)}
                    r="5"
                    fill="#0F172A"
                    stroke="#00D2B4"
                    strokeWidth="2"
                  />

                  {/* Shift Vector Arrow */}
                  <line
                    x1={mapParabolaX(0) + 4}
                    y1={mapParabolaY(-1)}
                    x2={mapParabolaX(2) - 4}
                    y2={mapParabolaY(-1)}
                    stroke="#0F172A"
                    strokeWidth="2.2"
                  />
                  <polygon
                    points={`${mapParabolaX(2) - 4},${mapParabolaY(-1) - 3.5} ${mapParabolaX(
                      2,
                    ) + 2},${mapParabolaY(-1)} ${mapParabolaX(2) - 4},${mapParabolaY(-1) + 3.5}`}
                    fill="#0F172A"
                  />

                  {/* Shift Callout Badge */}
                  <rect x="135" y="214" width="115" height="18" rx="5" fill="#0F172A" />
                  <text
                    x="192"
                    y="226"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    className="text-[9px] font-mono font-bold"
                  >
                    SHIFT +2 UNITS RIGHT
                  </text>

                  {/* Legend Labels */}
                  <text x="20" y="32" fill="#94A3B8" className="text-xs font-mono font-bold">
                    f(x) = x² &minus; 1
                  </text>
                  <text x="180" y="32" fill="#00A890" className="text-xs font-mono font-black">
                    f(x &minus; 2) = x² &minus; 4x + 3
                  </text>
                </svg>
              );
            })()}
          </div>

          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs font-mono text-xs sm:text-sm space-y-1">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#E6FAF7] text-[#00A890] text-[10px] font-bold uppercase">
              Geometric Translation Rule
            </span>
            <div className="text-[#0F172A] font-bold">
              Replacing x with (x &minus; 2) shifts the entire parabola 2 units to the right.
            </div>
            <div className="text-slate-500 text-xs">
              Vertex moves from (0, &minus;1) &rarr; (2, &minus;1).
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* PART (iv): QUARTIC TRANSFORMATION f(x² + 3) = x⁴ + 6x² + 8     */}
      {/* ============================================================== */}
      {part === "iv" && (
        <div className="space-y-6">
          <div className="rounded-2xl border-2 border-slate-200 bg-slate-50/70 p-4 sm:p-5 flex flex-col items-center justify-center">
            {(() => {
              // Original curve
              const origSegments: string[] = [];
              for (let x = -3.2; x <= 3.25; x += 0.1) {
                origSegments.push(
                  `${x === -3.2 ? "M" : "L"} ${mapParabolaX(x).toFixed(1)} ${mapParabolaY(
                    x * x - 1,
                  ).toFixed(1)}`,
                );
              }

              // Quartic curve y = x^4 + 6x^2 + 8
              // Scale to fit: min at (0, 8), rises steeply
              const quarticSegments: string[] = [];
              for (let x = -1.2; x <= 1.25; x += 0.05) {
                const y = Math.pow(x, 4) + 6 * x * x + 8;
                quarticSegments.push(
                  `${x === -1.2 ? "M" : "L"} ${mapParabolaX(x).toFixed(1)} ${mapParabolaY(
                    Math.min(11, y),
                  ).toFixed(1)}`,
                );
              }

              return (
                <svg data-simulation-preview
                  className="w-full max-w-[420px] h-60 drop-shadow-xs transition-all duration-300"
                  viewBox="0 0 320 250"
                >
                  <line
                    x1="15"
                    y1={mapParabolaY(0)}
                    x2="305"
                    y2={mapParabolaY(0)}
                    stroke="#0F172A"
                    strokeWidth="1.8"
                  />
                  <line
                    x1={mapParabolaX(0)}
                    y1="15"
                    x2={mapParabolaX(0)}
                    y2={235}
                    stroke="#0F172A"
                    strokeWidth="1.8"
                  />

                  {/* Curves */}
                  <path
                    d={origSegments.join(" ")}
                    fill="none"
                    stroke="#94A3B8"
                    strokeWidth="2.5"
                    strokeDasharray="5 4"
                  />
                  <path
                    d={quarticSegments.join(" ")}
                    fill="none"
                    stroke="#00A890"
                    strokeWidth="3.2"
                  />

                  {/* Minimum Point (0, 8) */}
                  <circle
                    cx={mapParabolaX(0)}
                    cy={mapParabolaY(8)}
                    r="5"
                    fill="#0F172A"
                    stroke="#00D2B4"
                    strokeWidth="2.5"
                  />
                  <rect x="170" y={mapParabolaY(8) - 10} width="70" height="18" rx="5" fill="#0F172A" />
                  <text
                    x="205"
                    y={mapParabolaY(8) + 2}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    className="text-[10px] font-mono font-bold"
                  >
                    Min (0, 8)
                  </text>

                  <text x="20" y="32" fill="#94A3B8" className="text-xs font-mono font-bold">
                    f(x) = x² &minus; 1
                  </text>
                  <text x="175" y="32" fill="#00A890" className="text-xs font-mono font-black">
                    f(x² + 3) = x⁴ + 6x² + 8
                  </text>
                </svg>
              );
            })()}
          </div>

          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs font-mono text-xs sm:text-sm space-y-1">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#E6FAF7] text-[#00A890] text-[10px] font-bold uppercase">
              Transformation Property
            </span>
            <div className="text-[#0F172A] font-bold">
              Because x⁴ &ge; 0 and x² &ge; 0, the minimum value is always at x = 0 (y = 8).
            </div>
            <div className="text-slate-500 text-xs">
              The curve stays entirely positive and never crosses the x-axis.
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* PART (v): ROOT DOMAIN RESTRICTION f(-3) IS NOT REAL           */}
      {/* ============================================================== */}
      {part === "v" && (
        <div className="space-y-6">
          <div className="rounded-2xl border-2 border-slate-200 bg-slate-50/70 p-4 sm:p-5 flex flex-col items-center justify-center">
            {(() => {
              // Valid curve path starting at x = -1.5
              const rootSegments: string[] = [];
              for (let x = -1.5; x <= 4.0; x += 0.05) {
                const y = Math.sqrt(2 * x + 3);
                rootSegments.push(
                  `${x === -1.5 ? "M" : "L"} ${mapRootX(x).toFixed(1)} ${mapRootY(y).toFixed(
                    1,
                  )}`,
                );
              }

              const boundX = mapRootX(-1.5);
              const testX = mapRootX(-3);

              return (
                <svg data-simulation-preview
                  className="w-full max-w-[420px] h-60 drop-shadow-xs transition-all duration-300"
                  viewBox="0 0 320 250"
                >
                  {/* Shaded Forbidden Zone (x < -1.5) */}
                  <rect
                    x="20"
                    y="20"
                    width={boundX - 20}
                    height="200"
                    fill="#EF4444"
                    fillOpacity="0.08"
                  />
                  <line
                    x1={boundX}
                    y1="20"
                    x2={boundX}
                    y2="220"
                    stroke="#EF4444"
                    strokeWidth="1.8"
                    strokeDasharray="4 3"
                  />

                  {/* Axes */}
                  <line
                    x1="15"
                    y1={mapRootY(0)}
                    x2="305"
                    y2={mapRootY(0)}
                    stroke="#0F172A"
                    strokeWidth="1.8"
                  />
                  <line
                    x1={mapRootX(0)}
                    y1="15"
                    x2={mapRootX(0)}
                    y2="225"
                    stroke="#0F172A"
                    strokeWidth="1.8"
                  />

                  {/* Ticks */}
                  {[-3, -2, -1, 1, 2, 3].map((gx) => (
                    <text
                      key={`rx-${gx}`}
                      x={mapRootX(gx)}
                      y={mapRootY(0) + 14}
                      textAnchor="middle"
                      fill="#64748B"
                      className="text-[9px] font-mono font-semibold"
                    >
                      {gx}
                    </text>
                  ))}

                  {/* Root Curve */}
                  <path
                    d={rootSegments.join(" ")}
                    fill="none"
                    stroke="#00A890"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />

                  {/* Starting Endpoint (-1.5, 0) */}
                  <circle cx={boundX} cy={mapRootY(0)} r="4.5" fill="#00A890" />
                  <text
                    x={boundX}
                    y={mapRootY(0) - 8}
                    textAnchor="middle"
                    fill="#00A890"
                    className="text-[10px] font-mono font-bold"
                  >
                    Start: (&minus;1.5, 0)
                  </text>

                  {/* Forbidden Point at x = -3 */}
                  <circle cx={testX} cy={mapRootY(0)} r="6" fill="#EF4444" fillOpacity="0.3" />
                  <text
                    x={testX}
                    y={mapRootY(0) + 3}
                    textAnchor="middle"
                    fill="#DC2626"
                    className="text-sm font-black"
                  >
                    &times;
                  </text>

                  {/* Warning Callout Box */}
                  <rect x="25" y="45" width="130" height="42" rx="6" fill="#FEF2F2" stroke="#FCA5A5" />
                  <text x="32" y="62" fill="#DC2626" className="text-[10px] font-mono font-bold">
                    x = &minus;3 is OUTSIDE
                  </text>
                  <text x="32" y="78" fill="#DC2626" className="text-[9px] font-mono">
                    2(&minus;3)+3 = &minus;3 &lt; 0
                  </text>

                  {/* Curve Label */}
                  <text x="180" y="42" fill="#00A890" className="text-xs font-mono font-extrabold">
                    y = &radic;(2x + 3)
                  </text>
                  <text x="180" y="58" fill="#64748B" className="text-[10px] font-mono font-bold">
                    Domain: x &ge; &minus;1.5
                  </text>
                </svg>
              );
            })()}
          </div>

          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-amber-950 font-mono text-xs sm:text-sm space-y-1">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-200/60 text-amber-900 text-[10px] font-bold uppercase">
              Why f(&minus;3) is Not Real
            </span>
            <div className="font-bold">
              f(&minus;3) = &radic;(2(&minus;3) + 3) = &radic;(&minus;3) &notin; &reals;.
            </div>
            <div className="text-amber-800 text-xs">
              Square roots of negative numbers are imaginary. On the real Cartesian plane, the graph only exists for x &ge; &minus;1.5.
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* PART (vi): SQUARE ROOT INTERCEPT f(0) = √3 ≈ 1.732             */}
      {/* ============================================================== */}
      {part === "vi" && (
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-bold text-[#0F172A]">
                1. Select Input Value <span className="font-mono text-[#00A890]">x</span>:
              </span>
              <span className="font-mono text-xs font-extrabold text-[#00A890] bg-[#E6FAF7] border border-[#00D2B4]/40 px-2.5 py-1 rounded-lg">
                x = {interactiveX} &rarr; f({interactiveX}) ={" "}
                {Math.sqrt(2 * interactiveX + 3).toFixed(2)}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {rootPresets.map((val) => {
                const isSelected = interactiveX === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => handleSelectX(val)}
                    className={`h-11 w-13 sm:h-12 sm:w-14 rounded-xl font-mono border-2 transition-all cursor-pointer flex flex-col items-center justify-center ${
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
                      x =
                    </span>
                    <span
                      className={`text-base font-extrabold ${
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

          <div className="rounded-2xl border-2 border-slate-200 bg-slate-50/70 p-4 sm:p-5 flex flex-col items-center justify-center">
            {(() => {
              const currentY = Math.sqrt(2 * interactiveX + 3);
              const ptX = mapRootX(interactiveX);
              const ptY = mapRootY(currentY);

              const rootSegments: string[] = [];
              for (let x = -1.5; x <= 4.0; x += 0.05) {
                rootSegments.push(
                  `${x === -1.5 ? "M" : "L"} ${mapRootX(x).toFixed(1)} ${mapRootY(
                    Math.sqrt(2 * x + 3),
                  ).toFixed(1)}`,
                );
              }

              return (
                <svg data-simulation-preview
                  className="w-full max-w-[420px] h-60 drop-shadow-xs transition-all duration-300"
                  viewBox="0 0 320 250"
                >
                  <line
                    x1="15"
                    y1={mapRootY(0)}
                    x2="305"
                    y2={mapRootY(0)}
                    stroke="#0F172A"
                    strokeWidth="1.8"
                  />
                  <line
                    x1={mapRootX(0)}
                    y1="15"
                    x2={mapRootX(0)}
                    y2="225"
                    stroke="#0F172A"
                    strokeWidth="1.8"
                  />

                  {/* Curve */}
                  <path
                    d={rootSegments.join(" ")}
                    fill="none"
                    stroke="#00A890"
                    strokeWidth="3.2"
                  />

                  {/* Dashed Projections */}
                  <line
                    x1={ptX}
                    y1={ptY}
                    x2={ptX}
                    y2={mapRootY(0)}
                    stroke="#00D2B4"
                    strokeWidth="1.8"
                    strokeDasharray="4 3"
                  />
                  <line
                    x1={ptX}
                    y1={ptY}
                    x2={mapRootX(0)}
                    y2={ptY}
                    stroke="#00D2B4"
                    strokeWidth="1.8"
                    strokeDasharray="4 3"
                  />

                  {/* Point */}
                  <circle cx={ptX} cy={ptY} r="8" fill="#00D2B4" fillOpacity="0.25" />
                  <circle cx={ptX} cy={ptY} r="4.5" fill="#0F172A" stroke="#00D2B4" strokeWidth="2" />

                  {/* Coordinate Label */}
                  <g transform={`translate(${ptX + 8}, ${ptY - 22})`}>
                    <rect width="84" height="20" rx="5" fill="#0F172A" />
                    <text
                      x="42"
                      y="14"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      className="text-[10px] font-mono font-bold"
                    >
                      ({interactiveX}, {currentY.toFixed(2)})
                    </text>
                  </g>
                </svg>
              );
            })()}
          </div>

          <div className="rounded-2xl border-2 border-slate-300 bg-gradient-to-b from-slate-100 to-slate-200/80 p-4 sm:p-5 text-center shadow-inner relative overflow-hidden">
            <div className="text-[11px] font-mono font-bold tracking-widest text-slate-500 uppercase mb-2">
              ▼ FUNCTION EVALUATION RESULT ▼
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
                    f(0) = &radic;3
                  </span>
                  <div className="text-left font-mono border-l-2 pl-3 border-slate-200">
                    <div className="text-sm font-extrabold text-[#0F172A]">
                      &radic;(2(0) + 3) = &radic;3 &asymp; 1.732
                    </div>
                    <div className="text-xs text-slate-500 font-bold">
                      Y-Intercept on Coordinate Graph
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* PART (vii): SHIFTED ROOT CURVE f(x - 2) = √(2x - 1)            */}
      {/* ============================================================== */}
      {part === "vii" && (
        <div className="space-y-6">
          <div className="rounded-2xl border-2 border-slate-200 bg-slate-50/70 p-4 sm:p-5 flex flex-col items-center justify-center">
            {(() => {
              // Original root curve starting at x = -1.5
              const origSegments: string[] = [];
              for (let x = -1.5; x <= 3.5; x += 0.05) {
                origSegments.push(
                  `${x === -1.5 ? "M" : "L"} ${mapRootX(x).toFixed(1)} ${mapRootY(
                    Math.sqrt(2 * x + 3),
                  ).toFixed(1)}`,
                );
              }

              // Shifted root curve starting at x = 0.5
              const shiftedSegments: string[] = [];
              for (let x = 0.5; x <= 4.5; x += 0.05) {
                shiftedSegments.push(
                  `${x === 0.5 ? "M" : "L"} ${mapRootX(x).toFixed(1)} ${mapRootY(
                    Math.sqrt(2 * x - 1),
                  ).toFixed(1)}`,
                );
              }

              return (
                <svg data-simulation-preview
                  className="w-full max-w-[420px] h-60 drop-shadow-xs transition-all duration-300"
                  viewBox="0 0 320 250"
                >
                  <line
                    x1="15"
                    y1={mapRootY(0)}
                    x2="305"
                    y2={mapRootY(0)}
                    stroke="#0F172A"
                    strokeWidth="1.8"
                  />
                  <line
                    x1={mapRootX(0)}
                    y1="15"
                    x2={mapRootX(0)}
                    y2="225"
                    stroke="#0F172A"
                    strokeWidth="1.8"
                  />

                  {/* Curves */}
                  <path
                    d={origSegments.join(" ")}
                    fill="none"
                    stroke="#94A3B8"
                    strokeWidth="2.5"
                    strokeDasharray="5 4"
                  />
                  <path
                    d={shiftedSegments.join(" ")}
                    fill="none"
                    stroke="#00A890"
                    strokeWidth="3.2"
                  />

                  {/* Endpoints */}
                  <circle cx={mapRootX(-1.5)} cy={mapRootY(0)} r="4" fill="#64748B" />
                  <circle
                    cx={mapRootX(0.5)}
                    cy={mapRootY(0)}
                    r="5"
                    fill="#0F172A"
                    stroke="#00D2B4"
                    strokeWidth="2"
                  />

                  {/* Shift arrow */}
                  <line
                    x1={mapRootX(-1.5) + 4}
                    y1={mapRootY(0) - 8}
                    x2={mapRootX(0.5) - 4}
                    y2={mapRootY(0) - 8}
                    stroke="#0F172A"
                    strokeWidth="2"
                  />
                  <polygon
                    points={`${mapRootX(0.5) - 4},${mapRootY(0) - 11} ${mapRootX(0.5) + 2},${
                      mapRootY(0) - 8
                    } ${mapRootX(0.5) - 4},${mapRootY(0) - 5}`}
                    fill="#0F172A"
                  />

                  <text x="20" y="32" fill="#94A3B8" className="text-xs font-mono font-bold">
                    f(x) = &radic;(2x + 3) [x &ge; &minus;1.5]
                  </text>
                  <text x="160" y="32" fill="#00A890" className="text-xs font-mono font-black">
                    f(x &minus; 2) = &radic;(2x &minus; 1) [x &ge; 0.5]
                  </text>
                </svg>
              );
            })()}
          </div>

          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs font-mono text-xs sm:text-sm space-y-1">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#E6FAF7] text-[#00A890] text-[10px] font-bold uppercase">
              Shift Rule on Square Root
            </span>
            <div className="text-[#0F172A] font-bold">
              Domain boundary moves from x = &minus;1.5 &rarr; x = 0.5 (+2 units right).
            </div>
            <div className="text-slate-500 text-xs">
              f(x &minus; 2) = &radic;(2(x &minus; 2) + 3) = &radic;(2x &minus; 1).
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* PART (viii): EVEN ROOT CURVE f(x² + 3) = √(2x² + 9)            */}
      {/* ============================================================== */}
      {part === "viii" && (
        <div className="space-y-6">
          <div className="rounded-2xl border-2 border-slate-200 bg-slate-50/70 p-4 sm:p-5 flex flex-col items-center justify-center">
            {(() => {
              // Symmetric curve y = sqrt(2x^2 + 9)
              const symmSegments: string[] = [];
              for (let x = -3.2; x <= 3.25; x += 0.05) {
                const y = Math.sqrt(2 * x * x + 9);
                symmSegments.push(
                  `${x === -3.2 ? "M" : "L"} ${mapRootX(x).toFixed(1)} ${mapRootY(y).toFixed(
                    1,
                  )}`,
                );
              }

              return (
                <svg data-simulation-preview
                  className="w-full max-w-[420px] h-60 drop-shadow-xs transition-all duration-300"
                  viewBox="0 0 320 250"
                >
                  <line
                    x1="15"
                    y1={mapRootY(0)}
                    x2="305"
                    y2={mapRootY(0)}
                    stroke="#0F172A"
                    strokeWidth="1.8"
                  />
                  <line
                    x1={mapRootX(0)}
                    y1="15"
                    x2={mapRootX(0)}
                    y2="225"
                    stroke="#0F172A"
                    strokeWidth="1.8"
                  />

                  {/* Ticks */}
                  {[-3, -2, -1, 1, 2, 3].map((gx) => (
                    <text
                      key={`sx-${gx}`}
                      x={mapRootX(gx)}
                      y={mapRootY(0) + 14}
                      textAnchor="middle"
                      fill="#64748B"
                      className="text-[9px] font-mono font-semibold"
                    >
                      {gx}
                    </text>
                  ))}

                  {/* Symmetric Curve */}
                  <path
                    d={symmSegments.join(" ")}
                    fill="none"
                    stroke="#00A890"
                    strokeWidth="3.2"
                  />

                  {/* Minimum at (0, 3) */}
                  <circle
                    cx={mapRootX(0)}
                    cy={mapRootY(3)}
                    r="5"
                    fill="#0F172A"
                    stroke="#00D2B4"
                    strokeWidth="2.5"
                  />
                  <rect
                    x={mapRootX(0) + 8}
                    y={mapRootY(3) - 10}
                    width="74"
                    height="18"
                    rx="5"
                    fill="#0F172A"
                  />
                  <text
                    x={mapRootX(0) + 45}
                    y={mapRootY(3) + 2}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    className="text-[10px] font-mono font-bold"
                  >
                    Min (0, 3)
                  </text>

                  <text x="20" y="32" fill="#00A890" className="text-xs font-mono font-black">
                    f(x² + 3) = &radic;(2x² + 9)
                  </text>
                  <text x="20" y="48" fill="#64748B" className="text-[10px] font-mono font-bold">
                    Domain: All Real Numbers (&reals;)
                  </text>
                </svg>
              );
            })()}
          </div>

          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs font-mono text-xs sm:text-sm space-y-1">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#E6FAF7] text-[#00A890] text-[10px] font-bold uppercase">
              Global Domain Property
            </span>
            <div className="text-[#0F172A] font-bold">
              Because 2x² + 9 &ge; 9 &gt; 0 for all real x, this function has no restricted values.
            </div>
            <div className="text-slate-500 text-xs">
              Symmetric across the y-axis with a minimum value at (0, 3).
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
