"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";

type SubpartMode = "i" | "ii" | "iii" | "iv" | "v" | "custom";

type Props = {
  initialSubpart?: SubpartMode;
};

export default function EulerFunctionMachineSim({ initialSubpart = "i" }: Props) {
  const [subpart, setSubpart] = useState<SubpartMode>(initialSubpart);
  const [customX, setCustomX] = useState<number>(1);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const triggerProcess = (fn: () => void) => {
    setIsProcessing(true);
    fn();
    setTimeout(() => setIsProcessing(false), 240);
  };

  // Polynomial f(x) = x³ - 2x² + 4x - 1
  const evalPoly = (x: number) => Math.pow(x, 3) - 2 * Math.pow(x, 2) + 4 * x - 1;
  const polySteps = (x: number) => {
    const x3 = Math.pow(x, 3);
    const x2_term = -2 * Math.pow(x, 2);
    const x_term = 4 * x;
    return `(${x})³ - 2(${x})² + 4(${x}) - 1 = ${x3} ${x2_term >= 0 ? "+ " + x2_term : x2_term} ${x_term >= 0 ? "+ " + x_term : x_term} - 1 = ${evalPoly(x)}`;
  };

  // Subpart configurations
  const subpartConfig = {
    i: {
      label: "(i) f(0)",
      inputLabel: "x = 0",
      substitution: "(0)³ - 2(0)² + 4(0) - 1 = 0 - 0 + 0 - 1",
      output: "-1",
      note: "At x = 0, all terms containing x vanish, leaving only the constant term -1.",
    },
    ii: {
      label: "(ii) f(1)",
      inputLabel: "x = 1",
      substitution: "(1)³ - 2(1)² + 4(1) - 1 = 1 - 2 + 4 - 1",
      output: "2",
      note: "At x = 1, coefficients simply add: 1 - 2 + 4 - 1 = 2.",
    },
    iii: {
      label: "(iii) f(-2)",
      inputLabel: "x = -2",
      substitution: "(-2)³ - 2(-2)² + 4(-2) - 1 = -8 - 2(4) - 8 - 1 = -8 - 8 - 8 - 1",
      output: "-25",
      note: "Carefully preserve signs: (-2)³ = -8, -2(-2)² = -8, 4(-2) = -8.",
    },
    iv: {
      label: "(iv) f(1 + x)",
      inputLabel: "input = (1 + x)",
      substitution: "(1 + x)³ - 2(1 + x)² + 4(1 + x) - 1 = (1 + 3x + 3x² + x³) - 2(1 + 2x + x²) + (4 + 4x) - 1",
      output: "x³ + x² + 3x + 2",
      note: "Algebraic input: Expand binomials (1 + x)³ and (1 + x)², then combine like terms.",
    },
    v: {
      label: "(v) f(1/x)",
      inputLabel: "input = 1/x (x ≠ 0)",
      substitution: "(1/x)³ - 2(1/x)² + 4(1/x) - 1",
      output: "1/x³ - 2/x² + 4/x - 1",
      note: "Rational substitution: Replace every occurrence of x with 1/x, requiring x ≠ 0.",
    },
    custom: {
      label: "Custom x",
      inputLabel: `x = ${customX}`,
      substitution: polySteps(customX),
      output: `${evalPoly(customX)}`,
      note: `Live evaluation of f(${customX}) on the polynomial computing machine.`,
    },
  };

  const current = subpartConfig[subpart];

  return (
    <div className="my-6 not-prose w-full rounded-3xl border-2 border-slate-200/90 bg-white p-5 sm:p-7 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="text-[11px] sm:text-xs font-mono font-bold uppercase tracking-wider text-[#00A890]">
            Euler Function Machine • Example 1
          </div>
          <h3 className="text-lg sm:text-2xl font-bold text-[#0F172A] mt-0.5">
            Evaluating f(x) = x³ - 2x² + 4x - 1
          </h3>
        </div>

        {/* Function Rule Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200/80 text-xs font-mono font-bold text-slate-800">
          <span className="material-symbols-outlined text-sm text-[#00A890]">functions</span>
          f(x) = x³ - 2x² + 4x - 1
        </div>
      </div>

      {/* Subpart Tabs */}
      <div className="space-y-2">
        <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">
          Select Sub-Part to Evaluate:
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {(["i", "ii", "iii", "iv", "v", "custom"] as SubpartMode[]).map((modeKey) => {
            const isActive = subpart === modeKey;
            return (
              <button
                key={modeKey}
                type="button"
                onClick={() => triggerProcess(() => setSubpart(modeKey))}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold font-mono transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? "bg-[#0F172A] text-white shadow-xs scale-[1.02]"
                    : "bg-slate-100/90 text-slate-700 hover:bg-slate-200/80 border border-slate-200/60"
                }`}
              >
                {subpartConfig[modeKey].label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Euler Machine Visual Pipeline */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
        {/* Left: Input Selection (5 cols) */}
        <div className="md:col-span-5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 sm:p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-sm text-[#00A890]">input</span>
              Input Feeder:
            </span>
            <p className="text-xs text-slate-600">
              Independent variable fed into Euler&apos;s computing machine:
            </p>

            {/* Current Active Input Card */}
            <div className="rounded-xl border border-slate-200 bg-white p-3 font-mono">
              <div className="text-[10px] uppercase font-bold text-slate-400">Fed Input:</div>
              <div className="text-base font-black text-[#0F172A] mt-0.5">
                {current.inputLabel}
              </div>
            </div>

            {/* Custom Input Controls (only if subpart === 'custom') */}
            {subpart === "custom" && (
              <div className="space-y-2 pt-2 border-t border-slate-200/60">
                <span className="text-[11px] font-mono font-bold text-slate-600">
                  Quick Numeric Inputs:
                </span>
                <div className="grid grid-cols-4 gap-1.5 font-mono">
                  {[-3, -1, 2, 3].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => triggerProcess(() => setCustomX(val))}
                      className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        customX === val
                          ? "bg-[#00A890] text-white"
                          : "bg-white text-slate-700 border border-slate-200 hover:border-[#00D2B4]"
                      }`}
                    >
                      x = {val}
                    </button>
                  ))}
                </div>

                {/* Stepper */}
                <div className="pt-2 flex items-center justify-between text-xs font-mono font-bold">
                  <span className="text-slate-500">Fine Adjust:</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => triggerProcess(() => setCustomX((prev) => prev - 1))}
                      className="w-7 h-7 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer text-base"
                    >
                      -
                    </button>
                    <span className="bg-white px-3 py-1 rounded-lg border border-slate-200 text-[#00A890]">
                      {customX}
                    </span>
                    <button
                      type="button"
                      onClick={() => triggerProcess(() => setCustomX((prev) => prev + 1))}
                      className="w-7 h-7 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer text-base"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="text-[11px] text-slate-500 italic">
            Each unique input corresponds to exactly one well-defined image.
          </div>
        </div>

        {/* Right: Computing Chamber & Output Tray (7 cols) */}
        <div className="md:col-span-7 rounded-2xl border border-teal-200/80 bg-gradient-to-br from-[#F0FDFB] to-slate-50/50 p-5 flex flex-col justify-between space-y-4 shadow-inner">
          {/* Chamber Header */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#00A890] flex items-center gap-1.5">
              <span className="material-symbols-outlined text-sm">memory</span>
              Internal Processing Chamber
            </span>
            <span className="text-[11px] font-mono text-slate-500 bg-white px-2 py-0.5 rounded border border-teal-100">
              Euler Notation y = f(x)
            </span>
          </div>

          {/* Chamber Algebraic Substitution */}
          <div className="rounded-xl border border-teal-200 bg-white/95 p-4 space-y-2 shadow-2xs font-mono">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Step-by-Step Substitution:
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={`${subpart}-${customX}`}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.15 }}
                className="text-xs text-slate-700 font-semibold break-all leading-relaxed"
              >
                {current.substitution}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Output Dispenser Tray */}
          <div className="rounded-2xl border-2 border-[#00A890] bg-white p-4 flex items-center justify-between shadow-sm">
            <div>
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                Computed Value / Output:
              </span>
              <div className="font-mono text-base sm:text-lg font-black text-[#0F172A] mt-0.5">
                Output ={" "}
                <motion.span
                  key={`out-${subpart}-${customX}`}
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.2 }}
                  className="text-[#00A890]"
                >
                  {current.output}
                </motion.span>
              </div>
            </div>

            <div className="w-10 h-10 rounded-full bg-[#E6FAF7] border border-[#00D2B4]/40 flex items-center justify-center text-[#00A890]">
              <span className="material-symbols-outlined text-xl">output</span>
            </div>
          </div>
        </div>
      </div>

      {/* Explanatory Note */}
      <div className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4 text-xs text-slate-700 leading-relaxed font-sans">
        <strong>Mathematical Insight:</strong> {current.note}
      </div>
    </div>
  );
}
