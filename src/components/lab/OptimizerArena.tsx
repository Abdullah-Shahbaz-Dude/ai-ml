"use client";
import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, BookOpen, Sliders, Zap, Check } from 'lucide-react';

interface OptimizerArenaProps {
  onOpenChapter?: (key: string) => void;
}

type OptimizerType = 'sgd' | 'momentum' | 'rmsprop' | 'adam';
type SurfaceType = 'bowl' | 'ravine' | 'saddle';

export const OptimizerArena: React.FC<OptimizerArenaProps> = ({ onOpenChapter }) => {
  const [surface, setSurface] = useState<SurfaceType>('ravine');
  const [optimizer, setOptimizer] = useState<OptimizerType>('adam');
  const [learningRate, setLearningRate] = useState<number>(0.1);
  const [momentumBeta, setMomentumBeta] = useState<number>(0.9);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  // Position and velocities
  const [pos, setPos] = useState<{ x: number; y: number }>({ x: -3.0, y: 3.5 });
  const [stepCount, setStepCount] = useState<number>(0);
  const [path, setPath] = useState<{ x: number; y: number }[]>([]);

  // Internal optimizer states
  const optStateRef = useRef<{
    vx: number;
    vy: number;
    sx: number;
    sy: number;
    t: number;
  }>({
    vx: 0,
    vy: 0,
    sx: 0,
    sy: 0,
    t: 0
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Mathematical surfaces & their exact derivatives
  const getLossAndGrad = (x: number, y: number, surf: SurfaceType) => {
    if (surf === 'bowl') {
      // L = x^2 + y^2
      return {
        loss: x * x + y * y,
        gx: 2 * x,
        gy: 2 * y
      };
    } else if (surf === 'ravine') {
      // L = 0.05*x^2 + 1.5*y^2 (Ill-conditioned condition number - ravines cause SGD to oscillate wildly!)
      return {
        loss: 0.05 * x * x + 1.5 * y * y,
        gx: 0.1 * x,
        gy: 3.0 * y
      };
    } else {
      // Saddle: L = x^2 - y^2
      return {
        loss: x * x - y * y,
        gx: 2 * x,
        gy: -2 * y
      };
    }
  };

  const currentMetrics = getLossAndGrad(pos.x, pos.y, surface);

  const resetOptimizer = () => {
    const initPos = { x: -3.0, y: 3.5 };
    setPos(initPos);
    setPath([initPos]);
    setStepCount(0);
    optStateRef.current = { vx: 0, vy: 0, sx: 0, sy: 0, t: 0 };
    setIsRunning(false);
  };

  useEffect(() => {
    resetOptimizer();
  }, [surface, optimizer]);

  // Execute 1 optimization step
  const step = () => {
    let { x, y } = pos;
    const { gx, gy } = getLossAndGrad(x, y, surface);
    const lr = learningRate;
    const s = optStateRef.current;
    s.t += 1;

    let nextX = x;
    let nextY = y;

    if (optimizer === 'sgd') {
      // Vanilla SGD: w = w - lr * grad
      nextX = x - lr * gx;
      nextY = y - lr * gy;
    } else if (optimizer === 'momentum') {
      // Momentum: v = beta * v + lr * grad, w = w - v
      s.vx = momentumBeta * s.vx + lr * gx;
      s.vy = momentumBeta * s.vy + lr * gy;
      nextX = x - s.vx;
      nextY = y - s.vy;
    } else if (optimizer === 'rmsprop') {
      // RMSprop: s = beta * s + (1 - beta) * grad^2, w = w - lr * grad / (sqrt(s) + eps)
      const beta = 0.9;
      const eps = 1e-8;
      s.sx = beta * s.sx + (1 - beta) * (gx * gx);
      s.sy = beta * s.sy + (1 - beta) * (gy * gy);
      nextX = x - (lr * gx) / (Math.sqrt(s.sx) + eps);
      nextY = y - (lr * gy) / (Math.sqrt(s.sy) + eps);
    } else if (optimizer === 'adam') {
      // Adam: combines 1st moment (momentum) and 2nd moment (RMSprop) with bias correction
      const beta1 = momentumBeta;
      const beta2 = 0.999;
      const eps = 1e-8;

      s.vx = beta1 * s.vx + (1 - beta1) * gx;
      s.vy = beta1 * s.vy + (1 - beta1) * gy;

      s.sx = beta2 * s.sx + (1 - beta2) * (gx * gx);
      s.sy = beta2 * s.sy + (1 - beta2) * (gy * gy);

      // Bias correction
      const vxHat = s.vx / (1 - Math.pow(beta1, s.t));
      const vyHat = s.vy / (1 - Math.pow(beta1, s.t));
      const sxHat = s.sx / (1 - Math.pow(beta2, s.t));
      const syHat = s.sy / (1 - Math.pow(beta2, s.t));

      nextX = x - (lr * vxHat) / (Math.sqrt(sxHat) + eps);
      nextY = y - (lr * vyHat) / (Math.sqrt(syHat) + eps);
    }

    // Clamp inside boundaries
    nextX = Math.max(-4.5, Math.min(4.5, nextX));
    nextY = Math.max(-4.5, Math.min(4.5, nextY));

    const newPos = { x: nextX, y: nextY };
    setPos(newPos);
    setPath((prev) => [...prev.slice(-80), newPos]);
    setStepCount((c) => c + 1);
  };

  // Auto-run loop
  useEffect(() => {
    let animId: number;
    if (isRunning) {
      const interval = setInterval(() => {
        step();
      }, 50);
      return () => clearInterval(interval);
    }
  }, [isRunning, pos, surface, optimizer, learningRate, momentumBeta]);

  // Render 2D Contour Map on Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const stepSize = 10;

    // Draw contour background
    for (let px = 0; px < w; px += stepSize) {
      for (let py = 0; py < h; py += stepSize) {
        const x = (px / w) * 9 - 4.5;
        const y = -((py / h) * 9 - 4.5);
        const { loss } = getLossAndGrad(x, y, surface);

        // Normalize loss to color
        const norm = Math.min(1, Math.max(0, loss / 15));
        const colorVal = Math.floor(norm * 255);
        ctx.fillStyle = `rgb(${240 - colorVal * 0.4}, ${240 - colorVal * 0.5}, ${255 - colorVal * 0.1})`;
        ctx.fillRect(px, py, stepSize, stepSize);
      }
    }

    // Draw Axes
    ctx.strokeStyle = 'rgba(0,0,0,0.15)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.moveTo(w / 2, 0);
    ctx.lineTo(w / 2, h);
    ctx.stroke();

    // Draw Target Minimum at (0, 0)
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#059669';
    ctx.fill();

    // Draw Path History
    if (path.length > 1) {
      ctx.beginPath();
      ctx.strokeStyle = optimizer === 'adam' ? '#7C3AED' : optimizer === 'momentum' ? '#2563EB' : '#DC2626';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < path.length; i++) {
        const cx = ((path[i].x + 4.5) / 9) * w;
        const cy = ((-path[i].y + 4.5) / 9) * h;
        if (i === 0) ctx.moveTo(cx, cy);
        else ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }

    // Draw Current Position Ball
    const currentCx = ((pos.x + 4.5) / 9) * w;
    const currentCy = ((-pos.y + 4.5) / 9) * h;
    ctx.beginPath();
    ctx.arc(currentCx, currentCy, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#1E1B4B';
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.stroke();
  }, [pos, surface, path, optimizer]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[var(--line)]">
        <div>
          <span className="kicker" style={{ marginBottom: 2 }}>
            <span className="dot"></span>Workstation 04 · Optimization & Multivariable Calculus
          </span>
          <h3 className="text-xl font-bold text-stone-900">
            Multi-Variable Loss Surface & Optimizer Arena
          </h3>
          <p className="text-xs text-stone-600 mt-1">
            Compare modern deep learning optimizers as they navigate complex ravines and saddle points using Class 12 Partial Derivatives (∇L = [∂L/∂x, ∂L/∂y]) and Class 9 Physics Momentum (p = mv).
          </p>
        </div>

        <button
          onClick={() => onOpenChapter && onOpenChapter('g12-math-ch2')}
          className="btn btn-ghost btn-sm text-xs flex items-center gap-1.5 self-start md:self-auto cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
          <span>Review Differentiation & Extrema →</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Controls (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="card p-5 space-y-4">
            <h4 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
              1. Select Optimizer Algorithm
            </h4>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setOptimizer('adam')}
                className={`p-2.5 rounded-xl border text-left text-xs transition-all ${
                  optimizer === 'adam'
                    ? 'border-purple-600 bg-purple-50 text-purple-950 font-bold shadow-sm'
                    : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                }`}
              >
                <div className="text-purple-700 font-extrabold">Adam</div>
                <div className="text-[10px] text-stone-500 font-normal">Momentum + RMSprop (GPT Default)</div>
              </button>

              <button
                onClick={() => setOptimizer('momentum')}
                className={`p-2.5 rounded-xl border text-left text-xs transition-all ${
                  optimizer === 'momentum'
                    ? 'border-blue-600 bg-blue-50 text-blue-950 font-bold shadow-sm'
                    : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                }`}
              >
                <div className="text-blue-700 font-extrabold">Momentum SGD</div>
                <div className="text-[10px] text-stone-500 font-normal">Physics inertia dampens oscillations</div>
              </button>

              <button
                onClick={() => setOptimizer('rmsprop')}
                className={`p-2.5 rounded-xl border text-left text-xs transition-all ${
                  optimizer === 'rmsprop'
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-bold shadow-sm'
                    : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                }`}
              >
                <div className="text-emerald-700 font-extrabold">RMSprop</div>
                <div className="text-[10px] text-stone-500 font-normal">Adaptive learning rates per parameter</div>
              </button>

              <button
                onClick={() => setOptimizer('sgd')}
                className={`p-2.5 rounded-xl border text-left text-xs transition-all ${
                  optimizer === 'sgd'
                    ? 'border-rose-600 bg-rose-50 text-rose-950 font-bold shadow-sm'
                    : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                }`}
              >
                <div className="text-rose-700 font-extrabold">Vanilla SGD</div>
                <div className="text-[10px] text-stone-500 font-normal">Pure first-order gradient descent</div>
              </button>
            </div>

            {/* Surface Selector */}
            <div className="pt-2 border-t border-stone-100 space-y-2">
              <label className="text-xs font-bold text-stone-800 block">
                2. Loss Landscape Surface:
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => setSurface('ravine')}
                  className={`py-1.5 text-xs font-bold rounded-lg border ${
                    surface === 'ravine'
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                      : 'border-stone-200 bg-white text-stone-600'
                  }`}
                >
                  Narrow Ravine
                </button>
                <button
                  onClick={() => setSurface('bowl')}
                  className={`py-1.5 text-xs font-bold rounded-lg border ${
                    surface === 'bowl'
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                      : 'border-stone-200 bg-white text-stone-600'
                  }`}
                >
                  Convex Bowl
                </button>
                <button
                  onClick={() => setSurface('saddle')}
                  className={`py-1.5 text-xs font-bold rounded-lg border ${
                    surface === 'saddle'
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                      : 'border-stone-200 bg-white text-stone-600'
                  }`}
                >
                  Saddle Point
                </button>
              </div>
            </div>

            {/* Hyperparameters */}
            <div className="pt-2 border-t border-stone-100 space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold text-stone-700">Learning Rate (α):</span>
                  <span className="font-mono font-bold text-indigo-700">{learningRate}</span>
                </div>
                <input
                  type="range"
                  min="0.02"
                  max="0.4"
                  step="0.02"
                  value={learningRate}
                  onChange={(e) => setLearningRate(parseFloat(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              {(optimizer === 'momentum' || optimizer === 'adam') && (
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-semibold text-stone-700">Momentum Coefficient (β₁):</span>
                    <span className="font-mono font-bold text-indigo-700">{momentumBeta}</span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="0.99"
                    step="0.05"
                    value={momentumBeta}
                    onChange={(e) => setMomentumBeta(parseFloat(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 pt-2 border-t border-stone-100">
              <button
                onClick={() => setIsRunning(!isRunning)}
                className={`btn flex-1 text-xs py-2.5 font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                  isRunning ? 'bg-amber-600 hover:bg-amber-700 text-white' : 'btn-primary'
                }`}
              >
                {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{isRunning ? 'Pause Descent' : 'Start Descent'}</span>
              </button>

              <button
                onClick={step}
                disabled={isRunning}
                className="btn btn-ghost text-xs px-3 py-2.5 border border-stone-300 disabled:opacity-50 cursor-pointer"
              >
                Step
              </button>

              <button
                onClick={resetOptimizer}
                className="btn btn-ghost text-xs px-3 py-2.5 border border-stone-300 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Canvas (7 cols) */}
        <div className="lg:col-span-7 card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-stone-900">
              2D Loss Contour & Optimization Trajectory
            </h4>
            <span className="text-xs font-mono font-bold text-stone-500">
              Step: {stepCount}
            </span>
          </div>

          <div className="relative flex justify-center bg-stone-900 rounded-2xl overflow-hidden p-2">
            <canvas
              ref={canvasRef}
              width={340}
              height={340}
              className="rounded-xl shadow-inner max-w-full h-auto"
            />
          </div>

          {/* Current State Vector Readout */}
          <div className="grid grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
              <span className="text-stone-500 block">Position (w₁, w₂):</span>
              <span className="font-mono font-bold text-stone-900">
                ({pos.x.toFixed(2)}, {pos.y.toFixed(2)})
              </span>
            </div>

            <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
              <span className="text-stone-500 block">Gradient (∂L/∂w₁, ∂L/∂w₂):</span>
              <span className="font-mono font-bold text-stone-900">
                ({currentMetrics.gx.toFixed(2)}, {currentMetrics.gy.toFixed(2)})
              </span>
            </div>

            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
              <span className="text-emerald-800 block">Objective Loss:</span>
              <span className="font-mono font-bold text-emerald-950 text-sm">
                {currentMetrics.loss.toFixed(4)}
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-purple-50/70 border border-purple-200 text-xs space-y-1">
            <span className="font-bold text-purple-950 block">Why Vanilla SGD Struggles on Ravines:</span>
            <p className="text-purple-900 leading-relaxed text-[11.5px]">
              On a steep ravine ($L = 0.05x^2 + 1.5y^2$), the gradient in the $y$-direction is 30× larger than in the $x$-direction! Vanilla SGD oscillates violently back and forth across the canyon walls. <strong>Momentum</strong> uses physics inertia to cancel out the transverse oscillations while accelerating down the valley.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
