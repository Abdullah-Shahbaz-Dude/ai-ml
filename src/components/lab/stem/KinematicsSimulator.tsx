"use client";
import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, BookOpen, Sliders, Rocket, Activity, Compass } from 'lucide-react';

interface KinematicsSimulatorProps {
  onOpenChapter?: (key: string) => void;
}

export const KinematicsSimulator: React.FC<KinematicsSimulatorProps> = ({ onOpenChapter }) => {
  const [v0, setV0] = useState<number>(25); // Initial velocity (m/s)
  const [angleDeg, setAngleDeg] = useState<number>(45); // Launch angle in degrees
  const [initialHeight, setInitialHeight] = useState<number>(0); // Initial height (m)
  const [gravity, setGravity] = useState<number>(9.8); // m/s^2 (Earth, Moon, Mars)
  const [showVectors, setShowVectors] = useState<boolean>(true);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [simTime, setSimTime] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const angleRad = (angleDeg * Math.PI) / 180;
  const v0x = v0 * Math.cos(angleRad);
  const v0y = v0 * Math.sin(angleRad);

  // Exact Kinematics calculations:
  // y(t) = y0 + v0y*t - 0.5*g*t^2 = 0  => Quadratic formula for Time of flight
  const discriminant = v0y * v0y + 2 * gravity * initialHeight;
  const timeOfFlight = (v0y + Math.sqrt(Math.max(0, discriminant))) / gravity;
  const maxHeight = initialHeight + (v0y * v0y) / (2 * gravity);
  const totalRange = v0x * timeOfFlight;

  // Reset simulation
  const resetSimulation = () => {
    setIsSimulating(false);
    setSimTime(0);
  };

  useEffect(() => {
    resetSimulation();
  }, [v0, angleDeg, initialHeight, gravity]);

  // Animation Loop
  useEffect(() => {
    let animId: number;
    if (isSimulating) {
      const dt = 0.03;
      const timer = setInterval(() => {
        setSimTime((prev) => {
          const next = prev + dt;
          if (next >= timeOfFlight) {
            setIsSimulating(false);
            return timeOfFlight;
          }
          return next;
        });
      }, 30);
      return () => clearInterval(timer);
    }
  }, [isSimulating, timeOfFlight]);

  // Current projectile coordinates at simTime
  const currentX = v0x * simTime;
  const currentY = Math.max(0, initialHeight + v0y * simTime - 0.5 * gravity * simTime * simTime);
  const currentVy = v0y - gravity * simTime;

  // Canvas Drawing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Viewport scaling
    const margin = 40;
    const scaleX = (width - margin * 2) / Math.max(60, totalRange * 1.15);
    const scaleY = (height - margin * 2) / Math.max(30, maxHeight * 1.3);
    const scale = Math.min(scaleX, scaleY);

    const toCanvasX = (x: number) => margin + x * scale;
    const toCanvasY = (y: number) => height - margin - y * scale;

    // Clear Canvas
    ctx.clearRect(0, 0, width, height);

    // Background Grid
    ctx.strokeStyle = 'rgba(0,0,0,0.06)';
    ctx.lineWidth = 1;
    for (let gx = 0; gx < 150; gx += 10) {
      const cx = toCanvasX(gx);
      if (cx <= width - margin) {
        ctx.beginPath();
        ctx.moveTo(cx, margin);
        ctx.lineTo(cx, height - margin);
        ctx.stroke();
      }
    }
    for (let gy = 0; gy < 80; gy += 10) {
      const cy = toCanvasY(gy);
      if (cy >= margin) {
        ctx.beginPath();
        ctx.moveTo(margin, cy);
        ctx.lineTo(width - margin, cy);
        ctx.stroke();
      }
    }

    // Ground line
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(margin, height - margin);
    ctx.lineTo(width - margin, height - margin);
    ctx.stroke();

    // Draw full theoretical parabolic trajectory path
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.4)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    const steps = 100;
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * timeOfFlight;
      const px = v0x * t;
      const py = initialHeight + v0y * t - 0.5 * gravity * t * t;
      const cx = toCanvasX(px);
      const cy = toCanvasY(py);
      if (i === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw simulated path up to current time
    if (simTime > 0) {
      ctx.strokeStyle = '#4F46E5';
      ctx.lineWidth = 3;
      ctx.beginPath();
      const currentSteps = Math.ceil((simTime / timeOfFlight) * steps);
      for (let i = 0; i <= currentSteps; i++) {
        const t = Math.min(simTime, (i / steps) * timeOfFlight);
        const px = v0x * t;
        const py = Math.max(0, initialHeight + v0y * t - 0.5 * gravity * t * t);
        const cx = toCanvasX(px);
        const cy = toCanvasY(py);
        if (i === 0) ctx.moveTo(cx, cy);
        else ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }

    // Draw Apex (Max Height indicator)
    const tApex = v0y / gravity;
    if (tApex > 0 && tApex < timeOfFlight) {
      const apexX = toCanvasX(v0x * tApex);
      const apexY = toCanvasY(maxHeight);
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(apexX, apexY, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#991B1B';
      ctx.font = '10px monospace';
      ctx.fillText(`H_max: ${maxHeight.toFixed(1)}m`, apexX - 25, apexY - 10);
    }

    // Draw Launch Platform if height > 0
    if (initialHeight > 0) {
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(margin - 6, toCanvasY(initialHeight), 12, toCanvasY(0) - toCanvasY(initialHeight));
    }

    // Draw Projectile Body
    const projX = toCanvasX(currentX);
    const projY = toCanvasY(currentY);

    ctx.beginPath();
    ctx.arc(projX, projY, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#4F46E5';
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw Velocity Vectors if enabled
    if (showVectors) {
      const vScale = 1.2;
      // Vx vector (green)
      ctx.strokeStyle = '#10B981';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(projX, projY);
      ctx.lineTo(projX + v0x * vScale, projY);
      ctx.stroke();

      // Vy vector (blue/red)
      ctx.strokeStyle = currentVy >= 0 ? '#3B82F6' : '#EF4444';
      ctx.beginPath();
      ctx.moveTo(projX, projY);
      ctx.lineTo(projX, projY - currentVy * vScale);
      ctx.stroke();
    }
  }, [v0, angleDeg, initialHeight, gravity, showVectors, simTime, timeOfFlight, maxHeight, totalRange, currentX, currentY, currentVy, v0x, v0y]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[var(--line)]">
        <div>
          <span className="kicker" style={{ marginBottom: 2 }}>
            <span className="dot"></span>STEM Lab 01 · Classical Mechanics & Trajectory Planning
          </span>
          <h3 className="text-xl font-bold text-stone-900">
            2D Kinematics, Projectile Motion & Autonomous Flight Simulator
          </h3>
          <p className="text-xs text-stone-600 mt-1">
            Explore Class 9 & Class 11 Physics equations of motion under constant gravitational acceleration. Watch how orthogonal velocity components (Vx and Vy) decompose vector motion, powering autonomous drone trajectory control and rocket guidance.
          </p>
        </div>

        <button
          onClick={() => onOpenChapter && onOpenChapter('g9-phy-ch2')}
          className="btn btn-ghost btn-sm text-xs flex items-center gap-1.5 self-start md:self-auto cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
          <span>Review Kinematics Chapter →</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Sliders and Controls (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="card p-5 space-y-4">
            <h4 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
              1. Kinematic Parameters
            </h4>

            {/* Velocity Slider */}
            <div>
              <div className="flex justify-between items-center text-xs mb-1">
                <span className="font-semibold text-stone-700">Initial Velocity (v₀):</span>
                <span className="font-mono font-bold text-indigo-700">{v0} m/s</span>
              </div>
              <input
                type="range"
                min="5"
                max="50"
                step="1"
                value={v0}
                onChange={(e) => setV0(parseInt(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>

            {/* Angle Slider */}
            <div>
              <div className="flex justify-between items-center text-xs mb-1">
                <span className="font-semibold text-stone-700">Launch Angle (θ):</span>
                <span className="font-mono font-bold text-indigo-700">{angleDeg}°</span>
              </div>
              <input
                type="range"
                min="5"
                max="85"
                step="1"
                value={angleDeg}
                onChange={(e) => setAngleDeg(parseInt(e.target.value))}
                className="w-full accent-indigo-600"
              />
              <div className="flex justify-between text-[10px] text-stone-400 font-mono">
                <span>0° (Flat)</span>
                <span>45° (Max Range)</span>
                <span>85° (High Apex)</span>
              </div>
            </div>

            {/* Initial Height Slider */}
            <div>
              <div className="flex justify-between items-center text-xs mb-1">
                <span className="font-semibold text-stone-700">Initial Height (y₀):</span>
                <span className="font-mono font-bold text-indigo-700">{initialHeight} m</span>
              </div>
              <input
                type="range"
                min="0"
                max="25"
                step="1"
                value={initialHeight}
                onChange={(e) => setInitialHeight(parseInt(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>

            {/* Celestial Body Gravity Selector */}
            <div className="pt-2 border-t border-stone-100">
              <label className="text-xs font-semibold text-stone-700 block mb-1.5">
                Gravitational Environment (g):
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { name: 'Earth', val: 9.8 },
                  { name: 'Moon', val: 1.62 },
                  { name: 'Mars', val: 3.71 }
                ].map((env) => (
                  <button
                    key={env.name}
                    onClick={() => setGravity(env.val)}
                    className={`py-1.5 text-xs font-bold rounded-lg border transition-all ${
                      gravity === env.val
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-900 shadow-sm'
                        : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    {env.name} ({env.val})
                  </button>
                ))}
              </div>
            </div>

            {/* Toggle Vectors */}
            <div className="pt-2 border-t border-stone-100 flex items-center justify-between">
              <span className="text-xs font-semibold text-stone-700">Show Velocity Vectors:</span>
              <button
                onClick={() => setShowVectors(!showVectors)}
                className={`px-3 py-1 text-xs font-bold rounded-lg border transition-all ${
                  showVectors
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-stone-100 text-stone-600 border-stone-200'
                }`}
              >
                {showVectors ? 'Visible' : 'Hidden'}
              </button>
            </div>

            {/* Controls */}
            <div className="flex gap-2 pt-3 border-t border-stone-100">
              <button
                onClick={() => setIsSimulating(!isSimulating)}
                className={`btn flex-1 text-xs py-2.5 font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                  isSimulating ? 'bg-amber-600 hover:bg-amber-700 text-white' : 'btn-primary'
                }`}
              >
                {isSimulating ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{isSimulating ? 'Pause Flight' : simTime >= timeOfFlight ? 'Replay Flight' : 'Launch Projectile'}</span>
              </button>

              <button
                onClick={resetSimulation}
                className="btn btn-ghost text-xs px-3 border border-stone-300 cursor-pointer"
                title="Reset Simulation"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Canvas & Real-time Metrics (7 cols) */}
        <div className="lg:col-span-7 card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-stone-900">
              Flight Trajectory Canvas
            </h4>
            <span className="text-xs font-mono font-bold text-stone-500">
              Sim Time: {simTime.toFixed(2)}s / {timeOfFlight.toFixed(2)}s
            </span>
          </div>

          <div className="bg-stone-50 rounded-2xl border border-stone-200 p-2 flex justify-center overflow-hidden">
            <canvas
              ref={canvasRef}
              width={540}
              height={300}
              className="max-w-full h-auto"
            />
          </div>

          {/* Mathematical Metrics Readout */}
          <div className="grid grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
              <span className="text-stone-500 block">Total Range (R):</span>
              <span className="font-mono font-bold text-indigo-700 text-base">
                {totalRange.toFixed(2)} m
              </span>
            </div>

            <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
              <span className="text-stone-500 block">Max Height (H):</span>
              <span className="font-mono font-bold text-indigo-700 text-base">
                {maxHeight.toFixed(2)} m
              </span>
            </div>

            <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
              <span className="text-stone-500 block">Time of Flight (T):</span>
              <span className="font-mono font-bold text-indigo-700 text-base">
                {timeOfFlight.toFixed(2)} s
              </span>
            </div>
          </div>

          {/* Current State Vector */}
          <div className="p-3 rounded-xl bg-stone-100/70 border border-stone-200 font-mono text-xs flex flex-wrap justify-between gap-2 text-stone-700">
            <div>Position: <strong>(x: {currentX.toFixed(1)}m, y: {currentY.toFixed(1)}m)</strong></div>
            <div>Velocity: <strong>(vx: {v0x.toFixed(1)}, vy: {currentVy.toFixed(1)} m/s)</strong></div>
          </div>

          {/* AI Connection Callout */}
          <div className="p-3.5 rounded-xl bg-indigo-50/80 border border-indigo-200 text-xs space-y-1">
            <span className="font-bold text-indigo-950 block">How Robotics & Autonomous Vehicles Use This:</span>
            <p className="text-indigo-900 leading-relaxed text-[11.5px]">
              Self-driving cars and delivery drones compute these exact differential equations hundreds of times per second inside an **Extended Kalman Filter (EKF)**. By forecasting the trajectory of moving obstacles, reinforcement learning policies determine collision-free steering paths.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
