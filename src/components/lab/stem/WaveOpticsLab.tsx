"use client";
import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Waves, Sliders, BookOpen, Sparkles, Activity } from 'lucide-react';

interface WaveOpticsLabProps {
  onOpenChapter?: (key: string) => void;
}

export const WaveOpticsLab: React.FC<WaveOpticsLabProps> = ({ onOpenChapter }) => {
  const [wavelengthNm, setWavelengthNm] = useState<number>(550); // nm (green light)
  const [slitSeparationUm, setSlitSeparationUm] = useState<number>(20); // micrometers d
  const [screenDistanceM, setScreenDistanceM] = useState<number>(1.2); // meters L
  const [isAnimating, setIsAnimating] = useState<boolean>(true);
  const [phaseOffset, setPhaseOffset] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Optical calculations:
  // Fringe spacing: beta = (lambda * L) / d
  // lambda in meters:
  const lambdaM = wavelengthNm * 1e-9;
  const dM = slitSeparationUm * 1e-6;
  const fringeSpacingMm = (lambdaM * screenDistanceM) / dM * 1000;

  // Wavelength to RGB approximation
  const getWaveColor = (wavelength: number) => {
    let r = 0, g = 0, b = 0;
    if (wavelength >= 380 && wavelength < 440) {
      r = -(wavelength - 440) / (440 - 380);
      b = 1.0;
    } else if (wavelength >= 440 && wavelength < 490) {
      g = (wavelength - 440) / (490 - 440);
      b = 1.0;
    } else if (wavelength >= 490 && wavelength < 510) {
      g = 1.0;
      b = -(wavelength - 510) / (510 - 490);
    } else if (wavelength >= 510 && wavelength < 580) {
      r = (wavelength - 510) / (580 - 510);
      g = 1.0;
    } else if (wavelength >= 580 && wavelength < 645) {
      r = 1.0;
      g = -(wavelength - 645) / (645 - 580);
    } else if (wavelength >= 645 && wavelength <= 750) {
      r = 1.0;
    }
    return `rgb(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)})`;
  };

  const currentColor = getWaveColor(wavelengthNm);

  // Animation wave propagation loop
  useEffect(() => {
    let animId: number;
    if (isAnimating) {
      const render = () => {
        setPhaseOffset(p => (p + 0.15) % (Math.PI * 2));
        animId = requestAnimationFrame(render);
      };
      animId = requestAnimationFrame(render);
      return () => cancelAnimationFrame(animId);
    }
  }, [isAnimating]);

  // Draw Wavefronts & Intensity Graph
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    // Dark optical lab background
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, width, height);

    // Left barrier at x = 120
    const barrierX = 110;
    const slit1Y = height / 2 - 25;
    const slit2Y = height / 2 + 25;

    // Draw Incoming Planar Waves
    ctx.strokeStyle = currentColor;
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.5;

    const wavePeriod = 18;
    for (let x = 10; x < barrierX; x += wavePeriod) {
      const currentX = (x + (phaseOffset / (Math.PI * 2)) * wavePeriod) % barrierX;
      ctx.beginPath();
      ctx.moveTo(currentX, 20);
      ctx.lineTo(currentX, height - 20);
      ctx.stroke();
    }

    // Draw Double-Slit Barrier
    ctx.globalAlpha = 1.0;
    ctx.fillStyle = '#334155';
    // Top segment
    ctx.fillRect(barrierX - 6, 10, 12, slit1Y - 15);
    // Middle segment between slits
    ctx.fillRect(barrierX - 6, slit1Y + 6, 12, slit2Y - slit1Y - 12);
    // Bottom segment
    ctx.fillRect(barrierX - 6, slit2Y + 6, 12, height - slit2Y - 16);

    // Slit labels
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px Inter, sans-serif';
    ctx.fillText('Slit S₁', barrierX - 45, slit1Y + 4);
    ctx.fillText('Slit S₂', barrierX - 45, slit2Y + 4);

    // Draw Circular Ripples expanding from both slits
    const numRipples = 16;
    for (let r = 0; r < numRipples; r++) {
      const radius = ((r * wavePeriod + (phaseOffset / (Math.PI * 2)) * wavePeriod) % (width - barrierX));
      if (radius > 5) {
        ctx.globalAlpha = Math.max(0, 0.45 * (1 - radius / (width - barrierX)));
        ctx.strokeStyle = currentColor;
        ctx.lineWidth = 1.2;

        // Slit 1 arc
        ctx.beginPath();
        ctx.arc(barrierX, slit1Y, radius, -Math.PI / 2.2, Math.PI / 2.2);
        ctx.stroke();

        // Slit 2 arc
        ctx.beginPath();
        ctx.arc(barrierX, slit2Y, radius, -Math.PI / 2.2, Math.PI / 2.2);
        ctx.stroke();
      }
    }

    // Right Screen at x = width - 85
    const screenX = width - 85;
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(screenX, 20, 14, height - 40);

    // Draw Optical Intensity Graph on the screen
    ctx.globalAlpha = 1.0;
    ctx.beginPath();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;

    // Interference intensity equation: I(y) = I0 * cos^2( (pi * d * y) / (lambda * L) )
    const centerY = height / 2;
    for (let y = 30; y < height - 30; y += 2) {
      const dy = (y - centerY) * 0.08; // scale factor
      const phase = (Math.PI * slitSeparationUm * dy) / (wavelengthNm * 0.08);
      const intensity = Math.pow(Math.cos(phase), 2);
      const plotX = screenX + 20 + intensity * 50;

      if (y === 30) ctx.moveTo(plotX, y);
      else ctx.lineTo(plotX, y);

      // Draw fringe light pattern on the screen plate
      const alpha = Math.max(0.08, intensity);
      ctx.fillStyle = currentColor;
      ctx.globalAlpha = alpha;
      ctx.fillRect(screenX, y, 14, 2);
    }
    ctx.globalAlpha = 1.0;
    ctx.stroke();

    // Fringe Labels
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 10px Inter, sans-serif';
    ctx.fillText('Central Max (m=0)', screenX - 110, centerY + 3);
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`Fringe Band: ${fringeSpacingMm.toFixed(2)} mm`, screenX - 130, centerY + 24);

    // Dimension lines (L distance)
    ctx.strokeStyle = '#475569';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(barrierX, height - 18);
    ctx.lineTo(screenX, height - 18);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px monospace';
    ctx.fillText(`L = ${screenDistanceM.toFixed(1)} m`, (barrierX + screenX) / 2 - 25, height - 22);

  }, [wavelengthNm, slitSeparationUm, screenDistanceM, phaseOffset, currentColor, fringeSpacingMm]);

  return (
    <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-5">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white flex items-center justify-center shrink-0 shadow-md">
            <Waves className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xl font-bold text-stone-900 font-['Sora',sans-serif]">
                Young's Double-Slit Wave Optics & Interference
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-cyan-50 text-cyan-700 border border-cyan-200">
                Physics • Class 11 Chapter 9
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Explore wave superposition, constructive/destructive interference, and fringe spacing β = (λ · L) / d. 
              Understand how harmonic periodic waves directly map to <strong>Fourier Features & Positional Encodings in Transformer LLMs</strong>.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAnimating(!isAnimating)}
            className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
          >
            {isAnimating ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isAnimating ? 'Freeze Wave' : 'Resume Wave'}</span>
          </button>
          {onOpenChapter && (
            <button
              onClick={() => onOpenChapter('phys-11-c09')}
              className="px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer border border-indigo-200"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Ch 9 Textbook</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Sandbox Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Interactive Canvas */}
        <div className="lg:col-span-8 flex flex-col space-y-3">
          <div className="relative rounded-2xl overflow-hidden border border-stone-800 bg-[#090d16] shadow-inner">
            <canvas
              ref={canvasRef}
              width={760}
              height={380}
              className="w-full h-auto block select-none"
            />
            {/* Color Indicator */}
            <div className="absolute top-3 left-3 bg-stone-900/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-stone-700 flex items-center gap-2 text-xs text-white">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: currentColor }}></span>
              <span className="font-mono text-[11px]">{wavelengthNm} nm ({wavelengthNm < 450 ? 'Violet' : wavelengthNm < 490 ? 'Blue' : wavelengthNm < 560 ? 'Green' : wavelengthNm < 590 ? 'Yellow' : wavelengthNm < 640 ? 'Orange' : 'Red'})</span>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-cyan-50 border border-cyan-100 text-cyan-950">
              <span className="text-[10px] uppercase font-bold text-cyan-600 block">Fringe Width (β)</span>
              <span className="text-base font-extrabold font-mono">{fringeSpacingMm.toFixed(2)} mm</span>
            </div>
            <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 text-blue-950">
              <span className="text-[10px] uppercase font-bold text-blue-600 block">Slit Gap (d)</span>
              <span className="text-base font-extrabold font-mono">{slitSeparationUm} µm</span>
            </div>
            <div className="p-3 rounded-xl bg-purple-50 border border-purple-100 text-purple-950">
              <span className="text-[10px] uppercase font-bold text-purple-600 block">Wave Frequency (f)</span>
              <span className="text-base font-extrabold font-mono">{(3e8 / (wavelengthNm * 1e-9) / 1e12).toFixed(1)} THz</span>
            </div>
          </div>
        </div>

        {/* Right: Controls & Equation */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-4">
            <h4 className="font-bold text-xs uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-cyan-600" />
              <span>Wave & Geometry Controls</span>
            </h4>

            {/* Wavelength Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-stone-600 font-medium">Wavelength (λ):</span>
                <span className="font-mono font-bold text-stone-900">{wavelengthNm} nm</span>
              </div>
              <input
                type="range"
                min={400}
                max={700}
                step={5}
                value={wavelengthNm}
                onChange={(e) => setWavelengthNm(Number(e.target.value))}
                className="w-full accent-cyan-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-stone-400 font-mono">
                <span>400nm (Violet)</span>
                <span>550nm (Green)</span>
                <span>700nm (Red)</span>
              </div>
            </div>

            {/* Slit Distance Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-stone-600 font-medium">Slit Separation ($d$):</span>
                <span className="font-mono font-bold text-stone-900">{slitSeparationUm} µm</span>
              </div>
              <input
                type="range"
                min={10}
                max={50}
                step={1}
                value={slitSeparationUm}
                onChange={(e) => setSlitSeparationUm(Number(e.target.value))}
                className="w-full accent-cyan-600 cursor-pointer"
              />
            </div>

            {/* Screen Distance Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-stone-600 font-medium">Screen Distance ($L$):</span>
                <span className="font-mono font-bold text-stone-900">{screenDistanceM.toFixed(1)} m</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={2.5}
                step={0.1}
                value={screenDistanceM}
                onChange={(e) => setScreenDistanceM(Number(e.target.value))}
                className="w-full accent-cyan-600 cursor-pointer"
              />
            </div>
          </div>

          {/* AI Bridge Box */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-900 to-stone-900 text-white space-y-2.5 shadow-sm">
            <div className="flex items-center gap-2 text-indigo-300 font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Modern AI Bridge</span>
            </div>
            <h5 className="font-bold text-sm text-stone-100">
              Rotary Position Embedding (RoPE) & Sinusoidal Vectors
            </h5>
            <p className="text-xs text-stone-300 leading-relaxed">
              LLMs have no inherent concept of word order. Transformer architectures (like Llama 3 and GPT-4) inject position by encoding tokens with multi-frequency sinusoidal waves:
              <code className="block p-1.5 bg-black/40 rounded mt-1.5 font-mono text-[10px] text-cyan-300">
                PE(pos, 2i) = sin(pos / 10000^(2i/d))
              </code>
              Just like phase shifts between the two optical slits produce spatial coordinate fringes on a screen, varying wave frequencies encode token positions into vector dot-products!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
