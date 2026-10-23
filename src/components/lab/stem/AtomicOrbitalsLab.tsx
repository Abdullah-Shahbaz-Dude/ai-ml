"use client";
import React, { useState, useMemo } from 'react';
import { 
  Atom, 
  RotateCcw, 
  BookOpen, 
  Cpu, 
  Layers, 
  Sparkles,
  Zap
} from 'lucide-react';

interface AtomicOrbitalsLabProps {
  onOpenChapter?: (key: string) => void;
}

interface ElementData {
  atomicNumber: number;
  symbol: string;
  name: string;
  config: string;
  electrons: number[]; // [1s, 2s, 2p, 3s, 3p, 4s, 3d]
  valenceElectrons: number;
  electronegativity: number;
}

const ELEMENTS_DATA: ElementData[] = [
  { atomicNumber: 1, symbol: 'H', name: 'Hydrogen', config: '1s¹', electrons: [1, 0, 0, 0, 0, 0, 0], valenceElectrons: 1, electronegativity: 2.20 },
  { atomicNumber: 2, symbol: 'He', name: 'Helium', config: '1s²', electrons: [2, 0, 0, 0, 0, 0, 0], valenceElectrons: 2, electronegativity: 0 },
  { atomicNumber: 6, symbol: 'C', name: 'Carbon', config: '1s² 2s² 2p²', electrons: [2, 2, 2, 0, 0, 0, 0], valenceElectrons: 4, electronegativity: 2.55 },
  { atomicNumber: 7, symbol: 'N', name: 'Nitrogen', config: '1s² 2s² 2p³', electrons: [2, 2, 3, 0, 0, 0, 0], valenceElectrons: 5, electronegativity: 3.04 },
  { atomicNumber: 8, symbol: 'O', name: 'Oxygen', config: '1s² 2s² 2p⁴', electrons: [2, 2, 4, 0, 0, 0, 0], valenceElectrons: 6, electronegativity: 3.44 },
  { atomicNumber: 11, symbol: 'Na', name: 'Sodium', config: '[Ne] 3s¹', electrons: [2, 2, 6, 1, 0, 0, 0], valenceElectrons: 1, electronegativity: 0.93 },
  { atomicNumber: 14, symbol: 'Si', name: 'Silicon', config: '[Ne] 3s² 3p²', electrons: [2, 2, 6, 2, 2, 0, 0], valenceElectrons: 4, electronegativity: 1.90 },
  { atomicNumber: 26, symbol: 'Fe', name: 'Iron', config: '[Ar] 3d⁶ 4s²', electrons: [2, 2, 6, 2, 6, 2, 6], valenceElectrons: 2, electronegativity: 1.83 }
];

