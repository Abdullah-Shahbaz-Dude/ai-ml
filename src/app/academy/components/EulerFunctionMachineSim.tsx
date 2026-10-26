"use client";

import { useState } from "react";
import { motion } from "motion/react";

type FunctionChoice = "poly" | "quad";

export default function EulerFunctionMachineSim() {
  const [func, setFunc] = useState<FunctionChoice>("poly");
  const [inputVal, setInputVal] = useState<number>(1);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const presets = [-2, -1, 0, 1, 2, 3];

  const handleSelect = (val: number) => {
    setInputVal(val);
    setIsProcessing(true);
    setTimeout(() => setIsProcessing(false), 260);
  };

  // Polynomial f(x) = x³ - 2x² + 4x - 1
  const evalPoly = (x: number) => Math.pow(x, 3) - 2 * Math.pow(x, 2) + 4 * x - 1;
  const polySteps = (x: number) => {
    const x3 = Math.pow(x, 3);
    const x2_term = -2 * Math.pow(x, 2);
    const x_term = 4 * x;
    return `(${x})³ - 2(${x})² + 4(${x}) - 1 = ${x3} ${x2_term >= 0 ? "+ " + x2_term : x2_term} ${x_term >= 0 ? "+ " + x_term : x_term} - 1 = ${evalPoly(x)}`;
  };

  // Quadratic f(x) = x²
  const evalQuad = (x: number) => Math.pow(x, 2);
  const quadSteps = (x: number) => `(${x})² = ${evalQuad(x)}`;

  const result = func === "poly" ? evalPoly(inputVal) : evalQuad(inputVal);
  const steps = func === "poly" ? polySteps(inputVal) : quadSteps(inputVal);

  return (
    <div className="my-6 not-prose w-full rounded-3xl border-2 border-slate-200/90 bg-white p-5 sm:p-7 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="text-[11px] sm:text-xs font-mono font-bold uppercase tracking-wider text-[#00A890]">
            Euler Computing Machine • 2.1.2
          </div>
          <h3 className="text-lg sm:text-2xl font-bold text-[#0F172A] mt-0.5">
            Notation & Value of a Function
          </h3>
        </div>

        {/* Function Chooser */}
        <div className="flex items-center bg-slate-100/90 p-1 rounded-2xl border border-slate-200/80 text-xs font-bold font-mono self-start sm:self-auto gap-1">
          <button
            type="button"
            onClick={() => {
              setFunc("poly");
              setIsProcessing(true);
              setTimeout(() => setIsProcessing(false), 260);
            }}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
              func === "poly"
                ? "bg-[#0F172A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            f(x) = x³ - 2x² + 4x - 1
          </button>
          <button
            type="button"
            onClick={() => {
              setFunc("quad");
              setIsProcessing(true);
              setTimeout(() => setIsProcessing(false), 260);
            }}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
              func === "quad"
                ? "bg-[#0F172A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            f(x) = x²
          </button>
        </div>
      </div>

      {/* Interactive Euler Machine Visual Pipeline */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
        {/* Left: Input Selection (5 cols) */}
        <div className="md:col-span-5 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 sm:p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-sm text-[#00A890]">input</span>
              Choose Input (x):
            </span>
            <p className="text-xs text-slate-600">
              Euler: <em>"Input x is the independent variable fed into the machine."</em>
            </p>

            {/* Presets */}
            <div className="grid grid-cols-3 gap-2 pt-1 font-mono">
              {presets.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleSelect(val)}
                  className={`py-2 px-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    inputVal === val
                      ? "bg-[#0F172A] text-white shadow-sm ring-2 ring-slate-400"
                      : "bg-white text-slate-700 border border-slate-200 hover:border-[#00D2B4]"
                  }`}
                >
                  x = {val}
                </button>
              ))}
            </div>
          </div>

          {/* Stepper */}
          <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs font-mono font-bold">
            <span className="text-slate-500">Fine Adjust:</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleSelect(inputVal - 1)}
                className="w-7 h-7 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer text-base"
              >
                -
              </button>
              <span className="bg-white px-3 py-1 rounded-lg border border-slate-200 text-[#00A890]">
                {inputVal}
              </span>
              <button
                type="button"
                onClick={() => handleSelect(inputVal + 1)}
                className="w-7 h-7 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer text-base"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Right: Computing Machine & Output Drop (7 cols) */}
        <div className="md:col-span-7 rounded-2xl border border-teal-200/80 bg-gradient-to-br from-[#F0FDFB] to-slate-50/50 p-5 flex flex-col justify-between space-y-4 shadow-inner">
          {/* Machine Header */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#00A890] flex items-center gap-1.5">
              <span className="material-symbols-outlined text-sm">memory</span>
              Computing Machine: y = f(x)
            </span>
            <span className="text-[11px] font-mono text-slate-500 bg-white px-2 py-0.5 rounded border border-teal-100">
              Leonhard Euler (1734)
            </span>
          </div>

          {/* Internal Operation Chamber */}
          <div className="rounded-xl border border-teal-200 bg-white/95 p-4 space-y-2 shadow-2xs font-mono">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Internal Algebraic Substitution:
            </div>
            <div className="text-xs text-slate-700 font-semibold break-all">
              {steps}
            </div>
          </div>

          {/* Output Dispenser Tray */}
          <div className="rounded-2xl border-2 border-[#00A890] bg-white p-4 flex items-center justify-between shadow-sm">
            <div>
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                Output Value (Image of x):
              </span>
              <div className="font-mono text-base sm:text-lg font-black text-[#0F172A] mt-0.5">
                f({inputVal}) ={" "}
                <motion.span
                  key={`${func}-${inputVal}`}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.2 }}
                  className="text-[#00A890]"
                >
                  {result}
                </motion.span>
              </div>
            </div>

            <div className="w-10 h-10 rounded-full bg-[#E6FAF7] border border-[#00D2B4]/40 flex items-center justify-center text-[#00A890]">
              <span className="material-symbols-outlined text-xl">output</span>
            </div>
          </div>
        </div>
      </div>

      {/* Note */}
      <div className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4 text-xs text-slate-600 leading-relaxed font-sans">
        <strong>Euler's Rule:</strong> The value <span className="font-mono font-bold text-[#0F172A]">{result}</span> is called the <em>value</em> of $f$ at {inputVal}, or the <em>image</em> of {inputVal} under $f$. Notice how every single input produces exactly one definite number!
      </div>
    </div>
  );
}
