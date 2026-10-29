"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { renderLatexToHtml } from "@/lib/katexHelper";
import {
  Coins,
  Store,
  Clock,
  Flag,
  ShieldCheck,
  Scale,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Building2,
  HardHat,
  Trophy,
  Lightbulb,
} from "lucide-react";

export type WordProblemPresetKey =
  | "q2-sheep"
  | "q3-eggs"
  | "q4-cyclist"
  | "q5-work";
export type WordProblemViewMode = "scenario" | "graph" | "both";

interface WordProblemConfig {
  title: string;
  badge: string;
  scenarioType: "cost_volume" | "speed_time" | "work_rate";
  equationLatex: string;
  solutionLatex: string;
  variableName: string;
  variableUnit: string;
  sliderRange: [number, number];
  sliderStep: number;
  solutionValue: number;
  evalScenario: (val: number) => {
    primaryText: string;
    secondaryText: string;
    metricLabel: string;
    metricValue: number;
    targetMetric: number;
    isMatch: boolean;
    difference: number;
  };
  svgBounds: {
    xMin: number;
    xMax: number;
    yMin: number;
    yMax: number;
  };
  plotCurve: (x: number) => number | null;
  targetLineVal: number;
  curveLatex: string;
  targetLineLatex: string;
}

const PRESETS: Record<WordProblemPresetKey, WordProblemConfig> = {
  "q2-sheep": {
    title: "Q2: Farmer's Sheep Purchase",
    badge: "Unit Price & Volume Tradeoff",
    scenarioType: "cost_volume",
    equationLatex: "\\frac{9000}{x} - \\frac{9000}{x+3} = 100",
    solutionLatex: "x = 15 \\text{ sheep} \\quad (\\text{Rs. 600/sheep})",
    variableName: "Number of Sheep Bought (x)",
    variableUnit: "sheep",
    sliderRange: [5, 30],
    sliderStep: 1,
    solutionValue: 15,
    evalScenario: (x: number) => {
      const origRate = 9000 / x;
      const newRate = 9000 / (x + 3);
      const diff = origRate - newRate;
      return {
        primaryText: `${x} sheep at Rs. ${origRate.toFixed(1)} each (Total: Rs. 9,000)`,
        secondaryText: `${x + 3} sheep at Rs. ${newRate.toFixed(1)} each (Total: Rs. 9,000)`,
        metricLabel: "Price Difference per Sheep",
        metricValue: diff,
        targetMetric: 100,
        isMatch: Math.abs(diff - 100) < 0.5,
        difference: diff - 100,
      };
    },
    svgBounds: { xMin: 5, xMax: 30, yMin: 0, yMax: 1200 },
    plotCurve: (x: number) => (x > 0 ? 9000 / x : null),
    targetLineVal: 600,
    curveLatex: "p(x) = \\frac{9000}{x}",
    targetLineLatex: "p(15) = 600 \\text{ Rs/sheep}",
  },
  "q3-eggs": {
    title: "Q3: Egg Merchant Stock",
    badge: "Volume Discount Modeling",
    scenarioType: "cost_volume",
    equationLatex: "\\frac{2400}{x} - \\frac{2400}{x+2} = 0.50",
    solutionLatex: "x = 96 \\text{ dozen} \\quad (\\text{Rs. 25.00/dozen})",
    variableName: "Dozen Eggs Sold (x)",
    variableUnit: "dozen",
    sliderRange: [40, 160],
    sliderStep: 1,
    solutionValue: 96,
    evalScenario: (x: number) => {
      const origRate = 2400 / x;
      const newRate = 2400 / (x + 2);
      const diff = origRate - newRate;
      return {
        primaryText: `${x} dozen at Rs. ${origRate.toFixed(2)}/dozen (Total: Rs. 2,400)`,
        secondaryText: `${x + 2} dozen at Rs. ${newRate.toFixed(2)}/dozen (Total: Rs. 2,400)`,
        metricLabel: "Price Difference per Dozen",
        metricValue: diff,
        targetMetric: 0.5,
        isMatch: Math.abs(diff - 0.5) < 0.01,
        difference: diff - 0.5,
      };
    },
    svgBounds: { xMin: 40, xMax: 160, yMin: 10, yMax: 50 },
    plotCurve: (x: number) => (x > 0 ? 2400 / x : null),
    targetLineVal: 25,
    curveLatex: "p(x) = \\frac{2400}{x}",
    targetLineLatex: "p(96) = 25.00 \\text{ Rs/dozen}",
  },
  "q4-cyclist": {
    title: "Q4: Cyclist Journey Dynamics",
    badge: "Uniform Motion: Distance = Speed × Time",
    scenarioType: "speed_time",
    equationLatex: "\\frac{48}{v-2} - \\frac{48}{v} = 2",
    solutionLatex: "v = 8 \\text{ km/h} \\implies t = 6 \\text{ hours}",
    variableName: "Uniform Speed (v)",
    variableUnit: "km/h",
    sliderRange: [4, 18],
    sliderStep: 0.5,
    solutionValue: 8,
    evalScenario: (v: number) => {
      const origTime = 48 / v;
      const slowTime = v > 2 ? 48 / (v - 2) : 999;
      const delay = slowTime - origTime;
      return {
        primaryText: `Standard Speed: ${v.toFixed(1)} km/h → Time: ${origTime.toFixed(2)} h`,
        secondaryText: `Slower Speed: ${(v - 2).toFixed(1)} km/h → Time: ${slowTime.toFixed(2)} h`,
        metricLabel: "Time Delay (Slower - Standard)",
        metricValue: delay,
        targetMetric: 2.0,
        isMatch: Math.abs(delay - 2.0) < 0.05,
        difference: delay - 2.0,
      };
    },
    svgBounds: { xMin: 3, xMax: 18, yMin: 0, yMax: 16 },
    plotCurve: (v: number) => (v > 2 ? 48 / (v - 2) - 48 / v : null),
    targetLineVal: 2.0,
    curveLatex: "\\Delta t(v) = \\frac{48}{v-2} - \\frac{48}{v}",
    targetLineLatex: "\\Delta t = 2 \\text{ hours delay}",
  },
  "q5-work": {
    title: "Q5: Work Rate & Shared Productivity",
    badge: "Reciprocal Work Rates: 1/A + 1/B = 1/T",
    scenarioType: "work_rate",
    equationLatex: "\\frac{1}{x} + \\frac{1}{x+10} = \\frac{1}{12}",
    solutionLatex:
      "x = 20 \\text{ days (Abdul Hadi)} \\implies 30 \\text{ days (Abdullah)}",
    variableName: "Abdul Hadi's Solo Time (x)",
    variableUnit: "days",
    sliderRange: [6, 36],
    sliderStep: 1,
    solutionValue: 20,
    evalScenario: (x: number) => {
      const hadiRate = 1 / x;
      const abdullahRate = 1 / (x + 10);
      const combinedRate = hadiRate + abdullahRate;
      const combinedDays = combinedRate > 0 ? 1 / combinedRate : 999;
      return {
        primaryText: `Abdul Hadi: ${x} days (1/${x}/day) | Abdullah: ${x + 10} days (1/${x + 10}/day)`,
        secondaryText: `Combined Output: ${combinedRate.toFixed(4)} project/day`,
        metricLabel: "Time to Complete 1 Full Project",
        metricValue: combinedDays,
        targetMetric: 12.0,
        isMatch: Math.abs(combinedDays - 12.0) < 0.1,
        difference: combinedDays - 12.0,
      };
    },
    svgBounds: { xMin: 5, xMax: 35, yMin: 0, yMax: 0.2 },
    plotCurve: (x: number) => (x > 0 ? 1 / x + 1 / (x + 10) : null),
    targetLineVal: 1 / 12,
    curveLatex: "R(x) = \\frac{1}{x} + \\frac{1}{x+10}",
    targetLineLatex: "R_{\\text{target}} = \\frac{1}{12} \\approx 0.0833",
  },
};

