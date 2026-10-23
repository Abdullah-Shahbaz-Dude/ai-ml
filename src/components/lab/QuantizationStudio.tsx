"use client";
import React, { useState } from 'react';
import { BookOpen, Sparkles, Sliders, Cpu, Binary, HardDrive, CheckCircle2 } from 'lucide-react';

interface QuantizationStudioProps {
  onOpenChapter?: (key: string) => void;
}

export const QuantizationStudio: React.FC<QuantizationStudioProps> = ({ onOpenChapter }) => {
  // Test weight values in FP32
  const [testWeight, setTestWeight] = useState<number>(1.842);
  const [precisionBits, setPrecisionBits] = useState<8 | 4>(8);

  // Model Parameter Size for VRAM calculator
  const [modelParamsBillions, setModelParamsBillions] = useState<number>(7); // 7B, 13B, 70B

  // Dynamic Scale & Zero-point calculation for [-3.0, 3.0] dynamic range
  const minVal = -3.0;
  const maxVal = 3.0;
  const maxInt = precisionBits === 8 ? 127 : 7;
  const minInt = precisionBits === 8 ? -128 : -8;

  // Scale S = (max - min) / (qmax - qmin)
  const scale = (maxVal - minVal) / (maxInt - minInt);

  // Quantization: q = round(x / S)
  const quantizedInt = Math.round(testWeight / scale);
  const clampedInt = Math.max(minInt, Math.min(maxInt, quantizedInt));

  // De-quantization: x_hat = q * S
  const reconstructedFloat = clampedInt * scale;
  const quantizationError = Math.abs(testWeight - reconstructedFloat);

  // VRAM Calculation: Params * bytes per param + 20% KV cache overhead
  const getVramGb = (bits: number) => {
    const bytesPerParam = bits / 8;
    const baseMemory = modelParamsBillions * bytesPerParam;
    const withOverhead = baseMemory * 1.2; // 20% runtime buffer & KV cache
    return withOverhead.toFixed(1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[var(--line)]">
        <div>
          <span className="kicker" style={{ marginBottom: 2 }}>
            <span className="dot"></span>Workstation 07 · Systems & Hardware Acceleration
          </span>
          <h3 className="text-xl font-bold text-stone-900">
            Model Quantization & GPU Memory Calculator
          </h3>
          <p className="text-xs text-stone-600 mt-1">
            Learn how cutting-edge AI runs on edge devices: 32-bit floating point weights are mapped into 8-bit or 4-bit integers using Class 9 Real Number Systems & Linear Scaling [q = round(x / S)], slashing VRAM consumption by 75%+.
          </p>
        </div>

        <button
          onClick={() => onOpenChapter && onOpenChapter('g9-math-ch1')}
          className="btn btn-ghost btn-sm text-xs flex items-center gap-1.5 self-start md:self-auto cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
          <span>Review Number Systems & Matrices →</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Interactive Quantization Simulator (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="card p-5 space-y-4">
            <h4 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
              1. Weight Float-to-Integer Quantizer
            </h4>

            {/* Precision Selector */}
            <div>
              <label className="text-xs font-semibold text-stone-700 block mb-1">
                Target Integer Precision:
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setPrecisionBits(8)}
                  className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                    precisionBits === 8
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-900 font-extrabold shadow-sm'
                      : 'border-stone-200 bg-white text-stone-600'
                  }`}
                >
                  INT8 (1 Byte per weight)
                </button>
                <button
                  onClick={() => setPrecisionBits(4)}
                  className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                    precisionBits === 4
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-900 font-extrabold shadow-sm'
                      : 'border-stone-200 bg-white text-stone-600'
                  }`}
                >
                  INT4 (0.5 Byte per weight)
                </button>
              </div>
            </div>

            {/* Test Weight Slider */}
            <div className="pt-2 border-t border-stone-100">
              <div className="flex justify-between items-center text-xs mb-1">
                <span className="font-bold text-stone-800">Original FP32 Weight ($x$):</span>
                <span className="font-mono font-bold text-indigo-700">{testWeight.toFixed(3)}</span>
              </div>
              <input
                type="range"
                min="-2.9"
                max="2.9"
                step="0.05"
                value={testWeight}
                onChange={(e) => setTestWeight(parseFloat(e.target.value))}
                className="w-full accent-indigo-600"
              />
              <div className="flex justify-between text-[10px] text-stone-400 font-mono">
                <span>-3.0</span>
                <span>0.0</span>
                <span>+3.0</span>
              </div>
            </div>

            {/* Math Formula Readout */}
            <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 text-xs space-y-2">
              <span className="font-bold text-stone-800 block">Linear Quantization Formula:</span>
              <div className="p-2 bg-white rounded border border-stone-200 font-mono text-[11px] text-indigo-900 font-bold space-y-1">
                <div>Scale S = ({maxVal} - {minVal}) / ({maxInt} - {minInt}) = {scale.toFixed(4)}</div>
                <div>Quantized q = round({testWeight.toFixed(3)} / {scale.toFixed(4)}) = <strong className="text-emerald-700">{clampedInt}</strong></div>
                <div>Reconstructed x̂ = {clampedInt} × {scale.toFixed(4)} = <strong className="text-indigo-600">{reconstructedFloat.toFixed(3)}</strong></div>
              </div>
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-stone-500">Quantization Loss (Error):</span>
                <span className="font-mono font-bold text-amber-700">{quantizationError.toFixed(4)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: GPU VRAM Memory Calculator (7 cols) */}
        <div className="lg:col-span-7 card p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-3">
            <div>
              <h4 className="text-base font-bold text-stone-900">
                LLM GPU VRAM Memory Footprint Calculator
              </h4>
              <p className="text-xs text-stone-500">
                Calculate required Video RAM based on parameter count and quantization format.
              </p>
            </div>
          </div>

          {/* Model Size Buttons */}
          <div>
            <label className="text-xs font-bold text-stone-800 block mb-2">
              Select Model Architecture Size:
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[7, 13, 70].map((size) => (
                <button
                  key={size}
                  onClick={() => setModelParamsBillions(size)}
                  className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                    modelParamsBillions === size
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-900 shadow-sm'
                      : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                  }`}
                >
                  {size} Billion Parameters
                </button>
              ))}
            </div>
          </div>

          {/* Precision Comparison Table */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            {/* FP32 */}
            <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 text-center space-y-1">
              <span className="font-bold text-stone-500 block">FP32 (Standard)</span>
              <span className="text-[10px] text-stone-400 block font-mono">4 Bytes / Param</span>
              <div className="text-xl font-bold font-mono text-stone-900 pt-1">
                {getVramGb(32)} GB
              </div>
              <span className="text-[10px] text-rose-600 font-semibold block">Requires Server Farm</span>
            </div>

            {/* FP16 */}
            <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 text-center space-y-1">
              <span className="font-bold text-stone-700 block">FP16 (Half)</span>
              <span className="text-[10px] text-stone-400 block font-mono">2 Bytes / Param</span>
              <div className="text-xl font-bold font-mono text-indigo-700 pt-1">
                {getVramGb(16)} GB
              </div>
              <span className="text-[10px] text-amber-700 font-semibold block">Nvidia A100 GPU</span>
            </div>

            {/* INT8 */}
            <div className="p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-200 text-center space-y-1">
              <span className="font-bold text-indigo-950 block">INT8 (Quantized)</span>
              <span className="text-[10px] text-indigo-600 block font-mono">1 Byte / Param</span>
              <div className="text-xl font-bold font-mono text-indigo-700 pt-1">
                {getVramGb(8)} GB
              </div>
              <span className="text-[10px] text-indigo-700 font-semibold block">Desktop GPU (RTX 3060)</span>
            </div>

            {/* INT4 */}
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-center space-y-1">
              <span className="font-bold text-emerald-950 block">INT4 (Ultra)</span>
              <span className="text-[10px] text-emerald-700 block font-mono">0.5 Byte / Param</span>
              <div className="text-xl font-bold font-mono text-emerald-800 pt-1">
                {getVramGb(4)} GB
              </div>
              <span className="text-[10px] text-emerald-700 font-semibold block">Runs on Laptop RAM!</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 text-xs space-y-1">
            <span className="font-bold text-stone-900 block mb-0.5">Why INT4 Quantization Changed the World:</span>
            <p className="text-stone-600 leading-relaxed text-[11.5px]">
              A 7-billion parameter model in FP32 takes <strong>~33.6 GB of memory</strong>, making it impossible to run on consumer hardware. Quantizing to 4-bit shrinks it down to <strong>~4.2 GB</strong> with less than 1% degradation in perplexity, enabling real-time local intelligence on mobile phones and edge microcontrollers!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
