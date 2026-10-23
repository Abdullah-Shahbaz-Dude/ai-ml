"use client";
import React, { useState, useMemo } from 'react';
import { 
  Zap, 
  RotateCcw, 
  BookOpen, 
  Cpu, 
  Compass, 
  Activity,
  Layers
} from 'lucide-react';

interface LorentzElectromagnetismLabProps {
  onOpenChapter?: (key: string) => void;
}

export const LorentzElectromagnetismLab: React.FC<LorentzElectromagnetismLabProps> = ({ onOpenChapter }) => {
  // Particle and field controls
  const [charge, setCharge] = useState<number>(1); // e.g. +1 (Proton) or -1 (Electron)
  const [particleSpeed, setParticleSpeed] = useState<number>(4.0); // 10^6 m/s
  const [magneticFieldB, setMagneticFieldB] = useState<number>(1.2); // Tesla (out of screen / into screen)
  const [electricFieldE, setElectricFieldE] = useState<number>(2.0); // kV/m (downwards or upwards)
  const [particleMassType, setParticleMassType] = useState<'proton' | 'electron' | 'alpha'>('proton');

  // Relative masses: Proton = 1, Electron = 0.00054, Alpha = 4
  const mass = useMemo(() => {
    switch (particleMassType) {
      case 'electron': return 0.00054;
      case 'alpha': return 4.0;
      default: return 1.0;
    }
  }, [particleMassType]);

  // Cyclotron radius: r = (m * v) / (|q| * B)
  const cyclotronRadius = useMemo(() => {
    if (Math.abs(magneticFieldB) < 0.01) return 9999;
    return (mass * particleSpeed) / (Math.abs(charge) * Math.abs(magneticFieldB));
  }, [mass, particleSpeed, charge, magneticFieldB]);

  // Velocity Selector condition: v = E / B (zero net deflection when qE = qvB)
  const velocitySelectorSpeed = useMemo(() => {
    if (Math.abs(magneticFieldB) < 0.01) return 0;
    return (electricFieldE * 1000) / (magneticFieldB * 1e6); // in 10^6 m/s
  }, [electricFieldE, magneticFieldB]);

  // Trajectory simulation points for SVG
  const trajectoryPath = useMemo(() => {
    const points: { x: number; y: number }[] = [];
    let x = 30;
    let y = 140;
    let vx = particleSpeed * 12;
    let vy = 0;
    const dt = 0.04;
    const q = charge;
    const m = Math.max(0.05, mass);

    points.push({ x, y });

    for (let step = 0; step < 120; step++) {
      // Lorentz force: F_y = q * E + q * (v_x * B)
      // E is in y direction, B is perpendicular (z direction)
      const Fe_y = -q * (electricFieldE * 1.8);
      const Fb_y = q * (vx * magneticFieldB * 0.15);
      const Fy = Fe_y + Fb_y;

      const ay = Fy / m;
      vy += ay * dt;
      y += vy * dt;
      x += vx * dt;

      points.push({ x, y });
      if (x > 380 || y < 10 || y > 270) break;
    }

    if (points.length === 0) return '';
    return points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  }, [charge, particleSpeed, magneticFieldB, electricFieldE, mass]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-6 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-cyan-500/10 text-cyan-700 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
                <Zap className="w-4 h-4" />
                Physics: Electromagnetism
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-600 font-mono">
                Class 12 Ch 14
              </span>
            </div>
            <h3 className="text-xl font-extrabold text-stone-900 mt-2">
              Lorentz Force & Cyclotron Helical Particle Deflection
            </h3>
            <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Analyze the vector cross product F = q(E + v × B). Observe how electric fields accelerate particles linearly 
              while magnetic fields act as a pure centripetal steering force that does zero work (W = 0).
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setCharge(1);
                setParticleSpeed(4.0);
                setMagneticFieldB(1.2);
                setElectricFieldE(2.0);
                setParticleMassType('proton');
              }}
              className="p-2.5 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50 transition-colors cursor-pointer"
              title="Reset parameters"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            {onOpenChapter && (
              <button
                onClick={() => onOpenChapter('phys-12-c14')}
                className="px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Chapter 14</span>
              </button>
            )}
          </div>
        </div>

        {/* Quick Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="p-3 rounded-2xl bg-cyan-50 border border-cyan-100 text-cyan-950">
            <span className="text-[10px] uppercase font-bold text-cyan-700 block">Cyclotron Radius (r)</span>
            <span className="text-lg font-black font-mono">{cyclotronRadius.toFixed(2)} cm</span>
            <span className="text-[10px] text-cyan-600 block mt-0.5">r = mv / (|q|B)</span>
          </div>
          <div className="p-3 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-950">
            <span className="text-[10px] uppercase font-bold text-indigo-700 block">Electric Force (qE)</span>
            <span className="text-lg font-black font-mono">{(Math.abs(charge) * electricFieldE).toFixed(2)} kN/C</span>
            <span className="text-[10px] text-indigo-600 block mt-0.5">Collinear with E field</span>
          </div>
          <div className="p-3 rounded-2xl bg-purple-50 border border-purple-100 text-purple-950">
            <span className="text-[10px] uppercase font-bold text-purple-700 block">Magnetic Force (qvB)</span>
            <span className="text-lg font-black font-mono">{(Math.abs(charge) * particleSpeed * Math.abs(magneticFieldB)).toFixed(2)} N</span>
            <span className="text-[10px] text-purple-600 block mt-0.5">Always perpendicular to v</span>
          </div>
          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-950">
            <span className="text-[10px] uppercase font-bold text-emerald-700 block">Work Done by B Field</span>
            <span className="text-lg font-black font-mono">0.00 J</span>
            <span className="text-[10px] text-emerald-600 block mt-0.5">F ⊥ v → W = F·d = 0</span>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls Column */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-5">
          <h4 className="font-bold text-sm text-stone-900 flex items-center gap-2">
            <Compass className="w-4 h-4 text-cyan-600" />
            <span>Particle & Field Injector Controls</span>
          </h4>

          {/* Particle Selector */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-stone-700 block">Injected Particle Type:</span>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'proton', label: 'Proton (p⁺)', q: 1, color: 'text-rose-600' },
                { id: 'electron', label: 'Electron (e⁻)', q: -1, color: 'text-blue-600' },
                { id: 'alpha', label: 'Alpha (α²⁺)', q: 2, color: 'text-purple-600' }
              ].map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    setParticleMassType(p.id as any);
                    setCharge(p.q);
                  }}
                  className={`p-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer text-center ${
                    particleMassType === p.id
                      ? 'border-cyan-500 bg-cyan-50 text-cyan-900 ring-2 ring-cyan-200'
                      : 'border-stone-200 hover:bg-stone-50 text-stone-600'
                  }`}
                >
                  <span className={`block ${p.color}`}>{p.label}</span>
                  <span className="text-[9.5px] text-stone-400 block font-normal">q = {p.q > 0 ? `+${p.q}` : p.q}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Initial Speed */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-stone-700">Initial Velocity (v_x):</span>
              <span className="font-mono font-bold text-stone-900">{particleSpeed.toFixed(1)} × 10⁶ m/s</span>
            </div>
            <input
              type="range"
              min={1.0}
              max={10.0}
              step={0.5}
              value={particleSpeed}
              onChange={(e) => setParticleSpeed(Number(e.target.value))}
              className="w-full accent-cyan-600 cursor-pointer"
            />
          </div>

          {/* Magnetic Field (B) */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-stone-700">Magnetic Field (B) [Z-axis]:</span>
              <span className="font-mono font-bold text-purple-700">{magneticFieldB.toFixed(2)} Tesla</span>
            </div>
            <input
              type="range"
              min={-3.0}
              max={3.0}
              step={0.2}
              value={magneticFieldB}
              onChange={(e) => setMagneticFieldB(Number(e.target.value))}
              className="w-full accent-purple-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-stone-400">
              <span>-3.0 T (Into Page ⊗)</span>
              <span>0 T</span>
              <span>+3.0 T (Out of Page ⊙)</span>
            </div>
          </div>

          {/* Electric Field (E) */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-stone-700">Electric Field (E) [Y-axis]:</span>
              <span className="font-mono font-bold text-amber-700">{electricFieldE.toFixed(1)} kV/m</span>
            </div>
            <input
              type="range"
              min={-5.0}
              max={5.0}
              step={0.5}
              value={electricFieldE}
              onChange={(e) => setElectricFieldE(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-stone-400">
              <span>-5 kV/m (Upward)</span>
              <span>0</span>
              <span>+5 kV/m (Downward)</span>
            </div>
          </div>

          {/* Velocity Selector info */}
          <div className="p-3 rounded-2xl bg-cyan-50/70 border border-cyan-200/80 text-[11px] text-cyan-900 leading-relaxed">
            <strong>Velocity Selector (J.J. Thomson):</strong> When electric and magnetic forces are equal and opposite (qE = qvB), 
            particles with velocity v = E/B pass through in a perfectly straight undeflected line!
          </div>
        </div>

        {/* Visual Chamber Column */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-slate-950 text-white shadow-md flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-bold font-mono tracking-wider text-slate-200 uppercase">
                Vacuum Chamber Cross-Field Deflection Canvas
              </span>
            </div>
            <span className="text-[11px] px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-mono">
              F = q(E + v × B)
            </span>
          </div>

          {/* SVG Vacuum Chamber Canvas */}
          <div className="relative w-full aspect-[16/10] bg-[#070d19] rounded-2xl border border-slate-800 flex items-center justify-center p-2 overflow-hidden">
            <svg viewBox="0 0 400 280" className="w-full h-full">
              {/* Magnetic Field Grid Indicators (Dots or Crosses) */}
              {Array.from({ length: 7 }).map((_, r) =>
                Array.from({ length: 9 }).map((_, c) => {
                  const x = 50 + c * 38;
                  const y = 35 + r * 35;
                  return magneticFieldB >= 0 ? (
                    <g key={`${r}-${c}`} opacity="0.35">
                      <circle cx={x} cy={y} r="6" fill="none" stroke="#a855f7" strokeWidth="1" />
                      <circle cx={x} cy={y} r="1.5" fill="#a855f7" />
                    </g>
                  ) : (
                    <g key={`${r}-${c}`} opacity="0.35">
                      <line x1={x - 4} y1={y - 4} x2={x + 4} y2={y + 4} stroke="#a855f7" strokeWidth="1.2" />
                      <line x1={x + 4} y1={y - 4} x2={x - 4} y2={y + 4} stroke="#a855f7" strokeWidth="1.2" />
                    </g>
                  );
                })
              )}

              {/* Electric Field Plates Top & Bottom */}
              <rect x="30" y="16" width="340" height="8" rx="2" fill={electricFieldE > 0 ? '#ef4444' : '#3b82f6'} />
              <text x="35" y="13" fill="#94a3b8" fontSize="8" fontFamily="monospace">
                Plate 1 ({electricFieldE > 0 ? '+V Anode' : '-V Cathode'})
              </text>

              <rect x="30" y="256" width="340" height="8" rx="2" fill={electricFieldE > 0 ? '#3b82f6' : '#ef4444'} />
              <text x="35" y="274" fill="#94a3b8" fontSize="8" fontFamily="monospace">
                Plate 2 ({electricFieldE > 0 ? '-V Cathode' : '+V Anode'})
              </text>

              {/* Injector Nozzle */}
              <rect x="15" y="130" width="20" height="20" rx="3" fill="#334155" stroke="#64748b" strokeWidth="1" />
              <circle cx="35" cy="140" r="3" fill="#22d3ee" />

              {/* Trajectory Curve */}
              {trajectoryPath && (
                <path
                  d={trajectoryPath}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="3"
                  strokeLinecap="round"
                  className="filter drop-shadow-[0_0_8px_#38bdf8]"
                />
              )}

              {/* Zero-Deflection Target Line */}
              <line x1="30" y1="140" x2="370" y2="140" stroke="#334155" strokeDasharray="3 3" strokeWidth="1" />
              <text x="375" y="143" fill="#64748b" fontSize="8" fontFamily="monospace">Center</text>
            </svg>
          </div>

          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-slate-300 leading-relaxed">
            <strong>Right Hand Rule:</strong> Thumb points in particle velocity v, index in magnetic field B, 
            and middle finger gives magnetic force direction. Electrons deflect in the exact opposite direction of positive ions.
          </div>
        </div>
      </div>

      {/* Modern AI Bridge */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 via-cyan-950/40 to-slate-900 border border-cyan-900/40 text-white shadow-xl space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-cyan-500/20 border border-cyan-500/30 text-cyan-300">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase font-bold text-cyan-400 tracking-wider block">
              ⚡ Modern AI & Machine Learning Bridge
            </span>
            <h4 className="text-base font-bold text-white">
              Hamiltonian Neural Networks (HNNs) & Tokamak Fusion Plasma Magnetic AI
            </h4>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed text-slate-300 pt-2">
          <div className="p-4 rounded-2xl bg-black/40 border border-slate-800 space-y-1.5">
            <span className="font-bold text-cyan-300 block text-sm">DeepMind Tokamak AI</span>
            <p>
              In nuclear fusion reactors (ITER, TCV), burning 100M°C hydrogen plasma must be shaped and stabilized 
              by 19 magnetic coil actuators. DeepMind trained Reinforcement Learning agents at 10 kHz that model 
              Lorentz force dynamics to prevent plasma disruptions.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-slate-800 space-y-1.5">
            <span className="font-bold text-cyan-300 block text-sm">Hamiltonian Neural Networks</span>
            <p>
              Standard neural networks violate energy conservation laws over long trajectories. 
              Hamiltonian Neural Networks (HNNs) embed symplectic geometry and Lorentz invariants 
              directly into the loss function, guaranteeing zero numerical drift.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-slate-800 space-y-1.5">
            <span className="font-bold text-cyan-300 block text-sm">Particle Swarm Optimization</span>
            <p>
              Autonomous drone swarms and particle filter localization algorithms use electromagnetic 
              attraction/repulsion force vector formulas to maintain optimal spacing and avoid collisions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
