"use client";
import React, { useState, useEffect, useRef } from 'react';
import { BookOpen, Sparkles, Sliders, RefreshCw, Compass, Layers } from 'lucide-react';

interface MatrixTransformLabProps {
  onOpenChapter?: (key: string) => void;
}

export const MatrixTransformLab: React.FC<MatrixTransformLabProps> = ({ onOpenChapter }) => {
  // 2x2 Matrix entries: [[a, b], [c, d]]
  const [a, setA] = useState<number>(1.5);
  const [b, setB] = useState<number>(0.5);
  const [c, setC] = useState<number>(0.0);
  const [d, setD] = useState<number>(1.2);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Determinant: det(A) = ad - bc
  const det = a * d - b * c;

  // Characteristic equation for 2x2 matrix:
  // λ^2 - trace(A)*λ + det(A) = 0
  const trace = a + d;
  const disc = trace * trace - 4 * det;

  let eigenVal1: number | null = null;
  let eigenVal2: number | null = null;
  let hasRealEigenvalues = false;

  if (disc >= 0) {
    hasRealEigenvalues = true;
    eigenVal1 = (trace + Math.sqrt(disc)) / 2;
    eigenVal2 = (trace - Math.sqrt(disc)) / 2;
  }

  // Presets
  const applyPreset = (presetName: string) => {
    switch (presetName) {
      case 'identity':
        setA(1); setB(0); setC(0); setD(1);
        break;
      case 'rotate45': {
        const rad = Math.PI / 4;
        setA(parseFloat(Math.cos(rad).toFixed(2)));
        setB(parseFloat((-Math.sin(rad)).toFixed(2)));
        setC(parseFloat(Math.sin(rad).toFixed(2)));
        setD(parseFloat(Math.cos(rad).toFixed(2)));
        break;
      }
      case 'shearX':
        setA(1); setB(1.2); setC(0); setD(1);
        break;
      case 'scaleUp':
        setA(1.8); setB(0); setC(0); setD(1.8);
        break;
      case 'collapse':
        // Singular matrix det = 0
        setA(1); setB(2); setC(0.5); setD(1);
        break;
      case 'reflect':
        setA(-1); setB(0); setC(0); setD(1);
        break;
    }
  };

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
    const unitPx = 50; // pixels per coordinate unit

    ctx.clearRect(0, 0, width, height);

    // Transform coordinate helpers
    const toCanvas = (x: number, y: number) => ({
      cx: centerX + x * unitPx,
      cy: centerY - y * unitPx
    });

    // Draw background grid lines (Original space)
    ctx.strokeStyle = 'rgba(0,0,0,0.05)';
    ctx.lineWidth = 1;
    for (let i = -6; i <= 6; i++) {
      const p1 = toCanvas(i, -6);
      const p2 = toCanvas(i, 6);
      ctx.beginPath();
      ctx.moveTo(p1.cx, p1.cy);
      ctx.lineTo(p2.cx, p2.cy);
      ctx.stroke();

      const h1 = toCanvas(-6, i);
      const h2 = toCanvas(6, i);
      ctx.beginPath();
      ctx.moveTo(h1.cx, h1.cy);
      ctx.lineTo(h2.cx, h2.cy);
      ctx.stroke();
    }

    // Draw Transformed Grid Lines
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.15)';
    ctx.lineWidth = 1;
    for (let u = -3; u <= 3; u++) {
      // Line from v = -3 to 3 with constant u
      const t1 = { x: a * u + b * -3, y: c * u + d * -3 };
      const t2 = { x: a * u + b * 3, y: c * u + d * 3 };
      const cp1 = toCanvas(t1.x, t1.y);
      const cp2 = toCanvas(t2.x, t2.y);
      ctx.beginPath();
      ctx.moveTo(cp1.cx, cp1.cy);
      ctx.lineTo(cp2.cx, cp2.cy);
      ctx.stroke();

      // Horizontal transformed line
      const h1 = { x: a * -3 + b * u, y: c * -3 + d * u };
      const h2 = { x: a * 3 + b * u, y: c * 3 + d * u };
      const ch1 = toCanvas(h1.x, h1.y);
      const ch2 = toCanvas(h2.x, h2.y);
      ctx.beginPath();
      ctx.moveTo(ch1.cx, ch1.cy);
      ctx.lineTo(ch2.cx, ch2.cy);
      ctx.stroke();
    }

    // Draw Main Axes
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(width, centerY);
    ctx.moveTo(centerX, 0);
    ctx.lineTo(centerX, height);
    ctx.stroke();

    // Draw Original Unit Square: (0,0) -> (1,0) -> (1,1) -> (0,1)
    ctx.strokeStyle = 'rgba(156, 163, 175, 0.8)';
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1.5;
    const orig0 = toCanvas(0, 0);
    const orig1 = toCanvas(1, 0);
    const orig2 = toCanvas(1, 1);
    const orig3 = toCanvas(0, 1);
    ctx.beginPath();
    ctx.moveTo(orig0.cx, orig0.cy);
    ctx.lineTo(orig1.cx, orig1.cy);
    ctx.lineTo(orig2.cx, orig2.cy);
    ctx.lineTo(orig3.cx, orig3.cy);
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw Transformed Unit Parallelogram:
    // (0,0) -> (a, c) -> (a+b, c+d) -> (b, d)
    const tP0 = toCanvas(0, 0);
    const tP1 = toCanvas(a, c);
    const tP2 = toCanvas(a + b, c + d);
    const tP3 = toCanvas(b, d);

    ctx.fillStyle = det >= 0 ? 'rgba(79, 70, 229, 0.18)' : 'rgba(239, 68, 68, 0.18)';
    ctx.strokeStyle = det >= 0 ? '#4F46E5' : '#DC2626';
    ctx.lineWidth = 2.5;

    ctx.beginPath();
    ctx.moveTo(tP0.cx, tP0.cy);
    ctx.lineTo(tP1.cx, tP1.cy);
    ctx.lineTo(tP2.cx, tP2.cy);
    ctx.lineTo(tP3.cx, tP3.cy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Draw Basis Vector i-hat transformed: [a, c] (Red)
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(tP0.cx, tP0.cy);
    ctx.lineTo(tP1.cx, tP1.cy);
    ctx.stroke();

    // Draw Basis Vector j-hat transformed: [b, d] (Emerald)
    ctx.strokeStyle = '#10B981';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(tP0.cx, tP0.cy);
    ctx.lineTo(tP3.cx, tP3.cy);
    ctx.stroke();

    // Origin dot
    ctx.fillStyle = '#1E1B4B';
    ctx.beginPath();
    ctx.arc(centerX, centerY, 4, 0, Math.PI * 2);
    ctx.fill();
  }, [a, b, c, d, det]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[var(--line)]">
        <div>
          <span className="kicker" style={{ marginBottom: 2 }}>
            <span className="dot"></span>STEM Lab 02 · Linear Algebra & Matrix Transformations
          </span>
          <h3 className="text-xl font-bold text-stone-900">
            2D Matrix Transformations, Determinants & Eigenvector Studio
          </h3>
          <p className="text-xs text-stone-600 mt-1">
            Visualizing Class 9 & Class 11 Mathematics matrices. See how a $2 \times 2$ matrix warps 2D space: the determinant gives the exact area scaling factor, and eigenvectors reveal invariant directions used in AI Principal Component Analysis (PCA).
          </p>
        </div>

        <button
          onClick={() => onOpenChapter && onOpenChapter('g9-math-ch1')}
          className="btn btn-ghost btn-sm text-xs flex items-center gap-1.5 self-start md:self-auto cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
          <span>Review Matrices & Determinants →</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Interactive Matrix Elements (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="card p-5 space-y-4">
            <h4 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
              1. 2×2 Transformation Matrix A
            </h4>

            {/* Matrix Input Grid */}
            <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 space-y-3">
              <div className="flex items-center justify-center gap-3">
                <span className="text-4xl text-stone-400 font-light">[</span>
                <div className="grid grid-cols-2 gap-2 text-center">
                  <div>
                    <span className="text-[10px] text-stone-500 font-mono block">a (i-hat x)</span>
                    <input
                      type="number"
                      step="0.1"
                      value={a}
                      onChange={(e) => setA(parseFloat(e.target.value) || 0)}
                      className="w-16 p-2 text-center text-sm font-mono font-bold bg-white border border-stone-300 rounded-lg focus:border-indigo-600"
                    />
                  </div>

                  <div>
                    <span className="text-[10px] text-stone-500 font-mono block">b (j-hat x)</span>
                    <input
                      type="number"
                      step="0.1"
                      value={b}
                      onChange={(e) => setB(parseFloat(e.target.value) || 0)}
                      className="w-16 p-2 text-center text-sm font-mono font-bold bg-white border border-stone-300 rounded-lg focus:border-indigo-600"
                    />
                  </div>

                  <div>
                    <span className="text-[10px] text-stone-500 font-mono block">c (i-hat y)</span>
                    <input
                      type="number"
                      step="0.1"
                      value={c}
                      onChange={(e) => setC(parseFloat(e.target.value) || 0)}
                      className="w-16 p-2 text-center text-sm font-mono font-bold bg-white border border-stone-300 rounded-lg focus:border-indigo-600"
                    />
                  </div>

                  <div>
                    <span className="text-[10px] text-stone-500 font-mono block">d (j-hat y)</span>
                    <input
                      type="number"
                      step="0.1"
                      value={d}
                      onChange={(e) => setD(parseFloat(e.target.value) || 0)}
                      className="w-16 p-2 text-center text-sm font-mono font-bold bg-white border border-stone-300 rounded-lg focus:border-indigo-600"
                    />
                  </div>
                </div>
                <span className="text-4xl text-stone-400 font-light">]</span>
              </div>
            </div>

            {/* Presets */}
            <div className="pt-2 border-t border-stone-100 space-y-2">
              <span className="text-xs font-bold text-stone-700 block">
                Standard Geometric Transformation Presets:
              </span>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => applyPreset('identity')}
                  className="p-1.5 text-xs font-bold rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-stone-700"
                >
                  Identity
                </button>
                <button
                  onClick={() => applyPreset('rotate45')}
                  className="p-1.5 text-xs font-bold rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-stone-700"
                >
                  Rotate 45°
                </button>
                <button
                  onClick={() => applyPreset('shearX')}
                  className="p-1.5 text-xs font-bold rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-stone-700"
                >
                  Shear (X)
                </button>
                <button
                  onClick={() => applyPreset('scaleUp')}
                  className="p-1.5 text-xs font-bold rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-stone-700"
                >
                  Scale 1.8×
                </button>
                <button
                  onClick={() => applyPreset('reflect')}
                  className="p-1.5 text-xs font-bold rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-stone-700"
                >
                  Reflect X
                </button>
                <button
                  onClick={() => applyPreset('collapse')}
                  className="p-1.5 text-xs font-bold rounded-lg border border-rose-200 bg-rose-50 text-rose-800"
                  title="Singular matrix: det(A) = 0"
                >
                  Singular (det=0)
                </button>
              </div>
            </div>

            {/* Real-time Determinant & Eigenvalue Readout */}
            <div className="pt-2 border-t border-stone-100 space-y-2">
              <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 space-y-1.5 text-xs">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-stone-600">Determinant det(A) = ad - bc:</span>
                  <span className={`font-mono font-bold text-sm ${Math.abs(det) < 0.001 ? 'text-rose-600' : 'text-indigo-700'}`}>
                    {det.toFixed(2)}
                  </span>
                </div>
                <span className="text-[10px] text-stone-500 block">
                  {Math.abs(det) < 0.001
                    ? '⚠️ Area collapses to zero! Space squished into a 1D line.'
                    : det < 0
                    ? '🔄 Negative determinant: Space is inverted (mirror flipped).'
                    : `Parallelogram area is exactly ${det.toFixed(2)}× the original unit square.`}
                </span>

                <div className="pt-2 border-t border-stone-200 flex justify-between items-center">
                  <span className="font-semibold text-stone-600">Eigenvalues (λ₁, λ₂):</span>
                  <span className="font-mono font-bold text-stone-800">
                    {hasRealEigenvalues
                      ? `${eigenVal1?.toFixed(2)}, ${eigenVal2?.toFixed(2)}`
                      : 'Complex (Pure Rotation)'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: 2D Cartesian Canvas (7 cols) */}
        <div className="lg:col-span-7 card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-stone-900">
              2D Transformed Coordinate Grid
            </h4>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1 font-mono text-rose-600">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block"></span>
                T(î) = [{a}, {c}]
              </span>
              <span className="flex items-center gap-1 font-mono text-emerald-600">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
                T(ĵ) = [{b}, {d}]
              </span>
            </div>
          </div>

          <div className="bg-stone-50 rounded-2xl border border-stone-200 p-2 flex justify-center overflow-hidden">
            <canvas
              ref={canvasRef}
              width={420}
              height={340}
              className="max-w-full h-auto"
            />
          </div>

          <div className="p-3.5 rounded-xl bg-purple-50/80 border border-purple-200 text-xs space-y-1">
            <span className="font-bold text-purple-950 block">Why Matrices Are the Language of AI:</span>
            <p className="text-purple-900 leading-relaxed text-[11.5px]">
              In machine learning, every hidden layer is a matrix linear transformation followed by non-linear activation. High-dimensional vector spaces (such as 4096-dimensional token embeddings in LLaMA) are compressed and rotated using matrices whose eigenvectors capture the most significant semantic concepts.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
