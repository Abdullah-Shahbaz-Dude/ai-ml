"use client";
import React, { useState, useEffect, useRef } from 'react';
import { 
  Zap, 
  RotateCcw, 
  Play, 
  Pause, 
  Sparkles, 
  BookOpen, 
  Compass, 
  Sliders, 
  Activity,
  Layers,
  ChevronRight
} from 'lucide-react';

interface ElectromagnetismLabProps {
  onOpenChapter?: (chapterKey: string) => void;
}

export const ElectromagnetismLab: React.FC<ElectromagnetismLabProps> = ({ onOpenChapter }) => {
  const [velocity, setVelocity] = useState<number>(50); // m/s scale
  const [bField, setBField] = useState<number>(0.8); // Tesla (into page if positive)
  const [eField, setEField] = useState<number>(0); // V/m (up/down)
  const [chargeType, setChargeType] = useState<'positive' | 'negative'>('positive');
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [showVectors, setShowVectors] = useState<boolean>(true);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number | null>(null);

  // Particle state
  const particleRef = useRef<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    trail: { x: number; y: number }[];
  }>({
    x: 40,
    y: 190,
    vx: 50,
    vy: 0,
    trail: []
  });

  const resetParticle = () => {
    particleRef.current = {
      x: 40,
      y: 190,
      vx: velocity,
      vy: 0,
      trail: []
    };
  };

  useEffect(() => {
    resetParticle();
  }, [velocity, bField, eField, chargeType]);

  // Physics animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let lastTime = performance.now();

    const render = (time: number) => {
      const dt = Math.min((time - lastTime) / 1000, 0.05);
      lastTime = time;

      const p = particleRef.current;
      const q = chargeType === 'positive' ? 1 : -1;

      if (isRunning) {
        // Lorentz Force: F = q(E + v x B)
        // With B pointing into page (+z): v x B gives:
        // Fx = q * E_x + q * (vy * Bz)
        // Fy = q * E_y - q * (vx * Bz)
        const qB = q * bField * 1.5;
        const qE = q * eField * 0.4;

        // Acceleration (mass = 1)
        const ax = qB * p.vy;
        const ay = -qB * p.vx + qE;

        p.vx += ax * dt * 25;
        p.vy += ay * dt * 25;

        p.x += p.vx * dt * 10;
        p.y += p.vy * dt * 10;

        // Add to trail
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 250) p.trail.shift();

        // Reset if out of bounds
        if (p.x > canvas.width + 50 || p.x < -50 || p.y > canvas.height + 50 || p.y < -50) {
          resetParticle();
        }
      }

      // Draw background
      ctx.fillStyle = '#080d1a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw Magnetic Field Grid (crosses for into-page field)
      ctx.fillStyle = bField > 0 ? 'rgba(99, 102, 241, 0.18)' : 'rgba(239, 68, 68, 0.18)';
      ctx.font = '12px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const symbol = bField >= 0 ? '⊗' : '⊙';
      for (let x = 30; x < canvas.width; x += 45) {
        for (let y = 30; y < canvas.height; y += 45) {
          ctx.fillText(symbol, x, y);
        }
      }

      // Draw Electric Field gradient if active
      if (Math.abs(eField) > 0) {
        const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
        if (eField > 0) {
          grad.addColorStop(0, 'rgba(245, 158, 11, 0.12)');
          grad.addColorStop(1, 'rgba(245, 158, 11, 0.0)');
        } else {
          grad.addColorStop(0, 'rgba(245, 158, 11, 0.0)');
          grad.addColorStop(1, 'rgba(245, 158, 11, 0.12)');
        }
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      // Draw Trail
      if (p.trail.length > 1) {
        ctx.beginPath();
        ctx.moveTo(p.trail[0].x, p.trail[0].y);
        for (let i = 1; i < p.trail.length; i++) {
          ctx.lineTo(p.trail[i].x, p.trail[i].y);
        }
        ctx.strokeStyle = chargeType === 'positive' ? '#38bdf8' : '#f43f5e';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }

      // Draw Particle
      ctx.beginPath();
      ctx.arc(p.x, p.y, 8, 0, Math.PI * 2);
      ctx.fillStyle = chargeType === 'positive' ? '#0ea5e9' : '#e11d48';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Particle symbol
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(chargeType === 'positive' ? '+' : '−', p.x, p.y);

      // Draw Force & Velocity Vectors
      if (showVectors) {
        // Velocity vector (green)
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + p.vx * 0.4, p.y + p.vy * 0.4);
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Force vector (yellow)
        const qB = q * bField * 1.5;
        const qE = q * eField * 0.4;
        const fx = qB * p.vy;
        const fy = -qB * p.vx + qE;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + fx * 0.3, p.y + fy * 0.3);
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      animRef.current = requestAnimationFrame(render);
    };

    animRef.current = requestAnimationFrame(render);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [isRunning, bField, eField, chargeType, showVectors]);

  // Cyclotron Radius: r = mv / (|q|B)
  const cyclotronRadius = bField !== 0 ? (velocity / (Math.abs(bField) * 1.5)).toFixed(1) : '∞';
  // Cyclotron Frequency: f = |q|B / (2 * pi * m)
  const cyclotronFreq = (Math.abs(bField) * 1.5 / (2 * Math.PI)).toFixed(2);

  return (
    <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6 space-y-6">
      {/* Workstation Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-5">
        <div className="flex items-start gap-3.5">
          <div className="p-3 rounded-2xl bg-indigo-50 text-indigo-700 border border-indigo-100 shadow-xs">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xl font-bold text-stone-900 font-['Sora',sans-serif]">
                Electromagnetism: Lorentz Force & Cyclotron Deflection
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                Physics • Class 12 Chapter 14
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Observe charged particle motion under orthogonal electric and magnetic fields governed by <strong>F = q(E + v × B)</strong>. 
              Discover how magnetic beam deflection underpins <strong>Mass Spectrometry, Spintronic AI Memory, and Particle Filtering in Autonomous Driving</strong>.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsRunning(!isRunning)}
            className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isRunning ? 'Freeze Sim' : 'Resume'}</span>
          </button>
          <button
            onClick={resetParticle}
            className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors cursor-pointer"
            title="Reset Particle Position"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          {onOpenChapter && (
            <button
              onClick={() => onOpenChapter('phys-12-c14')}
              className="px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer border border-indigo-200"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Ch 14 Textbook</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Sandbox Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Particle Beam Canvas & Metrics */}
        <div className="lg:col-span-8 space-y-4">
          <div className="relative rounded-2xl overflow-hidden border border-stone-800 bg-[#080d1a] shadow-inner">
            <canvas
              ref={canvasRef}
              width={760}
              height={380}
              className="w-full h-auto block select-none"
            />
            {/* Visual Vector Legend */}
            <div className="absolute top-3 left-3 bg-stone-900/90 backdrop-blur-md px-3 py-2 rounded-xl border border-stone-700 flex items-center gap-3 text-[11px] text-white">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span> Velocity (v)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span> Lorentz Force (F)
              </span>
              <span className="flex items-center gap-1.5 text-indigo-300 font-mono">
                B-Field: {bField >= 0 ? '⊗ Into Screen' : '⊙ Out of Screen'}
              </span>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-950">
              <span className="text-[10px] uppercase font-bold text-indigo-700 block">Cyclotron Radius (r)</span>
              <span className="text-base font-extrabold font-mono">{cyclotronRadius} px</span>
            </div>
            <div className="p-3 rounded-xl bg-cyan-50 border border-cyan-100 text-cyan-950">
              <span className="text-[10px] uppercase font-bold text-cyan-700 block">Cyclotron Freq (f)</span>
              <span className="text-base font-extrabold font-mono">{cyclotronFreq} Hz</span>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-100 text-amber-950">
              <span className="text-[10px] uppercase font-bold text-amber-700 block">Magnetic Field (B)</span>
              <span className="text-base font-extrabold font-mono">{bField.toFixed(2)} T</span>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-950">
              <span className="text-[10px] uppercase font-bold text-emerald-700 block">Electric Field (E)</span>
              <span className="text-base font-extrabold font-mono">{eField.toFixed(1)} V/m</span>
            </div>
          </div>
        </div>

        {/* Right: Controls & AI Connection */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-4">
            <h4 className="font-bold text-xs uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-indigo-600" />
              <span>Electromagnetic Controls</span>
            </h4>

            {/* Charge Type */}
            <div className="space-y-1.5">
              <span className="text-xs text-stone-600 font-medium">Particle Charge (q):</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setChargeType('positive')}
                  className={`py-1.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    chargeType === 'positive' ? 'bg-sky-600 text-white shadow-xs' : 'bg-white text-stone-700 border border-stone-200'
                  }`}
                >
                  Proton (+q)
                </button>
                <button
                  onClick={() => setChargeType('negative')}
                  className={`py-1.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    chargeType === 'negative' ? 'bg-rose-600 text-white shadow-xs' : 'bg-white text-stone-700 border border-stone-200'
                  }`}
                >
                  Electron (−q)
                </button>
              </div>
            </div>

            {/* Magnetic Field (B) */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-stone-600 font-medium">Magnetic Field (B):</span>
                <span className="font-mono font-bold text-stone-900">{bField.toFixed(2)} T</span>
              </div>
              <input
                type="range"
                min={-2}
                max={2}
                step={0.1}
                value={bField}
                onChange={(e) => setBField(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>

            {/* Velocity */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-stone-600 font-medium">Initial Velocity (v):</span>
                <span className="font-mono font-bold text-stone-900">{velocity} m/s</span>
              </div>
              <input
                type="range"
                min={20}
                max={100}
                step={5}
                value={velocity}
                onChange={(e) => setVelocity(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>

            {/* Electric Field (E) */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-stone-600 font-medium">Electric Field (E):</span>
                <span className="font-mono font-bold text-stone-900">{eField.toFixed(1)} V/m</span>
              </div>
              <input
                type="range"
                min={-50}
                max={50}
                step={5}
                value={eField}
                onChange={(e) => setEField(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
              <p className="text-[10px] text-stone-400">
                Tip: When qE = qvB (E = vB), the forces cancel and the particle travels straight (Velocity Selector).
              </p>
            </div>
          </div>

          {/* AI Connection Box */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-950 to-stone-900 text-white space-y-2.5 shadow-sm">
            <div className="flex items-center gap-2 text-indigo-300 font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Particle Filtering & Robotics AI Bridge</span>
            </div>
            <h5 className="font-bold text-sm text-stone-100">
              From Lorentz Deflection to Autonomous Vehicle Localization
            </h5>
            <p className="text-xs text-stone-300 leading-relaxed">
              Robotics systems use electromagnetic Hall-effect sensors to measure magnetic flux and motor revolutions per millisecond. 
              In autonomous navigation, <strong>Particle Filter (Sequential Monte Carlo) AI models</strong> track thousands of hypothetical vehicle trajectories 
              using the same differential vector dynamics you simulated above!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
