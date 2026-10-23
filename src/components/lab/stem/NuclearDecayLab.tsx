"use client";
import React, { useState, useEffect, useRef } from 'react';
import { 
  Atom, 
  RotateCcw, 
  Play, 
  Pause, 
  Sparkles, 
  BookOpen, 
  Sliders, 
  Activity,
  Layers
} from 'lucide-react';

interface NuclearDecayLabProps {
  onOpenChapter?: (chapterKey: string) => void;
}

export const NuclearDecayLab: React.FC<NuclearDecayLabProps> = ({ onOpenChapter }) => {
  const [halfLifeSec, setHalfLifeSec] = useState<number>(4); // Half life in seconds
  const [initialCount, setInitialCount] = useState<number>(200); // Initial nuclei
  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [decayedCount, setDecayedCount] = useState<number>(0);

  // Lattice of 200 nuclei: true = undecayed, false = decayed
  const [nuclei, setNuclei] = useState<boolean[]>(() => new Array(200).fill(true));

  // Decay constant: lambda = ln(2) / T_1/2
  const lambda = Math.LN2 / halfLifeSec;

  // Theoretical remaining count: N(t) = N_0 * e^(-lambda * t)
  const theoreticalRemaining = Math.round(initialCount * Math.exp(-lambda * elapsedTime));
  const currentRemaining = nuclei.filter(Boolean).length;

  // Simulation timer
  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setElapsedTime(t => +(t + 0.1).toFixed(1));

      // Each active nucleus has probability of decaying in dt: P = 1 - e^(-lambda * dt) approx lambda * dt
      const pDecay = 1 - Math.exp(-lambda * 0.1);

      setNuclei(prev => {
        let newDecayed = 0;
        const next = prev.map(isAlive => {
          if (!isAlive) return false;
          if (Math.random() < pDecay) {
            newDecayed++;
            return false;
          }
          return true;
        });
        if (newDecayed > 0) {
          setDecayedCount(d => d + newDecayed);
        }
        return next;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isRunning, lambda]);

  const handleReset = () => {
    setElapsedTime(0);
    setDecayedCount(0);
    setNuclei(new Array(initialCount).fill(true));
  };

  return (
    <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-5">
        <div className="flex items-start gap-3.5">
          <div className="p-3 rounded-2xl bg-rose-50 text-rose-700 border border-rose-100 shadow-xs">
            <Atom className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xl font-bold text-stone-900 font-['Sora',sans-serif]">
                Nuclear Physics: Radioactive Decay & Half-Life Kinetics
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-800 border border-rose-200">
                Physics • Class 12 Chapter 21
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Explore spontaneous nuclear transmutation governed by <strong>N(t) = N₀ · e^(-λt)</strong>. 
              Understand how exponential Poisson decay models directly correspond to <strong>Learning Rate Decay Schedules and Stochastic Dropout in Deep Neural Networks</strong>.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsRunning(!isRunning)}
            className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isRunning ? 'Pause Sim' : 'Resume'}</span>
          </button>
          <button
            onClick={handleReset}
            className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors cursor-pointer"
            title="Reset Sample"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          {onOpenChapter && (
            <button
              onClick={() => onOpenChapter('phys-12-c21')}
              className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer border border-rose-200"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Ch 21 Textbook</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Sandbox Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Nuclear Lattice & Exponential Curve */}
        <div className="lg:col-span-8 space-y-4">
          <div className="p-6 rounded-2xl bg-[#090e1a] text-white border border-stone-800 space-y-4 shadow-inner">
            <div className="flex items-center justify-between text-xs">
              <span className="text-stone-300 font-bold uppercase tracking-wider text-[11px]">
                Radioactive Isotope Atomic Lattice ({currentRemaining} Active / {decayedCount} Decayed)
              </span>
              <span className="font-mono text-cyan-400">
                t = {elapsedTime}s ({(elapsedTime / halfLifeSec).toFixed(1)} Half-Lives)
              </span>
            </div>

            {/* Atomic Grid */}
            <div className="grid grid-cols-10 sm:grid-cols-20 gap-1.5 p-3 rounded-xl bg-black/40 border border-stone-800/80">
              {nuclei.map((isAlive, idx) => (
                <div
                  key={idx}
                  className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full transition-all duration-300 flex items-center justify-center ${
                    isAlive
                      ? 'bg-rose-500 shadow-xs shadow-rose-500/50 scale-100'
                      : 'bg-stone-800 border border-stone-700 scale-75 opacity-40'
                  }`}
                  title={isAlive ? 'Parent Nucleus (Unstable)' : 'Daughter Nucleus (Stable)'}
                />
              ))}
            </div>

            {/* Real-time Decay Progress Bar */}
            <div className="space-y-1.5 pt-2 border-t border-stone-800">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-rose-400">Parent Remaining: {currentRemaining} ({Math.round((currentRemaining / initialCount) * 100)}%)</span>
                <span className="text-emerald-400">Theory N(t): {theoreticalRemaining}</span>
              </div>
              <div className="w-full h-3 bg-stone-900 rounded-full overflow-hidden p-0.5 border border-stone-800 flex">
                <div
                  className="h-full bg-rose-500 rounded-full transition-all duration-100"
                  style={{ width: `${(currentRemaining / initialCount) * 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-100 text-rose-950">
              <span className="text-[10px] uppercase font-bold text-rose-700 block">Half-Life (T½)</span>
              <span className="text-base font-extrabold font-mono">{halfLifeSec} sec</span>
            </div>
            <div className="p-3 rounded-xl bg-cyan-50 border border-cyan-100 text-cyan-950">
              <span className="text-[10px] uppercase font-bold text-cyan-700 block">Decay Const (λ)</span>
              <span className="text-base font-extrabold font-mono">{lambda.toFixed(3)} s⁻¹</span>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-100 text-amber-950">
              <span className="text-[10px] uppercase font-bold text-amber-700 block">Mean Lifetime (τ)</span>
              <span className="text-base font-extrabold font-mono">{(1 / lambda).toFixed(2)} sec</span>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-950">
              <span className="text-[10px] uppercase font-bold text-emerald-700 block">Activity A(t)</span>
              <span className="text-base font-extrabold font-mono">{(currentRemaining * lambda).toFixed(1)} Bq</span>
            </div>
          </div>
        </div>

        {/* Right: Controls & AI Connection */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-4">
            <h4 className="font-bold text-xs uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-rose-600" />
              <span>Decay Controls</span>
            </h4>

            {/* Half-Life Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-stone-600 font-medium">Half-Life (T½):</span>
                <span className="font-mono font-bold text-stone-900">{halfLifeSec} seconds</span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                step={0.5}
                value={halfLifeSec}
                onChange={(e) => setHalfLifeSec(Number(e.target.value))}
                className="w-full accent-rose-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-stone-400 font-mono">
                <span>1s (Rapid Decay)</span>
                <span>10s (Long-lived)</span>
              </div>
            </div>

            {/* Radioisotope Presets */}
            <div className="space-y-1.5">
              <span className="text-xs text-stone-600 font-medium">Preset Isotope Analogs:</span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={() => { setHalfLifeSec(2); handleReset(); }}
                  className="p-2 rounded-xl bg-white border border-stone-200 hover:border-rose-400 text-left text-xs transition-colors cursor-pointer"
                >
                  <span className="font-bold text-stone-900 block">Carbon-11</span>
                  <span className="text-[10px] text-stone-500 font-mono">T½ = 20 min</span>
                </button>
                <button
                  onClick={() => { setHalfLifeSec(6); handleReset(); }}
                  className="p-2 rounded-xl bg-white border border-stone-200 hover:border-rose-400 text-left text-xs transition-colors cursor-pointer"
                >
                  <span className="font-bold text-stone-900 block">Iodine-131</span>
                  <span className="text-[10px] text-stone-500 font-mono">T½ = 8 days</span>
                </button>
              </div>
            </div>
          </div>

          {/* AI Connection Box */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-rose-950 to-stone-900 text-white space-y-2.5 shadow-sm">
            <div className="flex items-center gap-2 text-rose-300 font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>AI Learning Rate Schedule Bridge</span>
            </div>
            <h5 className="font-bold text-sm text-stone-100">
              Exponential Decay in Deep Learning Optimizers
            </h5>
            <p className="text-xs text-stone-300 leading-relaxed">
              When training frontier LLMs like Llama 3 or Claude, setting a constant learning rate causes gradient divergence. 
              Modern AI frameworks use <strong>Exponential Learning Rate Decay: η(t) = η₀ · e^(-λt)</strong>, exactly mirroring radioactive decay! 
              Similarly, <strong>Stochastic Dropout</strong> randomly deactivates neurons during each training step using the exact Poisson probability distribution seen in nuclear physics!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
