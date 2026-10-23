"use client";
import React, { useState, useEffect, useRef } from 'react';
import { TrendingUp, RotateCcw, Sliders, BookOpen, Sparkles, Activity, Layers } from 'lucide-react';

interface RiemannIntegralLabProps {
  onOpenChapter?: (key: string) => void;
}

export const RiemannIntegralLab: React.FC<RiemannIntegralLabProps> = ({ onOpenChapter }) => {
  const [numRectangles, setNumRectangles] = useState<number>(12);
  const [lowerBound, setLowerBound] = useState<number>(0);
  const [upperBound, setUpperBound] = useState<number>(4);
  const [method, setMethod] = useState<'left' | 'right' | 'midpoint' | 'trapezoid'>('midpoint');
  const [funcChoice, setFuncChoice] = useState<'polynomial' | 'gaussian' | 'sine'>('polynomial');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Mathematical functions
  const evalFunc = (x: number): number => {
    switch (funcChoice) {
      case 'polynomial':
        // f(x) = -0.3*(x-2)^2 + 3 (quadratic curve)
        return Math.max(0, -0.3 * Math.pow(x - 2, 2) + 3);
      case 'gaussian':
        // Standard normal bell curve scaled
        return 3 * Math.exp(-0.5 * Math.pow(x - 2, 2));
      case 'sine':
        return Math.max(0, 1.5 * Math.sin(x * 1.2) + 1.5);
    }
  };

  // Numerical Integration (Riemann Sum)
  const dx = (upperBound - lowerBound) / numRectangles;
  let riemannArea = 0;

  for (let i = 0; i < numRectangles; i++) {
    const xLeft = lowerBound + i * dx;
    const xRight = xLeft + dx;
    let height = 0;

    if (method === 'left') {
      height = evalFunc(xLeft);
      riemannArea += height * dx;
    } else if (method === 'right') {
      height = evalFunc(xRight);
      riemannArea += height * dx;
    } else if (method === 'midpoint') {
      height = evalFunc((xLeft + xRight) / 2);
      riemannArea += height * dx;
    } else if (method === 'trapezoid') {
      height = (evalFunc(xLeft) + evalFunc(xRight)) / 2;
      riemannArea += height * dx;
    }
  }

  // Exact Simpson's 1/3 approximation for ground truth comparison
  const fineN = 1000;
  const fineDx = (upperBound - lowerBound) / fineN;
  let groundTruthArea = 0;
  for (let i = 0; i < fineN; i++) {
    const x1 = lowerBound + i * fineDx;
    const x2 = x1 + fineDx;
    groundTruthArea += ((evalFunc(x1) + evalFunc(x2)) / 2) * fineDx;
  }

  const errorPct = groundTruthArea > 0 ? (Math.abs(riemannArea - groundTruthArea) / groundTruthArea) * 100 : 0;

  // Draw Riemann Rectangles & Curve
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    // Dark grid background
    ctx.fillStyle = '#080d1a';
    ctx.fillRect(0, 0, width, height);

    // Padding & Coordinate System
    const padX = 60;
    const padY = 50;
    const plotW = width - padX * 2;
    const plotH = height - padY * 2;

    const minX = -0.5;
    const maxX = 5.5;
    const minY = 0;
    const maxY = 4.2;

    const toScreenX = (x: number) => padX + ((x - minX) / (maxX - minX)) * plotW;
    const toScreenY = (y: number) => height - padY - ((y - minY) / (maxY - minY)) * plotH;

    // Grid lines
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    for (let x = 0; x <= 5; x++) {
      ctx.beginPath();
      ctx.moveTo(toScreenX(x), toScreenY(minY));
      ctx.lineTo(toScreenX(x), toScreenY(maxY));
      ctx.stroke();
    }
    for (let y = 1; y <= 4; y++) {
      ctx.beginPath();
      ctx.moveTo(toScreenX(minX), toScreenY(y));
      ctx.lineTo(toScreenX(maxX), toScreenY(y));
      ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(toScreenX(minX), toScreenY(0));
    ctx.lineTo(toScreenX(maxX), toScreenY(0));
    ctx.moveTo(toScreenX(0), toScreenY(minY));
    ctx.lineTo(toScreenX(0), toScreenY(maxY));
    ctx.stroke();

    // Axis Tick Labels
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px monospace';
    for (let x = 0; x <= 5; x++) {
      ctx.fillText(x.toString(), toScreenX(x) - 4, toScreenY(0) + 16);
    }
    for (let y = 1; y <= 4; y++) {
      ctx.fillText(y.toString(), toScreenX(0) - 20, toScreenY(y) + 4);
    }

    // Draw Riemann Rectangles
    for (let i = 0; i < numRectangles; i++) {
      const xLeft = lowerBound + i * dx;
      const xRight = xLeft + dx;
      let barH = 0;

      if (method === 'left') barH = evalFunc(xLeft);
      else if (method === 'right') barH = evalFunc(xRight);
      else if (method === 'midpoint') barH = evalFunc((xLeft + xRight) / 2);

      const sX = toScreenX(xLeft);
      const sW = toScreenX(xRight) - sX;
      const sY = toScreenY(barH);
      const sH = toScreenY(0) - sY;

      if (method === 'trapezoid') {
        const yL = toScreenY(evalFunc(xLeft));
        const yR = toScreenY(evalFunc(xRight));
        ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(sX, toScreenY(0));
        ctx.lineTo(sX, yL);
        ctx.lineTo(sX + sW, yR);
        ctx.lineTo(sX + sW, toScreenY(0));
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        // Rectangle
        ctx.fillStyle = 'rgba(99, 102, 241, 0.28)';
        ctx.fillRect(sX, sY, sW, sH);
        ctx.strokeStyle = '#6366f1';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(sX, sY, sW, sH);
      }
    }

    // Draw Smooth Function Curve
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    let started = false;
    for (let x = minX; x <= maxX; x += 0.05) {
      const y = evalFunc(x);
      const sx = toScreenX(x);
      const sy = toScreenY(y);
      if (!started) {
        ctx.moveTo(sx, sy);
        started = true;
      } else {
        ctx.lineTo(sx, sy);
      }
    }
    ctx.stroke();

    // Integration Boundary Indicators (a and b)
    ctx.strokeStyle = '#ef4444';
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(toScreenX(lowerBound), toScreenY(0));
    ctx.lineTo(toScreenX(lowerBound), toScreenY(evalFunc(lowerBound)));
    ctx.moveTo(toScreenX(upperBound), toScreenY(0));
    ctx.lineTo(toScreenX(upperBound), toScreenY(evalFunc(upperBound)));
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#ef4444';
    ctx.font = 'bold 11px Inter, sans-serif';
    ctx.fillText(`a = ${lowerBound}`, toScreenX(lowerBound) - 10, toScreenY(0) + 30);
    ctx.fillText(`b = ${upperBound}`, toScreenX(upperBound) - 10, toScreenY(0) + 30);

  }, [numRectangles, lowerBound, upperBound, method, funcChoice, dx]);

  return (
    <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-5">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-600 text-white flex items-center justify-center shrink-0 shadow-md">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xl font-bold text-stone-900 font-['Sora',sans-serif]">
                Definite Integrals, Riemann Sums & Area Under Curve
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                Mathematics • Class 12 Chapter 3
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Discretize continuous functions ∫ f(x)dx = lim (n→∞) ∑ f(x_i*)Δx with Riemann rectangles. 
              Understand how integration underpins <strong>ROC-AUC model evaluation, continuous expectation E[X], and Loss Accumulation</strong>!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onOpenChapter && (
            <button
              onClick={() => onOpenChapter('math-12-c03')}
              className="px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer border border-indigo-200"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Ch 3 Integration</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Sandbox Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Canvas & Metric Strip */}
        <div className="lg:col-span-8 space-y-4">
          <div className="relative rounded-2xl overflow-hidden border border-stone-800 bg-[#080d1a] shadow-inner">
            <canvas
              ref={canvasRef}
              width={760}
              height={380}
              className="w-full h-auto block select-none"
            />
            {/* Quick Legend Overlay */}
            <div className="absolute top-3 right-3 bg-stone-900/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-stone-700 flex items-center gap-2 text-xs text-white">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
              <span className="font-mono text-[11px] text-amber-200">f(x) Curve</span>
              <span className="text-stone-500">•</span>
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-400"></span>
              <span className="font-mono text-[11px] text-indigo-200">Riemann Slices</span>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-950">
              <span className="text-[10px] uppercase font-bold text-indigo-700 block">Riemann Sum Area</span>
              <span className="text-base font-extrabold font-mono">{riemannArea.toFixed(4)}</span>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-100 text-amber-950">
              <span className="text-[10px] uppercase font-bold text-amber-700 block">Exact Area ∫ f(x)dx</span>
              <span className="text-base font-extrabold font-mono">{groundTruthArea.toFixed(4)}</span>
            </div>
            <div className="p-3 rounded-xl bg-cyan-50 border border-cyan-100 text-cyan-950">
              <span className="text-[10px] uppercase font-bold text-cyan-700 block">Slice Width Δx</span>
              <span className="text-base font-extrabold font-mono">{dx.toFixed(3)}</span>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-950">
              <span className="text-[10px] uppercase font-bold text-emerald-700 block">Approximation Error</span>
              <span className="text-base font-extrabold font-mono">{errorPct < 0.01 ? '<0.01%' : `${errorPct.toFixed(2)}%`}</span>
            </div>
          </div>
        </div>

        {/* Right: Controls & AI Connection */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-4">
            <h4 className="font-bold text-xs uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-indigo-600" />
              <span>Integral Parameters</span>
            </h4>

            {/* Function Choice */}
            <div className="space-y-1.5">
              <span className="text-xs text-stone-600 font-medium">Function Curve:</span>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  onClick={() => setFuncChoice('polynomial')}
                  className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    funcChoice === 'polynomial' ? 'bg-indigo-600 text-white shadow-xs' : 'bg-white text-stone-700 border border-stone-200'
                  }`}
                >
                  Quadratic
                </button>
                <button
                  onClick={() => setFuncChoice('gaussian')}
                  className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    funcChoice === 'gaussian' ? 'bg-indigo-600 text-white shadow-xs' : 'bg-white text-stone-700 border border-stone-200'
                  }`}
                >
                  Gaussian
                </button>
                <button
                  onClick={() => setFuncChoice('sine')}
                  className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    funcChoice === 'sine' ? 'bg-indigo-600 text-white shadow-xs' : 'bg-white text-stone-700 border border-stone-200'
                  }`}
                >
                  Sine Wave
                </button>
              </div>
            </div>

            {/* Riemann Method */}
            <div className="space-y-1.5">
              <span className="text-xs text-stone-600 font-medium">Rule Type:</span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={() => setMethod('midpoint')}
                  className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    method === 'midpoint' ? 'bg-indigo-600 text-white shadow-xs' : 'bg-white text-stone-700 border border-stone-200'
                  }`}
                >
                  Midpoint
                </button>
                <button
                  onClick={() => setMethod('trapezoid')}
                  className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    method === 'trapezoid' ? 'bg-indigo-600 text-white shadow-xs' : 'bg-white text-stone-700 border border-stone-200'
                  }`}
                >
                  Trapezoidal
                </button>
                <button
                  onClick={() => setMethod('left')}
                  className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    method === 'left' ? 'bg-indigo-600 text-white shadow-xs' : 'bg-white text-stone-700 border border-stone-200'
                  }`}
                >
                  Left-Sum
                </button>
                <button
                  onClick={() => setMethod('right')}
                  className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    method === 'right' ? 'bg-indigo-600 text-white shadow-xs' : 'bg-white text-stone-700 border border-stone-200'
                  }`}
                >
                  Right-Sum
                </button>
              </div>
            </div>

            {/* Slices count (N) */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-stone-600 font-medium">Partitions ($n$):</span>
                <span className="font-mono font-bold text-stone-900">{numRectangles} slices</span>
              </div>
              <input
                type="range"
                min={4}
                max={60}
                step={2}
                value={numRectangles}
                onChange={(e) => setNumRectangles(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>

            {/* Bounds a and b */}
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <span className="text-[11px] text-stone-500">Lower Bound ($a$): {lowerBound}</span>
                <input
                  type="range"
                  min={0}
                  max={2}
                  step={0.5}
                  value={lowerBound}
                  onChange={(e) => setLowerBound(Math.min(upperBound - 1, Number(e.target.value)))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>
              <div className="space-y-1">
                <span className="text-[11px] text-stone-500">Upper Bound ($b$): {upperBound}</span>
                <input
                  type="range"
                  min={2.5}
                  max={5}
                  step={0.5}
                  value={upperBound}
                  onChange={(e) => setUpperBound(Math.max(lowerBound + 1, Number(e.target.value)))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* AI Bridge Box */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-950 to-stone-900 text-white space-y-2.5 shadow-sm">
            <div className="flex items-center gap-2 text-indigo-300 font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Machine Learning Evaluation Bridge</span>
            </div>
            <h5 className="font-bold text-sm text-stone-100">
              ROC-AUC (Area Under the Receiver Operating Curve)
            </h5>
            <p className="text-xs text-stone-300 leading-relaxed">
              In production machine learning models (like medical diagnostics or fraud detection), raw accuracy is deceptive. 
              Engineers use the <strong>Trapezoidal Riemann Integral</strong> to compute the Area Under the Curve (AUC):
              <code className="block p-1.5 bg-black/40 rounded mt-1.5 font-mono text-[10px] text-cyan-300">
                AUC = ∫ True_Positive_Rate(t) d(False_Positive_Rate(t))
              </code>
              An AUC of 1.0 represents a perfect model, while 0.5 is random guessing. Your Class 12 Riemann calculus is literally how AI classification systems are validated worldwide!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
