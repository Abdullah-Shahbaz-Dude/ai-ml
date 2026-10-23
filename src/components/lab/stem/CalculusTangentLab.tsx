"use client";
import React, { useState, useEffect, useRef } from 'react';
import { BookOpen, Sparkles, Sliders, Activity, TrendingUp, TrendingDown, RefreshCw } from 'lucide-react';

interface CalculusTangentLabProps {
  onOpenChapter?: (key: string) => void;
}

type FuncKey = 'cubic' | 'parabola' | 'damped';

export const CalculusTangentLab: React.FC<CalculusTangentLabProps> = ({ onOpenChapter }) => {
  const [funcKey, setFuncKey] = useState<FuncKey>('cubic');
  const [x0, setX0] = useState<number>(0.5);
  const [h, setH] = useState<number>(0.8);
  const [showSecant, setShowSecant] = useState<boolean>(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Mathematical definitions
  const evaluateFunction = (x: number, key: FuncKey): { y: number; dy: number; d2y: number } => {
    if (key === 'cubic') {
      // f(x) = x^3 - 3x
      return {
        y: x * x * x - 3 * x,
        dy: 3 * x * x - 3,
        d2y: 6 * x
      };
    } else if (key === 'parabola') {
      // f(x) = 0.5 * x^2 - 1.5
      return {
        y: 0.5 * x * x - 1.5,
        dy: x,
        d2y: 1
      };
    } else {
      // f(x) = 1.8 * sin(1.8 * x)
      return {
        y: 1.8 * Math.sin(1.8 * x),
        dy: 1.8 * 1.8 * Math.cos(1.8 * x),
        d2y: -1.8 * 1.8 * 1.8 * Math.sin(1.8 * x)
      };
    }
  };

  const curr = evaluateFunction(x0, funcKey);
  const xSec = x0 + h;
  const currSec = evaluateFunction(xSec, funcKey);
  const secantSlope = (currSec.y - curr.y) / h;
  const tangentSlope = curr.dy;
  const approximationError = Math.abs(secantSlope - tangentSlope);

  // Canvas Drawing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;

    const scaleX = 65; // pixels per x-unit
    const scaleY = 35; // pixels per y-unit

    const toCanvas = (x: number, y: number) => ({
      cx: centerX + x * scaleX,
      cy: centerY - y * scaleY
    });

    ctx.clearRect(0, 0, width, height);

    // Draw Grid
    ctx.strokeStyle = 'rgba(0,0,0,0.06)';
    ctx.lineWidth = 1;
    for (let x = -4; x <= 4; x++) {
      const p = toCanvas(x, 0);
      ctx.beginPath();
      ctx.moveTo(p.cx, 0);
      ctx.lineTo(p.cx, height);
      ctx.stroke();
    }
    for (let y = -4; y <= 4; y++) {
      const p = toCanvas(0, y);
      ctx.beginPath();
      ctx.moveTo(0, p.cy);
      ctx.lineTo(width, p.cy);
      ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(width, centerY);
    ctx.moveTo(centerX, 0);
    ctx.lineTo(centerX, height);
    ctx.stroke();

    // Draw Function Curve f(x)
    ctx.strokeStyle = '#4F46E5';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let px = 0; px <= width; px += 2) {
      const x = (px - centerX) / scaleX;
      const { y } = evaluateFunction(x, funcKey);
      const c = toCanvas(x, y);
      if (px === 0) ctx.moveTo(c.cx, c.cy);
      else ctx.lineTo(c.cx, c.cy);
    }
    ctx.stroke();

    // Draw Secant Line (Orange / Amber) if enabled
    if (showSecant && Math.abs(h) > 0.01) {
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.7)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);

      const secP1 = toCanvas(x0 - 2, curr.y - secantSlope * 2);
      const secP2 = toCanvas(x0 + 2, curr.y + secantSlope * 2);
      ctx.beginPath();
      ctx.moveTo(secP1.cx, secP1.cy);
      ctx.lineTo(secP2.cx, secP2.cy);
      ctx.stroke();
      ctx.setLineDash([]);

      // Point at (x0+h, f(x0+h))
      const secPt = toCanvas(xSec, currSec.y);
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.arc(secPt.cx, secPt.cy, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw Exact Tangent Line at x0 (Emerald Green)
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 2.5;
    const tanP1 = toCanvas(x0 - 2, curr.y - tangentSlope * 2);
    const tanP2 = toCanvas(x0 + 2, curr.y + tangentSlope * 2);
    ctx.beginPath();
    ctx.moveTo(tanP1.cx, tanP1.cy);
    ctx.lineTo(tanP2.cx, tanP2.cy);
    ctx.stroke();

    // Evaluation Point at (x0, f(x0))
    const pt0 = toCanvas(x0, curr.y);
    ctx.fillStyle = '#1E1B4B';
    ctx.beginPath();
    ctx.arc(pt0.cx, pt0.cy, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.stroke();
  }, [funcKey, x0, h, showSecant, curr, currSec, secantSlope, tangentSlope]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[var(--line)]">
        <div>
          <span className="kicker" style={{ marginBottom: 2 }}>
            <span className="dot"></span>STEM Lab 03 · Differential Calculus & Optimization
          </span>
          <h3 className="text-xl font-bold text-stone-900">
            Calculus Derivative, Tangent & Rate of Change Explorer
          </h3>
          <p className="text-xs text-stone-600 mt-1">
            Visualizing the fundamental definition of the derivative in Class 12 Mathematics: watch the secant line slope [f(x0+h) - f(x0)]/h converge to the exact tangent slope f'(x0) as h → 0. This instantaneous slope is the core gradient driving neural network training.
          </p>
        </div>

        <button
          onClick={() => onOpenChapter && onOpenChapter('g12-math-ch2')}
          className="btn btn-ghost btn-sm text-xs flex items-center gap-1.5 self-start md:self-auto cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
          <span>Review Differentiation Chapter →</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Sliders and Functions (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="card p-5 space-y-4">
            <h4 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
              1. Choose Function Curve f(x)
            </h4>

            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setFuncKey('cubic')}
                className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                  funcKey === 'cubic'
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-900 shadow-sm'
                    : 'border-stone-200 bg-white text-stone-600'
                }`}
              >
                x³ - 3x
              </button>
              <button
                onClick={() => setFuncKey('parabola')}
                className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                  funcKey === 'parabola'
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-900 shadow-sm'
                    : 'border-stone-200 bg-white text-stone-600'
                }`}
              >
                0.5x² - 1.5
              </button>
              <button
                onClick={() => setFuncKey('damped')}
                className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                  funcKey === 'damped'
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-900 shadow-sm'
                    : 'border-stone-200 bg-white text-stone-600'
                }`}
              >
                Sin Wave
              </button>
            </div>

            {/* Point of Evaluation Slider x0 */}
            <div className="pt-2 border-t border-stone-100">
              <div className="flex justify-between items-center text-xs mb-1">
                <span className="font-semibold text-stone-700">Point of Tangency (x₀):</span>
                <span className="font-mono font-bold text-indigo-700">{x0.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="-2.2"
                max="2.2"
                step="0.05"
                value={x0}
                onChange={(e) => setX0(parseFloat(e.target.value))}
                className="w-full accent-indigo-600"
              />
              <div className="flex justify-between text-[10px] text-stone-400 font-mono">
                <span>-2.2</span>
                <span>0.0</span>
                <span>+2.2</span>
              </div>
            </div>

            {/* Secant Delta Step (h) */}
            <div className="pt-2 border-t border-stone-100">
              <div className="flex justify-between items-center text-xs mb-1">
                <span className="font-semibold text-stone-700">Secant Interval Step (h):</span>
                <span className="font-mono font-bold text-amber-700">{h.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.05"
                max="1.5"
                step="0.05"
                value={h}
                onChange={(e) => setH(parseFloat(e.target.value))}
                className="w-full accent-amber-600"
              />
              <span className="text-[10px] text-stone-500 block pt-0.5">
                Drag h towards 0 to watch the secant line collapse into the exact tangent!
              </span>
            </div>

            {/* Toggle Secant Line */}
            <div className="pt-2 border-t border-stone-100 flex items-center justify-between">
              <span className="text-xs font-semibold text-stone-700">Show Secant Approximation:</span>
              <button
                onClick={() => setShowSecant(!showSecant)}
                className={`px-3 py-1 text-xs font-bold rounded-lg border transition-all ${
                  showSecant
                    ? 'bg-amber-600 text-white border-amber-600'
                    : 'bg-stone-100 text-stone-600 border-stone-200'
                }`}
              >
                {showSecant ? 'Visible' : 'Hidden'}
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Canvas & Derivative Analysis (7 cols) */}
        <div className="lg:col-span-7 card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-stone-900">
              Function Curve, Secant & Tangent
            </h4>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1 font-mono text-emerald-700 font-bold">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
                Tangent: f'({x0.toFixed(2)}) = {tangentSlope.toFixed(2)}
              </span>
              {showSecant && (
                <span className="flex items-center gap-1 font-mono text-amber-600">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block"></span>
                  Secant: {secantSlope.toFixed(2)}
                </span>
              )}
            </div>
          </div>

          <div className="bg-stone-50 rounded-2xl border border-stone-200 p-2 flex justify-center overflow-hidden">
            <canvas
              ref={canvasRef}
              width={460}
              height={300}
              className="max-w-full h-auto"
            />
          </div>

          {/* Calculus Diagnostic Metrics */}
          <div className="grid grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
              <span className="text-stone-500 block">Height f(x₀):</span>
              <span className="font-mono font-bold text-stone-900 text-sm">
                {curr.y.toFixed(3)}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
              <span className="text-emerald-800 block">1st Derivative f'(x₀):</span>
              <span className="font-mono font-bold text-emerald-950 text-sm">
                {curr.dy.toFixed(3)}
              </span>
              <span className="text-[10px] text-emerald-700 block">
                {Math.abs(curr.dy) < 0.1 ? '⚡ Stationary Point!' : curr.dy > 0 ? '↗ Increasing' : '↘ Decreasing'}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-purple-50 border border-purple-200">
              <span className="text-purple-800 block">2nd Derivative f''(x₀):</span>
              <span className="font-mono font-bold text-purple-950 text-sm">
                {curr.d2y.toFixed(3)}
              </span>
              <span className="text-[10px] text-purple-700 block">
                {curr.d2y > 0 ? '∪ Concave Up (Min)' : curr.d2y < 0 ? '∩ Concave Down (Max)' : '— Inflection Point'}
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-indigo-50/80 border border-indigo-200 text-xs space-y-1">
            <span className="font-bold text-indigo-950 block">Direct Connection to AI Gradient Descent:</span>
            <p className="text-indigo-900 leading-relaxed text-[11.5px]">
              When training AI models with millions of parameters, we calculate this exact derivative for every weight (∂L/∂w). If the slope is positive, gradient descent subtracts a step to move downhill towards the minimum; if the slope is negative, it adds a step!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
