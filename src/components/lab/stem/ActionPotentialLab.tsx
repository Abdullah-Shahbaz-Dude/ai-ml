"use client";
import React, { useState, useEffect, useRef } from 'react';
import { 
  Zap, 
  RotateCcw, 
  Play, 
  Sparkles, 
  BookOpen, 
  Sliders, 
  Activity,
  Layers
} from 'lucide-react';

interface ActionPotentialLabProps {
  onOpenChapter?: (chapterKey: string) => void;
}

export const ActionPotentialLab: React.FC<ActionPotentialLabProps> = ({ onOpenChapter }) => {
  const [stimulusCurrent, setStimulusCurrent] = useState<number>(18); // µA/cm²
  const [membraneCapacitance, setMembraneCapacitance] = useState<number>(1.0); // µF/cm²
  const [isSpiking, setIsSpiking] = useState<boolean>(false);
  const [voltage, setVoltage] = useState<number>(-70); // Resting -70 mV
  const [phaseName, setPhaseName] = useState<string>('Resting State');

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const historyRef = useRef<number[]>(new Array(120).fill(-70));
  const spikeTimerRef = useRef<number | null>(null);

  // Trigger an action potential pulse
  const triggerStimulus = () => {
    if (isSpiking) return;
    setIsSpiking(true);

    const THRESHOLD = -55;
    const isAboveThreshold = stimulusCurrent >= 15;

    let step = 0;
    const totalSteps = 40;

    if (spikeTimerRef.current) clearInterval(spikeTimerRef.current);

    spikeTimerRef.current = window.setInterval(() => {
      step++;

      let curV = -70;
      let phase = 'Resting State';

      if (!isAboveThreshold) {
        // Sub-threshold graded potential (no all-or-none spike)
        if (step < 10) curV = -70 + (stimulusCurrent / 15) * 10;
        else curV = -70 + ((stimulusCurrent / 15) * 10) * Math.exp(-(step - 10) / 5);
        phase = 'Sub-Threshold Graded Potential (No Spike)';
      } else {
        // Full All-or-None Action Potential
        if (step <= 5) {
          // Stimulus buildup to threshold
          curV = -70 + (step / 5) * 15;
          phase = 'Depolarization Stimulus (-55 mV Threshold)';
        } else if (step <= 14) {
          // Rapid Na+ influx spike
          const progress = (step - 5) / 9;
          curV = -55 + progress * 95; // Peaking at +40 mV
          phase = 'Rapid Na⁺ Influx Depolarization (+40 mV Peak)';
        } else if (step <= 25) {
          // K+ efflux repolarization
          const progress = (step - 14) / 11;
          curV = 40 - progress * 125; // Dropping to -85 mV
          phase = 'K⁺ Efflux Repolarization';
        } else if (step <= 33) {
          // Refractory Hyperpolarization
          curV = -85 + ((step - 25) / 8) * 15;
          phase = 'Hyperpolarization & Refractory Period';
        } else {
          // Return to resting
          curV = -70;
          phase = 'Resting Membrane Potential (-70 mV)';
        }
      }

      setVoltage(curV);
      setPhaseName(phase);

      // Record history
      historyRef.current.push(curV);
      if (historyRef.current.length > 120) historyRef.current.shift();

      // Redraw canvas
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#080d1a';
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          // Grid lines
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
          ctx.lineWidth = 1;

          // -70 mV line
          const y70 = canvas.height - (( -70 + 90 ) / 140) * canvas.height;
          ctx.beginPath();
          ctx.moveTo(0, y70);
          ctx.lineTo(canvas.width, y70);
          ctx.stroke();

          // Threshold -55 mV line (dashed yellow)
          const y55 = canvas.height - (( -55 + 90 ) / 140) * canvas.height;
          ctx.strokeStyle = 'rgba(234, 179, 8, 0.4)';
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(0, y55);
          ctx.lineTo(canvas.width, y55);
          ctx.stroke();
          ctx.setLineDash([]);

          // 0 mV line
          const y0 = canvas.height - (( 0 + 90 ) / 140) * canvas.height;
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
          ctx.beginPath();
          ctx.moveTo(0, y0);
          ctx.lineTo(canvas.width, y0);
          ctx.stroke();

          // Plot oscilloscope line
          ctx.beginPath();
          const pts = historyRef.current;
          for (let i = 0; i < pts.length; i++) {
            const x = (i / (pts.length - 1)) * canvas.width;
            const y = canvas.height - ((pts[i] + 90) / 140) * canvas.height;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 3;
          ctx.stroke();
        }
      }

      if (step >= totalSteps) {
        clearInterval(spikeTimerRef.current!);
        setIsSpiking(false);
      }
    }, 50);
  };

  useEffect(() => {
    // Initial draw
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#080d1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const y70 = canvas.height - (( -70 + 90 ) / 140) * canvas.height;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.beginPath();
    ctx.moveTo(0, y70);
    ctx.lineTo(canvas.width, y70);
    ctx.stroke();

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, y70);
    ctx.lineTo(canvas.width, y70);
    ctx.stroke();
  }, []);

  return (
    <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-5">
        <div className="flex items-start gap-3.5">
          <div className="p-3 rounded-2xl bg-rose-50 text-rose-700 border border-rose-100 shadow-xs">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xl font-bold text-stone-900 font-['Sora',sans-serif]">
                Neurophysiology: Action Potential & Hodgkin-Huxley Dynamics
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-800 border border-rose-200">
                Biology • Class 12 Nervous Coordination
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Analyze the all-or-none biological action potential spike from resting potential <strong>(-70 mV)</strong> through threshold 
              <strong>(-55 mV)</strong> to depolarization <strong>(+40 mV)</strong>. 
              Understand how ionic gate thresholding directly inspired <strong>Artificial Activation Functions (ReLU, GELU, Sigmoid) and Spiking Neural Networks (SNNs)</strong>.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={triggerStimulus}
            disabled={isSpiking}
            className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Inject Stimulus Pulse</span>
          </button>
          <button
            onClick={() => {
              historyRef.current = new Array(120).fill(-70);
              setVoltage(-70);
              setPhaseName('Resting State');
            }}
            className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors cursor-pointer"
            title="Reset Membrane"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          {onOpenChapter && (
            <button
              onClick={() => onOpenChapter('bio-12-c17')}
              className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer border border-rose-200"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Ch 17 Nervous System</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Sandbox Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Oscilloscope Canvas & Live Voltmeter */}
        <div className="lg:col-span-8 space-y-4">
          <div className="relative rounded-2xl overflow-hidden border border-stone-800 bg-[#080d1a] shadow-inner">
            <canvas
              ref={canvasRef}
              width={760}
              height={360}
              className="w-full h-auto block select-none"
            />
            {/* Visual Indicators */}
            <div className="absolute top-3 left-4 flex items-center gap-3 bg-stone-900/90 backdrop-blur-md px-3 py-2 rounded-xl border border-stone-700 text-xs text-white">
              <span className="font-mono text-amber-300 font-bold text-sm">
                Vm = {voltage.toFixed(1)} mV
              </span>
              <span className="text-stone-500">•</span>
              <span className="text-xs text-stone-300 font-medium">
                Phase: <b className="text-cyan-300">{phaseName}</b>
              </span>
            </div>

            {/* Threshold Guide */}
            <div className="absolute bottom-3 right-4 text-[10px] font-mono text-amber-400 bg-stone-900/80 px-2 py-1 rounded border border-amber-900">
              Threshold Line: -55 mV (All-or-None)
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-100 text-rose-950">
              <span className="text-[10px] uppercase font-bold text-rose-700 block">Resting Potential</span>
              <span className="text-base font-extrabold font-mono">-70.0 mV</span>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-100 text-amber-950">
              <span className="text-[10px] uppercase font-bold text-amber-700 block">Firing Threshold</span>
              <span className="text-base font-extrabold font-mono">-55.0 mV</span>
            </div>
            <div className="p-3 rounded-xl bg-cyan-50 border border-cyan-100 text-cyan-950">
              <span className="text-[10px] uppercase font-bold text-cyan-700 block">Peak Depolarization</span>
              <span className="text-base font-extrabold font-mono">+40.0 mV</span>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-950">
              <span className="text-[10px] uppercase font-bold text-emerald-700 block">Stimulus Status</span>
              <span className="text-base font-extrabold font-mono">
                {stimulusCurrent >= 15 ? 'SUPRATHRESHOLD' : 'SUBTHRESHOLD'}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Controls & AI Connection */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-4">
            <h4 className="font-bold text-xs uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-rose-600" />
              <span>Electrophysiology Stimulator</span>
            </h4>

            {/* Stimulus Current */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-stone-600 font-medium">Injected Current (I_stim):</span>
                <span className="font-mono font-bold text-stone-900">{stimulusCurrent} µA/cm²</span>
              </div>
              <input
                type="range"
                min={5}
                max={35}
                step={1}
                value={stimulusCurrent}
                onChange={(e) => setStimulusCurrent(Number(e.target.value))}
                className="w-full accent-rose-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-stone-400 font-mono">
                <span>5 (Sub-threshold)</span>
                <span>&ge;15 (Fires All-or-None)</span>
              </div>
            </div>

            {/* Membrane Capacitance */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-stone-600 font-medium">Membrane Capacitance (Cm):</span>
                <span className="font-mono font-bold text-stone-900">{membraneCapacitance.toFixed(1)} µF/cm²</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={2.0}
                step={0.1}
                value={membraneCapacitance}
                onChange={(e) => setMembraneCapacitance(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>
          </div>

          {/* AI Connection Box */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-rose-950 to-stone-900 text-white space-y-2.5 shadow-sm">
            <div className="flex items-center gap-2 text-rose-300 font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Biological to Artificial Activation Bridge</span>
            </div>
            <h5 className="font-bold text-sm text-stone-100">
              Why Neural Networks Need Non-Linear Activations
            </h5>
            <p className="text-xs text-stone-300 leading-relaxed">
              If real biological neurons fired linearly with current, the entire brain would saturate into uncontrollable seizures! 
              The sudden jump at <strong>-55 mV</strong> is nature's non-linear threshold. 
              In artificial neural networks, <strong>ReLU: max(0, x) and GELU</strong> mimic this exact all-or-none biological gate, 
              enabling deep networks to approximate any mathematical function!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