export const AtomicOrbitalsLab: React.FC<AtomicOrbitalsLabProps> = ({ onOpenChapter }) => {
  const [selectedZ, setSelectedZ] = useState<number>(6); // Default Carbon
  const [activeOrbitalView, setActiveOrbitalView] = useState<'all' | '1s' | '2s' | '2p' | '3d'>('all');

  const selectedElement = useMemo(() => {
    return ELEMENTS_DATA.find(e => e.atomicNumber === selectedZ) || ELEMENTS_DATA[2];
  }, [selectedZ]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-6 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-700 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
                <Atom className="w-4 h-4" />
                Chemistry: Quantum Mechanics
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-600 font-mono">
                Class 11 Ch 5
              </span>
            </div>
            <h3 className="text-xl font-extrabold text-stone-900 mt-2">
              Atomic Orbitals, Aufbau Ladder & Electron Probability Density
            </h3>
            <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Explore the four quantum numbers (n, l, m, s), Hund's Rule of maximum multiplicity, and the Pauli 
              Exclusion Principle. Inspect electron configurations and 3D wave-function |ψ|² orbital boundaries.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setSelectedZ(6);
                setActiveOrbitalView('all');
              }}
              className="p-2.5 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50 transition-colors cursor-pointer"
              title="Reset parameters"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            {onOpenChapter && (
              <button
                onClick={() => onOpenChapter('chem-11-c05')}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Chapter 5</span>
              </button>
            )}
          </div>
        </div>

        {/* Quick Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-950">
            <span className="text-[10px] uppercase font-bold text-emerald-700 block">Element Symbol</span>
            <span className="text-lg font-black font-mono">{selectedElement.name} ({selectedElement.symbol})</span>
            <span className="text-[10px] text-emerald-600 block mt-0.5">Atomic Number Z = {selectedElement.atomicNumber}</span>
          </div>
          <div className="p-3 rounded-2xl bg-blue-50 border border-blue-100 text-blue-950">
            <span className="text-[10px] uppercase font-bold text-blue-700 block">Electron Configuration</span>
            <span className="text-sm font-black font-mono mt-1 block">{selectedElement.config}</span>
            <span className="text-[10px] text-blue-600 block mt-0.5">Aufbau energy order</span>
          </div>
          <div className="p-3 rounded-2xl bg-purple-50 border border-purple-100 text-purple-950">
            <span className="text-[10px] uppercase font-bold text-purple-700 block">Valence Electrons</span>
            <span className="text-lg font-black font-mono">{selectedElement.valenceElectrons} e⁻</span>
            <span className="text-[10px] text-purple-600 block mt-0.5">Outer shell reactivity</span>
          </div>
          <div className="p-3 rounded-2xl bg-amber-50 border border-amber-100 text-amber-950">
            <span className="text-[10px] uppercase font-bold text-amber-700 block">Pauling Electronegativity</span>
            <span className="text-lg font-black font-mono">{selectedElement.electronegativity > 0 ? selectedElement.electronegativity.toFixed(2) : 'Noble Gas (0)'}</span>
            <span className="text-[10px] text-amber-600 block mt-0.5">Bonding dipole tendency</span>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Element Switcher & Subshell Energy Ladder */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-5">
          <h4 className="font-bold text-sm text-stone-900 flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-600" />
            <span>Select Element & Inspect Orbitals</span>
          </h4>

          {/* Quick Element Buttons */}
          <div className="grid grid-cols-4 gap-2">
            {ELEMENTS_DATA.map((elem) => (
              <button
                key={elem.atomicNumber}
                onClick={() => setSelectedZ(elem.atomicNumber)}
                className={`p-2 rounded-xl border text-xs font-bold transition-all cursor-pointer text-center ${
                  selectedZ === elem.atomicNumber
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-200'
                    : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                }`}
              >
                <span className="text-sm font-black block">{elem.symbol}</span>
                <span className="text-[10px] font-mono text-stone-400 block">Z={elem.atomicNumber}</span>
              </button>
            ))}
          </div>

          {/* Aufbau Subshell Energy Levels Display */}
          <div className="pt-3 border-t border-stone-100 space-y-2">
            <span className="text-xs font-bold text-stone-800 block">
              Aufbau Energy Ladder Subshells:
            </span>
            <div className="space-y-1.5 text-xs font-mono">
              {[
                { name: '3d (l=2)', max: 10, current: selectedElement.electrons[6] || 0, color: 'bg-rose-500' },
                { name: '4s (l=0)', max: 2, current: selectedElement.electrons[5] || 0, color: 'bg-amber-500' },
                { name: '3p (l=1)', max: 6, current: selectedElement.electrons[4] || 0, color: 'bg-purple-500' },
                { name: '3s (l=0)', max: 2, current: selectedElement.electrons[3] || 0, color: 'bg-blue-500' },
                { name: '2p (l=1)', max: 6, current: selectedElement.electrons[2] || 0, color: 'bg-indigo-500' },
                { name: '2s (l=0)', max: 2, current: selectedElement.electrons[1] || 0, color: 'bg-teal-500' },
                { name: '1s (l=0)', max: 2, current: selectedElement.electrons[0] || 0, color: 'bg-emerald-500' }
              ].map((sub, i) => (
                <div key={i} className="flex items-center gap-2 p-1.5 rounded-lg bg-stone-50 border border-stone-100">
                  <span className="w-16 text-[11px] font-bold text-stone-700">{sub.name}</span>
                  <div className="flex-1 bg-stone-200 rounded-full h-2 overflow-hidden flex">
                    <div
                      className={`h-full ${sub.color}`}
                      style={{ width: `${(sub.current / sub.max) * 100}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-bold text-stone-600 w-10 text-right">
                    {sub.current}/{sub.max}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Orbital Geometry Canvas */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-slate-950 text-white shadow-md flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-bold font-mono tracking-wider text-slate-200 uppercase">
                Wave-Function |ψ|² Probability Density
              </span>
            </div>
            <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800 text-[10px]">
              {['all', '1s', '2p', '3d'].map((view) => (
                <button
                  key={view}
                  onClick={() => setActiveOrbitalView(view as any)}
                  className={`px-2 py-0.5 rounded-lg font-mono transition-colors cursor-pointer ${
                    activeOrbitalView === view ? 'bg-emerald-600 text-white font-bold' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {view}
                </button>
              ))}
            </div>
          </div>

          {/* SVG Orbital Representation */}
          <div className="relative w-full aspect-[16/10] bg-[#060c18] rounded-2xl border border-slate-800 flex items-center justify-center p-2 overflow-hidden">
            <svg viewBox="0 0 400 260" className="w-full h-full">
              {/* Central Nucleus */}
              <circle cx="200" cy="130" r="10" fill="#ef4444" className="filter drop-shadow-[0_0_8px_#ef4444]" />
              <text x="200" y="133" fill="#ffffff" fontSize="9" fontWeight="bold" textAnchor="middle">
                +{selectedElement.atomicNumber}
              </text>

              {/* 1s Spherical Shell */}
              {(activeOrbitalView === 'all' || activeOrbitalView === '1s') && (
                <circle cx="200" cy="130" r="38" fill="rgba(16, 185, 129, 0.12)" stroke="#10b981" strokeWidth="1.5" strokeDasharray="2 2" />
              )}

              {/* 2s Spherical Shell */}
              {(activeOrbitalView === 'all' || activeOrbitalView === '2s') && (
                <circle cx="200" cy="130" r="70" fill="rgba(20, 184, 166, 0.08)" stroke="#14b8a6" strokeWidth="1.5" strokeDasharray="3 3" />
              )}

              {/* 2p Dumbbell Lobes */}
              {(activeOrbitalView === 'all' || activeOrbitalView === '2p') && (
                <g>
                  {/* 2px Lobe horizontal */}
                  <ellipse cx="140" cy="130" rx="40" ry="18" fill="rgba(99, 102, 241, 0.25)" stroke="#6366f1" strokeWidth="1.5" />
                  <ellipse cx="260" cy="130" rx="40" ry="18" fill="rgba(99, 102, 241, 0.25)" stroke="#6366f1" strokeWidth="1.5" />
                  {/* 2py Lobe vertical */}
                  <ellipse cx="200" cy="70" rx="18" ry="40" fill="rgba(168, 85, 247, 0.25)" stroke="#a855f7" strokeWidth="1.5" />
                  <ellipse cx="200" cy="190" rx="18" ry="40" fill="rgba(168, 85, 247, 0.25)" stroke="#a855f7" strokeWidth="1.5" />
                </g>
              )}

              {/* 3d Cloverleaf Lobes */}
              {activeOrbitalView === '3d' && (
                <g>
                  <ellipse cx="150" cy="80" rx="35" ry="18" transform="rotate(-45 150 80)" fill="rgba(244, 63, 94, 0.3)" stroke="#f43f5e" strokeWidth="1.5" />
                  <ellipse cx="250" cy="80" rx="35" ry="18" transform="rotate(45 250 80)" fill="rgba(244, 63, 94, 0.3)" stroke="#f43f5e" strokeWidth="1.5" />
                  <ellipse cx="150" cy="180" rx="35" ry="18" transform="rotate(45 150 180)" fill="rgba(244, 63, 94, 0.3)" stroke="#f43f5e" strokeWidth="1.5" />
                  <ellipse cx="250" cy="180" rx="35" ry="18" transform="rotate(-45 250 180)" fill="rgba(244, 63, 94, 0.3)" stroke="#f43f5e" strokeWidth="1.5" />
                </g>
              )}

              {/* Coordinate Axes */}
              <line x1="20" y1="130" x2="380" y2="130" stroke="#334155" strokeWidth="0.8" strokeDasharray="4 4" />
              <line x1="200" y1="15" x2="200" y2="245" stroke="#334155" strokeWidth="0.8" strokeDasharray="4 4" />
              <text x="375" y="125" fill="#64748b" fontSize="8" fontFamily="monospace">x</text>
              <text x="205" y="25" fill="#64748b" fontSize="8" fontFamily="monospace">y</text>

              {/* Electron dots orbiting */}
              {selectedElement.electrons[0] > 0 && (
                <circle cx="165" cy="130" r="3" fill="#10b981" className="filter drop-shadow-[0_0_5px_#10b981]" />
              )}
              {selectedElement.electrons[0] > 1 && (
                <circle cx="235" cy="130" r="3" fill="#10b981" className="filter drop-shadow-[0_0_5px_#10b981]" />
              )}
            </svg>
          </div>

          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-slate-300 leading-relaxed">
            <strong>Heisenberg Uncertainty Principle (Δx · Δp ≥ h/4π):</strong> Electrons do not follow deterministic circular planetary orbits. 
            Instead, orbitals represent the 90% boundary surface of probability density where the electron wave-function |ψ|² is concentrated.
          </div>
        </div>
      </div>

      {/* Modern AI Bridge */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 via-emerald-950/40 to-slate-900 border border-emerald-900/40 text-white shadow-xl space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase font-bold text-emerald-400 tracking-wider block">
              ⚡ Modern AI & Machine Learning Bridge
            </span>
            <h4 className="text-base font-bold text-white">
              Density Functional Theory (DFT) AI & Graph Neural Networks in Materials Discovery
            </h4>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed text-slate-300 pt-2">
          <div className="p-4 rounded-2xl bg-black/40 border border-slate-800 space-y-1.5">
            <span className="font-bold text-emerald-300 block text-sm">GNN Molecular Embeddings</span>
            <p>
              In Graph Neural Networks (SchNet, DimeNet), atoms are graph nodes with features derived from 
              their electron configuration (valence count, electronegativity, orbital shell) and chemical bonds 
              as directional edges with distance-dependent spherical harmonics.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-slate-800 space-y-1.5">
            <span className="font-bold text-emerald-300 block text-sm">GNoME & New Materials</span>
            <p>
              Google DeepMind's GNoME AI discovered <strong>2.2 million new stable crystal structures</strong> 
              (expanding humanity's known stable materials by 10x) by training neural network surrogates to predict 
              quantum mechanical electron density in seconds instead of months of supercomputer DFT calculations.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-slate-800 space-y-1.5">
            <span className="font-bold text-emerald-300 block text-sm">AlphaFold 3 Ligand Docking</span>
            <p>
              Predicting how therapeutic drug molecules bind to protein pockets requires calculating electron donor 
              and acceptor orbital interactions (HOMO and LUMO gaps), directly modeled by transformer attention layers.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
