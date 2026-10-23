"use client";
import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Sliders, Play, RotateCcw, Eye, Layers, Image as ImageIcon } from 'lucide-react';

interface DiffusionNoiseLabProps {
  onOpenLessonDetail?: (lesson: any, stageId: number, stageTitle: string) => void;
}

export const DiffusionNoiseLab: React.FC<DiffusionNoiseLabProps> = ({ onOpenLessonDetail }) => {
  const [timestep, setTimestep] = useState<number>(0); // 0 (Clean image) to 1000 (Pure Gaussian Noise)
  const [scheduleType, setScheduleType] = useState<'linear' | 'cosine'>('cosine');
  const [isDenoising, setIsDenoising] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Noise schedule calculation:
  // t in [0, 1000] -> normalized s in [0, 1]
  const s = timestep / 1000;
  // alpha_bar (signal power) and sigma (noise power):
  // When t = 0: alpha_bar = 1.0, sigma = 0.0 (Clean)
  // When t = 1000: alpha_bar = 0.01, sigma = 0.99 (Pure noise)
  const alphaBar = scheduleType === 'cosine'
    ? Math.cos(((s + 0.008) / 1.008) * (Math.PI / 2)) ** 2
    : Math.max(0.01, 1 - s * 0.99);

  const signalWeight = Math.sqrt(alphaBar);
  const noiseWeight = Math.sqrt(Math.max(0, 1 - alphaBar));

  // Step-by-step Denoising reverse loop
  useEffect(() => {
    let interval: any;
    if (isDenoising) {
      interval = setInterval(() => {
        setTimestep((prev) => {
          if (prev <= 10) {
            setIsDenoising(false);
            return 0;
          }
          return prev - 25;
        });
      }, 50);
    }
    return () => clearInterval(interval);
  }, [isDenoising]);

  // Draw procedural pattern + Gaussian noise
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Create an offscreen buffer for image manipulation
    const imgData = ctx.createImageData(width, height);
    const data = imgData.data;

    // Procedural target image: concentric geometric rings with glowing gradient
    const centerX = width / 2;
    const centerY = height / 2;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;

        // Clean signal x0: concentric pattern with gradient
        const dx = x - centerX;
        const dy = y - centerY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const ring = Math.sin(dist * 0.08) * 0.5 + 0.5;

        // Base color RGB
        const baseR = ring * 220 + 20;
        const baseG = (1 - ring) * 180 + 40;
        const baseB = Math.cos(dist * 0.05) * 120 + 130;

        // Gaussian Noise N(0, 1) approximation via Box-Muller / random sum
        const noise = (Math.random() + Math.random() + Math.random() - 1.5) * 180;

        // Forward diffusion formula: x_t = sqrt(alpha_bar) * x0 + sqrt(1 - alpha_bar) * epsilon
        const finalR = Math.max(0, Math.min(255, signalWeight * baseR + noiseWeight * (noise + 128)));
        const finalG = Math.max(0, Math.min(255, signalWeight * baseG + noiseWeight * (noise + 128)));
        const finalB = Math.max(0, Math.min(255, signalWeight * baseB + noiseWeight * (noise + 128)));

        data[idx] = finalR;
        data[idx + 1] = finalG;
        data[idx + 2] = finalB;
        data[idx + 3] = 255;
      }
    }

    ctx.putImageData(imgData, 0, 0);

  }, [timestep, signalWeight, noiseWeight]);

  return (
    <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-5">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-fuchsia-600 to-indigo-700 text-white flex items-center justify-center shrink-0 shadow-md">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xl font-bold text-stone-900 font-['Sora',sans-serif]">
                Diffusion Models: Forward Noise & Reverse Denoising
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-fuchsia-50 text-fuchsia-700 border border-fuchsia-200">
                AI / ML • Generative Diffusion (Stable Diffusion & Midjourney)
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Explore the Markovian forward noise schedule q(x_t|x_0) and step-by-step neural reverse denoising p_θ(x_t-1|x_t) that powers modern image and video synthesis.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              if (timestep === 0) setTimestep(1000);
              setIsDenoising(!isDenoising);
            }}
            className="px-3.5 py-2 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-700 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{isDenoising ? 'Pause Denoising' : 'Run Reverse Denoise (1000 → 0)'}</span>
          </button>
          <button
            onClick={() => { setIsDenoising(false); setTimestep(0); }}
            className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors cursor-pointer"
            title="Reset to clean x_0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Sandbox Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Pixel Canvas & Schedule Bar */}
        <div className="lg:col-span-8 space-y-4">
          <div className="p-6 rounded-2xl bg-[#080d1a] text-white border border-stone-800 space-y-4 shadow-inner flex flex-col items-center">
            {/* 300x300 Canvas */}
            <div className="rounded-2xl overflow-hidden border-2 border-stone-700 shadow-2xl relative">
              <canvas
                ref={canvasRef}
                width={320}
                height={280}
                className="block select-none"
              />
              <div className="absolute bottom-2 left-2 bg-black/70 backdrop-blur-xs px-2.5 py-1 rounded-lg text-[10px] font-mono text-stone-300">
                t = {timestep} / 1000
              </div>
            </div>

            {/* Signal vs Noise ratio bar */}
            <div className="w-full max-w-md space-y-1.5 pt-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-emerald-400">Signal √(ᾱ_t): {Math.round(signalWeight * 100)}%</span>
                <span className="text-fuchsia-400">Noise √(1 - ᾱ_t): {Math.round(noiseWeight * 100)}%</span>
              </div>
              <div className="w-full h-3 bg-stone-900 rounded-full overflow-hidden flex border border-stone-800">
                <div
                  className="h-full bg-emerald-500 transition-all duration-75"
                  style={{ width: `${signalWeight * 100}%` }}
                />
                <div
                  className="h-full bg-fuchsia-500 transition-all duration-75"
                  style={{ width: `${noiseWeight * 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-fuchsia-50 border border-fuchsia-100 text-fuchsia-950">
              <span className="text-[10px] uppercase font-bold text-fuchsia-700 block">Diffusion Timestep (t)</span>
              <span className="text-base font-extrabold font-mono">{timestep}</span>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-950">
              <span className="text-[10px] uppercase font-bold text-emerald-700 block">Signal Retention (ᾱ_t)</span>
              <span className="text-base font-extrabold font-mono">{(alphaBar).toFixed(4)}</span>
            </div>
            <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-950">
              <span className="text-[10px] uppercase font-bold text-indigo-700 block">Schedule</span>
              <span className="text-base font-extrabold font-mono uppercase">{scheduleType}</span>
            </div>
          </div>
        </div>

        {/* Right: Controls & AI Connection */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-4">
            <h4 className="font-bold text-xs uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-fuchsia-600" />
              <span>Diffusion Controls</span>
            </h4>

            {/* Timestep slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-stone-600 font-medium">Timestep (t):</span>
                <span className="font-mono font-bold text-stone-900">{timestep}</span>
              </div>
              <input
                type="range"
                min={0}
                max={1000}
                step={25}
                value={timestep}
                onChange={(e) => {
                  setIsDenoising(false);
                  setTimestep(Number(e.target.value));
                }}
                className="w-full accent-fuchsia-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-stone-400 font-mono">
                <span>t=0 (Clean x₀)</span>
                <span>t=1000 (Pure Noise x_T)</span>
              </div>
            </div>

            {/* Noise Schedule */}
            <div className="space-y-1.5">
              <span className="text-xs text-stone-600 font-medium">Noise Schedule β_t:</span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={() => setScheduleType('cosine')}
                  className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    scheduleType === 'cosine' ? 'bg-fuchsia-600 text-white shadow-xs' : 'bg-white text-stone-700 border border-stone-200'
                  }`}
                >
                  Cosine Schedule
                </button>
                <button
                  onClick={() => setScheduleType('linear')}
                  className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    scheduleType === 'linear' ? 'bg-fuchsia-600 text-white shadow-xs' : 'bg-white text-stone-700 border border-stone-200'
                  }`}
                >
                  Linear Schedule
                </button>
              </div>
            </div>
          </div>

          {/* AI Connection Box */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-fuchsia-950 to-stone-900 text-white space-y-2.5 shadow-sm">
            <div className="flex items-center gap-2 text-fuchsia-300 font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-fuchsia-400" />
              <span>Score-Based Generative Modeling</span>
            </div>
            <h5 className="font-bold text-sm text-stone-100">
              The Math Behind Stable Diffusion 3 & Flux
            </h5>
            <p className="text-xs text-stone-300 leading-relaxed">
              Diffusion models do not generate pixels in a single pass like GANs. 
              Instead, they train a U-Net or Transformer backbone to predict the noise ε_θ(x_t, t) at every timestep:
              <code className="block p-1.5 bg-black/40 rounded mt-1.5 font-mono text-[10px] text-fuchsia-300">
                {"x_{t-1} = (x_t - β_t / √(1 - ᾱ_t) · ε_θ) / √α_t + σ_t · z"}
              </code>
              By starting with pure Gaussian static and taking 20 to 50 small reverse calculus steps, photorealistic images emerge from pure randomness!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
