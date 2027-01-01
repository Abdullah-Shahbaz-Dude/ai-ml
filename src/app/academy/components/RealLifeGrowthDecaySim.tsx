"use client";

import SimulationIcon from "./SimulationIcon";
import { useState, useEffect } from "react";

export type ApplicationMode = "stock-growth" | "lake-decay" | "building-tree" | "half-life";

type Props = {
  initialMode?: ApplicationMode;
  allowSwitching?: boolean;
};

export default function RealLifeGrowthDecaySim({
  initialMode = "stock-growth",
  allowSwitching = true,
}: Props) {
  const [mode, setMode] = useState<ApplicationMode>(initialMode);

  useEffect(() => {
    if (initialMode) {
      setMode(initialMode);
    }
  }, [initialMode]);

  // States for sliders
  const [stockYears, setStockYears] = useState<number>(10);
  const [lakeDays, setLakeDays] = useState<number>(4);
  const [raceMonths, setRaceMonths] = useState<number>(10);
  const [halfLifeYears, setHalfLifeYears] = useState<number>(6);

  // 1. Stock Price Growth: P(t) = 5000 * e^(0.05 * t)
  const p0 = 5000;
  const growthRate = 0.05;
  const currentStockPrice = Math.round(p0 * Math.exp(growthRate * stockYears));
  const doublingTime = Math.log(2) / growthRate; // ~13.86 years

  // 2. Pollutant Concentration Decay: C(t) = 100 / sqrt(t + 1)
  const currentPollutant = Math.round((100 / Math.sqrt(lakeDays + 1)) * 100) / 100;
  const targetThresholdDays = 99; // C(99) = 10 ppm

  // 3. Building vs Tree: H(t) = 100 + 20t, T(t) = 50 + 10t + t^2
  const buildingHeight = 100 + 20 * raceMonths;
  const treeHeight = 50 + 10 * raceMonths + raceMonths * raceMonths;

  // 4. Half Life Decay: Q(t) = 200 * (0.5)^(t / 2) (half life = 2 years, Q0 = 200g from Ex 2.2 Q5)
  const q0 = 200;
  const halfLifePeriod = 2;
  const remainingGrams = Math.round(q0 * Math.pow(0.5, halfLifeYears / halfLifePeriod) * 10) / 10;
  const remainingPercent = Math.round((remainingGrams / q0) * 100 * 10) / 10;

  // SVG coordinate dimensions
  const svgW = 600;
  const svgH = 300;
  const pad = 44;

  const toSvgX = (val: number, min: number, max: number) =>
    pad + ((val - min) / (max - min)) * (svgW - 2 * pad);
  const toSvgY = (val: number, min: number, max: number) =>
    svgH - pad - ((val - min) / (max - min)) * (svgH - 2 * pad);

  // Generate curves based on active mode
  let curve1: string[] = [];
  let curve2: string[] = [];
  let activePoints: Array<{ x: number; y: number; label: string; col: string }> = [];

  if (mode === "stock-growth") {
    const maxT = 25;
    const maxP = Math.round(p0 * Math.exp(growthRate * maxT));
    for (let t = 0; t <= maxT; t += 0.5) {
      const p = p0 * Math.exp(growthRate * t);
      curve1.push(`${toSvgX(t, 0, maxT)},${toSvgY(p, 0, maxP)}`);
    }
    activePoints = [
      {
        x: toSvgX(stockYears, 0, maxT),
        y: toSvgY(currentStockPrice, 0, maxP),
        label: `t=${stockYears}y: Rs.${currentStockPrice}`,
        col: "#10B981",
      },
      {
        x: toSvgX(doublingTime, 0, maxT),
        y: toSvgY(10000, 0, maxP),
        label: `Doubling: ~13.9y (Rs.10k)`,
        col: "#F59E0B",
      },
    ];
  } else if (mode === "lake-decay") {
    const maxT = 120;
    const maxC = 100;
    for (let t = 0; t <= maxT; t += 1) {
      const c = 100 / Math.sqrt(t + 1);
      curve1.push(`${toSvgX(t, 0, maxT)},${toSvgY(c, 0, maxC)}`);
    }
    activePoints = [
      {
        x: toSvgX(lakeDays, 0, maxT),
        y: toSvgY(currentPollutant, 0, maxC),
        label: `${lakeDays}d: ${currentPollutant} ppm`,
        col: "#38BDF8",
      },
      {
        x: toSvgX(99, 0, maxT),
        y: toSvgY(10, 0, maxC),
        label: `99d: Safe Threshold (10 ppm)`,
        col: "#10B981",
      },
    ];
  } else if (mode === "building-tree") {
    const maxT = 20;
    const maxH = 650;
    for (let t = 0; t <= maxT; t += 0.5) {
      const hB = 100 + 20 * t;
      const hT = 50 + 10 * t + t * t;
      curve1.push(`${toSvgX(t, 0, maxT)},${toSvgY(hB, 0, maxH)}`);
      curve2.push(`${toSvgX(t, 0, maxT)},${toSvgY(hT, 0, maxH)}`);
    }
    const intersectionT = 5 + 5 * Math.sqrt(3); // ~13.66
    const intersectionH = 100 + 20 * intersectionT; // ~373.2
    activePoints = [
      {
        x: toSvgX(raceMonths, 0, maxT),
        y: toSvgY(buildingHeight, 0, maxH),
        label: `Building: ${buildingHeight}m`,
        col: "#3B82F6",
      },
      {
        x: toSvgX(raceMonths, 0, maxT),
        y: toSvgY(treeHeight, 0, maxH),
        label: `Tree: ${treeHeight}m`,
        col: "#10B981",
      },
      {
        x: toSvgX(intersectionT, 0, maxT),
        y: toSvgY(intersectionH, 0, maxH),
        label: `Intersection (t≈13.66, H≈373.2m)`,
        col: "#F59E0B",
      },
    ];
  } else if (mode === "half-life") {
    const maxT = 10;
    const maxQ = 220;
    for (let t = 0; t <= maxT; t += 0.2) {
      const q = q0 * Math.pow(0.5, t / halfLifePeriod);
      curve1.push(`${toSvgX(t, 0, maxT)},${toSvgY(q, 0, maxQ)}`);
    }
    activePoints = [
      {
        x: toSvgX(halfLifeYears, 0, maxT),
        y: toSvgY(remainingGrams, 0, maxQ),
        label: `t=${halfLifeYears}y: ${remainingGrams}g (${remainingPercent}%)`,
        col: "#F43F5E",
      },
      {
        x: toSvgX(2, 0, maxT),
        y: toSvgY(100, 0, maxQ),
        label: `1st HL (2y): 100g`,
        col: "#F59E0B",
      },
      {
        x: toSvgX(4, 0, maxT),
        y: toSvgY(50, 0, maxQ),
        label: `2nd HL (4y): 50g`,
        col: "#38BDF8",
      },
      {
        x: toSvgX(6, 0, maxT),
        y: toSvgY(25, 0, maxQ),
        label: `3rd HL (6y): 25g (Q5)`,
        col: "#10B981",
      },
    ];
  }

  return (
    <div className="my-8 not-prose w-full max-w-3xl mx-auto rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-teal-50 text-[#00A890]">
              <SimulationIcon name="trending_up" className="text-[16px]"/>
            </span>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#00A890]">
              Section 2.5 • Real-Life Physical Modeling
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] mt-1">
            {mode === "stock-growth" && "Stock Price Exponential Growth (Ex 12)"}
            {mode === "lake-decay" && "Pollutant Concentration Decay (Ex 13)"}
            {mode === "building-tree" && "Building vs. Growing Tree (Ex 2.2 Q4)"}
            {mode === "half-life" && "Radioactive Half-Life Decay (Ex 2.2 Q5)"}
          </h3>
        </div>

        {/* Mode Selector */}
        {allowSwitching && (
          <div className="flex flex-wrap items-center gap-1.5 bg-slate-100/90 p-1 rounded-xl border border-slate-200 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setMode("stock-growth")}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                mode === "stock-growth"
                  ? "bg-[#0F172A] text-white shadow-xs font-bold"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Stock Growth
            </button>
            <button
              type="button"
              onClick={() => setMode("lake-decay")}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                mode === "lake-decay"
                  ? "bg-[#0F172A] text-white shadow-xs font-bold"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Lake Decay
            </button>
            <button
              type="button"
              onClick={() => setMode("building-tree")}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                mode === "building-tree"
                  ? "bg-[#0F172A] text-white shadow-xs font-bold"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Building & Tree
            </button>
            <button
              type="button"
              onClick={() => setMode("half-life")}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                mode === "half-life"
                  ? "bg-[#0F172A] text-white shadow-xs font-bold"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Half-Life
            </button>
          </div>
        )}
      </div>

      {/* SVG Canvas */}
      <div className="relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 p-2">
        <svg data-simulation-preview viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto select-none overflow-visible">
          {/* Subtle Grid */}
          <g opacity="0.1" stroke="#FFFFFF" strokeWidth="0.8">
            <line x1={pad} y1={svgH / 2} x2={svgW - pad} y2={svgH / 2} />
            <line x1={svgW / 2} y1={pad} x2={svgW / 2} y2={svgH - pad} />
          </g>

          {/* Axes */}
          <g stroke="#94A3B8" strokeWidth="1.5">
            <line x1={pad - 5} y1={svgH - pad} x2={svgW - pad + 10} y2={svgH - pad} />
            <line x1={pad} y1={svgH - pad + 5} x2={pad} y2={pad - 10} />
          </g>

          {/* Axis Labels */}
          <text x={svgW - pad + 15} y={svgH - pad + 4} fill="#94A3B8" fontSize="10" fontFamily="monospace">
            Time (t)
          </text>
          <text x={pad - 4} y={pad - 15} fill="#94A3B8" fontSize="10" fontFamily="monospace">
            {mode === "stock-growth" && "Price (Rs.)"}
            {mode === "lake-decay" && "PPM"}
            {mode === "building-tree" && "Height (m)"}
            {mode === "half-life" && "Quantity Q(t) (g)"}
          </text>

          {/* Curve 1 */}
          <polyline
            fill="none"
            stroke={mode === "building-tree" ? "#3B82F6" : "#00D2B4"}
            strokeWidth="3.2"
            strokeLinecap="round"
            points={curve1.join(" ")}
          />

          {/* Curve 2 */}
          {curve2.length > 0 && (
            <polyline
              fill="none"
              stroke="#10B981"
              strokeWidth="3.2"
              strokeLinecap="round"
              points={curve2.join(" ")}
            />
          )}

          {/* Active Feature Points */}
          {activePoints.map((pt, i) => (
            <g key={`pt-${i}`}>
              <circle cx={pt.x} cy={pt.y} r="8" fill={pt.col} opacity="0.3" />
              <circle cx={pt.x} cy={pt.y} r="4.5" fill={pt.col} stroke="#FFFFFF" strokeWidth="1.8" />
              <rect
                x={pt.x + 8}
                y={pt.y - 18}
                width={pt.label.length * 6.5 + 12}
                height="18"
                rx="5"
                fill="#0F172A"
                stroke={pt.col}
                strokeWidth="1"
              />
              <text
                x={pt.x + 14}
                y={pt.y - 6}
                fill="#FFFFFF"
                fontSize="9"
                fontFamily="monospace"
                fontWeight="bold"
              >
                {pt.label}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {/* Interactive Controls & Live Metrics */}
      {mode === "stock-growth" && (
        <div className="space-y-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">Elapsed Time (t in years):</span>
            <span className="font-mono font-bold text-sm text-emerald-700">{stockYears} years</span>
          </div>
          <input
            type="range"
            min="0"
            max="25"
            step="1"
            value={stockYears}
            onChange={(e) => setStockYears(parseInt(e.target.value, 10))}
            className="w-full accent-emerald-600 cursor-pointer"
          />
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 text-xs">
            <div>
              <span className="text-slate-500">Initial Price:</span>
              <p className="font-mono font-bold text-slate-900">Rs. 5,000</p>
            </div>
            <div>
              <span className="text-slate-500">Value at t = {stockYears} years:</span>
              <p className="font-mono font-bold text-emerald-600 text-sm">Rs. {currentStockPrice.toLocaleString()}</p>
            </div>
          </div>
        </div>
      )}

      {mode === "lake-decay" && (
        <div className="space-y-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">Days Elapsed (t):</span>
            <span className="font-mono font-bold text-sm text-sky-700">{lakeDays} days</span>
          </div>
          <input
            type="range"
            min="0"
            max="120"
            step="1"
            value={lakeDays}
            onChange={(e) => setLakeDays(parseInt(e.target.value, 10))}
            className="w-full accent-sky-500 cursor-pointer"
          />
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 text-xs">
            <div>
              <span className="text-slate-500">Pollutant at Day {lakeDays}:</span>
              <p className="font-mono font-bold text-sky-700 text-sm">{currentPollutant} ppm</p>
            </div>
            <div>
              <span className="text-slate-500">Safe Target (&lt; 10 ppm):</span>
              <p className="font-mono font-bold text-emerald-700">Reached after {targetThresholdDays} days</p>
            </div>
          </div>
        </div>
      )}

      {mode === "building-tree" && (
        <div className="space-y-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">Months Elapsed (t):</span>
            <span className="font-mono font-bold text-sm text-[#00A890]">{raceMonths} months</span>
          </div>
          <input
            type="range"
            min="0"
            max="20"
            step="1"
            value={raceMonths}
            onChange={(e) => setRaceMonths(parseInt(e.target.value, 10))}
            className="w-full accent-[#00A890] cursor-pointer"
          />
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 text-xs">
            <div>
              <span className="text-slate-500">Building H(t) = 100 + 20t:</span>
              <p className="font-mono font-bold text-blue-600 text-sm">{buildingHeight} metres</p>
            </div>
            <div>
              <span className="text-slate-500">Tree T(t) = 50 + 10t + t²:</span>
              <p className="font-mono font-bold text-emerald-600 text-sm">{treeHeight} metres</p>
            </div>
          </div>
        </div>
      )}

      {mode === "half-life" && (
        <div className="space-y-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">Elapsed Time (t in years):</span>
            <span className="font-mono font-bold text-sm text-rose-600">{halfLifeYears} years</span>
          </div>
          <input
            type="range"
            min="0"
            max="10"
            step="1"
            value={halfLifeYears}
            onChange={(e) => setHalfLifeYears(parseInt(e.target.value, 10))}
            className="w-full accent-rose-500 cursor-pointer"
          />
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-200 text-xs">
            <div>
              <span className="text-slate-500">Initial Quantity Q₀:</span>
              <p className="font-mono font-bold text-slate-900">200 grams</p>
            </div>
            <div>
              <span className="text-slate-500">Half-Life Period (t½):</span>
              <p className="font-mono font-bold text-slate-900">2 years</p>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <span className="text-slate-500">Remaining at t = {halfLifeYears}y:</span>
              <p className="font-mono font-bold text-rose-600 text-sm">
                {remainingGrams} g ({remainingPercent}%)
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
