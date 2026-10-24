"use client";
import React, { useState, useEffect, useRef } from "react";
import { Compass, RotateCcw, Sliders, Sparkles, Activity } from "lucide-react";

interface ArgandPlaneLabProps {
  onOpenChapter?: (key: string) => void;
}

export const ArgandPlaneLab: React.FC<ArgandPlaneLabProps> = ({ onOpenChapter }) => {
  // Complex number coordinates: z = a + ib
  const [a, setA] = useState<number>(3);
  const [b, setB] = useState<number>(4);
  const [showConjugate, setShowConjugate] = useState<boolean>(true);
  const [showPolar, setShowPolar] = useState<boolean>(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Modulus: |z| = sqrt(a^2 + b^2)
  const modulus = Math.sqrt(a * a + b * b);
  // Argument: theta = atan2(b, a)
  const thetaRad = Math.atan2(b, a);
  const thetaDeg = (thetaRad * 180) / Math.PI;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const originX = width / 2;
    const originY = height / 2;
    const scale = 36; // pixels per unit

    ctx.clearRect(0, 0, width, height);

    // Background grid
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;

    for (let x = originX % scale; x < width; x += scale) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = originY % scale; y < height; y += scale) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 2;

    // Real Axis (X)
    ctx.beginPath();
    ctx.moveTo(0, originY);
    ctx.lineTo(width, originY);
    ctx.stroke();

    // Imaginary Axis (Y)
    ctx.beginPath();
    ctx.moveTo(originX, 0);
    ctx.lineTo(originX, height);
    ctx.stroke();

    // Axis Labels
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 12px sans-serif";
    ctx.fillText("Real Axis (Re)", width - 95, originY - 10);
    ctx.fillText("Imaginary Axis (Im)", originX + 10, 20);

    // Coordinate conversion
    const toCanvasX = (val: number) => originX + val * scale;
    const toCanvasY = (val: number) => originY - val * scale;

    const zX = toCanvasX(a);
    const zY = toCanvasY(b);

    // Draw polar circle if enabled
    if (showPolar && modulus > 0) {
      ctx.strokeStyle = "#94a3b8";
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(originX, originY, modulus * scale, 0, 2 * Math.PI);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw angle arc
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(originX, originY, 30, 0, -thetaRad, thetaRad < 0);
      ctx.stroke();
    }

    // Draw projection dashed lines
    ctx.strokeStyle = "#cbd5e1";
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(zX, originY);
    ctx.lineTo(zX, zY);
    ctx.lineTo(originX, zY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Vector to z
    ctx.strokeStyle = "#00D2B4";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.lineTo(zX, zY);
    ctx.stroke();

    // z point
    ctx.fillStyle = "#0F172A";
    ctx.beginPath();
    ctx.arc(zX, zY, 6, 0, 2 * Math.PI);
    ctx.fill();

    ctx.fillStyle = "#0F172A";
    ctx.font = "bold 13px monospace";
    ctx.fillText(
      `z = (${a >= 0 ? a : a}, ${b >= 0 ? "+" + b : b}i)`,
      zX + 10,
      zY - 10
    );

    // Conjugate: z_bar = a - bi
    if (showConjugate) {
      const czX = toCanvasX(a);
      const czY = toCanvasY(-b);

      ctx.strokeStyle = "#a855f7";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(originX, originY);
      ctx.lineTo(czX, czY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = "#a855f7";
      ctx.beginPath();
      ctx.arc(czX, czY, 5, 0, 2 * Math.PI);
      ctx.fill();

      ctx.fillText(
        `z̄ = (${a}, ${-b >= 0 ? "+" + -b : -b}i)`,
        czX + 10,
        czY + 18
      );
    }
  }, [a, b, showConjugate, showPolar, modulus, thetaRad]);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-xs font-mono font-bold text-teal-800 mb-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#00D2B4]" />
            <span>INTERACTIVE ARGAND PLANE</span>
          </div>
          <h3 className="text-xl font-bold text-[#0F172A]">
            Argand Diagram & Modulus Visualizer
          </h3>
          <p className="text-sm text-slate-500">
            Manipulate real and imaginary parts to inspect modulus \(|z|\), conjugate \(\bar&#123;z&#125;\), and polar angle \(\theta\).
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setA(3);
            setB(4);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
          <span>Reset</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Canvas Display */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="w-full rounded-2xl border border-slate-200 overflow-hidden bg-slate-50/50 flex items-center justify-center p-2">
            <canvas
              ref={canvasRef}
              width={520}
              height={400}
              className="max-w-full h-auto bg-white rounded-xl shadow-2xs"
            />
          </div>
        </div>

        {/* Controls & Metrics */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 space-y-4">
            <div className="flex items-center justify-between text-xs font-mono font-bold uppercase text-slate-500">
              <span className="flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-slate-600" />
                <span>Components</span>
              </span>
            </div>

            {/* Slider a (Real Part) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-slate-700">Real Part (a):</span>
                <span className="font-mono font-bold text-[#0F172A]">{a}</span>
              </div>
              <input
                type="range"
                min={-6}
                max={6}
                step={0.5}
                value={a}
                onChange={(e) => setA(parseFloat(e.target.value))}
                className="w-full accent-[#00D2B4]"
              />
            </div>

            {/* Slider b (Imaginary Part) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-slate-700">Imaginary Part (b):</span>
                <span className="font-mono font-bold text-[#0F172A]">{b}i</span>
              </div>
              <input
                type="range"
                min={-6}
                max={6}
                step={0.5}
                value={b}
                onChange={(e) => setB(parseFloat(e.target.value))}
                className="w-full accent-[#00D2B4]"
              />
            </div>

            {/* Toggles */}
            <div className="pt-2 border-t border-slate-200/80 flex flex-wrap gap-4 text-xs font-semibold text-slate-700">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showConjugate}
                  onChange={(e) => setShowConjugate(e.target.checked)}
                  className="rounded text-purple-600 accent-purple-600"
                />
                <span>Show Conjugate \(\bar&#123;z&#125;\)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showPolar}
                  onChange={(e) => setShowPolar(e.target.checked)}
                  className="rounded text-teal-600 accent-[#00D2B4]"
                />
                <span>Show Polar Circle & Angle</span>
              </label>
            </div>
          </div>

          {/* Mathematical Metrics Card */}
          <div className="rounded-xl border border-slate-100 bg-white p-4 space-y-2.5 shadow-2xs font-mono text-xs">
            <div className="text-[11px] uppercase tracking-wider font-bold text-slate-400">
              Calculated Metrics
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-600">Standard Form:</span>
              <span className="font-bold text-[#0F172A]">
                {a} {b >= 0 ? `+ ${b}i` : `- ${Math.abs(b)}i`}
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-600">Modulus |z|:</span>
              <span className="font-bold text-[#00A890]">
                {modulus.toFixed(2)} (\(\sqrt&#123;{a * a + b * b}&#125;\))
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-600">Conjugate z̄:</span>
              <span className="font-bold text-purple-700">
                {a} {-b >= 0 ? `+ ${-b}i` : `- ${Math.abs(b)}i`}
              </span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-600">Argument θ:</span>
              <span className="font-bold text-amber-700">
                {thetaDeg.toFixed(1)}° ({thetaRad.toFixed(2)} rad)
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
