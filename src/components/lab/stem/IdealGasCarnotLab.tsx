"use client";
import React, { useState, useMemo } from 'react';
import { 
  Flame, 
  RotateCcw, 
  BookOpen, 
  Info, 
  TrendingUp, 
  Cpu, 
  ArrowRight,
  Gauge,
  Thermometer,
  Layers
} from 'lucide-react';

interface IdealGasCarnotLabProps {
  onOpenChapter?: (key: string) => void;
}

export const IdealGasCarnotLab: React.FC<IdealGasCarnotLabProps> = ({ onOpenChapter }) => {
  // Thermodynamic variables
  const [temperatureHot, setTemperatureHot] = useState<number>(550); // Kelvin
  const [temperatureCold, setTemperatureCold] = useState<number>(300); // Kelvin
  const [moles, setMoles] = useState<number>(1.5); // n in mol
  const [compressionRatio, setCompressionRatio] = useState<number>(3.5); // V_max / V_min
  const [cycleStep, setCycleStep] = useState<number>(0); // 0: Isothermal Exp, 1: Adiabatic Exp, 2: Isothermal Comp, 3: Adiabatic Comp

  const R = 8.314; // J/(mol*K)
  const gamma = 1.4; // Diatomic gas adiabatic index (Cp/Cv)

  // Calculations
  const carnotEfficiency = useMemo(() => {
    return Math.max(0, (1 - temperatureCold / temperatureHot) * 100);
  }, [temperatureHot, temperatureCold]);

  // Volumes at key points of Carnot Cycle
  // 1: (V1, P1, Th)
  // 2: (V2, P2, Th) Isothermal expansion: V2 = V1 * r_iso
  // 3: (V3, P3, Tc) Adiabatic expansion: Th * V2^(gamma-1) = Tc * V3^(gamma-1)
  // 4: (V4, P4, Tc) Isothermal compression: V4 = V3 / r_iso
  const v1 = 1.0;
  const v2 = v1 * 2.0;
  const v3 = v2 * Math.pow(temperatureHot / temperatureCold, 1 / (gamma - 1));
  const v4 = v3 / 2.0;

  const p1 = (moles * R * temperatureHot) / v1;
  const p2 = (moles * R * temperatureHot) / v2;
  const p3 = (moles * R * temperatureCold) / v3;
  const p4 = (moles * R * temperatureCold) / v4;

  const qIn = moles * R * temperatureHot * Math.log(v2 / v1); // Joules
  const qOut = moles * R * temperatureCold * Math.log(v3 / v4); // Joules
  const workNet = qIn - qOut;

  // Generate PV Curve points for SVG
  const pvPoints = useMemo(() => {
    const points: { x: number; y: number }[] = [];
    const maxV = v3 * 1.15;
    const maxP = p1 * 1.15;

    const toSvgCoords = (v: number, p: number) => {
      const svgW = 420;
      const svgH = 260;
      const padding = 36;
      const x = padding + (v / maxV) * (svgW - padding * 2);
      const y = svgH - padding - (p / maxP) * (svgH - padding * 2);
      return { x, y };
    };

    // Stage 1: Isothermal expansion from V1 to V2 at Th
    const path1: string[] = [];
    for (let step = 0; step <= 20; step++) {
      const v = v1 + (step / 20) * (v2 - v1);
      const p = (moles * R * temperatureHot) / v;
      const pt = toSvgCoords(v, p);
      path1.push(`${step === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`);
    }

    // Stage 2: Adiabatic expansion from V2 to V3
    const path2: string[] = [];
    const cAd1 = p2 * Math.pow(v2, gamma);
    for (let step = 0; step <= 20; step++) {
      const v = v2 + (step / 20) * (v3 - v2);
      const p = cAd1 / Math.pow(v, gamma);
      const pt = toSvgCoords(v, p);
      path2.push(`${step === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`);
    }

    // Stage 3: Isothermal compression from V3 to V4 at Tc
    const path3: string[] = [];
    for (let step = 0; step <= 20; step++) {
      const v = v3 - (step / 20) * (v3 - v4);
      const p = (moles * R * temperatureCold) / v;
      const pt = toSvgCoords(v, p);
      path3.push(`${step === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`);
    }

    // Stage 4: Adiabatic compression from V4 to V1
    const path4: string[] = [];
    const cAd2 = p4 * Math.pow(v4, gamma);
    for (let step = 0; step <= 20; step++) {
      const v = v4 - (step / 20) * (v4 - v1);
      const p = cAd2 / Math.pow(v, gamma);
      const pt = toSvgCoords(v, p);
      path4.push(`${step === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`);
    }

    return {
      path1: path1.join(' '),
      path2: path2.join(' '),
      path3: path3.join(' '),
      path4: path4.join(' '),
      pt1: toSvgCoords(v1, p1),
      pt2: toSvgCoords(v2, p2),
      pt3: toSvgCoords(v3, p3),
      pt4: toSvgCoords(v4, p4)
    };
  }, [temperatureHot, temperatureCold, moles, v1, v2, v3, v4, p1, p2, p3, p4]);

  return (
    <div className="space-y-6">
      {/* Workstation Header */}
      <div className="p-6 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-amber-500/10 text-amber-600 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
                <Flame className="w-4 h-4" />
                Physics: Thermodynamics
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-600 font-mono">
                Class 11 Ch 11
              </span>
            </div>
            <h3 className="text-xl font-extrabold text-stone-900 mt-2">
              Ideal Gas Law & Carnot Engine Thermodynamic Cycle
            </h3>
            <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Explore the ideal gas equation of state PV = nRT and the four stages of the reversible Carnot heat engine: 
              isothermal expansion, adiabatic expansion, isothermal compression, and adiabatic compression.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setTemperatureHot(550);
                setTemperatureCold(300);
                setMoles(1.5);
                setCycleStep(0);
              }}
              className="p-2.5 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50 transition-colors cursor-pointer"
              title="Reset parameters"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            {onOpenChapter && (
              <button
                onClick={() => onOpenChapter('phys-11-c11')}
                className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Chapter 11</span>
              </button>
            )}
          </div>
        </div>

        {/* Quick Metrics Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="p-3 rounded-2xl bg-amber-50 border border-amber-100 text-amber-950">
            <span className="text-[10px] uppercase font-bold text-amber-700 block">Carnot Efficiency (η)</span>
            <span className="text-lg font-black font-mono">{carnotEfficiency.toFixed(1)}%</span>
            <span className="text-[10px] text-amber-600 block mt-0.5">1 - (T_C / T_H)</span>
          </div>
          <div className="p-3 rounded-2xl bg-rose-50 border border-rose-100 text-rose-950">
            <span className="text-[10px] uppercase font-bold text-rose-700 block">Heat Absorbed (Q_in)</span>
            <span className="text-lg font-black font-mono">{(qIn / 1000).toFixed(2)} kJ</span>
            <span className="text-[10px] text-rose-600 block mt-0.5">At T_H = {temperatureHot} K</span>
          </div>
          <div className="p-3 rounded-2xl bg-blue-50 border border-blue-100 text-blue-950">
            <span className="text-[10px] uppercase font-bold text-blue-700 block">Heat Expelled (Q_out)</span>
            <span className="text-lg font-black font-mono">{(qOut / 1000).toFixed(2)} kJ</span>
            <span className="text-[10px] text-blue-600 block mt-0.5">At T_C = {temperatureCold} K</span>
          </div>
          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-950">
            <span className="text-[10px] uppercase font-bold text-emerald-700 block">Net Work Done (W)</span>
            <span className="text-lg font-black font-mono">{(workNet / 1000).toFixed(2)} kJ</span>
            <span className="text-[10px] text-emerald-600 block mt-0.5">Area enclosed in PV loop</span>
          </div>
        </div>
      </div>

      {/* Main Interactive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls Column */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-5">
          <h4 className="font-bold text-sm text-stone-900 flex items-center gap-2">
            <Gauge className="w-4 h-4 text-amber-600" />
            <span>Reservoir & Gas Parameters</span>
          </h4>

          {/* Hot Reservoir Temp Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-stone-700 flex items-center gap-1">
                <Thermometer className="w-3.5 h-3.5 text-rose-500" />
                Hot Reservoir (T_H):
              </span>
              <span className="font-mono font-bold text-rose-600">{temperatureHot} K</span>
            </div>
            <input
              type="range"
              min={400}
              max={900}
              step={10}
              value={temperatureHot}
              onChange={(e) => setTemperatureHot(Number(e.target.value))}
              className="w-full accent-rose-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-stone-400">
              <span>400 K</span>
              <span>650 K</span>
              <span>900 K</span>
            </div>
          </div>

          {/* Cold Reservoir Temp Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-stone-700 flex items-center gap-1">
                <Thermometer className="w-3.5 h-3.5 text-blue-500" />
                Cold Reservoir (T_C):
              </span>
              <span className="font-mono font-bold text-blue-600">{temperatureCold} K</span>
            </div>
            <input
              type="range"
              min={150}
              max={380}
              step={10}
              value={temperatureCold}
              onChange={(e) => setTemperatureCold(Number(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-stone-400">
              <span>150 K (Cryogenic)</span>
              <span>273 K (Ice)</span>
              <span>380 K</span>
            </div>
          </div>

          {/* Gas Moles Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-stone-700">Molar Amount (n):</span>
              <span className="font-mono font-bold text-stone-900">{moles.toFixed(1)} mol</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={4.0}
              step={0.1}
              value={moles}
              onChange={(e) => setMoles(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
          </div>

          {/* 4-Stage Cycle Selector */}
          <div className="pt-2 border-t border-stone-100">
            <span className="text-xs font-bold text-stone-700 block mb-2">
              Carnot Engine Stages (Click to highlight):
            </span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { label: '1 → 2: Isothermal Exp', sub: 'Q_in absorbed at T_H', color: 'border-rose-400 bg-rose-50 text-rose-900' },
                { label: '2 → 3: Adiabatic Exp', sub: 'Q = 0, cooling to T_C', color: 'border-amber-400 bg-amber-50 text-amber-900' },
                { label: '3 → 4: Isothermal Comp', sub: 'Q_out expelled at T_C', color: 'border-blue-400 bg-blue-50 text-blue-900' },
                { label: '4 → 1: Adiabatic Comp', sub: 'Q = 0, heating to T_H', color: 'border-purple-400 bg-purple-50 text-purple-900' }
              ].map((stage, idx) => (
                <button
                  key={idx}
                  onClick={() => setCycleStep(idx)}
                  className={`p-2 rounded-xl text-left border transition-all cursor-pointer ${
                    cycleStep === idx
                      ? `${stage.color} font-bold ring-2 ring-amber-400/50`
                      : 'border-stone-200 bg-stone-50 hover:bg-white text-stone-600'
                  }`}
                >
                  <span className="text-[11px] block">{stage.label}</span>
                  <span className="text-[9.5px] opacity-75 block">{stage.sub}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* PV Indicator Diagram Column */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-stone-950 text-white shadow-md flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between border-b border-stone-800 pb-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-bold font-mono tracking-wider text-stone-200 uppercase">
                P-V Indicator Diagram & Work Enclosure
              </span>
            </div>
            <span className="text-[11px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono">
              ΔU_cycle = 0 J
            </span>
          </div>

          {/* SVG P-V Graph */}
          <div className="relative w-full aspect-[16/10] bg-stone-900/60 rounded-2xl border border-stone-800 flex items-center justify-center p-2">
            <svg viewBox="0 0 420 260" className="w-full h-full overflow-visible">
              {/* Axes */}
              <line x1="36" y1="224" x2="400" y2="224" stroke="#475569" strokeWidth="1.5" />
              <line x1="36" y1="24" x2="36" y2="224" stroke="#475569" strokeWidth="1.5" />
              
              {/* Axis Labels */}
              <text x="390" y="240" fill="#94a3b8" fontSize="10" fontFamily="monospace">V (m³)</text>
              <text x="18" y="26" fill="#94a3b8" fontSize="10" fontFamily="monospace">P (Pa)</text>

              {/* Gridlines */}
              <line x1="36" y1="124" x2="400" y2="124" stroke="#1e293b" strokeDasharray="3 3" />
              <line x1="218" y1="24" x2="218" y2="224" stroke="#1e293b" strokeDasharray="3 3" />

              {/* Shaded Area between curves (Work Done) */}
              <path
                d={`${pvPoints.path1} L ${pvPoints.pt2.x} ${pvPoints.pt2.y} ${pvPoints.path2.replace('M', 'L')} L ${pvPoints.pt3.x} ${pvPoints.pt3.y} ${pvPoints.path3.replace('M', 'L')} L ${pvPoints.pt4.x} ${pvPoints.pt4.y} ${pvPoints.path4.replace('M', 'L')} Z`}
                fill="rgba(245, 158, 11, 0.18)"
                stroke="none"
              />

              {/* Stage Paths */}
              <path d={pvPoints.path1} fill="none" stroke="#f43f5e" strokeWidth={cycleStep === 0 ? 3.5 : 2} />
              <path d={pvPoints.path2} fill="none" stroke="#fbbf24" strokeWidth={cycleStep === 1 ? 3.5 : 2} />
              <path d={pvPoints.path3} fill="none" stroke="#38bdf8" strokeWidth={cycleStep === 2 ? 3.5 : 2} />
              <path d={pvPoints.path4} fill="none" stroke="#c084fc" strokeWidth={cycleStep === 3 ? 3.5 : 2} />

              {/* Point Markers */}
              <circle cx={pvPoints.pt1.x} cy={pvPoints.pt1.y} r={cycleStep === 0 ? 5 : 3.5} fill="#f43f5e" />
              <text x={pvPoints.pt1.x - 14} y={pvPoints.pt1.y - 6} fill="#f43f5e" fontSize="9" fontWeight="bold">1(P₁,V₁)</text>

              <circle cx={pvPoints.pt2.x} cy={pvPoints.pt2.y} r={cycleStep === 1 ? 5 : 3.5} fill="#fbbf24" />
              <text x={pvPoints.pt2.x + 6} y={pvPoints.pt2.y - 4} fill="#fbbf24" fontSize="9" fontWeight="bold">2(P₂,V₂)</text>

              <circle cx={pvPoints.pt3.x} cy={pvPoints.pt3.y} r={cycleStep === 2 ? 5 : 3.5} fill="#38bdf8" />
              <text x={pvPoints.pt3.x + 6} y={pvPoints.pt3.y + 12} fill="#38bdf8" fontSize="9" fontWeight="bold">3(P₃,V₃)</text>

              <circle cx={pvPoints.pt4.x} cy={pvPoints.pt4.y} r={cycleStep === 3 ? 5 : 3.5} fill="#c084fc" />
              <text x={pvPoints.pt4.x - 20} y={pvPoints.pt4.y + 12} fill="#c084fc" fontSize="9" fontWeight="bold">4(P₄,V₄)</text>

              {/* Center Work label */}
              <text x="180" y="130" fill="#f59e0b" fontSize="11" fontWeight="bold" textAnchor="middle">
                Net Work W = ∮ P dV
              </text>
            </svg>
          </div>

          {/* Physics takeaway note */}
          <div className="p-3 rounded-xl bg-stone-900 border border-stone-800 text-[11px] text-stone-300 leading-relaxed">
            <strong>Second Law of Thermodynamics:</strong> No heat engine can be 100% efficient without a cold reservoir at absolute zero (T_C = 0 K). 
            Carnot's theorem proves this is the <em>maximum theoretical efficiency</em> achievable by any engine operating between these temperatures.
          </div>
        </div>
      </div>

      {/* Modern AI Bridge Card */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-stone-900 via-amber-950/40 to-stone-900 border border-amber-900/40 text-white shadow-xl space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-amber-500/20 border border-amber-500/30 text-amber-300">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase font-bold text-amber-400 tracking-wider block">
              ⚡ Modern AI & Machine Learning Bridge
            </span>
            <h4 className="text-base font-bold text-white">
              Thermodynamic Annealing, Energy-Based Models (EBMs) & Boltzmann Machines
            </h4>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed text-stone-300 pt-2">
          <div className="p-4 rounded-2xl bg-black/40 border border-stone-800 space-y-1.5">
            <span className="font-bold text-amber-300 block text-sm">Simulated Annealing</span>
            <p>
              In high-dimensional AI loss landscapes with thousands of sub-optimal local minima, 
              optimizers simulate the cooling of a thermodynamic system: accepting worse states with probability 
              P = exp(-ΔE / kT) to escape traps and find the global minimum.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-stone-800 space-y-1.5">
            <span className="font-bold text-amber-300 block text-sm">Boltzmann Distribution</span>
            <p>
              The probability distribution P(x) = exp(-E(x)) / Z in Energy-Based Models directly mirrors 
              statistical mechanics. LLM temperature sampling (Softmax with T) is identical to thermal equilibrium 
              in an ideal gas state.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-stone-800 space-y-1.5">
            <span className="font-bold text-amber-300 block text-sm">Free Energy Principle</span>
            <p>
              Modern Bayesian active inference and variational autoencoders (VAEs) optimize the 
              <strong> Variational Free Energy (ELBO)</strong>, directly derived from Helmholtz thermodynamic 
              free energy F = U - TS.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
