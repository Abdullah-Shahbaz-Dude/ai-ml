"use client";
import React, { useState } from 'react';
import { 
  Atom, 
  Sparkles, 
  BookOpen, 
  Layers, 
  Compass, 
  Sliders,
  CheckCircle2
} from 'lucide-react';

interface PeriodicOrbitalsLabProps {
  onOpenChapter?: (chapterKey: string) => void;
}

interface ElementInfo {
  symbol: string;
  name: string;
  atomicNum: number;
  period: number;
  group: number;
  category: string;
  configuration: string;
  electronsPerShell: number[];
  electronegativity: number;
}

const SAMPLE_ELEMENTS: ElementInfo[] = [
  { symbol: 'H', name: 'Hydrogen', atomicNum: 1, period: 1, group: 1, category: 'Nonmetal', configuration: '1s¹', electronsPerShell: [1], electronegativity: 2.20 },
  { symbol: 'He', name: 'Helium', atomicNum: 2, period: 1, group: 18, category: 'Noble Gas', configuration: '1s²', electronsPerShell: [2], electronegativity: 0 },
  { symbol: 'Li', name: 'Lithium', atomicNum: 3, period: 2, group: 1, category: 'Alkali Metal', configuration: '[He] 2s¹', electronsPerShell: [2, 1], electronegativity: 0.98 },
  { symbol: 'C', name: 'Carbon', atomicNum: 6, period: 2, group: 14, category: 'Nonmetal', configuration: '[He] 2s² 2p²', electronsPerShell: [2, 4], electronegativity: 2.55 },
  { symbol: 'N', name: 'Nitrogen', atomicNum: 7, period: 2, group: 15, category: 'Nonmetal', configuration: '[He] 2s² 2p³', electronsPerShell: [2, 5], electronegativity: 3.04 },
  { symbol: 'O', name: 'Oxygen', atomicNum: 8, period: 2, group: 16, category: 'Nonmetal', configuration: '[He] 2s² 2p⁴', electronsPerShell: [2, 6], electronegativity: 3.44 },
  { symbol: 'Na', name: 'Sodium', atomicNum: 11, period: 3, group: 1, category: 'Alkali Metal', configuration: '[Ne] 3s¹', electronsPerShell: [2, 8, 1], electronegativity: 0.93 },
  { symbol: 'Si', name: 'Silicon', atomicNum: 14, period: 3, group: 14, category: 'Metalloid', configuration: '[Ne] 3s² 3p²', electronsPerShell: [2, 8, 4], electronegativity: 1.90 },
  { symbol: 'Cl', name: 'Chlorine', atomicNum: 17, period: 3, group: 17, category: 'Halogen', configuration: '[Ne] 3s² 3p⁵', electronsPerShell: [2, 8, 7], electronegativity: 3.16 },
  { symbol: 'Fe', name: 'Iron', atomicNum: 26, period: 4, group: 8, category: 'Transition Metal', configuration: '[Ar] 3d⁶ 4s²', electronsPerShell: [2, 8, 14, 2], electronegativity: 1.83 },
  { symbol: 'Cu', name: 'Copper', atomicNum: 29, period: 4, group: 11, category: 'Transition Metal', configuration: '[Ar] 3d¹⁰ 4s¹', electronsPerShell: [2, 8, 18, 1], electronegativity: 1.90 },
];

