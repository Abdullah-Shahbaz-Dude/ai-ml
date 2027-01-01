"use client";

import SimulationIcon from "./SimulationIcon";
import { useState } from "react";

type MappingMode = "square" | "linear";

interface DomainItem {
  x: number;
  label: string;
}

interface CodomainItem {
  y: number;
  label: string;
}

export default function DomainCodomainRangeSim() {
  const [mode, setMode] = useState<MappingMode>("square");
  const [activeX, setActiveX] = useState<number | null>(null);

  // Mode 1: f(x) = x^2
  const squareDomain: DomainItem[] = [
    { x: -2, label: "-2" },
    { x: -1, label: "-1" },
    { x: 0, label: "0" },
    { x: 1, label: "1" },
    { x: 2, label: "2" },
  ];

  const squareCodomain: CodomainItem[] = [
    { y: -2, label: "-2" },
    { y: -1, label: "-1" },
    { y: 0, label: "0" },
    { y: 1, label: "1" },
    { y: 2, label: "2" },
    { y: 3, label: "3" },
    { y: 4, label: "4" },
    { y: 5, label: "5" },
  ];

  // Mode 2: g(x) = 2x + 1
  const linearDomain: DomainItem[] = [
    { x: 1, label: "1" },
    { x: 2, label: "2" },
    { x: 3, label: "3" },
    { x: 4, label: "4" },
  ];

  const linearCodomain: CodomainItem[] = [
    { y: 1, label: "1" },
    { y: 2, label: "2" },
    { y: 3, label: "3" },
    { y: 4, label: "4" },
    { y: 5, label: "5" },
    { y: 6, label: "6" },
    { y: 7, label: "7" },
    { y: 8, label: "8" },
    { y: 9, label: "9" },
  ];

  const currentDomain = mode === "square" ? squareDomain : linearDomain;
  const currentCodomain = mode === "square" ? squareCodomain : linearCodomain;

  const computeY = (x: number) => (mode === "square" ? x * x : 2 * x + 1);

  // Compute all actual outputs (Range)
  const rangeValues = Array.from(new Set(currentDomain.map((item) => computeY(item.x))));

  return (
    <div className="my-6 not-prose w-full rounded-3xl border-2 border-slate-200/90 bg-white p-5 sm:p-7 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="text-[11px] sm:text-xs font-mono font-bold uppercase tracking-wider text-[#00A890]">
            Interactive Sets Visualizer • 2.1.1
          </div>
          <h3 className="text-lg sm:text-2xl font-bold text-[#0F172A] mt-0.5">
            Domain, Codomain & Range
          </h3>
        </div>

        {/* Function Rule Tabs */}
        <div className="flex items-center bg-slate-100/90 p-1 rounded-2xl border border-slate-200/80 text-xs font-bold font-mono self-start sm:self-auto gap-1">
          <button
            type="button"
            onClick={() => {
              setMode("square");
              setActiveX(null);
            }}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
              mode === "square"
                ? "bg-[#0F172A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            f(x) = x²
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("linear");
              setActiveX(null);
            }}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
              mode === "linear"
                ? "bg-[#0F172A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            g(x) = 2x + 1
          </button>
        </div>
      </div>

      {/* Main Mapping Canvas */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        {/* Domain Set X (4 cols) */}
        <div className="md:col-span-4 rounded-2xl border-2 border-indigo-200 bg-indigo-50/40 p-4 sm:p-5 text-center space-y-3">
          <div className="flex items-center justify-between text-xs font-mono font-bold text-indigo-700 uppercase tracking-wider">
            <span>Domain (Set X)</span>
            <span className="text-[10px] bg-indigo-100 px-2 py-0.5 rounded-full">Inputs</span>
          </div>
          <p className="text-[11px] text-slate-500 font-sans text-left">
            Allowed inputs. Click any button to trace its output:
          </p>

          <div className="flex flex-col gap-2 font-mono">
            {currentDomain.map((item) => {
              const isSelected = activeX === item.x;
              return (
                <button
                  key={item.x}
                  type="button"
                  onClick={() => setActiveX(isSelected ? null : item.x)}
                  className={`py-2 px-3 rounded-xl border text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-between ${
                    isSelected
                      ? "bg-indigo-600 text-white border-indigo-700 shadow-sm ring-2 ring-indigo-200"
                      : "bg-white text-indigo-950 border-indigo-200/80 hover:bg-indigo-50 hover:border-indigo-300"
                  }`}
                >
                  <span>x = {item.label}</span>
                  <span className="text-[10px] opacity-75 font-sans">
                    {isSelected ? "Active" : "Click"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Central Machine Indicator (4 cols) */}
        <div className="md:col-span-4 flex flex-col items-center justify-center p-3 text-center space-y-2">
          <div className="w-10 h-10 rounded-full bg-[#E6FAF7] border border-[#00D2B4]/40 flex items-center justify-center text-[#00A890]">
            <SimulationIcon name="sync_alt" className="text-xl"/>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-2xs space-y-1 w-full text-center">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">
              Rule of Correspondence
            </span>
            <div className="font-mono text-sm font-black text-[#0F172A]">
              {mode === "square" ? "y = f(x) = x²" : "y = g(x) = 2x + 1"}
            </div>
          </div>

          {activeX !== null ? (
            <div className="rounded-xl border border-teal-200 bg-[#F0FDFB] p-2.5 text-xs font-mono font-bold text-[#00A890] w-full animate-fadeIn">
              f({activeX}) → {computeY(activeX)}
            </div>
          ) : (
            <div className="text-[11px] text-slate-400 font-mono">
              Click an input or see Range in green →
            </div>
          )}
        </div>

        {/* Codomain & Range Set Y (4 cols) */}
        <div className="md:col-span-4 rounded-2xl border-2 border-emerald-200 bg-emerald-50/30 p-4 sm:p-5 text-center space-y-3">
          <div className="flex items-center justify-between text-xs font-mono font-bold text-emerald-800 uppercase tracking-wider">
            <span>Codomain (Set Y)</span>
            <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
              Possible
            </span>
          </div>
          <p className="text-[11px] text-slate-500 font-sans text-left">
            Green slots = <strong>Range</strong> (actual outputs). Grey = empty slots:
          </p>

          <div className="flex flex-col gap-1.5 font-mono max-h-[260px] overflow-y-auto pr-1">
            {currentCodomain.map((item) => {
              const isHit = rangeValues.includes(item.y);
              const isTargeted = activeX !== null && computeY(activeX) === item.y;

              return (
                <div
                  key={item.y}
                  className={`py-1.5 px-3 rounded-xl border text-xs font-mono font-bold flex items-center justify-between transition-all ${
                    isTargeted
                      ? "bg-emerald-600 text-white border-emerald-700 shadow-sm ring-2 ring-emerald-300"
                      : isHit
                      ? "bg-emerald-100 text-emerald-900 border-emerald-300"
                      : "bg-slate-100/70 text-slate-400 border-slate-200/80"
                  }`}
                >
                  <span>y = {item.label}</span>
                  <span className="text-[10px] font-sans font-medium">
                    {isHit ? "In Range ✅" : "Empty Slot"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Pedagogical Callout */}
      <div className="rounded-2xl border border-teal-200/80 bg-slate-50/70 p-4 sm:p-5 space-y-2 text-xs">
        <div className="font-bold text-[#0F172A] flex items-center gap-1.5 uppercase tracking-wider text-[11px] font-mono">
          <SimulationIcon name="verified" className="text-sm text-[#00A890]"/>
          Key Takeaway: Range is a subset of Codomain
        </div>
        <p className="text-slate-600 leading-relaxed font-sans">
          The <strong>Codomain</strong> is the shelf of all values the function <em>could</em> map into. The <strong>Range</strong> is the actual set of outputs produced:{" "}
          <span className="font-mono font-bold text-[#00A890]">
            Range = &#123;{rangeValues.sort((a, b) => a - b).join(", ")}&#125;
          </span>
          . Notice how slots like <span className="font-mono">-2, -1</span> are in the Codomain but <strong>never</strong> in the Range because a real number squared is never negative!
        </p>
      </div>
    </div>
  );
}
