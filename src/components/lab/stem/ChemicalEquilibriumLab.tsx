"use client";
import React, { useState, useMemo } from 'react';
import { 
  Beaker, 
  RotateCcw, 
  BookOpen, 
  Cpu, 
  ArrowRightLeft, 
  Sliders, 
  TrendingUp,
  Scale
} from 'lucide-react';

interface ChemicalEquilibriumLabProps {
  onOpenChapter?: (key: string) => void;
}

export const ChemicalEquilibriumLab: React.FC<ChemicalEquilibriumLabProps> = ({ onOpenChapter }) => {
  // Haber-Bosch Process: N2(g) + 3H2(g) <=> 2NH3(g)  ΔH = -92.4 kJ/mol (Exothermic)
  const [temperature, setTemperature] = useState<number>(450); // °C (Typical industrial is 400-500°C)
  const [pressure, setPressure] = useState<number>(200); // atm (Typical industrial is 150-250 atm)
  const [initialN2, setInitialN2] = useState<number>(1.0); // M
  const [initialH2, setInitialH2] = useState<number>(3.0); // M
  const [initialNH3, setInitialNH3] = useState<number>(0.0); // M

  // Equilibrium Constant Kc decreases with Temperature (exothermic reaction)
  // Van 't Hoff relation approximation:
  const Kc = useMemo(() => {
    // Higher temp => lower Kc for exothermic
    const tKelvin = temperature + 273.15;
    // Normalized baseline at 450°C (723K) ~ 0.15
    return Math.max(0.005, 0.15 * Math.exp(4500 * (1 / tKelvin - 1 / 723.15)));
  }, [temperature]);

  // Pressure effect: 4 moles gas on left (1 N2 + 3 H2) -> 2 moles gas on right (2 NH3)
  // Higher pressure shifts equilibrium to the right (higher yield of NH3)
  const equilibriumYield = useMemo(() => {
    // Pressure scaling factor
    const pFactor = Math.pow(pressure / 200, 0.65);
    // Base conversion percentage
    const baseConversion = (Kc / (Kc + 0.4)) * 100;
    return Math.min(95, Math.max(5, baseConversion * pFactor));
  }, [Kc, pressure]);

  // Equilibrium concentrations
  const eqNH3 = (equilibriumYield / 100) * (2 * Math.min(initialN2, initialH2 / 3));
  const eqN2 = Math.max(0.05, initialN2 - eqNH3 / 2);
  const eqH2 = Math.max(0.05, initialH2 - (3 * eqNH3) / 2);

  // Reaction Quotient Q = [NH3]^2 / ([N2][H2]^3)
  const currentQ = useMemo(() => {
    const denom = eqN2 * Math.pow(eqH2, 3);
    if (denom <= 0) return 999;
    return Math.pow(eqNH3, 2) / denom;
  }, [eqNH3, eqN2, eqH2]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-6 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-teal-500/10 text-teal-700 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
                <Beaker className="w-4 h-4" />
                Chemistry: Equilibrium
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-600 font-mono">
                Class 11 Ch 8
              </span>
            </div>
            <h3 className="text-xl font-extrabold text-stone-900 mt-2">
              Dynamic Chemical Equilibrium & Le Chatelier's Principle
            </h3>
            <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Investigate the Haber-Bosch ammonia synthesis: N₂(g) + 3H₂(g) ⇌ 2NH₃(g) (ΔH = -92.4 kJ/mol). 
              See how shifts in temperature, pressure, and concentration alter the equilibrium constant K_c and yield.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setTemperature(450);
                setPressure(200);
                setInitialN2(1.0);
                setInitialH2(3.0);
              }}
              className="p-2.5 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50 transition-colors cursor-pointer"
              title="Reset parameters"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            {onOpenChapter && (
              <button
                onClick={() => onOpenChapter('chem-11-c08')}
                className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Chapter 8</span>
              </button>
            )}
          </div>
        </div>

        {/* Quick Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="p-3 rounded-2xl bg-teal-50 border border-teal-100 text-teal-950">
            <span className="text-[10px] uppercase font-bold text-teal-700 block">Ammonia (NH₃) Yield</span>
            <span className="text-lg font-black font-mono">{equilibriumYield.toFixed(1)}%</span>
            <span className="text-[10px] text-teal-600 block mt-0.5">Equilibrium conversion</span>
          </div>
          <div className="p-3 rounded-2xl bg-blue-50 border border-blue-100 text-blue-950">
            <span className="text-[10px] uppercase font-bold text-blue-700 block">Equilibrium Constant (K_c)</span>
            <span className="text-lg font-black font-mono">{Kc.toFixed(3)}</span>
            <span className="text-[10px] text-blue-600 block mt-0.5">Temperature dependent</span>
          </div>
          <div className="p-3 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-950">
            <span className="text-[10px] uppercase font-bold text-indigo-700 block">[NH₃] Concentration</span>
            <span className="text-lg font-black font-mono">{eqNH3.toFixed(2)} M</span>
            <span className="text-[10px] text-indigo-600 block mt-0.5">Product moles/L</span>
          </div>
          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-950">
            <span className="text-[10px] uppercase font-bold text-emerald-700 block">Equilibrium State</span>
            <span className="text-lg font-black font-mono">Q ≈ K_c</span>
            <span className="text-[10px] text-emerald-600 block mt-0.5">Rate_forward = Rate_reverse</span>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls Column */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-5">
          <h4 className="font-bold text-sm text-stone-900 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-teal-600" />
            <span>Reactor Conditions & Le Chatelier Controls</span>
          </h4>

          {/* Temperature Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-stone-700">Temperature (T):</span>
              <span className="font-mono font-bold text-rose-600">{temperature} °C</span>
            </div>
            <input
              type="range"
              min={250}
              max={650}
              step={10}
              value={temperature}
              onChange={(e) => setTemperature(Number(e.target.value))}
              className="w-full accent-rose-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-stone-400">
              <span>250 °C (High Yield, Slow)</span>
              <span>450 °C (Optimal)</span>
              <span>650 °C (Low Yield)</span>
            </div>
          </div>

          {/* Pressure Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-stone-700">Pressure (P):</span>
              <span className="font-mono font-bold text-blue-600">{pressure} atm</span>
            </div>
            <input
              type="range"
              min={50}
              max={400}
              step={10}
              value={pressure}
              onChange={(e) => setPressure(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-stone-400">
              <span>50 atm</span>
              <span>200 atm (Industry)</span>
              <span>400 atm (High Cost)</span>
            </div>
          </div>

          {/* Reactant Ratio */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-stone-700">Nitrogen Feed [N₂]:</span>
              <span className="font-mono font-bold text-stone-900">{initialN2.toFixed(1)} M</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={3.0}
              step={0.1}
              value={initialN2}
              onChange={(e) => setInitialN2(Number(e.target.value))}
              className="w-full accent-teal-600 cursor-pointer"
            />
          </div>

          {/* Le Chatelier Rule Summary */}
          <div className="p-3 rounded-2xl bg-teal-50/70 border border-teal-200/80 text-[11px] text-teal-900 leading-relaxed space-y-1">
            <strong>Le Chatelier's Principle:</strong>
            <p>
              • <strong>Increasing Pressure:</strong> System shifts towards fewer gas moles (4 moles → 2 moles, forming more NH₃).<br />
              • <strong>Increasing Temperature:</strong> Reaction is exothermic (ΔH &lt; 0), so heating shifts equilibrium backwards to absorb heat, lowering K_c!
            </p>
          </div>
        </div>

        {/* Dynamic Balance Column */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-stone-950 text-white shadow-md flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between border-b border-stone-800 pb-3">
            <div className="flex items-center gap-2">
              <Scale className="w-4 h-4 text-teal-400" />
              <span className="text-xs font-bold font-mono tracking-wider text-stone-200 uppercase">
                Dynamic Molecular Population & Conversion
              </span>
            </div>
            <span className="text-[11px] px-2 py-0.5 rounded bg-teal-500/20 text-teal-300 font-mono">
              ΔH = -92.4 kJ/mol
            </span>
          </div>

          {/* Dynamic Visual Tank */}
          <div className="relative w-full aspect-[16/10] bg-stone-900/60 rounded-2xl border border-stone-800 flex flex-col items-center justify-center p-6 space-y-4">
            {/* Equilibrium Chemical Equation Banner */}
            <div className="flex items-center gap-3 text-sm sm:text-base font-bold font-mono text-center">
              <span className="px-2.5 py-1 rounded-xl bg-blue-500/20 border border-blue-500/30 text-blue-300">
                N₂(g) + 3 H₂(g)
              </span>
              <ArrowRightLeft className="w-5 h-5 text-teal-400 animate-pulse" />
              <span className="px-2.5 py-1 rounded-xl bg-teal-500/20 border border-teal-500/30 text-teal-300">
                2 NH₃(g)
              </span>
            </div>

            {/* Visual Bar Breakdown */}
            <div className="w-full space-y-3 pt-2">
              <div>
                <div className="flex justify-between text-xs text-stone-300 mb-1">
                  <span>Nitrogen [N₂] remaining:</span>
                  <span className="font-mono font-bold text-blue-400">{eqN2.toFixed(2)} M</span>
                </div>
                <div className="w-full h-3 rounded-full bg-stone-800 overflow-hidden">
                  <div className="h-full bg-blue-500 transition-all duration-300" style={{ width: `${(eqN2 / initialN2) * 100}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-stone-300 mb-1">
                  <span>Hydrogen [H₂] remaining:</span>
                  <span className="font-mono font-bold text-purple-400">{eqH2.toFixed(2)} M</span>
                </div>
                <div className="w-full h-3 rounded-full bg-stone-800 overflow-hidden">
                  <div className="h-full bg-purple-500 transition-all duration-300" style={{ width: `${(eqH2 / initialH2) * 100}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-stone-300 mb-1">
                  <span>Ammonia [NH₃] produced:</span>
                  <span className="font-mono font-bold text-teal-400">{eqNH3.toFixed(2)} M ({equilibriumYield.toFixed(1)}% yield)</span>
                </div>
                <div className="w-full h-4 rounded-full bg-stone-800 overflow-hidden">
                  <div className="h-full bg-teal-400 transition-all duration-300" style={{ width: `${equilibriumYield}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-stone-900 border border-stone-800 text-[11px] text-stone-300 leading-relaxed">
            <strong>The Industrial Compromise:</strong> Fritz Haber used an iron catalyst with 450°C and 200 atm. 
            While 200°C gives 80% yield theoretically, the reaction rate is so slow it would take years to reach equilibrium without high temperature!
          </div>
        </div>
      </div>

      {/* Modern AI Bridge */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-stone-900 via-teal-950/40 to-stone-900 border border-teal-900/40 text-white shadow-xl space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-teal-500/20 border border-teal-500/30 text-teal-300">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase font-bold text-teal-400 tracking-wider block">
              ⚡ Modern AI & Machine Learning Bridge
            </span>
            <h4 className="text-base font-bold text-white">
              Dynamic Equilibrium, Nash Equilibrium in Multi-Agent RL & Chemical Reactor Control
            </h4>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed text-stone-300 pt-2">
          <div className="p-4 rounded-2xl bg-black/40 border border-stone-800 space-y-1.5">
            <span className="font-bold text-teal-300 block text-sm">Autonomous Reactor AI</span>
            <p>
              Modern chemical plants deploy Reinforcement Learning agents that adjust heating elements and valve pressures 
              every second to keep chemical reactions at the maximum conversion Pareto frontier while minimizing energy waste.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-stone-800 space-y-1.5">
            <span className="font-bold text-teal-300 block text-sm">Nash Equilibrium in GANs</span>
            <p>
              In Generative Adversarial Networks (GANs), the Generator and Discriminator engage in a zero-sum minimax game. 
              The training converges to a dynamic Nash Equilibrium where neither agent can improve unilaterally, 
              mathematically identical to dynamic chemical forward and reverse reaction rates balancing.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-stone-800 space-y-1.5">
            <span className="font-bold text-teal-300 block text-sm">Reward Shaping & Homeostasis</span>
            <p>
              Biological homeostasis and chemical equilibrium inspire internal regulation mechanisms in AI agents, 
              preventing catastrophic model collapse during continuous online learning.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
