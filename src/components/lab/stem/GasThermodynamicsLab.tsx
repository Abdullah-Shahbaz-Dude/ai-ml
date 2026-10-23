"use client";
import React, { useState, useEffect, useRef } from 'react';
import { 
  Flame, 
  RotateCcw, 
  Sparkles, 
  BookOpen, 
  Sliders, 
  Activity, 
  Layers 
} from 'lucide-react';

interface GasThermodynamicsLabProps {
  onOpenChapter?: (chapterKey: string) => void;
}

export const GasThermodynamicsLab: React.FC<GasThermodynamicsLabProps> = ({ onOpenChapter }) => {
  const [temperatureK, setTemperatureK] = useState<number>(300); // Kelvin
  const [volumeL, setVolumeL] = useState<number>(20); // Liters (piston height)
  const [molesN, setMolesN] = useState<number>(1.0); // Moles of gas

  // Ideal Gas Law: P = nRT / V
  // R = 0.0821 L·atm / (mol·K)
  const R = 0.0821;
  const pressureAtm = ((molesN * R * temperatureK) / Math.max(volumeL, 5)).toFixed(2);

  // Mean Kinetic Energy per molecule: E_k = 3/2 * k_B * T
  const meanKineticEnergy = (1.5 * 1.38e-23 * temperatureK * 1e21).toFixed(2); // In 10^-21 Joules

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number | null>(null);

  // Molecular simulation particles
  const particlesRef = useRef<{ x: number; y: number; vx: number; vy: number }[]>([]);

  useEffect(() => {
    // Generate particles proportional to moles
    const count = Math.round(molesN * 35);
    const speedScale = Math.sqrt(temperatureK / 300) * 2.5;

    particlesRef.current = Array.from({ length: count }).map(() => ({
      x: 30 + Math.random() * 260,
      y: 40 + Math.random() * (volumeL * 10),
      vx: (Math.random() - 0.5) * speedScale,
      vy: (Math.random() - 0.5) * speedScale
    }));
  }, [molesN, temperatureK, volumeL]);

  // Particle motion loop inside piston chamber
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const chamberWidth = 320;
    const chamberLeft = (canvas.width - chamberWidth) / 2;
    const chamberBottom = 320;
    const chamberHeight = Math.min(260, volumeL * 12);
    const chamberTop = chamberBottom - chamberHeight;

    const speedScale = Math.sqrt(temperatureK / 300) * 3;

    const render = () => {
      ctx.fillStyle = '#080d1a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw Piston Chamber Cylinder
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 4;
      ctx.strokeRect(chamberLeft, chamberTop, chamberWidth, chamberHeight);

      // Draw Piston Head
      ctx.fillStyle = '#475569';
      ctx.fillRect(chamberLeft, chamberTop - 12, chamberWidth, 12);

      // Piston rod
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(chamberLeft + chamberWidth / 2 - 8, chamberTop - 50, 16, 40);

      // Draw gas molecules
      const parts = particlesRef.current;
      ctx.fillStyle = temperatureK > 400 ? '#f43f5e' : temperatureK < 250 ? '#38bdf8' : '#fbbf24';

      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];

        p.x += p.vx;
        p.y += p.vy;

        // Bounce walls
        if (p.x < chamberLeft + 6) { p.x = chamberLeft + 6; p.vx = Math.abs(p.vx); }
        if (p.x > chamberLeft + chamberWidth - 6) { p.x = chamberLeft + chamberWidth - 6; p.vx = -Math.abs(p.vx); }
        if (p.y < chamberTop + 6) { p.y = chamberTop + 6; p.vy = Math.abs(p.vy); }
        if (p.y > chamberBottom - 6) { p.y = chamberBottom - 6; p.vy = -Math.abs(p.vy); }

        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      animRef.current = requestAnimationFrame(render);
    };

    animRef.current = requestAnimationFrame(render);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [temperatureK, volumeL, molesN]);

  return (
    <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-5">
        <div className="flex items-start gap-3.5">
          <div className="p-3 rounded-2xl bg-amber-50 text-amber-700 border border-amber-100 shadow-xs">
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xl font-bold text-stone-900 font-['Sora',sans-serif]">
                Thermodynamics: Ideal Gas Law & Kinetic Theory
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                Chemistry & Physics • Class 11 Gases
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Experience the macroscopic and microscopic gas equations <strong>PV = nRT</strong> and <strong>E_k = (3/2)k_B · T</strong>. 
              Understand how statistical mechanics and thermodynamic entropy directly govern 
              <strong>Reverse Diffusion Schedulers in Generative AI (Stable Diffusion & Midjourney)</strong>.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => { setTemperatureK(300); setVolumeL(20); setMolesN(1.0); }}
            className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors cursor-pointer"
            title="Reset to STP Standard Conditions"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          {onOpenChapter && (
            <button
              onClick={() => onOpenChapter('chem-11-c04')}
              className="px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer border border-amber-200"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Ch 4 Gases</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Sandbox Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Interactive Piston Chamber */}
        <div className="lg:col-span-8 space-y-4">
          <div className="relative rounded-2xl overflow-hidden border border-stone-800 bg-[#080d1a] shadow-inner flex flex-col items-center">
            <canvas
              ref={canvasRef}
              width={760}
              height={380}
              className="w-full h-auto block select-none"
            />
            {/* Visual Indicators */}
            <div className="absolute top-3 left-4 flex items-center gap-3 bg-stone-900/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-stone-700 text-xs text-stone-300">
              <span>Chamber Pressure: <b className="text-amber-400 font-mono">{pressureAtm} atm</b></span>
              <span>•</span>
              <span>Volume: <b className="text-sky-400 font-mono">{volumeL} L</b></span>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-100 text-amber-950">
              <span className="text-[10px] uppercase font-bold text-amber-700 block">Pressure (P)</span>
              <span className="text-base font-extrabold font-mono">{pressureAtm} atm</span>
            </div>
            <div className="p-3 rounded-xl bg-sky-50 border border-sky-100 text-sky-950">
              <span className="text-[10px] uppercase font-bold text-sky-700 block">Volume (V)</span>
              <span className="text-base font-extrabold font-mono">{volumeL} Liters</span>
            </div>
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-100 text-rose-950">
              <span className="text-[10px] uppercase font-bold text-rose-700 block">Temperature (T)</span>
              <span className="text-base font-extrabold font-mono">{temperatureK} K ({temperatureK - 273}°C)</span>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-950">
              <span className="text-[10px] uppercase font-bold text-emerald-700 block">Mean E_k</span>
              <span className="text-base font-extrabold font-mono">{meanKineticEnergy} × 10⁻²¹ J</span>
            </div>
          </div>
        </div>

        {/* Right: Controls & AI Connection */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-3.5">
            <h4 className="font-bold text-xs uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-amber-600" />
              <span>State Variables (PV = nRT)</span>
            </h4>

            {/* Temperature Slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-stone-600 font-medium">Temperature (T):</span>
                <span className="font-mono font-bold text-stone-900">{temperatureK} K</span>
              </div>
              <input
                type="range"
                min={150}
                max={600}
                step={10}
                value={temperatureK}
                onChange={(e) => setTemperatureK(Number(e.target.value))}
                className="w-full accent-rose-500 cursor-pointer"
              />
            </div>

            {/* Volume Slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-stone-600 font-medium">Volume (V):</span>
                <span className="font-mono font-bold text-stone-900">{volumeL} L</span>
              </div>
              <input
                type="range"
                min={8}
                max={30}
                step={1}
                value={volumeL}
                onChange={(e) => setVolumeL(Number(e.target.value))}
                className="w-full accent-sky-500 cursor-pointer"
              />
            </div>

            {/* Moles Slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-stone-600 font-medium">Amount of Gas (n):</span>
                <span className="font-mono font-bold text-stone-900">{molesN.toFixed(1)} mol</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={2.5}
                step={0.1}
                value={molesN}
                onChange={(e) => setMolesN(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>
          </div>

          {/* AI Connection Box */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-950 to-stone-900 text-white space-y-2.5 shadow-sm">
            <div className="flex items-center gap-2 text-amber-300 font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Statistical Mechanics in AI Diffusion</span>
            </div>
            <h5 className="font-bold text-sm text-stone-100">
              Non-Equilibrium Thermodynamics in Image Generation
            </h5>
            <p className="text-xs text-stone-300 leading-relaxed">
              The foundational 2015 paper that invented Diffusion Models was literally authored by non-equilibrium statistical physicists! 
              Just as gas particles naturally diffuse outward into maximum entropy (Fokker-Planck equations), 
              <strong>Diffusion AI models reverse entropy step-by-step</strong> to reconstruct structured images out of pure molecular noise.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
