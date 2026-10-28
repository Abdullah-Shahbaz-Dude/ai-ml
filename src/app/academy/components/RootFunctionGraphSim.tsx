"use client";

import { useState, useEffect } from "react";

export type RootMode = "square-root" | "cube-root";

type Props = {
  initialMode?: RootMode;
  initialPreset?: string;
  allowSwitching?: boolean;
};

type RootPreset = {
  id: string;
  label: string;
  mode: RootMode;
  formula: string;
  domainText: string;
  rangeText: string;
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  // Starting point (vertex or inflection)
  anchorPoint: { x: number; y: number; label: string };
  f: (x: number) => number | null;
  tablePoints: Array<{ x: number; yText: string }>;
  explanationNote: string;
};

const ROOT_PRESETS: RootPreset[] = [
  // 1. Square Root Presets (Section 2.3 & Ex 2.2 Q3 i-iv)
  {
    id: "ex10",
    label: "Ex 10: y = 2√x + 1",
    mode: "square-root",
    formula: "y = 2\\sqrt{x} + 1",
    domainText: "x \\ge 0 \\quad [0, \\infty)",
    rangeText: "y \\ge 1 \\quad [1, \\infty)",
    xMin: -3,
    xMax: 10,
    yMin: -1,
    yMax: 8,
    anchorPoint: { x: 0, y: 1, label: "Starting Point (0, 1)" },
    f: (x) => (x < 0 ? null : 2 * Math.sqrt(x) + 1),
    tablePoints: [
      { x: 0, yText: "1" },
      { x: 1, yText: "3" },
      { x: 4, yText: "5" },
      { x: 9, yText: "7" },
    ],
    explanationNote:
      "For x < 0, the square root produces non-real complex numbers. Hence the graph only exists for x ≥ 0, beginning at (0, 1).",
  },
  {
    id: "q3-i",
    label: "Q3(i): y = √(3x)",
    mode: "square-root",
    formula: "y = \\sqrt{3x}",
    domainText: "x \\ge 0",
    rangeText: "y \\ge 0",
    xMin: -2,
    xMax: 8,
    yMin: -1,
    yMax: 6,
    anchorPoint: { x: 0, y: 0, label: "Origin (0, 0)" },
    f: (x) => (x < 0 ? null : Math.sqrt(3 * x)),
    tablePoints: [
      { x: 0, yText: "0" },
      { x: 1, yText: "1.73" },
      { x: 3, yText: "3" },
      { x: 6, yText: "4.24" },
    ],
    explanationNote:
      "3x ≥ 0 implies x ≥ 0. The curve starts at the origin (0, 0) and curves upwards with positive slope.",
  },
  {
    id: "q3-ii",
    label: "Q3(ii): y = √x + 5",
    mode: "square-root",
    formula: "y = \\sqrt{x} + 5",
    domainText: "x \\ge 0",
    rangeText: "y \\ge 5",
    xMin: -2,
    xMax: 8,
    yMin: 0,
    yMax: 9,
    anchorPoint: { x: 0, y: 5, label: "Vertex (0, 5)" },
    f: (x) => (x < 0 ? null : Math.sqrt(x) + 5),
    tablePoints: [
      { x: 0, yText: "5" },
      { x: 1, yText: "6" },
      { x: 4, yText: "7" },
      { x: 9, yText: "8" },
    ],
    explanationNote:
      "A vertical shift of 5 units upwards. The domain is x ≥ 0, and the minimum value of y is 5.",
  },
  {
    id: "q3-iii",
    label: "Q3(iii): y = -½√x",
    mode: "square-root",
    formula: "y = -\\frac{1}{2}\\sqrt{x}",
    domainText: "x \\ge 0",
    rangeText: "y \\le 0",
    xMin: -2,
    xMax: 8,
    yMin: -3,
    yMax: 2,
    anchorPoint: { x: 0, y: 0, label: "Vertex (0, 0)" },
    f: (x) => (x < 0 ? null : -0.5 * Math.sqrt(x)),
    tablePoints: [
      { x: 0, yText: "0" },
      { x: 1, yText: "-0.5" },
      { x: 4, yText: "-1.0" },
      { x: 9, yText: "-1.5" },
    ],
    explanationNote:
      "The negative coefficient reflects the curve across the x-axis into Quadrant IV. Range is y ≤ 0.",
  },
  {
    id: "q3-iv",
    label: "Q3(iv): y = -√(x+1) + 2",
    mode: "square-root",
    formula: "y = -\\sqrt{x+1} + 2",
    domainText: "x \\ge -1",
    rangeText: "y \\le 2",
    xMin: -3,
    xMax: 7,
    yMin: -3,
    yMax: 4,
    anchorPoint: { x: -1, y: 2, label: "Starting Point (-1, 2)" },
    f: (x) => (x < -1 ? null : -Math.sqrt(x + 1) + 2),
    tablePoints: [
      { x: -1, yText: "2" },
      { x: 0, yText: "1" },
      { x: 3, yText: "0" },
      { x: 8, yText: "-1" },
    ],
    explanationNote:
      "Horizontal shift 1 unit left (x ≥ -1), reflected downwards, shifted 2 units up. Intersects the x-axis at (3, 0).",
  },

  // 2. Cube Root Presets (Section 2.4 & Ex 2.2 Q3 v-vii)
  {
    id: "ex11",
    label: "Ex 11: y = ∛x - 1",
    mode: "cube-root",
    formula: "y = \\sqrt[3]{x} - 1",
    domainText: "x \\in \\mathbb{R} \\quad (-\\infty, \\infty)",
    rangeText: "y \\in \\mathbb{R} \\quad (-\\infty, \\infty)",
    xMin: -6,
    xMax: 6,
    yMin: -4,
    yMax: 3,
    anchorPoint: { x: 0, y: -1, label: "Inflection (0, -1)" },
    f: (x) => Math.cbrt(x) - 1,
    tablePoints: [
      { x: -5, yText: "-2.71" },
      { x: -1, yText: "-2" },
      { x: 0, yText: "-1" },
      { x: 1, yText: "0" },
      { x: 8, yText: "1" },
    ],
    explanationNote:
      "Unlike square roots, cube roots accept negative inputs! For example, ∛(-1) = -1. The curve is continuous across all real numbers.",
  },
  {
    id: "q3-v",
    label: "Q3(v): y = ∛(2x+1)",
    mode: "cube-root",
    formula: "y = \\sqrt[3]{2x+1}",
    domainText: "x \\in \\mathbb{R}",
    rangeText: "y \\in \\mathbb{R}",
    xMin: -5,
    xMax: 5,
    yMin: -3,
    yMax: 3,
    anchorPoint: { x: -0.5, y: 0, label: "Inflection (-0.5, 0)" },
    f: (x) => Math.cbrt(2 * x + 1),
    tablePoints: [
      { x: -4.5, yText: "-2" },
      { x: -1, yText: "-1" },
      { x: -0.5, yText: "0" },
      { x: 0, yText: "1" },
      { x: 3.5, yText: "2" },
    ],
    explanationNote:
      "Inflection occurs at 2x + 1 = 0 ➔ x = -0.5. At this point the curve changes curvature from concave to convex.",
  },
  {
    id: "q3-vi",
    label: "Q3(vi): y = 2∛x - 3",
    mode: "cube-root",
    formula: "y = 2\\sqrt[3]{x} - 3",
    domainText: "x \\in \\mathbb{R}",
    rangeText: "y \\in \\mathbb{R}",
    xMin: -6,
    xMax: 6,
    yMin: -8,
    yMax: 3,
    anchorPoint: { x: 0, y: -3, label: "Inflection (0, -3)" },
    f: (x) => 2 * Math.cbrt(x) - 3,
    tablePoints: [
      { x: -8, yText: "-7" },
      { x: -1, yText: "-5" },
      { x: 0, yText: "-3" },
      { x: 1, yText: "-1" },
      { x: 8, yText: "1" },
    ],
    explanationNote:
      "Vertically stretched by a factor of 2, shifted down by 3. Intersects the y-axis at (0, -3).",
  },
  {
    id: "q3-vii",
    label: "Q3(vii): y = ∛(x²+x-2)",
    mode: "cube-root",
    formula: "y = \\sqrt[3]{x^2+x-2}",
    domainText: "x \\in \\mathbb{R} \\quad (-\\infty, \\infty)",
    rangeText: "y \\in \\mathbb{R} \\quad (-\\infty, \\infty)",
    xMin: -5,
    xMax: 4,
    yMin: -3,
    yMax: 3,
    anchorPoint: { x: 1, y: 0, label: "Root (1, 0)" },
    f: (x) => Math.cbrt(x * x + x - 2),
    tablePoints: [
      { x: -3, yText: "1.59" },
      { x: -2, yText: "0" },
      { x: 0, yText: "-1.26" },
      { x: 1, yText: "0" },
      { x: 2, yText: "1.59" },
    ],
    explanationNote:
      "The radicand factors as (x + 2)(x - 1). Because cube roots accept any real value, the domain is all real numbers. Roots occur at x = -2 and x = 1.",
  },
];

