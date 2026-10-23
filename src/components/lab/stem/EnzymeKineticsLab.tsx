"use client";
import React, { useState, useMemo } from 'react';
import { 
  Dna, 
  RotateCcw, 
  BookOpen, 
  Cpu, 
  Activity, 
  Sliders, 
  Layers
} from 'lucide-react';

interface EnzymeKineticsLabProps {
  onOpenChapter?: (key: string) => void;
}

export const EnzymeKineticsLab: React.FC<EnzymeKineticsLabProps> = ({ onOpenChapter }) => {
  // Michaelis-Menten Equation: v = (V_max * [S]) / (K_m + [S])
  const [vMax, setVMax] = useState<number>(100); // μmol/min
  const [km, setKm] = useState<number>(20); // mM
  const [substrateConc, setSubstrateConc] = useState<number>(30); // [S] in mM
  const [inhibitorType, setInhibitorType] = useState<'none' | 'competitive' | 'noncompetitive'>('none');
  const [inhibitorConc, setInhibitorConc] = useState<number>(15); // [I] in mM

  // Effective Km and Vmax with inhibitors
  const { effectiveKm, effectiveVmax } = useMemo(() => {
    const Ki = 10; // Inhibition constant
    if (inhibitorType === 'competitive') {
      // Competitive: Km increases by (1 + [I]/Ki), Vmax unchanged
      const factor = 1 + inhibitorConc / Ki;
      return { effectiveKm: km * factor, effectiveVmax: vMax };
    }
    if (inhibitorType === 'noncompetitive') {
      // Non-competitive: Vmax decreases by (1 + [I]/Ki), Km unchanged
      const factor = 1 + inhibitorConc / Ki;
      return { effectiveKm: km, effectiveVmax: vMax / factor };
    }
    return { effectiveKm: km, effectiveVmax: vMax };
  }, [km, vMax, inhibitorType, inhibitorConc]);

  // Current reaction velocity
  const currentVelocity = useMemo(() => {
    return (effectiveVmax * substrateConc) / (effectiveKm + substrateConc);
  }, [effectiveVmax, effectiveKm, substrateConc]);

  // Generate curve data points for SVG
  const curvePoints = useMemo(() => {
    const pointsUninhibited: { x: number; y: number }[] = [];
    const pointsInhibited: { x: number; y: number }[] = [];

    const maxS = 120;
    const maxY = vMax * 1.15;
    const svgW = 400;
    const svgH = 240;
    const padding = 36;

    const toSvg = (s: number, v: number) => {
      const x = padding + (s / maxS) * (svgW - padding * 2);
      const y = svgH - padding - (v / maxY) * (svgH - padding * 2);
      return { x, y };
    };

    for (let s = 0; s <= maxS; s += 2) {
      const vUninh = (vMax * s) / (km + s);
      const vInh = (effectiveVmax * s) / (effectiveKm + s);

      pointsUninhibited.push(toSvg(s, vUninh));
      pointsInhibited.push(toSvg(s, vInh));
    }

    const currentPt = toSvg(substrateConc, currentVelocity);
    const halfVmaxPt = toSvg(effectiveKm, effectiveVmax / 2);

    return {
      pathUninhibited: pointsUninhibited.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' '),
      pathInhibited: pointsInhibited.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' '),
      currentPt,
      halfVmaxPt
    };
  }, [vMax, km, effectiveVmax, effectiveKm, substrateConc, currentVelocity]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-6 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-rose-500/10 text-rose-700 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
                <Dna className="w-4 h-4" />
                Biology: Biochemistry
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-600 font-mono">
                Class 11 Ch 3
              </span>
            </div>
            <h3 className="text-xl font-extrabold text-stone-900 mt-2">
              Enzyme Catalysis & Michaelis-Menten Saturation Kinetics
            </h3>
            <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Explore enzyme-substrate binding E + S ⇌ ES → E + P. Discover why reaction rate approaches a plateau 
              at maximum velocity V_max as active sites saturate, and test competitive vs non-competitive inhibitors.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setVMax(100);
                setKm(20);
                setSubstrateConc(30);
                setInhibitorType('none');
              }}
              className="p-2.5 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50 transition-colors cursor-pointer"
              title="Reset parameters"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            {onOpenChapter && (
              <button
                onClick={() => onOpenChapter('bio-11-c03')}
                className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Chapter 3</span>
              </button>
            )}
          </div>
        </div>

        {/* Quick Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="p-3 rounded-2xl bg-rose-50 border border-rose-100 text-rose-950">
            <span className="text-[10px] uppercase font-bold text-rose-700 block">Initial Velocity (v₀)</span>
            <span className="text-lg font-black font-mono">{currentVelocity.toFixed(1)} μmol/min</span>
            <span className="text-[10px] text-rose-600 block mt-0.5">At [S] = {substrateConc} mM</span>
          </div>
          <div className="p-3 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-950">
            <span className="text-[10px] uppercase font-bold text-indigo-700 block">Max Velocity (V_max)</span>
            <span className="text-lg font-black font-mono">{effectiveVmax.toFixed(1)} μmol/min</span>
            <span className="text-[10px] text-indigo-600 block mt-0.5">Total enzyme saturation limit</span>
          </div>
          <div className="p-3 rounded-2xl bg-amber-50 border border-amber-100 text-amber-950">
            <span className="text-[10px] uppercase font-bold text-amber-700 block">Michaelis Constant (K_m)</span>
            <span className="text-lg font-black font-mono">{effectiveKm.toFixed(1)} mM</span>
            <span className="text-[10px] text-amber-600 block mt-0.5">[S] at half-maximal velocity</span>
          </div>
          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-950">
            <span className="text-[10px] uppercase font-bold text-emerald-700 block">Catalytic Affinity</span>
            <span className="text-lg font-black font-mono">{effectiveKm < 25 ? 'High Affinity' : 'Moderate'}</span>
            <span className="text-[10px] text-emerald-600 block mt-0.5">Lower K_m = tighter binding</span>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls Column */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-5">
          <h4 className="font-bold text-sm text-stone-900 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-rose-600" />
            <span>Substrate & Inhibitor Parameters</span>
          </h4>

          {/* Substrate Concentration Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-stone-700">Substrate Concentration [S]:</span>
              <span className="font-mono font-bold text-stone-900">{substrateConc} mM</span>
            </div>
            <input
              type="range"
              min={2}
              max={100}
              step={2}
              value={substrateConc}
              onChange={(e) => setSubstrateConc(Number(e.target.value))}
              className="w-full accent-rose-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-stone-400">
              <span>2 mM (Linear Phase)</span>
              <span>K_m ({effectiveKm.toFixed(0)} mM)</span>
              <span>100 mM (V_max plateau)</span>
            </div>
          </div>

          {/* Baseline Km Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-stone-700">Intrinsic Michaelis Constant (K_m):</span>
              <span className="font-mono font-bold text-amber-700">{km} mM</span>
            </div>
            <input
              type="range"
              min={5}
              max={50}
              step={5}
              value={km}
              onChange={(e) => setKm(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
          </div>

          {/* Inhibitor Type Selector */}
          <div className="space-y-2 pt-2 border-t border-stone-100">
            <span className="text-xs font-semibold text-stone-700 block">Enzyme Inhibitor Mode:</span>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'none', label: 'None', sub: 'Native enzyme' },
                { id: 'competitive', label: 'Competitive', sub: 'Competes for active site' },
                { id: 'noncompetitive', label: 'Non-Competitive', sub: 'Allosteric binding' }
              ].map((inh) => (
                <button
                  key={inh.id}
                  onClick={() => setInhibitorType(inh.id as any)}
                  className={`p-2 rounded-xl border text-xs font-bold transition-all cursor-pointer text-center ${
                    inhibitorType === inh.id
                      ? 'border-rose-500 bg-rose-50 text-rose-950 ring-2 ring-rose-200'
                      : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                  }`}
                >
                  <span className="block font-bold">{inh.label}</span>
                  <span className="text-[9px] text-stone-400 block mt-0.5">{inh.sub}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Inhibitor Dose Slider (if active) */}
          {inhibitorType !== 'none' && (
            <div className="space-y-1.5 p-3 rounded-2xl bg-rose-50/70 border border-rose-200/80 animate-in fade-in">
              <div className="flex justify-between text-xs text-rose-950">
                <span className="font-semibold">Inhibitor Dose [I]:</span>
                <span className="font-mono font-bold">{inhibitorConc} mM</span>
              </div>
              <input
                type="range"
                min={5}
                max={40}
                step={5}
                value={inhibitorConc}
                onChange={(e) => setInhibitorConc(Number(e.target.value))}
                className="w-full accent-rose-600 cursor-pointer"
              />
            </div>
          )}
        </div>

        {/* Michaelis-Menten Velocity Plot Column */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-stone-950 text-white shadow-md flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between border-b border-stone-800 pb-3">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-rose-400" />
              <span className="text-xs font-bold font-mono tracking-wider text-stone-200 uppercase">
                Velocity vs Substrate [S] Saturation Curve
              </span>
            </div>
            <span className="text-[11px] px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-mono">
              v = V_max[S] / (K_m + [S])
            </span>
          </div>

          {/* SVG Velocity Graph */}
          <div className="relative w-full aspect-[16/10] bg-stone-900/60 rounded-2xl border border-stone-800 flex items-center justify-center p-2">
            <svg viewBox="0 0 400 240" className="w-full h-full overflow-visible">
              {/* Axes */}
              <line x1="36" y1="204" x2="380" y2="204" stroke="#475569" strokeWidth="1.5" />
              <line x1="36" y1="24" x2="36" y2="204" stroke="#475569" strokeWidth="1.5" />
              <text x="360" y="220" fill="#94a3b8" fontSize="9" fontFamily="monospace">[S] (mM)</text>
              <text x="18" y="24" fill="#94a3b8" fontSize="9" fontFamily="monospace">v₀</text>

              {/* Vmax Asymptote Line */}
              <line x1="36" y1="46" x2="380" y2="46" stroke="#94a3b8" strokeDasharray="4 4" strokeWidth="1" />
              <text x="340" y="42" fill="#94a3b8" fontSize="8" fontFamily="monospace">V_max</text>

              {/* Uninhibited Baseline (if inhibitor active) */}
              {inhibitorType !== 'none' && (
                <path d={curvePoints.pathUninhibited} fill="none" stroke="#64748b" strokeWidth="1.5" strokeDasharray="3 3" />
              )}

              {/* Active Curve */}
              <path
                d={curvePoints.pathInhibited}
                fill="none"
                stroke="#f43f5e"
                strokeWidth="3"
                className="filter drop-shadow-[0_0_8px_#f43f5e]"
              />

              {/* Current Working Point Marker */}
              <circle cx={curvePoints.currentPt.x} cy={curvePoints.currentPt.y} r="5" fill="#f43f5e" stroke="#ffffff" strokeWidth="1.5" />
              <text x={curvePoints.currentPt.x + 8} y={curvePoints.currentPt.y - 8} fill="#f43f5e" fontSize="9" fontWeight="bold">
                ({substrateConc} mM, {currentVelocity.toFixed(1)})
              </text>

              {/* Half Vmax Marker */}
              <circle cx={curvePoints.halfVmaxPt.x} cy={curvePoints.halfVmaxPt.y} r="3.5" fill="#38bdf8" />
              <line x1={curvePoints.halfVmaxPt.x} y1={curvePoints.halfVmaxPt.y} x2={curvePoints.halfVmaxPt.x} y2="204" stroke="#38bdf8" strokeDasharray="2 2" strokeWidth="0.8" />
              <text x={curvePoints.halfVmaxPt.x - 12} y="216" fill="#38bdf8" fontSize="8" fontFamily="monospace">K_m</text>
            </svg>
          </div>

          <div className="p-3 rounded-xl bg-stone-900 border border-stone-800 text-[11px] text-stone-300 leading-relaxed">
            <strong>Lock and Key vs Induced Fit:</strong> Enzymes lower the activation energy barrier (E_a) by stabilizing 
            the transition state. At low [S], rate is first-order with respect to substrate; at high [S], rate reaches zero-order saturation.
          </div>
        </div>
      </div>

      {/* Modern AI Bridge */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-stone-900 via-rose-950/40 to-stone-900 border border-rose-900/40 text-white shadow-xl space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-rose-500/20 border border-rose-500/30 text-rose-300">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase font-bold text-rose-400 tracking-wider block">
              ⚡ Modern AI & Machine Learning Bridge
            </span>
            <h4 className="text-base font-bold text-white">
              AI Drug Discovery, AlphaFold 3 Active Site Docking & Binding Affinity Predictors
            </h4>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed text-stone-300 pt-2">
          <div className="p-4 rounded-2xl bg-black/40 border border-stone-800 space-y-1.5">
            <span className="font-bold text-rose-300 block text-sm">AlphaFold 3 & Biomolecules</span>
            <p>
              DeepMind and Isomorphic Labs revolutionized pharmacology by predicting structural interactions 
              between proteins, nucleic acids, and small molecule enzyme inhibitors with atomic precision.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-stone-800 space-y-1.5">
            <span className="font-bold text-rose-300 block text-sm">Binding Free Energy ΔG</span>
            <p>
              Inhibitor potency is governed by the dissociation constant K_i = exp(ΔG / RT). 
              Neural networks screen billions of virtual molecules in hours to discover high-potency drugs 
              targeting disease-causing enzymes like viral proteases.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-stone-800 space-y-1.5">
            <span className="font-bold text-rose-300 block text-sm">De Novo Enzyme Design</span>
            <p>
              Diffusion models (Chroma, RFdiffusion) can now generate synthetic enzymes from scratch that catalyze 
              chemical reactions not found anywhere in natural biology, such as breaking down plastic pollutants.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
