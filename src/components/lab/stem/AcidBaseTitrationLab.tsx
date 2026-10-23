"use client";
import React, { useState } from 'react';
import { Beaker, RotateCcw, Sliders, BookOpen, Sparkles, Plus, Minus } from 'lucide-react';

interface AcidBaseTitrationLabProps {
  onOpenChapter?: (key: string) => void;
}

export const AcidBaseTitrationLab: React.FC<AcidBaseTitrationLabProps> = ({ onOpenChapter }) => {
  const [titrantVolMl, setTitrantVolMl] = useState<number>(20); // mL of NaOH added (0 to 50 mL)
  const [acidConcentration, setAcidConcentration] = useState<number>(0.1); // M (HCl)
  const [baseConcentration, setBaseConcentration] = useState<number>(0.1); // M (NaOH)
  const [initialAcidVolMl] = useState<number>(25); // 25 mL of acid

  // Strong Acid - Strong Base Titration Math:
  // Initial moles of H+ = Va * Ca
  const molesAcid = (initialAcidVolMl / 1000) * acidConcentration;
  // Moles of OH- added = Vb * Cb
  const molesBase = (titrantVolMl / 1000) * baseConcentration;

  // Equivalence volume (mL): V_eq = (Va * Ca) / Cb
  const equivalenceVolMl = (initialAcidVolMl * acidConcentration) / baseConcentration;

  // Total current volume (L)
  const totalVolumeL = (initialAcidVolMl + titrantVolMl) / 1000;

  let currentPh = 7.0;
  if (titrantVolMl < equivalenceVolMl - 0.001) {
    // Excess H+
    const excessMolesH = molesAcid - molesBase;
    const concH = excessMolesH / totalVolumeL;
    currentPh = -Math.log10(Math.max(1e-14, concH));
  } else if (Math.abs(titrantVolMl - equivalenceVolMl) <= 0.001) {
    // Exactly at Equivalence point
    currentPh = 7.0;
  } else {
    // Excess OH-
    const excessMolesOH = molesBase - molesAcid;
    const concOH = excessMolesOH / totalVolumeL;
    const pOH = -Math.log10(Math.max(1e-14, concOH));
    currentPh = 14.0 - pOH;
  }

  // Clamped pH (0 to 14)
  const displayPh = Math.max(0, Math.min(14, currentPh));

  // Color mapping for universal indicator (Red -> Yellow -> Green -> Blue -> Purple)
  const getIndicatorColor = (ph: number) => {
    if (ph <= 3) return '#ef4444'; // Red (Strong Acid)
    if (ph <= 6) return '#f59e0b'; // Amber / Orange
    if (ph <= 7.5) return '#10b981'; // Green (Neutral)
    if (ph <= 10) return '#06b6d4'; // Cyan
    return '#8b5cf6'; // Purple (Strong Base)
  };

  const solutionColor = getIndicatorColor(displayPh);

  return (
    <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-5">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shrink-0 shadow-md">
            <Beaker className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xl font-bold text-stone-900 font-['Sora',sans-serif]">
                Acid-Base Titration & Logarithmic pH Sigmoidal Curves
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                Chemistry • Class 10 Ch 10 & Class 11 Ch 8
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Explore neutralization pH = -log₁₀[H⁺] and steep equivalence inflections. 
              Understand how the sharp S-curve of titration directly mirrors the <strong>Logistic Sigmoid Function & Cross-Entropy Log-Loss in Binary Classification</strong>!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onOpenChapter && (
            <button
              onClick={() => onOpenChapter('chem-10-c10')}
              className="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer border border-emerald-200"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Ch 10 Acids & Bases</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Sandbox Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Interactive Titration Apparatus & Live pH Curve */}
        <div className="lg:col-span-8 space-y-4">
          <div className="p-6 rounded-2xl bg-[#090e18] text-white border border-stone-800 space-y-6 shadow-inner relative overflow-hidden">
            {/* Visual Burette & Flask Simulation */}
            <div className="flex items-center justify-around gap-6 p-4 rounded-xl bg-stone-900/80 border border-stone-800 flex-wrap">
              {/* Burette (Titrant NaOH) */}
              <div className="flex items-center gap-3">
                <div className="w-12 h-36 rounded-lg border-2 border-stone-600 bg-stone-950 p-1 flex flex-col justify-end relative shadow-md">
                  <div
                    className="w-full bg-cyan-500/40 rounded transition-all duration-150"
                    style={{ height: `${Math.max(5, (1 - titrantVolMl / 50) * 100)}%` }}
                  />
                  <span className="absolute top-1 left-1 text-[8px] font-mono text-stone-400">0 mL</span>
                  <span className="absolute bottom-1 left-1 text-[8px] font-mono text-stone-400">50 mL</span>
                </div>
                <div>
                  <span className="text-[10px] text-stone-400 uppercase font-mono block">Burette Titrant</span>
                  <span className="text-xs font-bold text-cyan-300">0.1M NaOH (Strong Base)</span>
                  <span className="text-xs font-mono text-stone-300 block mt-1">Dispensed: <b>{titrantVolMl.toFixed(1)} mL</b></span>
                </div>
              </div>

              {/* Conical Flask */}
              <div className="flex items-center gap-3">
                <div className="w-16 h-28 rounded-b-3xl border-2 border-stone-500 bg-stone-950 p-1.5 flex flex-col justify-end relative overflow-hidden shadow-lg">
                  <div
                    className="w-full rounded-b-2xl transition-all duration-200"
                    style={{
                      height: `${Math.min(95, 30 + (titrantVolMl / 50) * 50)}%`,
                      backgroundColor: solutionColor
                    }}
                  />
                  <span className="absolute bottom-1 right-2 text-[9px] font-mono font-bold text-black/80">pH {displayPh.toFixed(1)}</span>
                </div>
                <div>
                  <span className="text-[10px] text-stone-400 uppercase font-mono block">Analyte Flask</span>
                  <span className="text-xs font-bold text-amber-300">25 mL 0.1M HCl (Acid)</span>
                  <span className="text-xs font-mono text-stone-300 block mt-1">
                    Equivalence Pt: <b>{equivalenceVolMl.toFixed(1)} mL</b>
                  </span>
                </div>
              </div>
            </div>

            {/* Simulated pH Curve Chart */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-stone-400">Measured Solution pH:</span>
                <span className="font-bold" style={{ color: solutionColor }}>
                  pH {displayPh.toFixed(2)} ({displayPh < 7 ? 'Acidic' : displayPh > 7 ? 'Basic / Alkaline' : 'Neutral'})
                </span>
              </div>
              <div className="w-full h-4 bg-stone-900 rounded-full overflow-hidden p-0.5 border border-stone-800 flex">
                <div
                  className="h-full rounded-full transition-all duration-150"
                  style={{
                    width: `${(displayPh / 14) * 100}%`,
                    backgroundColor: solutionColor
                  }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-stone-500 font-mono">
                <span className="text-rose-400 font-bold">pH 0 (Strong Acid)</span>
                <span className="text-emerald-400 font-bold">pH 7 (Equivalence Inflection)</span>
                <span className="text-purple-400 font-bold">pH 14 (Strong Base)</span>
              </div>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-950">
              <span className="text-[10px] uppercase font-bold text-emerald-700 block">Current pH</span>
              <span className="text-base font-extrabold font-mono">{displayPh.toFixed(2)}</span>
            </div>
            <div className="p-3 rounded-xl bg-cyan-50 border border-cyan-100 text-cyan-950">
              <span className="text-[10px] uppercase font-bold text-cyan-700 block">Titrant Added</span>
              <span className="text-base font-extrabold font-mono">{titrantVolMl.toFixed(1)} mL</span>
            </div>
            <div className="p-3 rounded-xl bg-purple-50 border border-purple-100 text-purple-950">
              <span className="text-[10px] uppercase font-bold text-purple-700 block">Equivalence Point</span>
              <span className="text-base font-extrabold font-mono">{equivalenceVolMl.toFixed(1)} mL</span>
            </div>
          </div>
        </div>

        {/* Right: Controls & AI Connection */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-4">
            <h4 className="font-bold text-xs uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-emerald-600" />
              <span>Titration Burette Controls</span>
            </h4>

            {/* Titrant slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-stone-600 font-medium">Burette Volume ($V_b$):</span>
                <span className="font-mono font-bold text-stone-900">{titrantVolMl.toFixed(1)} mL</span>
              </div>
              <input
                type="range"
                min={0}
                max={50}
                step={0.5}
                value={titrantVolMl}
                onChange={(e) => setTitrantVolMl(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
              <div className="flex gap-1.5 mt-2">
                <button
                  onClick={() => setTitrantVolMl(prev => Math.max(0, prev - 1))}
                  className="flex-1 py-1 rounded bg-stone-200 hover:bg-stone-300 text-stone-800 text-xs font-bold cursor-pointer"
                >
                  -1.0 mL
                </button>
                <button
                  onClick={() => setTitrantVolMl(25)}
                  className="py-1 px-2.5 rounded bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-xs font-bold cursor-pointer"
                >
                  Equiv (25mL)
                </button>
                <button
                  onClick={() => setTitrantVolMl(prev => Math.min(50, prev + 1))}
                  className="flex-1 py-1 rounded bg-stone-200 hover:bg-stone-300 text-stone-800 text-xs font-bold cursor-pointer"
                >
                  +1.0 mL
                </button>
              </div>
            </div>

            {/* Concentrations */}
            <div className="space-y-2 pt-2 border-t border-stone-200">
              <div className="flex justify-between text-xs">
                <span className="text-stone-500">Acid Concentration:</span>
                <span className="font-mono font-bold text-stone-700">{acidConcentration} M HCl</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-stone-500">Base Concentration:</span>
                <span className="font-mono font-bold text-stone-700">{baseConcentration} M NaOH</span>
              </div>
            </div>
          </div>

          {/* AI Bridge Box */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-teal-950 to-stone-900 text-white space-y-2.5 shadow-sm">
            <div className="flex items-center gap-2 text-teal-300 font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>Machine Learning Sigmoid Bridge</span>
            </div>
            <h5 className="font-bold text-sm text-stone-100">
              The Logistic Sigmoid Function σ(z)
            </h5>
            <p className="text-xs text-stone-300 leading-relaxed">
              Why does an acid-base titration curve have this unmistakable S-shaped inflection? 
              Because pH is a <strong>logarithmic measurement of ion concentration</strong>:
              <code className="block p-1.5 bg-black/40 rounded mt-1.5 font-mono text-[10px] text-teal-300">
                σ(z) = 1 / (1 + e^(-z))  ⇄  pH = pKa + log([A-] / [HA])
              </code>
              In logistic regression and neural classifiers, the Sigmoid function squashes unbounded real numbers (-∞, +∞) into a crisp [0, 1] probability, mimicking the sudden chemical saturation at the equivalence point!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
