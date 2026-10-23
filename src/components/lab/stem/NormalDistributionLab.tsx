"use client";
import React, { useState, useEffect, useRef } from 'react';
import { BookOpen, Sparkles, Sliders, Activity, BarChart2 } from 'lucide-react';

interface NormalDistributionLabProps {
  onOpenChapter?: (key: string) => void;
}

export const NormalDistributionLab: React.FC<NormalDistributionLabProps> = ({ onOpenChapter }) => {
  const [mean, setMean] = useState<number>(0.0);
  const [stdDev, setStdDev] = useState<number>(1.0);
  const [sampleX, setSampleX] = useState<number>(1.5);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Gaussian PDF: f(x) = (1 / (sigma * sqrt(2*pi))) * exp(- (x - mu)^2 / (2 * sigma^2))
  const gaussianPdf = (x: number, mu: number, sigma: number): number => {
    const coeff = 1 / (sigma * Math.sqrt(2 * Math.PI));
    const exponent = -Math.pow(x - mu, 2) / (2 * Math.pow(sigma, 2));
    return coeff * Math.exp(exponent);
  };

  // Z-Score calculation: z = (x - mu) / sigma
  const zScore = (sampleX - mean) / stdDev;
  const isOutlier = Math.abs(zScore) >= 2.0;
  const isExtremeOutlier = Math.abs(zScore) >= 3.0;

  // Canvas Drawing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const groundY = height - 35;

    const scaleX = 45; // pixels per unit
    const scaleY = 180; // pixels per PDF density unit

    const toCanvasX = (x: number) => centerX + x * scaleX;
    const toCanvasY = (pdfVal: number) => groundY - pdfVal * scaleY;

    ctx.clearRect(0, 0, width, height);

    // Draw Ground / Axis line
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(20, groundY);
    ctx.lineTo(width - 20, groundY);
    ctx.stroke();

    // 1-Sigma, 2-Sigma, 3-Sigma shaded region bands
    const steps = 120;
    const minX = -5;
    const maxX = 5;

    // Draw shaded 1-sigma area [-sigma, +sigma]
    ctx.fillStyle = 'rgba(99, 102, 241, 0.12)';
    ctx.beginPath();
    ctx.moveTo(toCanvasX(mean - stdDev), groundY);
    for (let i = 0; i <= steps; i++) {
      const x = (mean - stdDev) + (i / steps) * (2 * stdDev);
      const pdf = gaussianPdf(x, mean, stdDev);
      ctx.lineTo(toCanvasX(x), toCanvasY(pdf));
    }
    ctx.lineTo(toCanvasX(mean + stdDev), groundY);
    ctx.closePath();
    ctx.fill();

    // Draw Continuous Bell Curve
    ctx.strokeStyle = '#4F46E5';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let px = 0; px <= width; px += 2) {
      const x = (px - centerX) / scaleX;
      const pdf = gaussianPdf(x, mean, stdDev);
      const cy = toCanvasY(pdf);
      if (px === 0) ctx.moveTo(px, cy);
      else ctx.lineTo(px, cy);
    }
    ctx.stroke();

    // Draw Mean Center Line
    const meanCx = toCanvasX(mean);
    ctx.strokeStyle = '#9333EA';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(meanCx, groundY);
    ctx.lineTo(meanCx, toCanvasY(gaussianPdf(mean, mean, stdDev)));
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw Sample Point Needle & Dot
    const sampleCx = toCanvasX(sampleX);
    const sampleCy = toCanvasY(gaussianPdf(sampleX, mean, stdDev));

    ctx.strokeStyle = isOutlier ? '#DC2626' : '#059669';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sampleCx, groundY);
    ctx.lineTo(sampleCx, sampleCy);
    ctx.stroke();

    ctx.fillStyle = isOutlier ? '#DC2626' : '#059669';
    ctx.beginPath();
    ctx.arc(sampleCx, sampleCy, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.stroke();
  }, [mean, stdDev, sampleX, isOutlier]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[var(--line)]">
        <div>
          <span className="kicker" style={{ marginBottom: 2 }}>
            <span className="dot"></span>STEM Lab 06 · Statistics & Normal Distribution
          </span>
          <h3 className="text-xl font-bold text-stone-900">
            Gaussian Bell Curve, Variance & Z-Score Normalizer
          </h3>
          <p className="text-xs text-stone-600 mt-1">
            Visualizing Class 10 & Class 11 Statistics: explore Gaussian distributions, empirical 68-95-99.7% confidence intervals, and Z-scores ($z = (x - \mu)/\sigma$). This normalization is identical to Batch Normalization (BatchNorm) in modern deep learning models.
          </p>
        </div>

        <button
          onClick={() => onOpenChapter && onOpenChapter('g10-math-ch6')}
          className="btn btn-ghost btn-sm text-xs flex items-center gap-1.5 self-start md:self-auto cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
          <span>Review Statistics Chapter →</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Sliders (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="card p-5 space-y-4">
            <h4 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
              1. Distribution Parameters
            </h4>

            {/* Mean Slider */}
            <div>
              <div className="flex justify-between items-center text-xs mb-1">
                <span className="font-semibold text-stone-700">Distribution Mean (μ):</span>
                <span className="font-mono font-bold text-indigo-700">{mean.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="-2.0"
                max="2.0"
                step="0.1"
                value={mean}
                onChange={(e) => setMean(parseFloat(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>

            {/* Standard Deviation Slider */}
            <div>
              <div className="flex justify-between items-center text-xs mb-1">
                <span className="font-semibold text-stone-700">Standard Deviation (σ):</span>
                <span className="font-mono font-bold text-indigo-700">{stdDev.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.4"
                max="2.5"
                step="0.1"
                value={stdDev}
                onChange={(e) => setStdDev(parseFloat(e.target.value))}
                className="w-full accent-indigo-600"
              />
              <span className="text-[10px] text-stone-500 block pt-0.5">
                Variance σ² = {Math.pow(stdDev, 2).toFixed(2)}
              </span>
            </div>

            {/* Sample Value Slider */}
            <div className="pt-2 border-t border-stone-100">
              <div className="flex justify-between items-center text-xs mb-1">
                <span className="font-semibold text-stone-700">Sample Observation (x):</span>
                <span className="font-mono font-bold text-emerald-700">{sampleX.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="-4.0"
                max="4.0"
                step="0.1"
                value={sampleX}
                onChange={(e) => setSampleX(parseFloat(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>

            {/* Z-Score Formula & Result */}
            <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 text-xs space-y-1.5">
              <span className="font-bold text-stone-800 block">Z-Score Normalization Formula:</span>
              <div className="p-2 bg-white rounded border border-stone-200 font-mono text-[11px] text-indigo-900 font-bold">
                z = ({sampleX.toFixed(2)} - {mean.toFixed(2)}) / {stdDev.toFixed(2)} = <span className="text-sm">{zScore.toFixed(3)}</span>
              </div>

              <div className="flex items-center gap-1.5 pt-1 text-[11px]">
                <span className="font-semibold">Classification:</span>
                <span className={`font-bold ${isExtremeOutlier ? 'text-rose-700' : isOutlier ? 'text-amber-700' : 'text-emerald-700'}`}>
                  {isExtremeOutlier
                    ? '⚠️ Extreme Outlier (|z| ≥ 3.0)'
                    : isOutlier
                    ? '⚡ Significant Outlier (|z| ≥ 2.0)'
                    : '✓ Normal Distribution Range (within ±2σ)'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Canvas & AI Normalization (7 cols) */}
        <div className="lg:col-span-7 card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-stone-900">
              Probability Density Function (PDF) Curve
            </h4>
            <span className="text-xs font-mono font-bold text-indigo-700">
              68.2% inside shaded 1σ region
            </span>
          </div>

          <div className="bg-stone-50 rounded-2xl border border-stone-200 p-2 flex justify-center overflow-hidden">
            <canvas
              ref={canvasRef}
              width={460}
              height={260}
              className="max-w-full h-auto"
            />
          </div>

          {/* Statistical Breakdown */}
          <div className="grid grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
              <span className="text-stone-500 block">Mean (Center):</span>
              <span className="font-mono font-bold text-stone-900 text-sm">{mean.toFixed(2)}</span>
            </div>

            <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
              <span className="text-stone-500 block">Std Dev (Spread):</span>
              <span className="font-mono font-bold text-stone-900 text-sm">±{stdDev.toFixed(2)}</span>
            </div>

            <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200">
              <span className="text-indigo-800 block">Standardized Z:</span>
              <span className="font-mono font-bold text-indigo-950 text-sm">{zScore.toFixed(2)}</span>
            </div>
          </div>

          {/* AI Connection */}
          <div className="p-3.5 rounded-xl bg-purple-50/80 border border-purple-200 text-xs space-y-1">
            <span className="font-bold text-purple-950 block">Why Deep Neural Networks Need Batch Normalization:</span>
            <p className="text-purple-900 leading-relaxed text-[11.5px]">
              As activations pass through dozens of hidden layers, their means and variances drift randomly (internal covariate shift). Sergey Ioffe & Christian Szegedy introduced **Batch Normalization**, which subtracts the mean $\mu$ and divides by $\sigma$, keeping tensors strictly Gaussian-distributed so gradients never vanish or explode!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
