"use client";
import React, { useState, useMemo } from 'react';
import { 
  Binary, 
  RotateCcw, 
  Cpu, 
  Sliders, 
  Zap, 
  Database,
  Layers,
  ArrowRight
} from 'lucide-react';

interface LoRAAdapterLabProps {
  onOpenChapter?: (key: string) => void;
}

export const LoRAAdapterLab: React.FC<LoRAAdapterLabProps> = ({ onOpenChapter }) => {
  // LoRA Hyperparameters
  const [rank, setRank] = useState<number>(8); // r in {1, 2, 4, 8, 16, 32, 64}
  const [loraAlpha, setLoraAlpha] = useState<number>(16); // alpha scaling factor
  const [hiddenDim, setHiddenDim] = useState<number>(4096); // Llama 3 8B dimension (d_model)
  const [targetModulesCount, setTargetModulesCount] = useState<number>(4); // q_proj, k_proj, v_proj, o_proj per layer (32 layers = 128 matrices)

  const numLayers = 32;
  const totalMatrices = numLayers * targetModulesCount;

  // Base parameters per matrix = d * d = 4096 * 4096 = 16,777,216
  const baseParamsPerMatrix = hiddenDim * hiddenDim;
  const totalBaseParams = totalMatrices * baseParamsPerMatrix;

  // LoRA parameters per matrix = (d * r) + (r * d) = 2 * d * r
  const loraParamsPerMatrix = 2 * hiddenDim * rank;
  const totalLoraParams = totalMatrices * loraParamsPerMatrix;

  // Parameter compression ratio
  const parameterReduction = useMemo(() => {
    return ((1 - totalLoraParams / totalBaseParams) * 100).toFixed(2);
  }, [totalLoraParams, totalBaseParams]);

  // VRAM Memory Footprint during backprop (in Gigabytes)
  // Full fine-tuning: weights (FP16: 2B) + gradients (2B) + optimizer states Adam (8B) + activations ~ 16 GB per 1B params
  const fullFinetuneVram = (totalBaseParams * 16) / (1024 * 1024 * 1024);
  // LoRA fine-tuning: base weights frozen in 4-bit (0.5B) + LoRA Adam (16B of small adapter)
  const loraFinetuneVram = ((totalBaseParams * 0.5) + (totalLoraParams * 16)) / (1024 * 1024 * 1024);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-6 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-indigo-500/10 text-indigo-700 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
                <Binary className="w-4 h-4" />
                Modern AI Systems: Parameter-Efficient Fine-Tuning (PEFT)
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-mono font-bold">
                Frontier 2026
              </span>
            </div>
            <h3 className="text-xl font-extrabold text-stone-900 mt-2">
              LoRA (Low-Rank Adaptation) Matrix Factorization Studio
            </h3>
            <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Explore how Low-Rank Adaptation factorizes massive weight updates ΔW into two tiny matrices B × A, 
              freezing 99.8% of the base LLM while training specialized domain adapters on consumer laptops!
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setRank(8);
                setLoraAlpha(16);
                setHiddenDim(4096);
                setTargetModulesCount(4);
              }}
              className="p-2.5 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50 transition-colors cursor-pointer"
              title="Reset parameters"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Quick Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="p-3 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-950">
            <span className="text-[10px] uppercase font-bold text-indigo-700 block">Trainable Params Reduction</span>
            <span className="text-lg font-black font-mono text-indigo-600">-{parameterReduction}%</span>
            <span className="text-[10px] text-indigo-600 block mt-0.5">Trains only {(100 - Number(parameterReduction)).toFixed(2)}% of weights</span>
          </div>
          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-950">
            <span className="text-[10px] uppercase font-bold text-emerald-700 block">LoRA Adapter Weights</span>
            <span className="text-lg font-black font-mono">{(totalLoraParams / 1e6).toFixed(1)} M Params</span>
            <span className="text-[10px] text-emerald-600 block mt-0.5">Rank r = {rank} factorization</span>
          </div>
          <div className="p-3 rounded-2xl bg-rose-50 border border-rose-100 text-rose-950">
            <span className="text-[10px] uppercase font-bold text-rose-700 block">Full Finetune VRAM</span>
            <span className="text-lg font-black font-mono">{fullFinetuneVram.toFixed(0)} GB</span>
            <span className="text-[10px] text-rose-600 block mt-0.5">Requires 4-8 × A100 GPUs</span>
          </div>
          <div className="p-3 rounded-2xl bg-cyan-50 border border-cyan-100 text-cyan-950">
            <span className="text-[10px] uppercase font-bold text-cyan-700 block">LoRA / QLoRA VRAM</span>
            <span className="text-lg font-black font-mono">{loraFinetuneVram.toFixed(1)} GB</span>
            <span className="text-[10px] text-cyan-600 block mt-0.5">Fits easily on RTX 4090 / Mac</span>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls Column */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-5">
          <h4 className="font-bold text-sm text-stone-900 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-indigo-600" />
            <span>LoRA Rank & Target Module Hyperparameters</span>
          </h4>

          {/* Rank Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-stone-700">Intrinsic Rank (r):</span>
              <span className="font-mono font-bold text-indigo-600">r = {rank}</span>
            </div>
            <input
              type="range"
              min={1}
              max={64}
              step={1}
              value={rank}
              onChange={(e) => setRank(Number(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-stone-400">
              <span>r=1 (Ultra-compact)</span>
              <span>r=8 (Standard default)</span>
              <span>r=64 (High capacity)</span>
            </div>
          </div>

          {/* LoRA Alpha Scaling */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-stone-700">Scaling Factor (α):</span>
              <span className="font-mono font-bold text-purple-600">α = {loraAlpha} (Scale: {(loraAlpha / rank).toFixed(2)}x)</span>
            </div>
            <input
              type="range"
              min={4}
              max={128}
              step={4}
              value={loraAlpha}
              onChange={(e) => setLoraAlpha(Number(e.target.value))}
              className="w-full accent-purple-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-stone-400">
              <span>4</span>
              <span>16 (2 × r)</span>
              <span>128</span>
            </div>
          </div>

          {/* Target Modules Selection */}
          <div className="space-y-2 pt-2 border-t border-stone-100">
            <span className="text-xs font-semibold text-stone-700 block">Attention Projections Adapted:</span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { count: 2, label: 'q_proj, v_proj only', sub: 'Minimal classic LoRA' },
                { count: 4, label: 'All Attention (q, k, v, o)', sub: 'Modern standard PEFT' },
                { count: 7, label: 'All Linear + MLP (gate, up, down)', sub: 'Full QLoRA benchmark' }
              ].map((m) => (
                <button
                  key={m.count}
                  onClick={() => setTargetModulesCount(m.count)}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    targetModulesCount === m.count
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-950 font-bold ring-2 ring-indigo-200'
                      : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                  }`}
                >
                  <span className="block text-[11px] font-bold">{m.label}</span>
                  <span className="text-[9px] text-stone-500 block mt-0.5">{m.sub}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Mathematical Identity Formula */}
          <div className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-200/80 text-xs text-indigo-950 leading-relaxed font-mono">
            <strong>Forward Pass Equation:</strong><br />
            h = W₀x + ΔWx = W₀x + (α / r) · B · (A · x)<br />
            <span className="text-[10px] text-indigo-700 font-sans block mt-1">
              W₀ is frozen. Matrix A initialized with Gaussian N(0, σ²); Matrix B initialized with zeros (so ΔW = 0 at step 0).
            </span>
          </div>
        </div>

        {/* Matrix Dimensions Visual Column */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-slate-950 text-white shadow-md flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-bold font-mono tracking-wider text-slate-200 uppercase">
                Weight Matrix Low-Rank Factorization Geometry
              </span>
            </div>
            <span className="text-[11px] px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-mono">
              W = W₀ + B · A
            </span>
          </div>

          {/* SVG Matrix Dimensional Diagram */}
          <div className="relative w-full aspect-[16/10] bg-[#070b16] rounded-2xl border border-slate-800 flex items-center justify-center p-3">
            <svg viewBox="0 0 420 220" className="w-full h-full overflow-visible">
              {/* Base Weight Matrix W_0 (4096 x 4096 square) */}
              <g>
                <rect x="25" y="30" width="100" height="100" rx="4" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
                <text x="75" y="75" fill="#94a3b8" fontSize="12" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                  W₀
                </text>
                <text x="75" y="92" fill="#64748b" fontSize="8" textAnchor="middle" fontFamily="monospace">
                  (FROZEN)
                </text>
                <text x="75" y="145" fill="#94a3b8" fontSize="8" textAnchor="middle" fontFamily="monospace">
                  {hiddenDim} × {hiddenDim}
                </text>
              </g>

              {/* Plus Sign */}
              <text x="145" y="85" fill="#ffffff" fontSize="20" fontWeight="bold" textAnchor="middle">
                +
              </text>

              {/* LoRA Matrix B (4096 x r) - Tall thin rectangle */}
              <g>
                <rect x="175" y="30" width={Math.max(12, rank * 0.6)} height="100" rx="3" fill="#6366f1" stroke="#a5b4fc" strokeWidth="1.5" />
                <text x={175 + Math.max(12, rank * 0.6) / 2} y="78" fill="#ffffff" fontSize="10" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                  B
                </text>
                <text x={175 + Math.max(12, rank * 0.6) / 2} y="145" fill="#a5b4fc" fontSize="8" textAnchor="middle" fontFamily="monospace">
                  {hiddenDim} × {rank}
                </text>
              </g>

              {/* Times Sign */}
              <text x={215 + Math.max(12, rank * 0.6)} y="85" fill="#ffffff" fontSize="16" fontWeight="bold" textAnchor="middle">
                ×
              </text>

              {/* LoRA Matrix A (r x 4096) - Flat wide rectangle */}
              <g>
                <rect x={240 + Math.max(12, rank * 0.6)} y={80 - Math.max(8, rank * 0.4)} width="100" height={Math.max(12, rank * 0.6)} rx="3" fill="#10b981" stroke="#6ee7b7" strokeWidth="1.5" />
                <text x={290 + Math.max(12, rank * 0.6)} y="82" fill="#ffffff" fontSize="10" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                  A
                </text>
                <text x={290 + Math.max(12, rank * 0.6)} y="145" fill="#6ee7b7" fontSize="8" textAnchor="middle" fontFamily="monospace">
                  {rank} × {hiddenDim}
                </text>
              </g>

              {/* Equals Arrow */}
              <text x="210" y="180" fill="#a855f7" fontSize="10" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                ΔW Rank = {rank} ≪ {hiddenDim}
              </text>
            </svg>
          </div>

          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-slate-300 leading-relaxed">
            <strong>Zero Inference Latency Overhead:</strong> Upon deploying to production, LoRA weights can be mathematically 
            fused back into the original weights: W_deployed = W₀ + (α/r)BA. No additional runtime inference cost is incurred!
          </div>
        </div>
      </div>

      {/* Modern AI Bridge */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950/40 to-slate-900 border border-indigo-900/40 text-white shadow-xl space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 text-indigo-300">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase font-bold text-indigo-400 tracking-wider block">
              ⚡ Modern AI & Machine Learning Bridge
            </span>
            <h4 className="text-base font-bold text-white">
              Why LoRA & QLoRA Revolutionized Open-Source AI in 2024-2026
            </h4>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed text-slate-300 pt-2">
          <div className="p-4 rounded-2xl bg-black/40 border border-slate-800 space-y-1.5">
            <span className="font-bold text-indigo-300 block text-sm">Low Intrinsic Rank Hypothesis</span>
            <p>
              Aghajanyan et al. proved that foundation LLMs undergo weight updates along an extremely 
              low-dimensional subspace. Adapting a 70B parameter model to medicine or coding requires only 
              a rank r=8 or r=16 projection rather than updating all 70 billion parameters.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-slate-800 space-y-1.5">
            <span className="font-bold text-indigo-300 block text-sm">Multi-Tenant Serving</span>
            <p>
              A single GPU can host 1 base model in memory and dynamically hot-swap 50 different 15 MB LoRA 
              adapter files (Legal, Medical, Math, Spanish) per incoming user token request in under 1 millisecond.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-slate-800 space-y-1.5">
            <span className="font-bold text-indigo-300 block text-sm">QLoRA 4-Bit NormalFloat</span>
            <p>
              Dettmers et al. introduced QLoRA, quantizing frozen base model weights into NF4 (4-bit NormalFloat) 
              with double quantization and paged optimizers, enabling a 65B model to be fine-tuned on a single 48 GB GPU.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
