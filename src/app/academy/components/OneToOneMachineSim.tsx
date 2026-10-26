"use client";

import { useState } from "react";

type RuleType = "square" | "linear";

export default function OneToOneMachineSim() {
  const [rule, setRule] = useState<RuleType>("square");
  const [selectedX, setSelectedX] = useState<number>(2);
  const [isDropping, setIsDropping] = useState<boolean>(false);

  const squareButtons = [-3, -2, -1, 0, 1, 2, 3];
  const linearButtons = [0, 1, 2, 3, 4, 5];

  const handleSelect = (x: number) => {
    setSelectedX(x);
    setIsDropping(true);
    setTimeout(() => setIsDropping(false), 250);
  };

  const handleSwitchRule = (newRule: RuleType) => {
    setRule(newRule);
    setSelectedX(newRule === "square" ? 2 : 3);
    setIsDropping(true);
    setTimeout(() => setIsDropping(false), 250);
  };

  // Compute output
  const outputY = rule === "square" ? selectedX * selectedX : 2 * selectedX + 1;

  return (
    <div className="my-8 not-prose max-w-2xl mx-auto rounded-3xl border-2 border-slate-200/90 bg-white p-6 sm:p-8 shadow-sm space-y-6">
      {/* Header & Rule Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#00A890]">
            Interactive Number Machine
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-[#0F172A] mt-0.5">
            Testing: Is it One-to-One?
          </h3>
        </div>

        {/* Rule Switcher Tabs */}
        <div className="flex items-center bg-slate-100/80 p-1 rounded-xl border border-slate-200/80 text-xs font-bold font-mono">
          <button
            type="button"
            onClick={() => handleSwitchRule("square")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              rule === "square"
                ? "bg-[#0F172A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            f(x) = x²
          </button>
          <button
            type="button"
            onClick={() => handleSwitchRule("linear")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              rule === "linear"
                ? "bg-[#0F172A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            f(x) = 2x + 1
          </button>
        </div>
      </div>

      {/* Instructions */}
      <p className="text-sm sm:text-base text-slate-700 font-medium">
        {rule === "square" ? (
          <>
            Press different buttons (try <strong>2</strong> and <strong>-2</strong>) to see what comes out:
          </>
        ) : (
          <>
            Press any number button to double and add 1 (try <strong>3</strong>):
          </>
        )}
      </p>

      {/* Big Number Buttons Grid */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
        {(rule === "square" ? squareButtons : linearButtons).map((btn) => {
          const isSelected = selectedX === btn;
          return (
            <button
              key={btn}
              type="button"
              onClick={() => handleSelect(btn)}
              className={`h-14 w-14 sm:h-16 sm:w-16 rounded-2xl font-mono text-lg sm:text-xl font-extrabold border-2 transition-all cursor-pointer flex flex-col items-center justify-center ${
                isSelected
                  ? "border-[#00D2B4] bg-[#0F172A] text-white shadow-md scale-105"
                  : "border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              <span className="text-[10px] font-sans font-bold text-slate-400 -mb-0.5">Press</span>
              <span>{btn}</span>
            </button>
          );
        })}
      </div>

      {/* Output Tray */}
      <div className="rounded-2xl border-2 border-slate-300 bg-gradient-to-b from-slate-100 to-slate-200/80 p-4 sm:p-5 text-center shadow-inner relative overflow-hidden">
        <div className="text-xs font-mono font-bold tracking-widest text-slate-500 uppercase mb-2">
          ▼ MACHINE OUTPUT (RESULT TRAY) ▼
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
              <span className="text-3xl font-mono font-black text-[#00A890]">
                {outputY}
              </span>
              <div className="text-left font-mono border-l pl-3 border-slate-200">
                <div className="text-xs sm:text-sm font-bold text-slate-800">
                  {rule === "square"
                    ? `(${selectedX})² = ${outputY}`
                    : `2(${selectedX}) + 1 = ${outputY}`}
                </div>
                <div className="text-[11px] text-slate-500">
                  Button pressed: x = {selectedX}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* The Detective Test: Reverse Engineering (Can you tell which button was pressed?) */}
      <div
        className={`rounded-2xl p-5 sm:p-6 transition-all border-2 ${
          rule === "square"
            ? "border-amber-200 bg-amber-50/70 text-amber-950"
            : "border-emerald-200 bg-emerald-50/70 text-emerald-950"
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-black/5 pb-3">
          <div className="flex items-center gap-2.5">
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-xl text-white font-bold ${
                rule === "square" ? "bg-amber-600" : "bg-emerald-600"
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">
                {rule === "square" ? "help" : "check"}
              </span>
            </span>
            <span className="text-base sm:text-lg font-bold">
              {rule === "square"
                ? "NOT ONE-TO-ONE (Many-to-One)"
                : "ONE-TO-ONE (Injective)"}
            </span>
          </div>

          <div className="font-mono text-sm sm:text-base font-extrabold">
            {rule === "square" ? (
              <span className="text-amber-800">f(2) = 4 and f(-2) = 4</span>
            ) : (
              <span className="text-emerald-800">Each input has a unique output</span>
            )}
          </div>
        </div>

        {/* Intuitive Explanation */}
        <div className="mt-3.5 space-y-2 text-sm sm:text-base leading-relaxed font-medium">
          {rule === "square" ? (
            <>
              <p>
                <strong>The Detective Question:</strong> If you see <strong>{outputY}</strong> in the tray, can you tell for sure which button made it?
              </p>
              <p className="text-slate-800">
                {outputY === 0 ? (
                  "For 0, only 0 gives 0."
                ) : (
                  <>
                    No! Both <strong>{Math.abs(selectedX)}</strong> and <strong>{-Math.abs(selectedX)}</strong> square to <strong>{outputY}</strong>. Because two different buttons share the same output, you can never run the machine backwards. <em>This machine is not one-to-one!</em>
                  </>
                )}
              </p>
            </>
          ) : (
            <>
              <p>
                <strong>The Detective Question:</strong> If you see <strong>{outputY}</strong> in the tray, can you tell which button made it?
              </p>
              <p className="text-slate-800">
                Yes, always! Solve 2({selectedX}) + 1 = {outputY} &rarr; <strong>x = {selectedX}</strong>. There is <strong>always exactly one possibility</strong>. No two buttons ever give the same result. <em>This machine is one-to-one!</em>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
