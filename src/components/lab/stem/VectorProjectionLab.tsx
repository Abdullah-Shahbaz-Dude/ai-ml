"use client";
import React, { useState, useEffect, useRef } from 'react';
import { Compass, RotateCcw, Sliders, BookOpen, Sparkles, Activity, Layers } from 'lucide-react';

interface VectorProjectionLabProps {
  onOpenChapter?: (key: string) => void;
}

export const VectorProjectionLab: React.FC<VectorProjectionLabProps> = ({ onOpenChapter }) => {
  // Vector A coordinates
  const [ax, setAx] = useState<number>(4);
  const [ay, setAy] = useState<number>(3);

  // Vector B coordinates
  const [bx, setBx] = useState<number>(6);
  const [by, setBy] = useState<number>(1);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Vector algebra:
  // Magnitudes
  const magA = Math.sqrt(ax * ax + ay * ay);
  const magB = Math.sqrt(bx * bx + by * by);

  // Dot product: A . B = ax*bx + ay*by
  const dotProduct = ax * bx + ay * by;

  // Cosine Similarity: cos(theta) = (A . B) / (|A| * |B|)
  const cosTheta = (magA > 0 && magB > 0) ? Math.max(-1, Math.min(1, dotProduct / (magA * magB))) : 0;
  const angleDeg = (Math.acos(cosTheta) * 180) / Math.PI;

  // Scalar projection of A onto B: comp_B(A) = (A . B) / |B|
  const scalarProjAonB = magB > 0 ? dotProduct / magB : 0;

  // Vector projection of A onto B: proj_B(A) = ((A . B) / |B|^2) * B
  const scaleFactor = magB > 0 ? dotProduct / (magB * magB) : 0;
  const projX = scaleFactor * bx;
  const projY = scaleFactor * by;

  // Draw coordinate plane and vectors
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    // Dark grid background
    ctx.fillStyle = '#0a0f1d';
    ctx.fillRect(0, 0, width, height);

    // Center Origin
    const originX = width / 2 - 40;
    const originY = height / 2 + 50;
    const scale = 28; // pixels per unit

    // Draw Grid Lines
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    for (let x = -10; x <= 10; x++) {
      ctx.beginPath();
      ctx.moveTo(originX + x * scale, 15);
      ctx.lineTo(originX + x * scale, height - 15);
      ctx.stroke();
    }
    for (let y = -8; y <= 8; y++) {
      ctx.beginPath();
      ctx.moveTo(15, originY - y * scale);
      ctx.lineTo(width - 15, originY - y * scale);
      ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(15, originY);
    ctx.lineTo(width - 15, originY);
    ctx.moveTo(originX, 15);
    ctx.lineTo(originX, height - 15);
    ctx.stroke();

    // Helper arrow drawer
    const drawArrow = (fromX: number, fromY: number, toX: number, toY: number, color: string, width: number = 3) => {
      const headlen = 10;
      const dx = toX - fromX;
      const dy = toY - fromY;
      const angle = Math.atan2(dy, dx);

      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = width;

      ctx.beginPath();
      ctx.moveTo(fromX, fromY);
      ctx.lineTo(toX, toY);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(toX, toY);
      ctx.lineTo(toX - headlen * Math.cos(angle - Math.PI / 6), toY - headlen * Math.sin(angle - Math.PI / 6));
      ctx.lineTo(toX - headlen * Math.cos(angle + Math.PI / 6), toY - headlen * Math.sin(angle + Math.PI / 6));
      ctx.closePath();
      ctx.fill();
    };

    // Screen coordinates
    const screenAx = originX + ax * scale;
    const screenAy = originY - ay * scale;

    const screenBx = originX + bx * scale;
    const screenBy = originY - by * scale;

    const screenProjX = originX + projX * scale;
    const screenProjY = originY - projY * scale;

    // Draw Projection Perpendicular Drop Line (from A to proj(A))
    ctx.strokeStyle = '#94a3b8';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(screenAx, screenAy);
    ctx.lineTo(screenProjX, screenProjY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw Vector Projection (Shadow of A on B)
    drawArrow(originX, originY, screenProjX, screenProjY, '#38bdf8', 4);

    // Draw Vector B (Base / Reference Vector)
    drawArrow(originX, originY, screenBx, screenBy, '#ca8a04', 3);

    // Draw Vector A (Query / Test Vector)
    drawArrow(originX, originY, screenAx, screenAy, '#a855f7', 3);

    // Angle Arc between A and B
    ctx.strokeStyle = '#ec4899';
    ctx.lineWidth = 2;
    const angleA = Math.atan2(-ay, ax);
    const angleB = Math.atan2(-by, bx);
    ctx.beginPath();
    ctx.arc(originX, originY, 40, Math.min(angleA, angleB), Math.max(angleA, angleB));
    ctx.stroke();

    // Labels
    ctx.font = 'bold 12px Inter, sans-serif';

    // Label A
    ctx.fillStyle = '#d8b4fe';
    ctx.fillText(`Vector A (${ax}, ${ay})`, screenAx + 8, screenAy - 6);

    // Label B
    ctx.fillStyle = '#fde047';
    ctx.fillText(`Vector B (${bx}, ${by})`, screenBx + 8, screenBy + 15);

    // Label Projection
    ctx.fillStyle = '#7dd3fc';
    ctx.fillText(`proj_B(A) = ${scalarProjAonB.toFixed(2)}`, screenProjX + 6, screenProjY + 18);

    // Angle text
    ctx.fillStyle = '#f472b6';
    ctx.font = '11px monospace';
    ctx.fillText(`θ = ${angleDeg.toFixed(1)}°`, originX + 48, originY - 18);

  }, [ax, ay, bx, by, projX, projY, scalarProjAonB, angleDeg]);

  return (
    <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-5">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-md">
            <Compass className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xl font-bold text-stone-900 font-['Sora',sans-serif]">
                Vector Dot Products, Projections & Cosine Geometry
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                Mathematics • Class 11 Chapter 7 & Physics Ch 2
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Interact with vector components A · B = |A||B| cos(θ) and calculate the orthogonal shadow projection. 
              This is the exact mathematical foundation for <strong>Vector Semantic Search, Cosine Similarity in RAG databases, and Attention Scores</strong>!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onOpenChapter && (
            <button
              onClick={() => onOpenChapter('math-11-c07')}
              className="px-3 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer border border-purple-200"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Ch 7 Vectors</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Sandbox Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Canvas & Metric Strip */}
        <div className="lg:col-span-8 space-y-4">
          <div className="relative rounded-2xl overflow-hidden border border-stone-800 bg-[#0a0f1d] shadow-inner">
            <canvas
              ref={canvasRef}
              width={760}
              height={380}
              className="w-full h-auto block select-none"
            />
            {/* Quick Legend Overlay */}
            <div className="absolute top-3 left-3 bg-stone-900/90 backdrop-blur-md px-3 py-2 rounded-xl border border-stone-700 flex items-center gap-3 text-[11px] text-white">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span> Vector A
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span> Vector B
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-400"></span> Orthogonal Projection
              </span>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-purple-50 border border-purple-100 text-purple-950">
              <span className="text-[10px] uppercase font-bold text-purple-700 block">Dot Product A · B</span>
              <span className="text-base font-extrabold font-mono">{dotProduct}</span>
            </div>
            <div className="p-3 rounded-xl bg-pink-50 border border-pink-100 text-pink-950">
              <span className="text-[10px] uppercase font-bold text-pink-700 block">Angle θ</span>
              <span className="text-base font-extrabold font-mono">{angleDeg.toFixed(1)}°</span>
            </div>
            <div className="p-3 rounded-xl bg-cyan-50 border border-cyan-100 text-cyan-950">
              <span className="text-[10px] uppercase font-bold text-cyan-700 block">Cosine Similarity</span>
              <span className="text-base font-extrabold font-mono text-cyan-700">{cosTheta.toFixed(4)}</span>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-950">
              <span className="text-[10px] uppercase font-bold text-emerald-700 block">Shadow Projection</span>
              <span className="text-base font-extrabold font-mono">{scalarProjAonB.toFixed(2)} units</span>
            </div>
          </div>
        </div>

        {/* Right: Controls & AI Connection */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-4">
            <h4 className="font-bold text-xs uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-purple-600" />
              <span>Vector Components</span>
            </h4>

            {/* Vector A (Query) */}
            <div className="space-y-2 p-3 rounded-xl bg-white border border-stone-200">
              <span className="text-xs font-bold text-purple-700">Vector A Components</span>
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-stone-500">A_x:</span>
                  <span className="font-mono font-bold text-stone-800">{ax}</span>
                </div>
                <input
                  type="range"
                  min={-8}
                  max={8}
                  step={1}
                  value={ax}
                  onChange={(e) => setAx(Number(e.target.value))}
                  className="w-full accent-purple-600 cursor-pointer"
                />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-stone-500">A_y:</span>
                  <span className="font-mono font-bold text-stone-800">{ay}</span>
                </div>
                <input
                  type="range"
                  min={-8}
                  max={8}
                  step={1}
                  value={ay}
                  onChange={(e) => setAy(Number(e.target.value))}
                  className="w-full accent-purple-600 cursor-pointer"
                />
              </div>
            </div>

            {/* Vector B (Database Document) */}
            <div className="space-y-2 p-3 rounded-xl bg-white border border-stone-200">
              <span className="text-xs font-bold text-amber-600">Vector B Components</span>
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-stone-500">B_x:</span>
                  <span className="font-mono font-bold text-stone-800">{bx}</span>
                </div>
                <input
                  type="range"
                  min={-8}
                  max={8}
                  step={1}
                  value={bx}
                  onChange={(e) => setBx(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-stone-500">B_y:</span>
                  <span className="font-mono font-bold text-stone-800">{by}</span>
                </div>
                <input
                  type="range"
                  min={-8}
                  max={8}
                  step={1}
                  value={by}
                  onChange={(e) => setBy(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* AI Connection Box */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-950 to-stone-900 text-white space-y-2.5 shadow-sm">
            <div className="flex items-center gap-2 text-indigo-300 font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Vector Database RAG Bridge</span>
            </div>
            <h5 className="font-bold text-sm text-stone-100">
              Semantic Search in Pinecone, Milvus & Chroma
            </h5>
            <p className="text-xs text-stone-300 leading-relaxed">
              When you search in ChatGPT or an enterprise AI knowledge base, your prompt text is converted into an embedding vector A ∈ ℝ¹⁵³⁶. 
              The database ranks document chunks B_i using the exact normalized dot product formula:
              <code className="block p-1.5 bg-black/40 rounded mt-1.5 font-mono text-[10px] text-cyan-300">
                Similarity = (A · B) / (|A| · |B|) = cos(θ)
              </code>
              A value of 1.0 means identical semantic meaning (angle θ = 0°). When θ = 90° (dot product = 0), the concepts are completely independent!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
