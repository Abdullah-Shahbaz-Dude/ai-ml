"use client";
import React, { useState, useEffect, useRef } from 'react';
import { 
  Globe, 
  RotateCcw, 
  Play, 
  Pause, 
  Sparkles, 
  BookOpen, 
  Compass, 
  Sliders, 
  Activity,
  Layers
} from 'lucide-react';

interface GravitationOrbitsLabProps {
  onOpenChapter?: (chapterKey: string) => void;
}

export const GravitationOrbitsLab: React.FC<GravitationOrbitsLabProps> = ({ onOpenChapter }) => {
  const [centralMass, setCentralMass] = useState<number>(100); // 10^24 kg scale
  const [orbitalRadius, setOrbitalRadius] = useState<number>(140); // 10^6 m scale
  const [eccentricity, setEccentricity] = useState<number>(0.15); // 0 (circular) to 0.7 (elliptical)
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [showVectors, setShowVectors] = useState<boolean>(true);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number | null>(null);

  // Orbit state
  const orbitAngleRef = useRef<number>(0);
  const trailRef = useRef<{ x: number; y: number }[]>([]);

  // Derived Kepler physics
  // v = sqrt(GM/r)
  const orbitalSpeed = Math.sqrt((centralMass * 50) / Math.max(orbitalRadius, 50));
  // Escape velocity: v_e = sqrt(2 * GM / r) = sqrt(2) * v_circ
  const escapeVelocity = (orbitalSpeed * Math.SQRT2).toFixed(1);
  // Kepler's Third Law: T^2 = (4 * pi^2 / GM) * a^3
  const orbitalPeriodDays = (2 * Math.PI * Math.sqrt(Math.pow(orbitalRadius, 3) / (centralMass * 50)) * 0.2).toFixed(1);

  useEffect(() => {
    trailRef.current = [];
  }, [centralMass, orbitalRadius, eccentricity]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let lastTime = performance.now();

    const render = (time: number) => {
      const dt = Math.min((time - lastTime) / 1000, 0.05);
      lastTime = time;

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;

      // Keplerian elliptical coordinates
      // r(θ) = a(1 - e^2) / (1 + e * cos(θ))
      const a = orbitalRadius;
      const e = eccentricity;
      const theta = orbitAngleRef.current;
      const r = (a * (1 - e * e)) / (1 + e * Math.cos(theta));

      const px = centerX + r * Math.cos(theta);
      const py = centerY + r * Math.sin(theta);

      if (isRunning) {
        // Angular velocity from conservation of angular momentum: dθ/dt = L / r^2
        const omega = (orbitalSpeed * (a / Math.max(r, 20))) * 0.008;
        orbitAngleRef.current = (orbitAngleRef.current + omega * dt * 60) % (Math.PI * 2);

        trailRef.current.push({ x: px, y: py });
        if (trailRef.current.length > 200) trailRef.current.shift();
      }

      // Draw cosmic canvas
      ctx.fillStyle = '#060a14';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Starfield dots
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      for (let i = 0; i < 40; i++) {
        const sx = ((i * 137) % canvas.width);
        const sy = ((i * 269) % canvas.height);
        ctx.fillRect(sx, sy, 1.5, 1.5);
      }

      // Draw Orbit Path (Theoretical Ellipse)
      ctx.beginPath();
      for (let th = 0; th <= Math.PI * 2 + 0.05; th += 0.05) {
        const r_th = (a * (1 - e * e)) / (1 + e * Math.cos(th));
        const ex = centerX + r_th * Math.cos(th);
        const ey = centerY + r_th * Math.sin(th);
        if (th === 0) ctx.moveTo(ex, ey);
        else ctx.lineTo(ex, ey);
      }
      ctx.strokeStyle = 'rgba(99, 102, 241, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw Recent Trail
      if (trailRef.current.length > 1) {
        ctx.beginPath();
        ctx.moveTo(trailRef.current[0].x, trailRef.current[0].y);
        for (let i = 1; i < trailRef.current.length; i++) {
          ctx.lineTo(trailRef.current[i].x, trailRef.current[i].y);
        }
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }

      // Draw Central Star (Focus 1)
      const starRadius = Math.min(22, 10 + centralMass * 0.1);
      const starGrad = ctx.createRadialGradient(centerX, centerY, 2, centerX, centerY, starRadius * 2);
      starGrad.addColorStop(0, '#fef08a');
      starGrad.addColorStop(0.4, '#eab308');
      starGrad.addColorStop(1, 'rgba(234, 179, 8, 0)');

      ctx.beginPath();
      ctx.arc(centerX, centerY, starRadius * 2, 0, Math.PI * 2);
      ctx.fillStyle = starGrad;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(centerX, centerY, starRadius, 0, Math.PI * 2);
      ctx.fillStyle = '#fde047';
      ctx.fill();

      // Draw Orbiting Planet
      ctx.beginPath();
      ctx.arc(px, py, 7, 0, Math.PI * 2);
      ctx.fillStyle = '#38bdf8';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw Velocity and Gravitational Force Vectors
      if (showVectors) {
        // Gravitational force vector pointing to central star (amber)
        const dx = centerX - px;
        const dy = centerY - py;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const forceMag = Math.min(60, (centralMass * 1500) / (dist * dist));

        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + (dx / dist) * forceMag, py + (dy / dist) * forceMag);
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Velocity vector perpendicular to radius (emerald)
        const vx = -Math.sin(theta) * (orbitalSpeed * (a / Math.max(r, 20))) * 3.5;
        const vy = Math.cos(theta) * (orbitalSpeed * (a / Math.max(r, 20))) * 3.5;

        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + vx, py + vy);
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      animRef.current = requestAnimationFrame(render);
    };

    animRef.current = requestAnimationFrame(render);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [isRunning, centralMass, orbitalRadius, eccentricity, orbitalSpeed, showVectors]);

  return (
    <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-5">
        <div className="flex items-start gap-3.5">
          <div className="p-3 rounded-2xl bg-amber-50 text-amber-700 border border-amber-100 shadow-xs">
            <Globe className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xl font-bold text-stone-900 font-['Sora',sans-serif]">
                Gravitation & Keplerian Planetary Orbits
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                Physics • Class 11 Chapter 5
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Explore Newton's Law of Universal Gravitation <strong>F = G(M₁M₂)/r²</strong> and Kepler's Laws of Planetary Motion. 
              Understand how orbital dynamics power <strong>GPS Satellite Constellations and AI-accelerated N-Body Celestial Simulations</strong>.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsRunning(!isRunning)}
            className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isRunning ? 'Freeze Orbit' : 'Resume'}</span>
          </button>
          <button
            onClick={() => { orbitAngleRef.current = 0; trailRef.current = []; }}
            className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors cursor-pointer"
            title="Reset Orbit"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          {onOpenChapter && (
            <button
              onClick={() => onOpenChapter('phys-11-c05')}
              className="px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer border border-amber-200"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Ch 5 Textbook</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Sandbox Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Canvas & Metrics */}
        <div className="lg:col-span-8 space-y-4">
          <div className="relative rounded-2xl overflow-hidden border border-stone-800 bg-[#060a14] shadow-inner">
            <canvas
              ref={canvasRef}
              width={760}
              height={380}
              className="w-full h-auto block select-none"
            />
            {/* Visual Vector Legend */}
            <div className="absolute top-3 left-3 bg-stone-900/90 backdrop-blur-md px-3 py-2 rounded-xl border border-stone-700 flex items-center gap-3 text-[11px] text-white">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span> Orbital Velocity (v)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span> Gravitational Pull (F)
              </span>
              <span className="flex items-center gap-1.5 text-indigo-300 font-mono">
                Kepler Ellipse (e = {eccentricity})
              </span>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-100 text-amber-950">
              <span className="text-[10px] uppercase font-bold text-amber-700 block">Orbital Speed (v)</span>
              <span className="text-base font-extrabold font-mono">{orbitalSpeed.toFixed(1)} km/s</span>
            </div>
            <div className="p-3 rounded-xl bg-sky-50 border border-sky-100 text-sky-950">
              <span className="text-[10px] uppercase font-bold text-sky-700 block">Escape Velocity (vₑ)</span>
              <span className="text-base font-extrabold font-mono">{escapeVelocity} km/s</span>
            </div>
            <div className="p-3 rounded-xl bg-purple-50 border border-purple-100 text-purple-950">
              <span className="text-[10px] uppercase font-bold text-purple-700 block">Orbital Period (T)</span>
              <span className="text-base font-extrabold font-mono">{orbitalPeriodDays} days</span>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-950">
              <span className="text-[10px] uppercase font-bold text-emerald-700 block">Eccentricity (e)</span>
              <span className="text-base font-extrabold font-mono">{eccentricity.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Right: Controls & AI Connection */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-4">
            <h4 className="font-bold text-xs uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-amber-600" />
              <span>Orbital Mechanics Controls</span>
            </h4>

            {/* Central Mass */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-stone-600 font-medium">Central Star Mass (M):</span>
                <span className="font-mono font-bold text-stone-900">{centralMass} M☉</span>
              </div>
              <input
                type="range"
                min={30}
                max={200}
                step={10}
                value={centralMass}
                onChange={(e) => setCentralMass(Number(e.target.value))}
                className="w-full accent-amber-600 cursor-pointer"
              />
            </div>

            {/* Semi-major Axis */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-stone-600 font-medium">Semi-Major Axis (a):</span>
                <span className="font-mono font-bold text-stone-900">{orbitalRadius} units</span>
              </div>
              <input
                type="range"
                min={80}
                max={200}
                step={5}
                value={orbitalRadius}
                onChange={(e) => setOrbitalRadius(Number(e.target.value))}
                className="w-full accent-amber-600 cursor-pointer"
              />
            </div>

            {/* Eccentricity */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-stone-600 font-medium">Eccentricity (e):</span>
                <span className="font-mono font-bold text-stone-900">{eccentricity.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={0.65}
                step={0.05}
                value={eccentricity}
                onChange={(e) => setEccentricity(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-stone-400 font-mono">
                <span>0.0 (Circle)</span>
                <span>0.65 (Comet Ellipse)</span>
              </div>
            </div>
          </div>

          {/* AI Connection Box */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-950 to-stone-900 text-white space-y-2.5 shadow-sm">
            <div className="flex items-center gap-2 text-amber-300 font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>GNN Celestial Simulator Bridge</span>
            </div>
            <h5 className="font-bold text-sm text-stone-100">
              Graph Neural Networks in N-Body Gravity
            </h5>
            <p className="text-xs text-stone-300 leading-relaxed">
              Traditional celestial mechanics requires O(N²) pair-wise gravitational evaluations for millions of planetary bodies. 
              Modern astrophysicists train <strong>Graph Neural Networks (GNNs)</strong> to predict gravitational interaction tensors 
              at <strong>10,000x faster speeds than classical numerical integrators</strong>, enabling deep exploration of galaxy formation!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