interface QuadraticWordProblemSimProps {
  initialPreset?: WordProblemPresetKey;
  initialMode?: WordProblemViewMode;
  allowSwitching?: boolean;
}

function SheepAvatar({
  index,
  isBonus = false,
}: {
  index: number;
  isBonus?: boolean;
}) {
  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      transition={{ duration: 0.2, delay: Math.min(index * 0.015, 0.25) }}
      className={`relative flex flex-col items-center justify-center p-2 rounded-xl transition-all ${
        isBonus
          ? "bg-amber-100/90 border-2 border-amber-400 shadow-xs"
          : "bg-white/95 border border-slate-200/90 shadow-2xs"
      }`}
    >
      {isBonus && (
        <span className="absolute -top-1.5 -right-1 text-[8px] font-black bg-amber-500 text-white px-1.5 py-0.5 rounded-full uppercase tracking-tighter shadow-xs">
          +Bonus
        </span>
      )}
      <svg
        viewBox="0 0 48 38"
        className={`w-7 h-7 sm:w-8 sm:h-8 transition-transform hover:scale-110 ${
          isBonus ? "text-amber-700" : "text-slate-700"
        }`}
        fill="currentColor"
      >
        {/* Sheep Body */}
        <ellipse
          cx="24"
          cy="21"
          rx="13"
          ry="10"
          fill={isBonus ? "#FEF3C7" : "#FFFFFF"}
          stroke="currentColor"
          strokeWidth="1.5"
        />
        {/* Wool tufts */}
        <circle
          cx="15"
          cy="18"
          r="4.5"
          fill={isBonus ? "#FDE68A" : "#F8FAFC"}
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <circle
          cx="20"
          cy="13"
          r="5"
          fill={isBonus ? "#FDE68A" : "#F8FAFC"}
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <circle
          cx="28"
          cy="13"
          r="5"
          fill={isBonus ? "#FDE68A" : "#F8FAFC"}
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <circle
          cx="33"
          cy="18"
          r="4.5"
          fill={isBonus ? "#FDE68A" : "#F8FAFC"}
          stroke="currentColor"
          strokeWidth="1.2"
        />
        {/* Head */}
        <ellipse
          cx="13"
          cy="19"
          rx="4.5"
          ry="5.5"
          fill={isBonus ? "#D97706" : "#475569"}
        />
        {/* Ear */}
        <ellipse
          cx="9.5"
          cy="15.5"
          rx="2.5"
          ry="1.2"
          fill={isBonus ? "#B45309" : "#334155"}
          transform="rotate(-25 9.5 15.5)"
        />
        {/* Eye */}
        <circle cx="11.5" cy="18" r="0.9" fill="#FFFFFF" />
        {/* Legs */}
        <rect
          x="18"
          y="29"
          width="2.5"
          height="6"
          rx="1"
          fill={isBonus ? "#B45309" : "#334155"}
        />
        <rect
          x="26"
          y="29"
          width="2.5"
          height="6"
          rx="1"
          fill={isBonus ? "#B45309" : "#334155"}
        />
      </svg>
      <span className="text-[10px] font-mono font-bold text-slate-500 mt-0.5">
        #{index + 1}
      </span>
    </motion.div>
  );
}

function EggCrateAvatar({
  index,
  isBonus = false,
}: {
  index: number;
  isBonus?: boolean;
}) {
  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      transition={{ duration: 0.2, delay: Math.min(index * 0.015, 0.25) }}
      className={`relative flex flex-col items-center justify-center p-2 rounded-xl transition-all ${
        isBonus
          ? "bg-amber-100/90 border-2 border-amber-400 shadow-xs"
          : "bg-white/95 border border-slate-200/90 shadow-2xs"
      }`}
    >
      {isBonus && (
        <span className="absolute -top-1.5 -right-1 text-[8px] font-black bg-amber-500 text-white px-1.5 py-0.5 rounded-full uppercase tracking-tighter shadow-xs">
          +Bonus
        </span>
      )}
      <svg
        viewBox="0 0 44 36"
        className={`w-7 h-7 sm:w-8 sm:h-8 transition-transform hover:scale-110 ${
          isBonus ? "text-amber-700" : "text-amber-600"
        }`}
        fill="currentColor"
      >
        <rect
          x="3"
          y="10"
          width="38"
          height="22"
          rx="4"
          fill={isBonus ? "#FEF3C7" : "#F8FAFC"}
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <ellipse
          cx="10"
          cy="12"
          rx="3.5"
          ry="4.5"
          fill={isBonus ? "#F59E0B" : "#FDE68A"}
          stroke="currentColor"
          strokeWidth="1"
        />
        <ellipse
          cx="17"
          cy="12"
          rx="3.5"
          ry="4.5"
          fill={isBonus ? "#F59E0B" : "#FDE68A"}
          stroke="currentColor"
          strokeWidth="1"
        />
        <ellipse
          cx="24"
          cy="12"
          rx="3.5"
          ry="4.5"
          fill={isBonus ? "#F59E0B" : "#FDE68A"}
          stroke="currentColor"
          strokeWidth="1"
        />
        <ellipse
          cx="31"
          cy="12"
          rx="3.5"
          ry="4.5"
          fill={isBonus ? "#F59E0B" : "#FDE68A"}
          stroke="currentColor"
          strokeWidth="1"
        />
        <ellipse
          cx="13.5"
          cy="19"
          rx="3.5"
          ry="4.5"
          fill={isBonus ? "#F59E0B" : "#FDE68A"}
          stroke="currentColor"
          strokeWidth="1"
        />
        <ellipse
          cx="20.5"
          cy="19"
          rx="3.5"
          ry="4.5"
          fill={isBonus ? "#F59E0B" : "#FDE68A"}
          stroke="currentColor"
          strokeWidth="1"
        />
        <ellipse
          cx="27.5"
          cy="19"
          rx="3.5"
          ry="4.5"
          fill={isBonus ? "#F59E0B" : "#FDE68A"}
          stroke="currentColor"
          strokeWidth="1"
        />
      </svg>
      <span className="text-[10px] font-mono font-bold text-slate-500 mt-0.5">
        Box #{index + 1}
      </span>
    </motion.div>
  );
}

