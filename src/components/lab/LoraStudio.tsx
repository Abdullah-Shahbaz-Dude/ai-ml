"use client";
import React, { useState } from 'react';
import { 
  Sparkles, 
  RotateCcw, 
  Sliders, 
  Layers, 
  Binary, 
  Cpu, 
  CheckCircle2,
  BookOpen
} from 'lucide-react';

interface LoraStudioProps {
  onOpenChapter?: (chapterKey: string) => void;
}

export const LoraStudio: React.FC<LoraStudioProps> = ({ onOpenChapter }) => {
  const [rankR, setRankR] = useState<number>(8); // Rank r (4, 8, 16, 32)
  const [modelDim, setModelDim] = useState<number>(4096); // Base model d_model (e.g. Llama 8B)
  const [alphaScale, setAlphaScale] = useState<number>(16); // LoRA alpha
  const [targetModulesCount, setTargetModulesCount] = useState<number>(4); // q_proj, k_proj, v_proj, o_proj

  // Total base parameters for one attention projection: d * d
  const baseParamsPerMatrix = modelDim * modelDim; // 4096 * 4096 = 16,777,216 params
  // LoRA parameters for one projection: d * r (matrix B) + r * d (matrix A) = 2 * d * r
  const loraParamsPerMatrix = 2 * modelDim * rankR; // 2 * 4096 * 8 = 65,536 params

  const totalBaseParams = baseParamsPerMatrix * targetModulesCount * 32; // 32 layers
  const totalLoraParams = loraParamsPerMatrix * targetModulesCount * 32;

  const reductionRatio = ((1 - totalLoraParams / totalBaseParams) * 100).toFixed(2);
  const scalingFactor = (alphaScale / rankR).toFixed(2);

  // VRAM estimation for training:
  // Base model FP16: ~16 GB
  // Full fine-tune gradients + optimizer (AdamW): ~64 GB VRAM (Requires 8x A100 GPUs)
  // LoRA fine-tune (Frozen base in 4-bit QLoRA + float16 adapters): ~6 GB VRAM (Runs on RTX 4090 / 3060!)
  const fullFineTuneVramGb = 64;
  const loraVramGb = (6.0 + (rankR / 16) * 1.5).toFixed(1);

  return (
    <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-5">
        <div className="flex items-start gap-3.5">
          <div className="p-3 rounded-2xl bg-purple-50 text-purple-700 border border-purple-100 shadow-xs">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xl font-bold text-stone-900 font-['Sora',sans-serif]">
                LoRA: Low-Rank Adaptation & Parameter-Efficient Fine-Tuning
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-800 border border-purple-200">
                AI / ML • Parameter-Efficient Fine-Tuning (PEFT)
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Explore the intrinsic rank hypothesis: <strong>W + ΔW = W₀ + (α/r) · (B · A)</strong>. 
              Discover how freezing 99.8% of base weights and training tiny rank-r adapter matrices enables 
              <strong>fine-tuning 70B parameter models on single consumer GPUs</strong>!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => { setRankR(8); setModelDim(4096); setAlphaScale(16); }}
            className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors cursor-pointer"
            title="Reset to Llama Standard"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          {onOpenChapter && (
            <button
              onClick={() => onOpenChapter('math-11-c01')}
              className="px-3 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-800 text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer border border-purple-200"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Matrix Rank Textbook</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Sandbox Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Matrix Decomposition Visualizer */}
        <div className="lg:col-span-8 space-y-4">
          <div className="p-6 rounded-2xl bg-[#090d18] text-white border border-stone-800 space-y-6 shadow-inner">
            <div className="flex items-center justify-between text-xs">
              <span className="text-stone-300 font-bold uppercase tracking-wider text-[11px]">
                Low-Rank Factorization: ΔW = B({modelDim}×{rankR}) · A({rankR}×{modelDim})
              </span>
              <span className="font-mono text-purple-400">
                Scaling Factor α/r = {scalingFactor}
              </span>
            </div>

            {/* Matrix Architecture Diagram */}
            <div className="flex flex-col sm:flex-row items-center justify-around gap-4 py-4 my-auto">
              {/* Frozen Base Weight Matrix W_0 */}
              <div className="flex flex-col items-center gap-2">
                <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-stone-900 border-2 border-stone-700 flex flex-col items-center justify-center p-2 text-center shadow-lg relative">
                  <span className="absolute top-1.5 left-2 text-[9px] uppercase font-mono font-bold text-stone-500">
                    FROZEN
                  </span>
                  <span className="font-bold text-sm sm:text-base font-mono text-stone-200">W₀</span>
                  <span className="text-[10px] text-stone-400 font-mono mt-1">
                    {modelDim} × {modelDim}
                  </span>
                  <span className="text-[9px] text-stone-500 font-mono">
                    16.7M params
                  </span>
                </div>
                <span className="text-xs font-bold text-stone-400">Base Weight</span>
              </div>

              {/* Plus Symbol */}
              <div className="text-2xl font-black text-stone-500 font-mono">+</div>

              {/* LoRA Decomposition Matrices (B x A) */}
              <div className="flex items-center gap-2 p-3 rounded-2xl bg-purple-950/40 border border-purple-500/30">
                {/* Matrix B (Down-projection) */}
                <div className="flex flex-col items-center gap-1.5">
                  <div className="w-10 sm:w-12 h-28 sm:h-32 rounded-xl bg-purple-600/30 border-2 border-purple-400 flex flex-col items-center justify-center p-1 text-center shadow-md">
                    <span className="font-bold text-xs font-mono text-purple-200">B</span>
                    <span className="text-[9px] font-mono text-purple-300 mt-1">
                      {modelDim}×{rankR}
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-purple-300">Matrix B</span>
                </div>

                <span className="text-stone-400 font-bold font-mono text-sm">×</span>

                {/* Matrix A (Up-projection) */}
                <div className="flex flex-col items-center gap-1.5">
                  <div className="w-28 sm:w-32 h-10 sm:h-12 rounded-xl bg-indigo-600/30 border-2 border-indigo-400 flex flex-col items-center justify-center p-1 text-center shadow-md">
                    <span className="font-bold text-xs font-mono text-indigo-200">A</span>
                    <span className="text-[9px] font-mono text-indigo-300">
                      {rankR}×{modelDim}
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-indigo-300">Matrix A</span>
                </div>
              </div>
            </div>

            {/* VRAM Savings Comparison Bar */}
            <div className="space-y-2 pt-2 border-t border-stone-800">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-rose-400">Full Fine-Tune: {fullFineTuneVramGb} GB VRAM (Multi-GPU Server)</span>
                <span className="text-emerald-400">LoRA (QLoRA): ~{loraVramGb} GB VRAM (Local Single GPU)</span>
              </div>
              <div className="w-full h-3 bg-stone-900 rounded-full overflow-hidden p-0.5 border border-stone-800 flex">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-150"
                  style={{ width: `${(parseFloat(loraVramGb) / fullFineTuneVramGb) * 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-purple-50 border border-purple-100 text-purple-950">
              <span className="text-[10px] uppercase font-bold text-purple-700 block">LoRA Rank (r)</span>
              <span className="text-base font-extrabold font-mono">r = {rankR}</span>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-950">
              <span className="text-[10px] uppercase font-bold text-emerald-700 block">Parameter Savings</span>
              <span className="text-base font-extrabold font-mono">{reductionRatio}% less</span>
            </div>
            <div className="p-3 rounded-xl bg-cyan-50 border border-cyan-100 text-cyan-950">
              <span className="text-[10px] uppercase font-bold text-cyan-700 block">Trainable Params</span>
              <span className="text-base font-extrabold font-mono">{(totalLoraParams / 1e6).toFixed(1)} M params</span>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-100 text-amber-950">
              <span className="text-[10px] uppercase font-bold text-amber-700 block">Est. Training VRAM</span>
              <span className="text-base font-extrabold font-mono">{loraVramGb} GB</span>
            </div>
          </div>
        </div>

        {/* Right: Controls & AI Connection */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-3.5">
            <h4 className="font-bold text-xs uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-purple-600" />
              <span>LoRA Hyperparameters</span>
            </h4>

            {/* Rank r Slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-stone-600 font-medium">Adapter Rank (r):</span>
                <span className="font-mono font-bold text-stone-900">{rankR}</span>
              </div>
              <input
                type="range"
                min={2}
                max={32}
                step={2}
                value={rankR}
                onChange={(e) => setRankR(Number(e.target.value))}
                className="w-full accent-purple-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-stone-400 font-mono">
                <span>r=2 (Ultra lightweight)</span>
                <span>r=32 (High capacity)</span>
              </div>
            </div>

            {/* Alpha Scaling */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-stone-600 font-medium">LoRA Alpha (α):</span>
                <span className="font-mono font-bold text-stone-900">{alphaScale}</span>
              </div>
              <input
                type="range"
                min={8}
                max={64}
                step={8}
                value={alphaScale}
                onChange={(e) => setAlphaScale(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>

            {/* Base Model Dim */}
            <div className="space-y-1">
              <span className="text-xs text-stone-600 font-medium">Base Architecture Target:</span>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { label: 'Llama 8B (4096)', dim: 4096 },
                  { label: 'Llama 70B (8192)', dim: 8192 }
                ].map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => setModelDim(item.dim)}
                    className={`p-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                      modelDim === item.dim
                        ? 'bg-purple-600 text-white shadow-xs'
                        : 'bg-white text-stone-700 border border-stone-200'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* AI Connection Box */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-950 to-stone-900 text-white space-y-2.5 shadow-sm">
            <div className="flex items-center gap-2 text-purple-300 font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Linear Algebra in Production AI</span>
            </div>
            <h5 className="font-bold text-sm text-stone-100">
              The Intrinsic Rank of Neural Updates
            </h5>
            <p className="text-xs text-stone-300 leading-relaxed">
              Why does LoRA work? Research shows that when adapting an LLM to a specific task (such as medical diagnosis or coding Urdu explanations), 
              the gradient updates ΔW reside in a <strong>very low-dimensional subspace (intrinsic rank r &le; 8)</strong>. 
              By factoring ΔW into two low-rank matrices B · A, we retain 100% of the fine-tuning quality with <strong>0.1% of the VRAM footprint</strong>!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
