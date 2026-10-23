"use client";
import React, { useState, useMemo } from 'react';
import { 
  Sparkles, 
  RotateCcw, 
  Cpu, 
  Sliders, 
  Network, 
  Layers, 
  CheckCircle2,
  Workflow
} from 'lucide-react';

interface MixtureOfExpertsLabProps {
  onOpenChapter?: (key: string) => void;
}

interface ExpertItem {
  id: number;
  name: string;
  specialty: string;
  loadWeight: number; // percentage
  color: string;
}

export const MixtureOfExpertsLab: React.FC<MixtureOfExpertsLabProps> = ({ onOpenChapter }) => {
  const [activeExpertsTopK, setActiveExpertsTopK] = useState<number>(2); // Top-1 or Top-2
  const [totalExpertsCount, setTotalExpertsCount] = useState<number>(8); // 8 experts (Mixtral style)
  const [selectedToken, setSelectedToken] = useState<string>('calculate_integral');
  const [routingTemperature, setRoutingTemperature] = useState<number>(1.0);

  const TOKENS_CATALOG = [
    { token: 'calculate_integral', label: 'Token: "integral"', category: 'Math', targetExpert: 0 },
    { token: 'def_binary_search', label: 'Token: "def binary_search"', category: 'Coding', targetExpert: 1 },
    { token: 'dna_transcription', label: 'Token: "mRNA"', category: 'Biology/Science', targetExpert: 2 },
    { token: 'shakespeare_sonnet', label: 'Token: "Shall I compare"', category: 'Creative/Literature', targetExpert: 3 }
  ];

  // Gating Router logits calculation
  const routerOutputs = useMemo(() => {
    // 8 experts
    const baseLogits = [
      selectedToken === 'calculate_integral' ? 4.2 : 0.8, // Expert 0: Math
      selectedToken === 'def_binary_search' ? 4.5 : 0.6,  // Expert 1: Coding
      selectedToken === 'dna_transcription' ? 4.1 : 0.9,  // Expert 2: Science
      selectedToken === 'shakespeare_sonnet' ? 4.3 : 0.5, // Expert 3: Literature
      1.1, // Expert 4: General reasoning
      0.9, // Expert 5: Grammar/Syntax
      1.3, // Expert 6: Logic
      0.7  // Expert 7: Fact Retrieval
    ];

    // Softmax with temperature
    const expLogits = baseLogits.map(l => Math.exp(l / routingTemperature));
    const sumExp = expLogits.reduce((a, b) => a + b, 0);
    const probs = expLogits.map(e => e / sumExp);

    // Identify Top-K
    const indexed = probs.map((p, idx) => ({ idx, p }));
    indexed.sort((a, b) => b.p - a.p);
    const topKIndices = indexed.slice(0, activeExpertsTopK).map(item => item.idx);

    return { probs, topKIndices };
  }, [selectedToken, routingTemperature, activeExpertsTopK]);

  // Parameter calculation (e.g. Mixtral 8x7B)
  // Shared base attention params = 13B
  // 8 Expert MLPs = 8 * 4.2B = 33.6B
  // Total model params = 46.7B
  // Active params per token = 13B + 2 * 4.2B = 21.4B
  const totalModelParams = 46.7; // Billion
  const activeParams = 13.0 + activeExpertsTopK * 4.2; // Billion

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-6 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-purple-500/10 text-purple-700 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                Modern AI Systems: Sparse Architectures
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-mono font-bold">
                DeepSeek-V3 / Mixtral
              </span>
            </div>
            <h3 className="text-xl font-extrabold text-stone-900 mt-2">
              Sparse Mixture of Experts (MoE) Token Routing Network
            </h3>
            <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Explore how frontier LLMs route individual tokens dynamically through a softmax gating router 
              to specialized feedforward experts. Achieve the capacity of a 47B model while paying the compute cost of only 21B!
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setActiveExpertsTopK(2);
                setSelectedToken('calculate_integral');
                setRoutingTemperature(1.0);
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
          <div className="p-3 rounded-2xl bg-purple-50 border border-purple-100 text-purple-950">
            <span className="text-[10px] uppercase font-bold text-purple-700 block">Total Model Knowledge</span>
            <span className="text-lg font-black font-mono">{totalModelParams.toFixed(1)}B Weights</span>
            <span className="text-[10px] text-purple-600 block mt-0.5">8 Distributed Expert MLPs</span>
          </div>
          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-950">
            <span className="text-[10px] uppercase font-bold text-emerald-700 block">Active Compute Cost</span>
            <span className="text-lg font-black font-mono text-emerald-600">{activeParams.toFixed(1)}B FLOPs</span>
            <span className="text-[10px] text-emerald-600 block mt-0.5">Top-{activeExpertsTopK} expert activations</span>
          </div>
          <div className="p-3 rounded-2xl bg-blue-50 border border-blue-100 text-blue-950">
            <span className="text-[10px] uppercase font-bold text-blue-700 block">Compute Savings</span>
            <span className="text-lg font-black font-mono">{((1 - activeParams / totalModelParams) * 100).toFixed(0)}% Lower FLOPs</span>
            <span className="text-[10px] text-blue-600 block mt-0.5">High throughput efficiency</span>
          </div>
          <div className="p-3 rounded-2xl bg-amber-50 border border-amber-100 text-amber-950">
            <span className="text-[10px] uppercase font-bold text-amber-700 block">Selected Experts</span>
            <span className="text-lg font-black font-mono">Top-{activeExpertsTopK} of 8</span>
            <span className="text-[10px] text-amber-600 block mt-0.5">Sparse dynamic gating</span>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls Column */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-5">
          <h4 className="font-bold text-sm text-stone-900 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-purple-600" />
            <span>Select Input Token & Routing Hyperparameters</span>
          </h4>

          {/* Token Selector */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-stone-700 block">Input Token Sample:</span>
            <div className="space-y-1.5">
              {TOKENS_CATALOG.map((item) => (
                <button
                  key={item.token}
                  onClick={() => setSelectedToken(item.token)}
                  className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                    selectedToken === item.token
                      ? 'border-purple-500 bg-purple-50 text-purple-950 font-bold ring-2 ring-purple-200'
                      : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                  }`}
                >
                  <div>
                    <span className="text-xs font-mono block">{item.label}</span>
                    <span className="text-[10px] text-stone-400 font-sans block">{item.category}</span>
                  </div>
                  {selectedToken === item.token && (
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Top-K Selector */}
          <div className="space-y-2 pt-2 border-t border-stone-100">
            <span className="text-xs font-semibold text-stone-700 block">Routing Sparsity (Top-K):</span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { k: 1, label: 'Top-1 Expert', sub: 'Maximum speed (Switch Transformer)' },
                { k: 2, label: 'Top-2 Experts', sub: 'Standard balance (Mixtral 8x7B)' }
              ].map((opt) => (
                <button
                  key={opt.k}
                  onClick={() => setActiveExpertsTopK(opt.k)}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    activeExpertsTopK === opt.k
                      ? 'border-purple-500 bg-purple-50 text-purple-950 font-bold ring-2 ring-purple-200'
                      : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                  }`}
                >
                  <span className="block font-bold">{opt.label}</span>
                  <span className="text-[9.5px] text-stone-500 block mt-0.5">{opt.sub}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Mathematical Routing Equation */}
          <div className="p-3.5 rounded-2xl bg-purple-50/70 border border-purple-200/80 text-xs text-purple-950 leading-relaxed font-mono">
            <strong>Gating Softmax Formula:</strong><br />
            G(x) = Softmax(KeepTopK(H(x), k))<br />
            y = ∑ G(x)_i · E_i(x)<br />
            <span className="text-[10px] text-purple-700 font-sans block mt-1">
              Auxiliary load balancing loss prevents a single "super-expert" from starving other experts of training gradients.
            </span>
          </div>
        </div>

        {/* Visual Gating Router Column */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-slate-950 text-white shadow-md flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Workflow className="w-4 h-4 text-purple-400" />
              <span className="text-xs font-bold font-mono tracking-wider text-slate-200 uppercase">
                Gating Router Probability Distribution
              </span>
            </div>
            <span className="text-[11px] px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 font-mono">
              Top-{activeExpertsTopK} Dispatched
            </span>
          </div>

          {/* 8 Experts Dispatched Grid */}
          <div className="space-y-2 py-2">
            {[
              { id: 0, label: 'Expert 0: Mathematical Reasoning & Proofs' },
              { id: 1, label: 'Expert 1: Code Generation & Compilers' },
              { id: 2, label: 'Expert 2: Chemistry, Physics & Biology' },
              { id: 3, label: 'Expert 3: Creative Writing & Humanities' },
              { id: 4, label: 'Expert 4: Commonsense World Logic' },
              { id: 5, label: 'Expert 5: Syntax & Grammar Parsing' },
              { id: 6, label: 'Expert 6: Multi-Step Reasoning' },
              { id: 7, label: 'Expert 7: Factual Knowledge Retrieval' }
            ].map((exp) => {
              const prob = routerOutputs.probs[exp.id] || 0;
              const isSelected = routerOutputs.topKIndices.includes(exp.id);

              return (
                <div
                  key={exp.id}
                  className={`p-2.5 rounded-xl border flex items-center justify-between gap-3 text-xs transition-all ${
                    isSelected
                      ? 'bg-purple-950/80 border-purple-500 text-purple-100 ring-1 ring-purple-400'
                      : 'bg-slate-900/50 border-slate-800 text-slate-400 opacity-60'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${isSelected ? 'bg-purple-400 animate-pulse' : 'bg-slate-600'}`} />
                    <span className="font-mono font-bold">{exp.label}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-24 h-2 rounded-full bg-slate-800 overflow-hidden hidden sm:block">
                      <div
                        className={`h-full ${isSelected ? 'bg-purple-400' : 'bg-slate-600'}`}
                        style={{ width: `${Math.min(100, prob * 100)}%` }}
                      />
                    </div>
                    <span className="font-mono font-bold text-xs w-12 text-right">
                      {(prob * 100).toFixed(1)}%
                    </span>
                    {isSelected && (
                      <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-purple-500/30 text-purple-300 font-bold border border-purple-400/40">
                        Active
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-slate-300 leading-relaxed">
            <strong>Auxiliary Load Balancing Loss:</strong> If left unconstrained, routers collapse into using only 1 or 2 experts for all tokens. 
            MoE training penalizes unequal routing distributions with L_aux = α · N ∑ (f_i · P_i), forcing balanced compute across all expert GPUs.
          </div>
        </div>
      </div>

      {/* Modern AI Bridge */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 via-purple-950/40 to-slate-900 border border-purple-900/40 text-white shadow-xl space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-purple-500/20 border border-purple-500/30 text-purple-300">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase font-bold text-purple-400 tracking-wider block">
              ⚡ Modern AI & Machine Learning Bridge
            </span>
            <h4 className="text-base font-bold text-white">
              Why DeepSeek-V3 and Mixtral Decimated Dense Model Compute Economics
            </h4>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed text-slate-300 pt-2">
          <div className="p-4 rounded-2xl bg-black/40 border border-slate-800 space-y-1.5">
            <span className="font-bold text-purple-300 block text-sm">DeepSeek-V3 671B MoE</span>
            <p>
              DeepSeek-V3 activates only <strong>37 billion parameters per token</strong> out of its massive 671 billion total weights. 
              By routing to 8 fine-grained experts plus 1 shared expert, it matches closed models at 1/10th the inference compute cost.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-slate-800 space-y-1.5">
            <span className="font-bold text-purple-300 block text-sm">Multi-Token Prediction</span>
            <p>
              Frontier MoE models train routers with auxiliary multi-token heads that plan 2 to 4 tokens ahead, 
              ensuring pipeline parallelism does not bottleneck when tokens cross GPU node interconnects.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-slate-800 space-y-1.5">
            <span className="font-bold text-purple-300 block text-sm">Expert Parallelism (EP)</span>
            <p>
              Unlike tensor parallelism which slices individual matrix multiplications across GPUs, 
              Expert Parallelism places whole expert MLPs on separate GPUs, minimizing all-reduce network communication.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