function CyclistVectorSvg({ color = "emerald" }: { color?: "emerald" | "blue" }) {
  const jerseyColor = color === "emerald" ? "#10B981" : "#3B82F6";
  const jerseyDark = color === "emerald" ? "#047857" : "#1D4ED8";
  return (
    <svg viewBox="0 0 54 40" className="w-12 h-9 select-none overflow-visible drop-shadow-md">
      <circle cx="12" cy="28" r="9" fill="none" stroke="#64748B" strokeWidth="2" />
      <circle cx="12" cy="28" r="2" fill="#334155" />
      <circle cx="42" cy="28" r="9" fill="none" stroke="#64748B" strokeWidth="2" />
      <circle cx="42" cy="28" r="2" fill="#334155" />
      <line x1="12" y1="19" x2="12" y2="37" stroke="#94A3B8" strokeWidth="1" opacity="0.6" />
      <line x1="3" y1="28" x2="21" y2="28" stroke="#94A3B8" strokeWidth="1" opacity="0.6" />
      <line x1="42" y1="19" x2="42" y2="37" stroke="#94A3B8" strokeWidth="1" opacity="0.6" />
      <line x1="33" y1="28" x2="51" y2="28" stroke="#94A3B8" strokeWidth="1" opacity="0.6" />
      <polyline points="12,28 24,28 34,18 20,18 12,28" fill="none" stroke="#334155" strokeWidth="2.2" strokeLinejoin="round" />
      <line x1="24" y1="28" x2="21" y2="15" stroke="#334155" strokeWidth="2.2" />
      <line x1="34" y1="18" x2="42" y2="28" stroke="#334155" strokeWidth="2.2" />
      <polyline points="33,16 35,13 38,13" fill="none" stroke="#1E293B" strokeWidth="2" />
      <line x1="19" y1="15" x2="24" y2="15" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="27" cy="8" r="4" fill="#FCA5A5" />
      <ellipse cx="27" cy="7" rx="4.5" ry="3" fill={jerseyDark} />
      <path d="M 25 12 L 20 18 L 29 20 Z" fill={jerseyColor} />
      <polyline points="26,13 32,17 36,15" fill="none" stroke={jerseyColor} strokeWidth="2.5" strokeLinecap="round" />
      <polyline points="20,18 24,23 23,28" fill="none" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

function WorkerVectorSvg({ role = "hadi" }: { role?: "hadi" | "abdullah" }) {
  const vestColor = role === "hadi" ? "#10B981" : "#3B82F6";
  const hatColor = role === "hadi" ? "#F59E0B" : "#FBBF24";
  return (
    <svg viewBox="0 0 40 40" className="w-8 h-8 select-none overflow-visible">
      <path d="M 12 36 L 14 22 L 26 22 L 28 36 Z" fill={vestColor} />
      <rect x="13.5" y="27" width="13" height="2" fill="#FEF08A" />
      <circle cx="20" cy="15" r="5" fill="#FCD34D" />
      <path d="M 13 13 C 13 8, 27 8, 27 13 Z" fill={hatColor} />
      <rect x="11.5" y="12.5" width="17" height="2" rx="1" fill={hatColor} />
      <circle cx="18" cy="15" r="0.8" fill="#1E293B" />
      <circle cx="22" cy="15" r="0.8" fill="#1E293B" />
      <path d="M 18.5 17.5 Q 20 19 21.5 17.5" fill="none" stroke="#1E293B" strokeWidth="0.8" strokeLinecap="round" />
    </svg>
  );
}

export default function QuadraticWordProblemSim({
  initialPreset = "q2-sheep",
  initialMode = "both",
  allowSwitching = true,
}: QuadraticWordProblemSimProps) {
  const [selectedPreset, setSelectedPreset] =
    useState<WordProblemPresetKey>(initialPreset);
  const [viewMode, setViewMode] = useState<WordProblemViewMode>(initialMode);

  const config = PRESETS[selectedPreset];
  const [sliderVal, setSliderVal] = useState<number>(config.solutionValue);

  // Animation state for cyclist race
  const [isRacing, setIsRacing] = useState<boolean>(false);
  const [raceProgressA, setRaceProgressA] = useState<number>(0);
  const [raceProgressB, setRaceProgressB] = useState<number>(0);
  const raceAnimRef = useRef<number | null>(null);

  useEffect(() => {
    setSliderVal(config.solutionValue);
    setIsRacing(false);
    setRaceProgressA(0);
    setRaceProgressB(0);
  }, [selectedPreset, config.solutionValue]);

  // Cyclist Race Animation Loop
  useEffect(() => {
    if (!isRacing || config.scenarioType !== "speed_time") {
      if (raceAnimRef.current) cancelAnimationFrame(raceAnimRef.current);
      return;
    }

    let start: number | null = null;
    const durationA = (48 / sliderVal) * 600; // mapped to ms
    const durationB = (48 / Math.max(1, sliderVal - 2)) * 600;

    const runRace = (now: number) => {
      if (!start) start = now;
      const elapsed = now - start;

      const pA = Math.min(100, (elapsed / durationA) * 100);
      const pB = Math.min(100, (elapsed / durationB) * 100);

      setRaceProgressA(pA);
      setRaceProgressB(pB);

      if (pA < 100 || pB < 100) {
        raceAnimRef.current = requestAnimationFrame(runRace);
      } else {
        setIsRacing(false);
      }
    };

    raceAnimRef.current = requestAnimationFrame(runRace);
    return () => {
      if (raceAnimRef.current) cancelAnimationFrame(raceAnimRef.current);
    };
  }, [isRacing, sliderVal, config.scenarioType]);

  const scenarioState = useMemo(
    () => config.evalScenario(sliderVal),
    [config, sliderVal],
  );

  const svgWidth = 600;
  const svgHeight = 250;
  const padding = 40;

  const toSvgX = (x: number) => {
    const { xMin, xMax } = config.svgBounds;
    return padding + ((x - xMin) / (xMax - xMin)) * (svgWidth - 2 * padding);
  };

  const toSvgY = (y: number) => {
    const { yMin, yMax } = config.svgBounds;
    const clampedY = Math.max(yMin, Math.min(yMax, y));
    return (
      svgHeight -
      padding -
      ((clampedY - yMin) / (yMax - yMin)) * (svgHeight - 2 * padding)
    );
  };

  const curvePath = useMemo(() => {
    const { xMin, xMax, yMin, yMax } = config.svgBounds;
    const points: string[] = [];
    const steps = 120;
    const dx = (xMax - xMin) / steps;
    let isDrawing = false;

    for (let i = 0; i <= steps; i++) {
      const x = xMin + i * dx;
      const y = config.plotCurve(x);

      if (y === null || isNaN(y) || y < yMin - 10 || y > yMax + 20) {
        isDrawing = false;
        continue;
      }

      const sx = toSvgX(x);
      const sy = toSvgY(y);

      if (!isDrawing) {
        points.push(`M ${sx.toFixed(1)} ${sy.toFixed(1)}`);
        isDrawing = true;
      } else {
        points.push(`L ${sx.toFixed(1)} ${sy.toFixed(1)}`);
      }
    }
    return points.join(" ");
  }, [config]);

  return (
    <div className="not-prose my-6 w-full rounded-3xl border-2 border-slate-200/90 bg-white p-5 sm:p-7 shadow-sm space-y-6">
      {/* 3-Way Responsive View Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-100/90 p-1.5 rounded-2xl border border-slate-200/80">
        <span className="text-[11px] font-mono font-bold text-slate-500 uppercase px-2 flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[15px] text-[#00A890]">
            visibility
          </span>
          Arrange Display View:
        </span>
        <div className="flex items-center gap-1 font-mono text-xs font-bold">
          <button
            type="button"
            onClick={() => setViewMode("scenario")}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
              viewMode === "scenario"
                ? "bg-[#0F172A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 bg-white/60 hover:bg-white border border-transparent"
            }`}
          >
            <span className="material-symbols-outlined text-sm">widgets</span>
            <span>Visual Scenario</span>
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
            <span className="material-symbols-outlined text-sm">
              show_chart
            </span>
            <span>Mathematical Graph</span>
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
            <span className="material-symbols-outlined text-sm">
              view_agenda
            </span>
            <span>Both (Stacked)</span>
          </button>
        </div>
      </div>

      {/* Main Container */}
      <div className="space-y-6">
        {/* Anti-Vibration Scrubber */}
        <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/80 space-y-3 font-sans">
          <div className="flex items-center justify-between text-xs sm:text-sm text-slate-700">
            <span className="font-bold text-[#0F172A] flex items-center gap-2 font-mono">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#00A890]"></span>
              {config.variableName}:
            </span>
            <div className="flex items-center gap-3">
              <span className="font-mono tabular-nums text-[#00A890] font-black bg-white px-2.5 py-0.5 rounded-lg border border-teal-200 shadow-2xs">
                {sliderVal} {config.variableUnit}
              </span>
              <button
                type="button"
                onClick={() => setSliderVal(config.solutionValue)}
                className="text-xs text-slate-500 hover:text-teal-700 underline underline-offset-2 cursor-pointer font-medium"
              >
                Reset to Exact Solution ({config.solutionValue})
              </button>
            </div>
          </div>

          <input
            type="range"
            min={config.sliderRange[0]}
            max={config.sliderRange[1]}
            step={config.sliderStep}
            value={sliderVal}
            onChange={(e) => setSliderVal(parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#00A890] focus:outline-none"
          />

          <div className="flex justify-between text-[11px] text-slate-500 font-mono">
            <span>
              {config.sliderRange[0]} {config.variableUnit}
            </span>
            <span className="text-[#00A890] font-semibold">
              Exact Solution: {config.solutionValue}
            </span>
            <span>
              {config.sliderRange[1]} {config.variableUnit}
            </span>
          </div>

          {/* Real-Time Balance Readout */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-200 font-mono">
            <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
              <div className="text-slate-500 text-[11px] font-bold uppercase tracking-wider mb-0.5">
                Current Operating State
              </div>
              <div className="text-slate-800 text-xs font-semibold">
                {scenarioState.primaryText}
              </div>
            </div>
            <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
              <div className="text-slate-500 text-[11px] font-bold uppercase tracking-wider mb-0.5">
                Hypothetical Comparison
              </div>
              <div className="text-slate-800 text-xs font-semibold">
                {scenarioState.secondaryText}
              </div>
            </div>
            <div
              className={`p-3.5 rounded-xl border text-center flex flex-col justify-center items-center shadow-2xs ${
                scenarioState.isMatch
                  ? "bg-[#F0FDFB] border-teal-200 text-[#00A890]"
                  : "bg-white border-slate-200 text-slate-500"
              }`}
            >
              <div className="text-[11px] font-bold uppercase tracking-wider mb-0.5">
                {scenarioState.metricLabel}
              </div>
              <div className="font-mono text-base font-black text-[#0F172A]">
                {scenarioState.metricValue.toFixed(2)} / Target:{" "}
                {scenarioState.targetMetric}
              </div>
              {scenarioState.isMatch && (
                <div className="text-[10px] text-[#00A890] font-bold mt-0.5">
                  ✓ PROBLEM CONDITION SATISFIED
                </div>
              )}
            </div>
          </div>
        </div>

        {/* View Layout */}
        <div className="space-y-6">
          {/* Visual Scenario Card */}
          {(viewMode === "scenario" || viewMode === "both") && (
            <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between text-xs border-b border-slate-100 pb-3">
                <span className="font-bold text-slate-800 flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-teal-50 text-[#00A890]">
                    <span className="material-symbols-outlined text-[15px]">
                      widgets
                    </span>
                  </span>
                  Physical Scenario Simulation
                </span>
                <span className="text-[#00A890] font-mono text-xs font-bold bg-[#E6FAF7] px-2.5 py-1 rounded-lg border border-teal-200">
                  State at {sliderVal} {config.variableUnit}
                </span>
              </div>

              {/* Q2: Rich Dual-Paddock Sheep Farm Simulation */}
              {config.scenarioType === "cost_volume" &&
                selectedPreset === "q2-sheep" && (
                  <div className="space-y-4">
                    {/* Capital Invariant & Target Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-gradient-to-r from-amber-50/80 via-slate-50 to-teal-50/80 border border-slate-200">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-800 text-xl shadow-2xs">
                          <Coins className="w-5 h-5 text-amber-700" />
                        </span>
                        <div>
                          <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500">
                            Fixed Capital Invariant
                          </div>
                          <div className="text-base font-black text-slate-900 flex items-center gap-2">
                            <span>Rs. 9,000</span>
                            <span className="text-xs font-normal text-slate-500 font-sans">
                              (constant total money spent)
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSliderVal(15)}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold font-mono transition-all cursor-pointer ${
                            sliderVal === 15
                              ? "bg-[#00A890] text-white shadow-xs"
                              : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-2xs"
                          }`}
                        >
                          {sliderVal === 15
                            ? "✓ At Solution: 15 Sheep"
                            : "Snap to 15 Sheep"}
                        </button>
                      </div>
                    </div>

                    {/* Dual Paddock Comparison Grids */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {/* Paddock A: Actual Case */}
                      <div className="flex flex-col rounded-2xl border border-emerald-200 bg-gradient-to-b from-emerald-50/40 via-white to-emerald-50/20 p-4 sm:p-5 shadow-2xs">
                        <div className="flex items-center justify-between border-b border-emerald-100 pb-2.5 mb-3">
                          <div className="flex items-center gap-2">
                            <Building2 className="w-4 h-4 text-emerald-800" />
                            <span className="text-xs font-bold uppercase tracking-wider text-emerald-950 font-mono">
                              Paddock A: Actual Flock
                            </span>
                          </div>
                          <span className="text-xs font-black font-mono text-emerald-800 bg-emerald-100/80 px-2.5 py-0.5 rounded-lg border border-emerald-300">
                            {sliderVal} Sheep
                          </span>
                        </div>

                        {/* Animated Flock Pasture */}
                        <div className="min-h-[170px] max-h-[220px] overflow-y-auto p-3 rounded-xl bg-emerald-900/5 border border-emerald-200/60 grid grid-cols-4 sm:grid-cols-5 gap-2 content-start">
                          <AnimatePresence>
                            {Array.from({ length: sliderVal }).map((_, idx) => (
                              <SheepAvatar
                                key={`paddock-a-${idx}`}
                                index={idx}
                              />
                            ))}
                          </AnimatePresence>
                        </div>

                        {/* Price Breakdown Footer */}
                        <div className="mt-3.5 pt-3 border-t border-emerald-100 flex items-center justify-between">
                          <div>
                            <div className="text-[11px] font-mono text-slate-500">
                              Unit Rate (Rs. 9,000 ÷ {sliderVal})
                            </div>
                            <div className="text-lg font-black text-slate-900">
                              Rs. {(9000 / sliderVal).toFixed(2)}
                              <span className="text-xs font-medium text-slate-500 ml-1">
                                / sheep
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-[11px] font-mono text-slate-500">
                              Total Cost
                            </div>
                            <div className="text-sm font-black font-mono text-emerald-700">
                              Rs. 9,000
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Paddock B: Hypothetical Case */}
                      <div className="flex flex-col rounded-2xl border border-blue-200 bg-gradient-to-b from-blue-50/40 via-white to-blue-50/20 p-4 sm:p-5 shadow-2xs">
                        <div className="flex items-center justify-between border-b border-blue-100 pb-2.5 mb-3">
                          <div className="flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-blue-700" />
                            <span className="text-xs font-bold uppercase tracking-wider text-blue-950 font-mono">
                              Paddock B: Discounted (+3 Bonus)
                            </span>
                          </div>
                          <span className="text-xs font-black font-mono text-blue-800 bg-blue-100/80 px-2.5 py-0.5 rounded-lg border border-blue-300">
                            {sliderVal + 3} Sheep
                          </span>
                        </div>

                        {/* Animated Flock Pasture with 3 Bonus Sheep Highlighted */}
                        <div className="min-h-[170px] max-h-[220px] overflow-y-auto p-3 rounded-xl bg-blue-900/5 border border-blue-200/60 grid grid-cols-4 sm:grid-cols-5 gap-2 content-start">
                          <AnimatePresence>
                            {Array.from({ length: sliderVal + 3 }).map(
                              (_, idx) => (
                                <SheepAvatar
                                  key={`paddock-b-${idx}`}
                                  index={idx}
                                  isBonus={idx >= sliderVal}
                                />
                              ),
                            )}
                          </AnimatePresence>
                        </div>

                        {/* Price Breakdown Footer */}
                        <div className="mt-3.5 pt-3 border-t border-blue-100 flex items-center justify-between">
                          <div>
                            <div className="text-[11px] font-mono text-slate-500">
                              New Rate (Rs. 9,000 ÷ {sliderVal + 3})
                            </div>
                            <div className="text-lg font-black text-slate-900">
                              Rs. {(9000 / (sliderVal + 3)).toFixed(2)}
                              <span className="text-xs font-medium text-slate-500 ml-1">
                                / sheep
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-[11px] font-mono text-slate-500">
                              Total Cost
                            </div>
                            <div className="text-sm font-black font-mono text-blue-700">
                              Rs. 9,000
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Rate Equilibrium & Conservation Analysis */}
                    <div
                      className={`p-4 rounded-2xl border transition-all ${
                        sliderVal === 15
                          ? "bg-emerald-50/90 border-emerald-300 shadow-xs"
                          : "bg-slate-50 border-slate-200"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-bold text-lg ${
                              sliderVal === 15
                                ? "bg-[#00A890] text-white shadow-xs"
                                : "bg-slate-200 text-slate-600"
                            }`}
                          >
                            {sliderVal === 15 ? (
                              <CheckCircle2 className="w-5 h-5 text-white" />
                            ) : (
                              <Scale className="w-5 h-5 text-slate-600" />
                            )}
                          </span>
                          <div>
                            <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">
                              Price Difference Condition (Target: Rs. 100 / sheep)
                            </div>
                            <div className="text-base font-black text-slate-900 flex flex-wrap items-center gap-2 mt-0.5">
                              <span>
                                Rs. {(9000 / sliderVal).toFixed(2)} − Rs.{" "}
                                {(9000 / (sliderVal + 3)).toFixed(2)} =
                              </span>
                              <span
                                className={`font-mono ${
                                  sliderVal === 15
                                    ? "text-[#00A890] font-black text-lg"
                                    : "text-amber-600"
                                }`}
                              >
                                Rs.{" "}
                                {(
                                  9000 / sliderVal -
                                  9000 / (sliderVal + 3)
                                ).toFixed(2)}
                              </span>
                            </div>
                          </div>
                        </div>

                        {sliderVal === 15 ? (
                          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-bold">
                            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                            <span>Exact Match: 15 Sheep!</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold font-mono">
                            <span>
                              {9000 / sliderVal - 9000 / (sliderVal + 3) > 100
                                ? `Difference too large (+Rs. ${(
                                    9000 / sliderVal -
                                    9000 / (sliderVal + 3) -
                                    100
                                  ).toFixed(2)})`
                                : `Difference too small (−Rs. ${(
                                    100 -
                                    (9000 / sliderVal -
                                      9000 / (sliderVal + 3))
                                  ).toFixed(2)})`}
                            </span>
                          </div>
                        )}
                      </div>

                      {sliderVal === 15 && (
                        <div className="mt-3 pt-3 border-t border-emerald-200 text-xs text-emerald-950 space-y-1.5">
                          <div className="flex items-start gap-2">
                            <Lightbulb className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                            <div>
                              <strong>Why does this work? (Economic Balance):</strong>
                              <br />
                              Saving <strong>Rs. 100</strong> on each of the <strong>15 sheep</strong> frees up{" "}
                              <span className="font-mono font-bold text-emerald-800">
                                15 × Rs. 100 = Rs. 1,500
                              </span>.
                              <br />
                              At the new discounted rate of <strong>Rs. 500</strong> per sheep, that saved{" "}
                              <strong>Rs. 1,500</strong> buys exactly{" "}
                              <span className="font-mono font-bold text-emerald-800">
                                3 additional sheep
                              </span>{" "}
                              (3 × Rs. 500 = Rs. 1,500).
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}


              {/* Q3: Egg Merchant Market Stall & Crate Simulator */}
              {config.scenarioType === "cost_volume" &&
                selectedPreset === "q3-eggs" && (
                  <div className="space-y-4">
                    {/* Fixed Revenue Invariant Banner */}
                    <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-gradient-to-r from-amber-50/80 via-slate-50 to-teal-50/80 border border-slate-200">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-800 text-xl shadow-2xs">
                          <Store className="w-5 h-5 text-amber-700" />
                        </span>
                        <div>
                          <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500">
                            Fixed Revenue Invariant
                          </div>
                          <div className="text-base font-black text-slate-900 flex items-center gap-2">
                            <span>Rs. 2,400</span>
                            <span className="text-xs font-normal text-slate-500 font-sans">
                              (constant total egg stock value)
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSliderVal(96)}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold font-mono transition-all cursor-pointer ${
                            sliderVal === 96
                              ? "bg-[#00A890] text-white shadow-xs"
                              : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-2xs"
                          }`}
                        >
                          {sliderVal === 96
                            ? "✓ At Solution: 96 Dozen"
                            : "Snap to 96 Dozen"}
                        </button>
                      </div>
                    </div>

                    {/* Dual Market Stall Inventory Grids */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {/* Stall A: Actual Sale */}
                      <div className="flex flex-col rounded-2xl border border-emerald-200 bg-gradient-to-b from-emerald-50/40 via-white to-emerald-50/20 p-4 sm:p-5 shadow-2xs">
                        <div className="flex items-center justify-between border-b border-emerald-100 pb-2.5 mb-3">
                          <div className="flex items-center gap-2">
                            <Store className="w-4 h-4 text-emerald-800" />
                            <span className="text-xs font-bold uppercase tracking-wider text-emerald-950 font-mono">
                              Stall A: Actual Stock
                            </span>
                          </div>
                          <span className="text-xs font-black font-mono text-emerald-800 bg-emerald-100/80 px-2.5 py-0.5 rounded-lg border border-emerald-300">
                            {sliderVal} Dozen
                          </span>
                        </div>

                        {/* Egg Crates Display */}
                        <div className="min-h-[170px] max-h-[220px] overflow-y-auto p-3 rounded-xl bg-amber-900/5 border border-amber-200/60 grid grid-cols-4 sm:grid-cols-5 gap-2 content-start">
                          <AnimatePresence>
                            {Array.from({
                              length: Math.min(sliderVal, 20),
                            }).map((_, idx) => (
                              <EggCrateAvatar
                                key={`stall-a-${idx}`}
                                index={idx}
                              />
                            ))}
                          </AnimatePresence>
                          {sliderVal > 20 && (
                            <div className="col-span-full text-center text-[10px] font-mono text-slate-500 py-1 bg-white/70 rounded-lg border border-slate-200">
                              + {sliderVal - 20} more dozen crates in inventory
                            </div>
                          )}
                        </div>

                        {/* Price Breakdown Footer */}
                        <div className="mt-3.5 pt-3 border-t border-emerald-100 flex items-center justify-between">
                          <div>
                            <div className="text-[11px] font-mono text-slate-500">
                              Unit Rate (Rs. 2,400 ÷ {sliderVal})
                            </div>
                            <div className="text-lg font-black text-slate-900">
                              Rs. {(2400 / sliderVal).toFixed(2)}
                              <span className="text-xs font-medium text-slate-500 ml-1">
                                / dozen
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-[11px] font-mono text-slate-500">
                              Total Revenue
                            </div>
                            <div className="text-sm font-black font-mono text-emerald-700">
                              Rs. 2,400
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Stall B: Hypothetical Sale (+2 Dozen) */}
                      <div className="flex flex-col rounded-2xl border border-blue-200 bg-gradient-to-b from-blue-50/40 via-white to-blue-50/20 p-4 sm:p-5 shadow-2xs">
                        <div className="flex items-center justify-between border-b border-blue-100 pb-2.5 mb-3">
                          <div className="flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-blue-700" />
                            <span className="text-xs font-bold uppercase tracking-wider text-blue-950 font-mono">
                              Stall B: Discounted (+2 Bonus Dozen)
                            </span>
                          </div>
                          <span className="text-xs font-black font-mono text-blue-800 bg-blue-100/80 px-2.5 py-0.5 rounded-lg border border-blue-300">
                            {sliderVal + 2} Dozen
                          </span>
                        </div>

                        {/* Egg Crates Display with Bonus Crates Highlighted */}
                        <div className="min-h-[170px] max-h-[220px] overflow-y-auto p-3 rounded-xl bg-blue-900/5 border border-blue-200/60 grid grid-cols-4 sm:grid-cols-5 gap-2 content-start">
                          <AnimatePresence>
                            {Array.from({
                              length: Math.min(sliderVal + 2, 22),
                            }).map((_, idx) => (
                              <EggCrateAvatar
                                key={`stall-b-${idx}`}
                                index={idx}
                                isBonus={idx >= Math.min(sliderVal, 20)}
                              />
                            ))}
                          </AnimatePresence>
                          {sliderVal + 2 > 22 && (
                            <div className="col-span-full text-center text-[10px] font-mono text-slate-500 py-1 bg-white/70 rounded-lg border border-slate-200">
                              + {sliderVal + 2 - 22} more dozen crates in inventory
                            </div>
                          )}
                        </div>

                        {/* Price Breakdown Footer */}
                        <div className="mt-3.5 pt-3 border-t border-blue-100 flex items-center justify-between">
                          <div>
                            <div className="text-[11px] font-mono text-slate-500">
                              Discount Rate (Rs. 2,400 ÷ {sliderVal + 2})
                            </div>
                            <div className="text-lg font-black text-slate-900">
                              Rs. {(2400 / (sliderVal + 2)).toFixed(2)}
                              <span className="text-xs font-medium text-slate-500 ml-1">
                                / dozen
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-[11px] font-mono text-slate-500">
                              Total Revenue
                            </div>
                            <div className="text-sm font-black font-mono text-blue-700">
                              Rs. 2,400
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Rate Equilibrium & Conservation Analysis */}
                    <div
                      className={`p-4 rounded-2xl border transition-all ${
                        sliderVal === 96
                          ? "bg-emerald-50/90 border-emerald-300 shadow-xs"
                          : "bg-slate-50 border-slate-200"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-bold text-lg ${
                              sliderVal === 96
                                ? "bg-[#00A890] text-white shadow-xs"
                                : "bg-slate-200 text-slate-600"
                            }`}
                          >
                            {sliderVal === 96 ? (
                              <CheckCircle2 className="w-5 h-5 text-white" />
                            ) : (
                              <Scale className="w-5 h-5 text-slate-600" />
                            )}
                          </span>
                          <div>
                            <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">
                              Discount Condition (Target: Rs. 0.50 / dozen cheaper)
                            </div>
                            <div className="text-base font-black text-slate-900 flex flex-wrap items-center gap-2 mt-0.5">
                              <span>
                                Rs. {(2400 / sliderVal).toFixed(2)} − Rs.{" "}
                                {(2400 / (sliderVal + 2)).toFixed(2)} =
                              </span>
                              <span
                                className={`font-mono ${
                                  sliderVal === 96
                                    ? "text-[#00A890] font-black text-lg"
                                    : "text-amber-600"
                                }`}
                              >
                                Rs.{" "}
                                {(
                                  2400 / sliderVal -
                                  2400 / (sliderVal + 2)
                                ).toFixed(2)}
                              </span>
                            </div>
                          </div>
                        </div>

                        {sliderVal === 96 ? (
                          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-bold">
                            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                            <span>Exact Match: 96 Dozen Sold!</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold font-mono">
                            <span>
                              {2400 / sliderVal - 2400 / (sliderVal + 2) > 0.5
                                ? `Discount too high by Rs. ${(
                                    2400 / sliderVal -
                                    2400 / (sliderVal + 2) -
                                    0.5
                                  ).toFixed(2)}`
                                : `Discount too low by Rs. ${(
                                    0.5 -
                                    (2400 / sliderVal -
                                      2400 / (sliderVal + 2))
                                  ).toFixed(2)}`}
                            </span>
                          </div>
                        )}
                      </div>

                      {sliderVal === 96 && (
                        <div className="mt-3 pt-3 border-t border-emerald-200 text-xs text-emerald-950 space-y-1.5">
                          <div className="flex items-start gap-2">
                            <Lightbulb className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                            <div>
                              <strong>Why does this work? (Revenue Neutrality):</strong>
                              <br />
                              Selling <strong>96 dozen</strong> for <strong>Rs. 0.50 less</strong> drops revenue by{" "}
                              <span className="font-mono font-bold text-emerald-800">
                                96 × Rs. 0.50 = Rs. 48.00
                              </span>.
                              <br />
                              At the new discounted price of <strong>Rs. 24.50</strong> per dozen, the{" "}
                              <strong>2 extra dozen</strong> sold bring in{" "}
                              <span className="font-mono font-bold text-emerald-800">
                                2 × Rs. 24.50 = Rs. 49.00 ≈ Rs. 48.00
                              </span>{" "}
                              (exact discrete quadratic balance), keeping total revenue at exactly Rs. 2,400!
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

              {/* Q4: Scenic 48 km Highway Race with Milestones */}
              {config.scenarioType === "speed_time" && (
                <div className="space-y-4">
                    {/* Top Race Controls Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-gradient-to-r from-blue-50/80 via-slate-50 to-emerald-50/80 border border-slate-200">
                      <div className="flex items-center gap-3">
                        <span className="flex h-11 w-14 items-center justify-center rounded-xl bg-blue-100/80 text-blue-800 shadow-2xs p-1">
                          <CyclistVectorSvg color="blue" />
                        </span>
                        <div>
                          <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500">
                            Journey Distance Invariant
                          </div>
                          <div className="text-base font-black text-slate-900 flex items-center gap-2">
                            <span>48 km Course</span>
                            <span className="text-xs font-normal text-slate-500 font-sans">
                              (Distance = Speed × Time)
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSliderVal(8)}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold font-mono transition-all cursor-pointer ${
                            sliderVal === 8
                              ? "bg-[#00A890] text-white shadow-xs"
                              : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-2xs"
                          }`}
                        >
                          {sliderVal === 8
                            ? "✓ At Solution: 8 km/h (6h)"
                            : "Snap to 8 km/h"}
                        </button>

                        <button
                          type="button"
                          onClick={() => setIsRacing(true)}
                          className="px-4 py-1.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-bold font-mono transition-all cursor-pointer shadow-xs flex items-center gap-1.5"
                        >
                          {isRacing ? (
                            <>
                              <Clock className="w-3.5 h-3.5 animate-spin text-amber-400" />
                              <span>Racing...</span>
                            </>
                          ) : (
                            <>
                              <Flag className="w-3.5 h-3.5 text-amber-400" />
                              <span>Start Race</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Highway Track Arena */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 text-white space-y-4 shadow-inner">
                      {/* Distance Milestone Headers */}
                      <div className="relative flex justify-between text-[10px] font-mono font-bold text-slate-400 px-2 pb-1 border-b border-slate-800">
                        <span className="flex items-center gap-1">
                          <Flag className="w-3 h-3 text-emerald-400" /> 0 km (Start)
                        </span>
                        <span>12 km</span>
                        <span>24 km (Halfway)</span>
                        <span>36 km</span>
                        <span className="text-amber-400 font-black flex items-center gap-1">
                          <Trophy className="w-3 h-3 text-amber-400" /> 48 km (Finish)
                        </span>
                      </div>

                      {/* Lane 1: Rider A (Uniform Speed: v) */}
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-xs font-mono">
                          <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
                            Rider A (Uniform Speed: {sliderVal.toFixed(1)} km/h)
                          </span>
                          <span className="text-emerald-300 font-black">
                            Finish Time: {(48 / sliderVal).toFixed(2)} hours
                          </span>
                        </div>
                        <div className="relative w-full h-12 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden flex items-center px-3">
                          {/* Lane markings */}
                          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 border-b border-dashed border-slate-800 pointer-events-none" />
                          <div className="absolute right-4 top-0 bottom-0 w-1 bg-red-500/80 z-10" />

                          <motion.div
                            className="drop-shadow-md z-20 flex items-center gap-1.5"
                            style={{
                              transform: `translateX(${
                                isRacing
                                  ? raceProgressA * 4.8
                                  : Math.min(480, (sliderVal / 18) * 480)
                              }px)`,
                            }}
                          >
                            <CyclistVectorSvg color="emerald" />
                            <span className="text-[10px] font-mono font-bold bg-emerald-500/90 text-white px-1.5 py-0.5 rounded shadow-xs">
                              {sliderVal.toFixed(0)} km/h
                            </span>
                          </motion.div>
                        </div>
                      </div>

                      {/* Lane 2: Rider B (Slower Speed: v - 2) */}
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-xs font-mono">
                          <span className="text-blue-400 font-bold flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-blue-400 inline-block" />
                            Rider B (Slower Speed: {(sliderVal - 2).toFixed(1)} km/h)
                          </span>
                          <span className="text-blue-300 font-black">
                            Finish Time:{" "}
                            {sliderVal > 2
                              ? `${(48 / (sliderVal - 2)).toFixed(2)} hours`
                              : "∞"}
                          </span>
                        </div>
                        <div className="relative w-full h-12 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden flex items-center px-3">
                          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 border-b border-dashed border-slate-800 pointer-events-none" />
                          <div className="absolute right-4 top-0 bottom-0 w-1 bg-red-500/80 z-10" />

                          <motion.div
                            className="drop-shadow-md z-20 flex items-center gap-1.5"
                            style={{
                              transform: `translateX(${
                                isRacing
                                  ? raceProgressB * 4.8
                                  : Math.min(
                                      480,
                                      (Math.max(0, sliderVal - 2) / 18) * 480,
                                    )
                              }px)`,
                            }}
                          >
                            <CyclistVectorSvg color="blue" />
                            <span className="text-[10px] font-mono font-bold bg-blue-500/90 text-white px-1.5 py-0.5 rounded shadow-xs">
                              {(sliderVal - 2).toFixed(0)} km/h
                            </span>
                          </motion.div>
                        </div>
                      </div>
                    </div>

                    {/* Delay Time Equilibrium Banner */}
                    <div
                      className={`p-4 rounded-2xl border transition-all ${
                        sliderVal === 8
                          ? "bg-emerald-50/90 border-emerald-300 shadow-xs"
                          : "bg-slate-50 border-slate-200"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-bold text-lg ${
                              sliderVal === 8
                                ? "bg-[#00A890] text-white shadow-xs"
                                : "bg-slate-200 text-slate-600"
                            }`}
                          >
                            {sliderVal === 8 ? (
                              <CheckCircle2 className="w-5 h-5 text-white" />
                            ) : (
                              <Clock className="w-5 h-5 text-slate-600" />
                            )}
                          </span>
                          <div>
                            <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">
                              Time Delay Condition (Target: 2.00 hours more)
                            </div>
                            <div className="text-base font-black text-slate-900 flex flex-wrap items-center gap-2 mt-0.5">
                              <span>
                                {sliderVal > 2
                                  ? `Time B (${(48 / (sliderVal - 2)).toFixed(2)} h) − Time A (${(48 / sliderVal).toFixed(2)} h) = `
                                  : "Time difference = "}
                              </span>
                              <span
                                className={`font-mono ${
                                  sliderVal === 8
                                    ? "text-[#00A890] font-black text-lg"
                                    : "text-amber-600"
                                }`}
                              >
                                {sliderVal > 2
                                  ? `${(48 / (sliderVal - 2) - 48 / sliderVal).toFixed(2)} hours`
                                  : "∞"}
                              </span>
                            </div>
                          </div>
                        </div>

                        {sliderVal === 8 ? (
                          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-bold">
                            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                            <span>Exact Delay Found: 2.00 Hours!</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold font-mono">
                            <span>
                              {sliderVal > 2 &&
                              48 / (sliderVal - 2) - 48 / sliderVal > 2
                                ? `Delay too long by ${(
                                    48 / (sliderVal - 2) -
                                    48 / sliderVal -
                                    2
                                  ).toFixed(2)} h`
                                : `Delay too short by ${(
                                    2 -
                                    (48 / (sliderVal - 2) - 48 / sliderVal)
                                  ).toFixed(2)} h`}
                            </span>
                          </div>
                        )}
                      </div>

                      {sliderVal === 8 && (
                        <div className="mt-3 pt-3 border-t border-emerald-200 text-xs text-emerald-950 space-y-1.5">
                          <div className="flex items-start gap-2">
                            <Lightbulb className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                            <div>
                            <strong>Physical Solution:</strong> At uniform speed of <strong>8 km/h</strong>, the cyclist completes the 48 km in{" "}
                            <span className="font-mono font-bold text-emerald-800">
                              48 ÷ 8 = 6 hours
                            </span>.
                            <br />
                            Travelling 2 km/h slower (at <strong>6 km/h</strong>), the journey takes{" "}
                            <span className="font-mono font-bold text-emerald-800">
                              48 ÷ 6 = 8 hours
                            </span>{" "}
                            (exactly <strong>2 hours longer</strong>).
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Q5: Interactive Bricklayer Construction Site */}
              {config.scenarioType === "work_rate" && (
                <div className="space-y-4">
                  {/* Fixed 12-Day Shared Target Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-gradient-to-r from-emerald-50/80 via-slate-50 to-blue-50/80 border border-slate-200">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 text-xl shadow-2xs">
                        <Building2 className="w-5 h-5 text-emerald-700" />
                      </span>
                      <div>
                        <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500">
                          Shared Work Schedule Invariant
                        </div>
                        <div className="text-base font-black text-slate-900 flex items-center gap-2">
                          <span>12 Days Together</span>
                          <span className="text-xs font-normal text-slate-500 font-sans">
                            (Shared project completion deadline)
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSliderVal(20)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold font-mono transition-all cursor-pointer ${
                          sliderVal === 20
                            ? "bg-[#00A890] text-white shadow-xs"
                            : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-2xs"
                        }`}
                      >
                        {sliderVal === 20
                          ? "✓ At Solution: Hadi 20 Days"
                          : "Snap to 20 Days"}
                      </button>
                    </div>
                  </div>

                  {/* Worker Contributions Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Abdul Hadi */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-b from-emerald-50/40 via-white to-emerald-50/20 border border-emerald-200 shadow-2xs space-y-2">
                      <div className="flex items-center justify-between border-b border-emerald-100 pb-2">
                        <div className="flex items-center gap-2">
                          <WorkerVectorSvg role="hadi" />
                          <span className="text-xs font-bold font-mono text-emerald-950 uppercase tracking-wider">
                            Abdul Hadi (Faster Worker)
                          </span>
                        </div>
                        <span className="text-xs font-black font-mono text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded-lg border border-emerald-300">
                          {sliderVal} Days Solo
                        </span>
                      </div>
                      <div className="text-sm text-slate-700 space-y-1">
                        <div>
                          Daily Rate:{" "}
                          <span className="font-mono font-bold text-emerald-700">
                            1/{sliderVal} ({(100 / sliderVal).toFixed(1)}%/day)
                          </span>
                        </div>
                        <div>
                          Contribution in 12 Days:{" "}
                          <span className="font-mono font-black text-emerald-700 text-base">
                            {((12 / sliderVal) * 100).toFixed(1)}% of Wall
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Abdullah */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-b from-blue-50/40 via-white to-blue-50/20 border border-blue-200 shadow-2xs space-y-2">
                      <div className="flex items-center justify-between border-b border-blue-100 pb-2">
                        <div className="flex items-center gap-2">
                          <WorkerVectorSvg role="abdullah" />
                          <span className="text-xs font-bold font-mono text-blue-950 uppercase tracking-wider">
                            Abdullah (+10 Days Longer)
                          </span>
                        </div>
                        <span className="text-xs font-black font-mono text-blue-800 bg-blue-100/80 px-2 py-0.5 rounded-lg border border-blue-300">
                          {sliderVal + 10} Days Solo
                        </span>
                      </div>
                      <div className="text-sm text-slate-700 space-y-1">
                        <div>
                          Daily Rate:{" "}
                          <span className="font-mono font-bold text-blue-700">
                            1/{sliderVal + 10} (
                            {(100 / (sliderVal + 10)).toFixed(1)}%/day)
                          </span>
                        </div>
                        <div>
                          Contribution in 12 Days:{" "}
                          <span className="font-mono font-black text-blue-700 text-base">
                            {((12 / (sliderVal + 10)) * 100).toFixed(1)}% of Wall
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 100-Brick Construction Progress Visualization */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3">
                    <div className="flex flex-wrap items-center justify-between text-xs font-mono">
                      <span className="font-bold text-slate-800">
                        12-Day Combined Wall Construction:
                      </span>
                      <span className="font-black text-base text-[#00A890]">
                        {(
                          (12 / sliderVal + 12 / (sliderVal + 10)) *
                          100
                        ).toFixed(1)}
                        % Complete (Target: 100.0%)
                      </span>
                    </div>

                    {/* Stacked Percentage Progress Bar */}
                    <div className="w-full bg-slate-100 h-6 rounded-xl overflow-hidden p-1 border border-slate-200 flex">
                      <div
                        className="bg-emerald-500 h-full rounded-l-lg transition-all duration-300 flex items-center justify-center text-[10px] font-mono font-black text-white"
                        style={{
                          width: `${Math.min(
                            100,
                            (12 / sliderVal) * 100,
                          )}%`,
                        }}
                      >
                        {sliderVal >= 15
                          ? `Hadi ${((12 / sliderVal) * 100).toFixed(0)}%`
                          : ""}
                      </div>
                      <div
                        className="bg-blue-500 h-full rounded-r-lg transition-all duration-300 flex items-center justify-center text-[10px] font-mono font-black text-white"
                        style={{
                          width: `${Math.min(
                            Math.max(
                              0,
                              100 - (12 / sliderVal) * 100,
                            ),
                            (12 / (sliderVal + 10)) * 100,
                          )}%`,
                        }}
                      >
                        {sliderVal >= 15
                          ? `Abdullah ${((12 / (sliderVal + 10)) * 100).toFixed(0)}%`
                          : ""}
                      </div>
                    </div>

                    {/* Legend & 100% Milestone Status */}
                    <div className="flex flex-wrap items-center justify-between text-xs pt-1">
                      <div className="flex items-center gap-4 text-[11px] font-mono text-slate-600">
                        <span className="flex items-center gap-1.5">
                          <span className="w-3 h-3 rounded bg-emerald-500 inline-block" />
                          Hadi: {((12 / sliderVal) * 100).toFixed(1)}%
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="w-3 h-3 rounded bg-blue-500 inline-block" />
                          Abdullah: {((12 / (sliderVal + 10)) * 100).toFixed(1)}%
                        </span>
                      </div>

                      {sliderVal === 20 ? (
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-900 font-bold font-mono flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                          Exact 100% Team Balance Reached!
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 font-bold font-mono">
                          {12 / sliderVal + 12 / (sliderVal + 10) > 1.0
                            ? `Wall overbuilt by +${(
                                (12 / sliderVal +
                                  12 / (sliderVal + 10) -
                                  1.0) *
                                100
                              ).toFixed(1)}%`
                            : `Wall incomplete by −${(
                                (1.0 -
                                  (12 / sliderVal +
                                    12 / (sliderVal + 10))) *
                                100
                              ).toFixed(1)}%`}
                        </span>
                      )}
                    </div>

                    {sliderVal === 20 && (
                      <div className="mt-3 pt-3 border-t border-emerald-100 text-xs text-emerald-950 space-y-1">
                        <p className="font-semibold flex items-center gap-1.5">
                          <Lightbulb className="w-4 h-4 text-emerald-700 shrink-0" />
                          <span><strong>Work Synergy:</strong> Abdul Hadi working alone would take <strong>20 days</strong> (doing 5% per day).</span>
                        </p>
                        <p className="text-emerald-800">
                          Abdullah working alone takes <strong>30 days</strong> (doing 3.33% per day). Together, in 12 days:{" "}
                          <strong>(12 × 5%) + (12 × 3.33%) = 60% + 40% = 100%</strong> of the work!
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Mathematical Graph View */}
          {(viewMode === "graph" || viewMode === "both") && (
            <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-2 border-b border-slate-100 pb-3">
                <span className="font-bold text-slate-800 flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-teal-50 text-[#00A890]">
                    <span className="material-symbols-outlined text-[15px]">
                      show_chart
                    </span>
                  </span>
                  Mathematical Function &amp; Solution Intersection
                </span>
                <div className="flex items-center gap-4 text-xs font-mono">
                  <span className="flex items-center gap-1.5 text-emerald-600 font-bold">
                    <span className="w-3 h-0.5 bg-emerald-500 inline-block"></span>
                    <span
                      dangerouslySetInnerHTML={{
                        __html: renderLatexToHtml(config.curveLatex),
                      }}
                    />
                  </span>
                  <span className="flex items-center gap-1.5 text-amber-600 font-bold">
                    <span className="w-3 h-0.5 bg-amber-500 inline-block"></span>
                    <span
                      dangerouslySetInnerHTML={{
                        __html: renderLatexToHtml(config.targetLineLatex),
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
                  {[10, 20, 30, 50, 80, 100, 140].map((gx) => {
                    if (
                      gx < config.svgBounds.xMin ||
                      gx > config.svgBounds.xMax
                    )
                      return null;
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
                    y1={toSvgY(config.targetLineVal)}
                    x2={svgWidth - padding}
                    y2={toSvgY(config.targetLineVal)}
                    stroke="#fbbf24"
                    strokeWidth="1.8"
                    strokeDasharray="4 3"
                  />

                  <path
                    d={curvePath}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="2.5"
                  />

                  <circle
                    cx={toSvgX(config.solutionValue)}
                    cy={toSvgY(config.targetLineVal)}
                    r="5.5"
                    fill="#10b981"
                    stroke="#ffffff"
                    strokeWidth="1.8"
                  />
                  <text
                    x={toSvgX(config.solutionValue)}
                    y={toSvgY(config.targetLineVal) - 10}
                    fill="#6ee7b7"
                    fontSize="10"
                    textAnchor="middle"
                    fontFamily="monospace"
                    fontWeight="bold"
                  >
                    Solution ({config.solutionValue})
                  </text>

                  {config.plotCurve(sliderVal) !== null && (
                    <g>
                      <line
                        x1={toSvgX(sliderVal)}
                        y1={padding}
                        x2={toSvgX(sliderVal)}
                        y2={svgHeight - padding}
                        stroke="#38bdf8"
                        strokeWidth="1"
                        strokeDasharray="2 2"
                      />
                      <circle
                        cx={toSvgX(sliderVal)}
                        cy={toSvgY(config.plotCurve(sliderVal)!)}
                        r="4.5"
                        fill="#38bdf8"
                        stroke="#0f172a"
                        strokeWidth="1.5"
                      />
                    </g>
                  )}
                </svg>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
