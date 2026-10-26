"use client";

import { useState } from "react";

interface SlotItem {
  code: string;
  name: string;
  icon: string;
  inStock: boolean;
}

const ITEMS: SlotItem[] = [
  { code: "B1", name: "Club Sandwich", icon: "🥪", inStock: true },
  { code: "B2", name: "Crispy Chips", icon: "🍟", inStock: true },
  { code: "B3", name: "Fresh Apple", icon: "🍎", inStock: true },
  { code: "B4", name: "Crispy Chips", icon: "🍟", inStock: true },
  { code: "B5", name: "Juice Box", icon: "🧃", inStock: true },
  { code: "B6", name: "Chocolate Bar", icon: "🍫", inStock: false },
];

export default function FunctionVendingMachineSim() {
  const [selected, setSelected] = useState<string>("B4");
  const [isGlitch, setIsGlitch] = useState<boolean>(false);
  const [isDropping, setIsDropping] = useState<boolean>(false);

  const currentItem = ITEMS.find((i) => i.code === selected);

  const handleSelect = (code: string) => {
    setIsGlitch(false);
    setSelected(code);
    setIsDropping(true);
    setTimeout(() => setIsDropping(false), 280);
  };

  const triggerGlitch = () => {
    setIsGlitch(true);
    setSelected("B4");
    setIsDropping(true);
    setTimeout(() => setIsDropping(false), 280);
  };

  return (
    <div className="my-8 not-prose max-w-2xl mx-auto rounded-3xl border-2 border-slate-200/90 bg-white p-6 sm:p-8 shadow-sm space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#00A890]">
            Interactive Demonstration
          </div>
        </div>

        {/* Glitch Button */}
        <button
          type="button"
          onClick={isGlitch ? () => handleSelect("B4") : triggerGlitch}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold font-mono transition-all cursor-pointer flex items-center gap-2 self-start sm:self-auto ${
            isGlitch
              ? "bg-rose-600 text-white shadow-sm ring-2 ring-rose-300"
              : "bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
          }`}
        >
          <span>
            ⚡ {isGlitch ? "Reset to Normal" : "Test Glitch (Not a Function)"}
          </span>
        </button>
      </div>

      {/* Instruction */}
      <p className="text-sm sm:text-base text-slate-700 font-medium">
        Press any button to provide an input and dispense your output item:
      </p>

      {/* Big, Clear Vending Machine Buttons Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
        {ITEMS.map((item) => {
          const isSelected = selected === item.code && !isGlitch;
          return (
            <button
              key={item.code}
              type="button"
              onClick={() => handleSelect(item.code)}
              className={`group rounded-2xl p-4 sm:p-5 text-center transition-all cursor-pointer border-2 flex flex-col items-center justify-between ${
                isSelected
                  ? "border-[#00D2B4] bg-[#E6FAF7]/40 shadow-md ring-2 ring-[#00D2B4]/20 scale-[1.02]"
                  : item.inStock
                    ? "border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50/60"
                    : "border-dashed border-slate-200 bg-slate-50/60 opacity-60"
              }`}
            >
              {/* Big Food Icon */}
              <div className="text-4xl sm:text-5xl my-1 transform transition-transform group-hover:scale-110">
                {item.icon}
              </div>

              {/* Big Clear Title */}
              <div className="text-base sm:text-lg font-bold text-[#0F172A] mt-2">
                {item.name}
              </div>

              {/* Big Button Badge */}
              <div className="mt-3 flex items-center gap-2">
                <span
                  className={`px-3 py-1 rounded-lg font-mono text-sm font-extrabold ${
                    isSelected
                      ? "bg-[#0F172A] text-white shadow-xs"
                      : "bg-slate-100 text-slate-700 group-hover:bg-slate-200"
                  }`}
                >
                  Press {item.code}
                </span>
                {!item.inStock && (
                  <span className="text-xs font-bold text-rose-500 font-mono">
                    (Empty)
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* The Physical Output Slot / Retrieval Tray (Large & Clear!) */}
      <div className="rounded-2xl border-2 border-slate-300 bg-gradient-to-b from-slate-100 to-slate-200/80 p-4 sm:p-5 text-center shadow-inner relative overflow-hidden">
        <div className="text-xs font-mono font-bold tracking-widest text-slate-500 uppercase mb-2">
          ▼ ITEM RETRIEVAL TRAY (OUTPUT) ▼
        </div>

        <div className="h-20 flex items-center justify-center">
          <div
            className={`transition-all duration-300 transform ${
              isDropping
                ? "-translate-y-8 opacity-0 scale-75"
                : "translate-y-0 opacity-100 scale-100"
            }`}
          >
            {isGlitch ? (
              <div className="inline-flex items-center gap-3 px-6 py-2.5 rounded-2xl bg-white border-2 border-rose-300 shadow-md">
                <span className="text-3xl animate-bounce">🍟 🧃</span>
                <div className="text-left">
                  <div className="text-sm sm:text-base font-extrabold text-rose-700">
                    Chips & Juice Dropped Together!
                  </div>
                  <div className="text-xs text-rose-500 font-medium font-mono">
                    Multi-Output Glitch
                  </div>
                </div>
              </div>
            ) : selected === "B6" ? (
              <div className="inline-flex items-center gap-3 px-6 py-2.5 rounded-2xl bg-white border-2 border-amber-300 shadow-md">
                <span className="text-2xl">🍫 ❌</span>
                <div className="text-left">
                  <div className="text-sm sm:text-base font-extrabold text-amber-800">
                    Slot B6 is Empty — Nothing Dropped
                  </div>
                  <div className="text-xs text-amber-600 font-medium font-mono">
                    Out of Stock
                  </div>
                </div>
              </div>
            ) : (
              <div className="inline-flex items-center gap-3 px-6 py-2.5 rounded-2xl bg-white border-2 border-emerald-300 shadow-md">
                <span className="text-3xl animate-bounce">
                  {currentItem?.icon}
                </span>
                <div className="text-left">
                  <div className="text-sm sm:text-base font-extrabold text-[#0F172A]">
                    {currentItem?.name} Dropped!
                  </div>
                  <div className="text-xs text-emerald-600 font-bold font-mono">
                    Dispensed from Button [{selected}]
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Big, Clear Mathematical Mapping Result & Explanation */}
      <div
        className={`rounded-2xl p-5 sm:p-6 transition-all border-2 ${
          isGlitch
            ? "border-rose-200 bg-rose-50 text-rose-950"
            : selected === "B6"
              ? "border-amber-200 bg-amber-50 text-amber-950"
              : "border-emerald-200 bg-emerald-50/70 text-emerald-950"
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-black/5 pb-3">
          <div className="flex items-center gap-2.5">
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-xl text-white font-bold ${
                isGlitch
                  ? "bg-rose-600"
                  : selected === "B6"
                    ? "bg-amber-600"
                    : "bg-emerald-600"
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">
                {isGlitch ? "close" : selected === "B6" ? "info" : "check"}
              </span>
            </span>
            <span className="text-base sm:text-lg font-bold">
              {isGlitch
                ? "NOT A FUNCTION (Glitch Result)"
                : selected === "B6"
                  ? "Co-domain vs Range Result"
                  : "Valid Function Result"}
            </span>
          </div>

          {/* Big Math Equation */}
          <div className="font-mono text-base sm:text-xl font-extrabold tracking-wide">
            {isGlitch ? (
              <span className="text-rose-700">
                f(B4) ➔ &#123;Chips, Juice&#125; ❌
              </span>
            ) : selected === "B6" ? (
              <span className="text-amber-800">f(B6) ➔ Empty (No Item)</span>
            ) : (
              <span className="text-emerald-800">
                f({selected}) ➔ {currentItem?.name} ✅
              </span>
            )}
          </div>
        </div>

        {/* Clear, Big Explanatory Sentence */}
        <p className="mt-3.5 text-sm sm:text-base leading-relaxed font-medium">
          {isGlitch ? (
            <>
              <strong>Button B4 dispensed TWO items at once!</strong> A
              mathematical rule that gives more than one answer for a single
              input is <strong>not a function</strong>.
            </>
          ) : selected === "B6" ? (
            <>
              Chocolate is on the shelf (<strong>co-domain</strong>), but
              because no button gives chocolate, it never drops into the tray (
              <strong>not in the range</strong>).
            </>
          ) : selected === "B2" || selected === "B4" ? (
            <>
              You pressed <strong>{selected}</strong> and got{" "}
              <strong>Chips</strong>. Notice: both B2 and B4 give chips. That is
              completely allowed for a function, but it means the function is{" "}
              <strong>not one-to-one</strong>!
            </>
          ) : (
            <>
              Every time you press button <strong>{selected}</strong>, you get
              one definite thing: <strong>{currentItem?.name}</strong>. That is
              the exact definition of a function!
            </>
          )}
        </p>
      </div>
    </div>
  );
}