export default function RootFunctionGraphSim({
  initialMode = "square-root",
  initialPreset,
  allowSwitching = true,
}: Props) {
  const defaultPreset =
    ROOT_PRESETS.find((p) => p.id === initialPreset) ??
    ROOT_PRESETS.find((p) => p.mode === initialMode) ??
    ROOT_PRESETS[0];

  const [activePreset, setActivePreset] = useState<RootPreset>(defaultPreset);
  const [interactiveX, setInteractiveX] = useState<number>(() =>
    activePreset.mode === "square-root" ? 4 : 1,
  );

  useEffect(() => {
    const match =
      ROOT_PRESETS.find((p) => p.id === initialPreset) ??
      ROOT_PRESETS.find((p) => p.mode === initialMode);
    if (match) {
      setActivePreset(match);
      setInteractiveX(match.mode === "square-root" ? 4 : 1);
    }
  }, [initialPreset, initialMode]);

  // SVG coordinate dimensions
  const svgW = 600;
  const svgH = 360;
  const pad = 44;

  const minX = activePreset.xMin;
  const maxX = activePreset.xMax;
  const minY = activePreset.yMin;
  const maxY = activePreset.yMax;

  const toSvgX = (x: number) => pad + ((x - minX) / (maxX - minX)) * (svgW - 2 * pad);
  const toSvgY = (y: number) => svgH - pad - ((y - minY) / (maxY - minY)) * (svgH - 2 * pad);

  // Generate curve coordinates
  const steps = 140;
  const curvePoints: string[] = [];

  for (let i = 0; i <= steps; i++) {
    const x = minX + (i / steps) * (maxX - minX);
    const y = activePreset.f(x);
    if (y !== null && Number.isFinite(y) && y >= minY - 2 && y <= maxY + 2) {
      curvePoints.push(`${toSvgX(x)},${toSvgY(y)}`);
    }
  }

  // Ticks
  const xTicks: number[] = [];
  const xSpan = maxX - minX;
  const xStep = xSpan > 10 ? 2 : 1;
  for (let x = Math.ceil(minX); x <= Math.floor(maxX); x += xStep) {
    xTicks.push(x);
  }

  const yTicks: number[] = [];
  const ySpan = maxY - minY;
  const yStep = ySpan > 8 ? 2 : 1;
  for (let y = Math.ceil(minY); y <= Math.floor(maxY); y += yStep) {
    yTicks.push(y);
  }

  // Current interactive point
  const currentY = activePreset.f(interactiveX);
  const isValidInput = currentY !== null;

  return (
    <div className="my-8 not-prose w-full max-w-3xl mx-auto rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-50 text-[#00A890]">
              <span className="material-symbols-outlined text-[16px]">
                {activePreset.mode === "square-root" ? "square_foot" : "stacked_line_chart"}
              </span>
            </span>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#00A890]">
              {activePreset.mode === "square-root"
                ? "Section 2.3 • Square Root Curve"
                : "Section 2.4 • Cube Root Curve"}
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] mt-1">
            {activePreset.label}
          </h3>
        </div>

        {/* Preset Tabs */}
        {allowSwitching && (
          <div className="flex flex-wrap items-center gap-1.5 bg-slate-100/90 p-1 rounded-xl border border-slate-200 text-xs font-semibold">
            {ROOT_PRESETS.map((p) => {
              const active = p.id === activePreset.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setActivePreset(p);
                    setInteractiveX(p.mode === "square-root" ? 4 : 1);
                  }}
                  className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                    active
                      ? "bg-[#0F172A] text-white shadow-xs font-bold"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {p.label.split(":")[0]}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Domain & Range Badges */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 p-3 flex items-center justify-between">
          <span className="text-xs font-bold text-blue-900">Domain (Inputs x):</span>
          <code className="text-xs font-mono font-bold text-blue-800">
            {activePreset.domainText}
          </code>
        </div>
        <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-3 flex items-center justify-between">
          <span className="text-xs font-bold text-emerald-900">Range (Outputs y):</span>
          <code className="text-xs font-mono font-bold text-emerald-800">
            {activePreset.rangeText}
          </code>
        </div>
      </div>

      {/* Interactive SVG Display */}
      <div className="relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 p-2">
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="w-full h-auto select-none overflow-visible"
        >
          {/* Forbidden Zone Shading for Square Root (x < anchorPoint.x) */}
          {activePreset.mode === "square-root" && (
            <g opacity="0.25">
              <rect
                x={pad}
                y={pad}
                width={Math.max(0, toSvgX(activePreset.anchorPoint.x) - pad)}
                height={svgH - 2 * pad}
                fill="#EF4444"
              />
              <text
                x={(pad + toSvgX(activePreset.anchorPoint.x)) / 2}
                y={svgH / 2}
                fill="#F87171"
                fontSize="10"
                fontFamily="monospace"
                fontWeight="bold"
                textAnchor="middle"
              >
                NON-REAL (x &lt; {activePreset.anchorPoint.x})
              </text>
            </g>
          )}

          {/* Grid lines */}
          <g opacity="0.12" stroke="#FFFFFF" strokeWidth="0.8">
            {xTicks.map((x) => (
              <line key={`gx-${x}`} x1={toSvgX(x)} y1={pad} x2={toSvgX(x)} y2={svgH - pad} />
            ))}
            {yTicks.map((y) => (
              <line key={`gy-${y}`} x1={pad} y1={toSvgY(y)} x2={svgW - pad} y2={toSvgY(y)} />
            ))}
          </g>

          {/* Axes */}
          <g stroke="#94A3B8" strokeWidth="1.5">
            {/* X-axis */}
            {minY <= 0 && maxY >= 0 && (
              <line x1={pad - 8} y1={toSvgY(0)} x2={svgW - pad + 12} y2={toSvgY(0)} />
            )}
            {/* Y-axis */}
            {minX <= 0 && maxX >= 0 && (
              <line x1={toSvgX(0)} y1={svgH - pad + 8} x2={toSvgX(0)} y2={pad - 12} />
            )}
          </g>

          {/* Tick numbers */}
          <g fill="#94A3B8" fontSize="9" fontFamily="monospace">
            {xTicks.map((x) => (
              <text key={`tx-${x}`} x={toSvgX(x)} y={toSvgY(0) + 13} textAnchor="middle">
                {x}
              </text>
            ))}
            {yTicks
              .filter((y) => y !== 0)
              .map((y) => (
                <text key={`ty-${y}`} x={toSvgX(0) - 7} y={toSvgY(y) + 3} textAnchor="end">
                  {y}
                </text>
              ))}
          </g>

          {/* Main Curve */}
          <polyline
            fill="none"
            stroke={activePreset.mode === "square-root" ? "#00D2B4" : "#38BDF8"}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={curvePoints.join(" ")}
          />

          {/* Anchor Point (Vertex or Inflection) */}
          <g className="cursor-pointer">
            <circle
              cx={toSvgX(activePreset.anchorPoint.x)}
              cy={toSvgY(activePreset.anchorPoint.y)}
              r="8"
              fill="#F59E0B"
              opacity="0.3"
            />
            <circle
              cx={toSvgX(activePreset.anchorPoint.x)}
              cy={toSvgY(activePreset.anchorPoint.y)}
              r="4.5"
              fill="#F59E0B"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <rect
              x={toSvgX(activePreset.anchorPoint.x) + 8}
              y={toSvgY(activePreset.anchorPoint.y) - 20}
              width={activePreset.anchorPoint.label.length * 6.5 + 14}
              height="18"
              rx="5"
              fill="#0F172A"
              stroke="#F59E0B"
              strokeWidth="1"
            />
            <text
              x={toSvgX(activePreset.anchorPoint.x) + 15}
              y={toSvgY(activePreset.anchorPoint.y) - 8}
              fill="#F59E0B"
              fontSize="9.5"
              fontFamily="monospace"
              fontWeight="bold"
            >
              {activePreset.anchorPoint.label}
            </text>
          </g>

          {/* Interactive Probe Point */}
          {isValidInput && (
            <g>
              <circle
                cx={toSvgX(interactiveX)}
                cy={toSvgY(currentY!)}
                r="7"
                fill="#EC4899"
                stroke="#FFFFFF"
                strokeWidth="2"
              />
              <line
                x1={toSvgX(interactiveX)}
                y1={toSvgY(0)}
                x2={toSvgX(interactiveX)}
                y2={toSvgY(currentY!)}
                stroke="#EC4899"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
              <line
                x1={toSvgX(0)}
                y1={toSvgY(currentY!)}
                x2={toSvgX(interactiveX)}
                y2={toSvgY(currentY!)}
                stroke="#EC4899"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
            </g>
          )}
        </svg>
      </div>

      {/* Interactive Coordinate Slider */}
      <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-700">
            Probe Input Value (x):
          </span>
          <span className="font-mono font-bold text-sm text-[#00A890]">
            x = {interactiveX.toFixed(1)}
          </span>
        </div>
        <input
          type="range"
          min={activePreset.xMin}
          max={activePreset.xMax}
          step="0.5"
          value={interactiveX}
          onChange={(e) => setInteractiveX(parseFloat(e.target.value))}
          className="w-full accent-[#00A890] cursor-pointer"
        />

        <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 text-xs">
          <span className="font-medium text-slate-600">Calculated Output:</span>
          {isValidInput ? (
            <span className="font-mono font-bold text-slate-900">
              y = {currentY!.toFixed(3)} ➔ ({interactiveX.toFixed(1)}, {currentY!.toFixed(2)})
            </span>
          ) : (
            <span className="font-mono font-bold text-rose-600">
              Undefined (Not a real number in this domain)
            </span>
          )}
        </div>
      </div>

      {/* Explanation Rationale Box */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-xs text-slate-700 leading-relaxed space-y-1">
        <div className="font-bold text-[#0F172A] flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[16px] text-[#00A890]">
            info
          </span>
          <span>Key Geometric Insight:</span>
        </div>
        <p>{activePreset.explanationNote}</p>
      </div>
    </div>
  );
}