export const PeriodicOrbitalsLab: React.FC<PeriodicOrbitalsLabProps> = ({ onOpenChapter }) => {
  const [selectedElement, setSelectedElement] = useState<ElementInfo>(SAMPLE_ELEMENTS[3]); // Carbon default

  return (
    <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-5">
        <div className="flex items-start gap-3.5">
          <div className="p-3 rounded-2xl bg-teal-50 text-teal-700 border border-teal-100 shadow-xs">
            <Atom className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xl font-bold text-stone-900 font-['Sora',sans-serif]">
                Periodic Table & Quantum Electron Shell Orbitals
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-teal-800 border border-teal-200">
                Chemistry • Class 9 & Class 11 Periodic Classification
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Explore Aufbau orbital filling, valence shells, and quantum numbers. 
              Understand how 3D electron spatial distributions and electronegativity gradients directly formulate 
              <strong>Node Feature Vectors in Molecular Graph Neural Networks (SchNet, DimeNet, AlphaFold)</strong>.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onOpenChapter && (
            <button
              onClick={() => onOpenChapter('chem-11-c03')}
              className="px-3 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer border border-teal-200"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Ch 3 Periodic Table</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Sandbox Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Interactive Bohr Orbitals & Shell Visualizer */}
        <div className="lg:col-span-8 space-y-4">
          <div className="p-6 rounded-2xl bg-[#080d1a] border border-stone-800 text-white flex flex-col items-center justify-center min-h-[360px] relative shadow-inner">
            {/* Bohr Model Rings */}
            <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center">
              {/* Nucleus */}
              <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-rose-600 to-amber-500 flex flex-col items-center justify-center z-10 shadow-lg text-white font-mono">
                <span className="text-xs font-black">{selectedElement.symbol}</span>
                <span className="text-[9px]">Z={selectedElement.atomicNum}</span>
              </div>

              {/* Shell Rings & Electrons */}
              {selectedElement.electronsPerShell.map((count, shellIdx) => {
                const radius = 48 + shellIdx * 32;
                return (
                  <div
                    key={shellIdx}
                    className="absolute rounded-full border border-indigo-500/30 flex items-center justify-center"
                    style={{
                      width: radius * 2,
                      height: radius * 2
                    }}
                  >
                    {/* Ring label (K, L, M, N) */}
                    <span className="absolute top-1 text-[9px] font-mono text-indigo-400">
                      n={shellIdx + 1} ({['K', 'L', 'M', 'N'][shellIdx]})
                    </span>

                    {/* Electrons distributed evenly on the ring */}
                    {Array.from({ length: count }).map((_, eIdx) => {
                      const angle = (eIdx / count) * 2 * Math.PI;
                      const ex = radius + radius * Math.cos(angle);
                      const ey = radius + radius * Math.sin(angle);
                      return (
                        <div
                          key={eIdx}
                          className="absolute w-3 h-3 rounded-full bg-sky-400 shadow-xs shadow-sky-400/80 border border-white"
                          style={{
                            left: `${ex - 6}px`,
                            top: `${ey - 6}px`
                          }}
                          title={`Electron ${eIdx + 1} in shell ${shellIdx + 1}`}
                        />
                      );
                    })}
                  </div>
                );
              })}
            </div>

            {/* Quick Shell Legend */}
            <div className="absolute bottom-3 left-4 text-xs font-mono text-stone-400">
              Electron Configuration: <span className="text-amber-300 font-bold">{selectedElement.configuration}</span>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-teal-50 border border-teal-100 text-teal-950">
              <span className="text-[10px] uppercase font-bold text-teal-700 block">Atomic Number (Z)</span>
              <span className="text-base font-extrabold font-mono">{selectedElement.atomicNum} protons</span>
            </div>
            <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-950">
              <span className="text-[10px] uppercase font-bold text-indigo-700 block">Valence Electrons</span>
              <span className="text-base font-extrabold font-mono">
                {selectedElement.electronsPerShell[selectedElement.electronsPerShell.length - 1]} valence
              </span>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-100 text-amber-950">
              <span className="text-[10px] uppercase font-bold text-amber-700 block">Electronegativity</span>
              <span className="text-base font-extrabold font-mono">{selectedElement.electronegativity.toFixed(2)}</span>
            </div>
            <div className="p-3 rounded-xl bg-purple-50 border border-purple-100 text-purple-950">
              <span className="text-[10px] uppercase font-bold text-purple-700 block">Period & Group</span>
              <span className="text-base font-extrabold font-mono">P{selectedElement.period} • G{selectedElement.group}</span>
            </div>
          </div>
        </div>

        {/* Right: Element Picker & AI Connection */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
            <h4 className="font-bold text-xs uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-teal-600" />
              <span>Select Element to Inspect Orbitals</span>
            </h4>

            <div className="grid grid-cols-3 gap-1.5 max-h-56 overflow-y-auto pr-1">
              {SAMPLE_ELEMENTS.map((el) => {
                const isSelected = selectedElement.symbol === el.symbol;
                return (
                  <button
                    key={el.symbol}
                    onClick={() => setSelectedElement(el)}
                    className={`p-2 rounded-xl text-center border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-teal-600 text-white font-bold shadow-xs'
                        : 'bg-white text-stone-700 border-stone-200 hover:border-teal-300'
                    }`}
                  >
                    <span className="text-sm font-black block">{el.symbol}</span>
                    <span className="text-[10px] opacity-80 block truncate">{el.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* AI Connection Box */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-teal-950 to-stone-900 text-white space-y-2.5 shadow-sm">
            <div className="flex items-center gap-2 text-teal-300 font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Molecular Graph Neural Networks</span>
            </div>
            <h5 className="font-bold text-sm text-stone-100">
              How AI Predicts Drug Binding Affinities
            </h5>
            <p className="text-xs text-stone-300 leading-relaxed">
              In molecular biology, atoms are not isolated spheres; their valence electrons determine covalent bond lengths and partial charges. 
              <strong>Graph Neural Networks (GNNs)</strong> represent each atom as a node with atomic number, hybridization (sp², sp³), and electronegativity. 
              Message passing algorithms then simulate quantum Schrödinger equations <strong>100,000x faster than traditional DFT physics</strong>!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
