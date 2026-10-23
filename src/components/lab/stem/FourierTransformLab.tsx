"use client";
import React, { useState, useMemo } from 'react';
import { 
  AudioWaveform, 
  RotateCcw, 
  BookOpen, 
  Cpu, 
  Sliders, 
  Layers,
  Activity
} from 'lucide-react';

interface FourierTransformLabProps {
  onOpenChapter?: (key: string) => void;
}

export const FourierTransformLab: React.FC<FourierTransformLabProps> = ({ onOpenChapter }) => {
  const [waveType, setWaveType] = useState<'square' | 'sawtooth' | 'triangle'>('square');
  const [harmonicsCount, setHarmonicsCount] = useState<number>(5); // 1 to 15 terms
  const [frequency, setFrequency] = useState<number>(1); // Fundamental Hz

  // Generate composite Fourier series curve
  const { pathData, harmonicsAmplitudes } = useMemo(() => {
    const amplitudes: { harmonic: number; amp: number }[] = [];
    const points: { x: number; y: number }[] = [];
    const numPoints = 180;
    const svgW = 400;
    const svgH = 220;
    const midY = svgH / 2;
    const scaleY = 70;

    // Calculate Fourier coefficients
    for (let n = 1; n <= 15; n++) {
      let a_n = 0;
      if (waveType === 'square') {
        // Square wave: 4/pi * sum (1/n * sin(n*w*t)) for odd n
        if (n % 2 !== 0 && n <= harmonicsCount * 2) {
          a_n = (4 / Math.PI) * (1 / n);
        }
      } else if (waveType === 'sawtooth') {
        // Sawtooth wave: 2/pi * sum ((-1)^(n+1)/n * sin(n*w*t)) for all n
        if (n <= harmonicsCount) {
          a_n = (2 / Math.PI) * (1 / n);
        }
      } else if (waveType === 'triangle') {
        // Triangle wave: 8/(pi^2) * sum ((-1)^((n-1)/2) / n^2 * sin(n*w*t)) for odd n
        if (n % 2 !== 0 && n <= harmonicsCount * 2) {
          a_n = (8 / (Math.PI * Math.PI)) * (1 / (n * n));
        }
      }
      amplitudes.push({ harmonic: n, amp: a_n });
    }

    // Generate synthesized curve points
    for (let i = 0; i <= numPoints; i++) {
      const t = (i / numPoints) * (2 * Math.PI * frequency);
      let yVal = 0;

      amplitudes.forEach(({ harmonic, amp }) => {
        if (amp > 0) {
          yVal += amp * Math.sin(harmonic * t);
        }
      });

      const x = 30 + (i / numPoints) * (svgW - 60);
      const y = midY - yVal * scaleY;
      points.push({ x, y });
    }

    const pathData = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

    return { pathData, harmonicsAmplitudes: amplitudes.slice(0, 8) };
  }, [waveType, harmonicsCount, frequency]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-6 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-fuchsia-500/10 text-fuchsia-700 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
                <AudioWaveform className="w-4 h-4" />
                Mathematics: Harmonic Analysis
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-600 font-mono">
                Class 12 Ch 7
              </span>
            </div>
            <h3 className="text-xl font-extrabold text-stone-900 mt-2">
              Fourier Series Harmonic Synthesis & Frequency Spectrum
            </h3>
            <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Deconstruct complex periodic signals into infinite linear combinations of fundamental sinusoids: 
              f(t) = a₀/2 + ∑ [a_n cos(nωt) + b_n sin(nωt)]. Observe Gibbs phenomenon overshoots at discontinuities.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setWaveType('square');
                setHarmonicsCount(5);
                setFrequency(1);
              }}
              className="p-2.5 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50 transition-colors cursor-pointer"
              title="Reset parameters"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            {onOpenChapter && (
              <button
                onClick={() => onOpenChapter('math-12-c07')}
                className="px-3.5 py-2 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Chapter 7</span>
              </button>
            )}
          </div>
        </div>

        {/* Quick Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="p-3 rounded-2xl bg-fuchsia-50 border border-fuchsia-100 text-fuchsia-950">
            <span className="text-[10px] uppercase font-bold text-fuchsia-700 block">Synthesized Waveform</span>
            <span className="text-lg font-black font-mono capitalize">{waveType} Wave</span>
            <span className="text-[10px] text-fuchsia-600 block mt-0.5">Sum of {harmonicsCount} harmonics</span>
          </div>
          <div className="p-3 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-950">
            <span className="text-[10px] uppercase font-bold text-indigo-700 block">Gibbs Overshoot</span>
            <span className="text-lg font-black font-mono">{waveType === 'square' ? '9.0%' : '0.0%'}</span>
            <span className="text-[10px] text-indigo-600 block mt-0.5">Ringing at jump discontinuity</span>
          </div>
          <div className="p-3 rounded-2xl bg-purple-50 border border-purple-100 text-purple-950">
            <span className="text-[10px] uppercase font-bold text-purple-700 block">Fundamental Frequency</span>
            <span className="text-lg font-black font-mono">{frequency} Hz (ω = {(2 * Math.PI * frequency).toFixed(1)} rad/s)</span>
            <span className="text-[10px] text-purple-600 block mt-0.5">Base harmonic period T = 1/f</span>
          </div>
          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-950">
            <span className="text-[10px] uppercase font-bold text-emerald-700 block">Orthogonality Invariant</span>
            <span className="text-lg font-black font-mono">∫ sin(nt) sin(mt) = 0</span>
            <span className="text-[10px] text-emerald-600 block mt-0.5">Basis vectors for n ≠ m</span>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls Column */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-5">
          <h4 className="font-bold text-sm text-stone-900 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-fuchsia-600" />
            <span>Harmonic Generator Controls</span>
          </h4>

          {/* Waveform Type Selector */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-stone-700 block">Target Waveform to Synthesize:</span>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'square', label: 'Square Wave', sub: 'Odd harmonics (1/n)' },
                { id: 'sawtooth', label: 'Sawtooth Wave', sub: 'All harmonics (1/n)' },
                { id: 'triangle', label: 'Triangle Wave', sub: 'Odd squared (1/n²)' }
              ].map((w) => (
                <button
                  key={w.id}
                  onClick={() => setWaveType(w.id as any)}
                  className={`p-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer text-center ${
                    waveType === w.id
                      ? 'border-fuchsia-500 bg-fuchsia-50 text-fuchsia-950 ring-2 ring-fuchsia-200'
                      : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                  }`}
                >
                  <span className="block font-bold">{w.label}</span>
                  <span className="text-[9px] text-stone-400 block mt-0.5">{w.sub}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Harmonic Count Slider */}
          <div className="space-y-1.5 pt-2 border-t border-stone-100">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-stone-700">Number of Harmonic Terms:</span>
              <span className="font-mono font-bold text-fuchsia-700">{harmonicsCount} Terms</span>
            </div>
            <input
              type="range"
              min={1}
              max={15}
              step={1}
              value={harmonicsCount}
              onChange={(e) => setHarmonicsCount(Number(e.target.value))}
              className="w-full accent-fuchsia-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-stone-400">
              <span>1 Term (Pure Sine)</span>
              <span>7 Terms</span>
              <span>15 Terms (Sharp Edge)</span>
            </div>
          </div>

          {/* Harmonic Amplitudes Bar Chart */}
          <div className="space-y-2 pt-2 border-t border-stone-100 text-xs">
            <span className="font-bold text-stone-800 block">Frequency Domain Power Spectrum |a_n|:</span>
            <div className="grid grid-cols-8 gap-1.5 text-center font-mono">
              {harmonicsAmplitudes.map((item) => (
                <div key={item.harmonic} className="space-y-1">
                  <div className="h-16 bg-stone-100 rounded-lg flex items-end justify-center p-1">
                    <div
                      className="w-full bg-fuchsia-500 rounded-sm transition-all duration-200"
                      style={{ height: `${Math.min(100, item.amp * 80)}%` }}
                    />
                  </div>
                  <span className="text-[9px] text-stone-500 block">n={item.harmonic}</span>
                  <span className="text-[8px] font-bold text-fuchsia-800 block">{item.amp.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Visual Synthesizer Waveform Column */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-slate-950 text-white shadow-md flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-fuchsia-400" />
              <span className="text-xs font-bold font-mono tracking-wider text-slate-200 uppercase">
                Time-Domain Synthesized Waveform Canvas
              </span>
            </div>
            <span className="text-[11px] px-2 py-0.5 rounded bg-fuchsia-500/20 text-fuchsia-300 font-mono">
              f(t) = ∑ a_n sin(nωt)
            </span>
          </div>

          {/* SVG Synthesizer Display */}
          <div className="relative w-full aspect-[16/10] bg-[#070b16] rounded-2xl border border-slate-800 flex items-center justify-center p-2">
            <svg viewBox="0 0 400 220" className="w-full h-full overflow-visible">
              {/* Axes */}
              <line x1="30" y1="110" x2="380" y2="110" stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />
              <line x1="30" y1="15" x2="30" y2="205" stroke="#334155" strokeWidth="1" />

              {/* Gridlines */}
              <line x1="117" y1="15" x2="117" y2="205" stroke="#1e293b" strokeDasharray="2 2" />
              <line x1="205" y1="15" x2="205" y2="205" stroke="#1e293b" strokeDasharray="2 2" />
              <line x1="292" y1="15" x2="292" y2="205" stroke="#1e293b" strokeDasharray="2 2" />

              {/* Axis labels */}
              <text x="365" y="105" fill="#64748b" fontSize="8" fontFamily="monospace">Time t</text>
              <text x="35" y="25" fill="#64748b" fontSize="8" fontFamily="monospace">Amplitude</text>
              <text x="117" y="122" fill="#64748b" fontSize="8" textAnchor="middle" fontFamily="monospace">π/2</text>
              <text x="205" y="122" fill="#64748b" fontSize="8" textAnchor="middle" fontFamily="monospace">π</text>
              <text x="292" y="122" fill="#64748b" fontSize="8" textAnchor="middle" fontFamily="monospace">3π/2</text>

              {/* Synthesized Wave Curve */}
              <path
                d={pathData}
                fill="none"
                stroke="#e879f9"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="filter drop-shadow-[0_0_8px_#e879f9]"
              />
            </svg>
          </div>

          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-slate-300 leading-relaxed">
            <strong>Gibbs Phenomenon:</strong> Notice the small ringing oscillation peaks at the square wave step edges. 
            Even as N approaches infinity, the overshoot does not disappear; it converges to approximately 8.95% above the step height!
          </div>
        </div>
      </div>

      {/* Modern AI Bridge */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 via-fuchsia-950/40 to-slate-900 border border-fuchsia-900/40 text-white shadow-xl space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-fuchsia-500/20 border border-fuchsia-500/30 text-fuchsia-300">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase font-bold text-fuchsia-400 tracking-wider block">
              ⚡ Modern AI & Machine Learning Bridge
            </span>
            <h4 className="text-base font-bold text-white">
              Fast Fourier Transforms (FFT), Audio AI (Whisper, Suno) & Neural Fourier Operators (FNOs)
            </h4>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed text-slate-300 pt-2">
          <div className="p-4 rounded-2xl bg-black/40 border border-slate-800 space-y-1.5">
            <span className="font-bold text-fuchsia-300 block text-sm">Audio AI & Mel-Spectrograms</span>
            <p>
              OpenAI Whisper and generative music systems (Suno, Udio) don't process raw audio waveforms directly. 
              They apply Short-Time Fourier Transforms (STFT) to convert temporal audio into 80-channel 
              mel-spectrogram frequency heatmaps.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-slate-800 space-y-1.5">
            <span className="font-bold text-fuchsia-300 block text-sm">Neural Fourier Operators (FNOs)</span>
            <p>
              In scientific weather forecasting (NVIDIA FourCastNet, Google GraphCast), FNOs parameterize 
              integral kernels in the frequency domain, solving Navier-Stokes fluid mechanics 
              <strong> 100,000x faster</strong> than classical numerical grid solvers.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-slate-800 space-y-1.5">
            <span className="font-bold text-fuchsia-300 block text-sm">FFT-Accelerated Convolutions</span>
            <p>
              The Convolution Theorem states that spatial convolution is equivalent to element-wise multiplication 
              in the Fourier domain: F(f * g) = F(f) · F(g). Modern GPUs compute long context convolutions in O(N log N) using FFTs.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
