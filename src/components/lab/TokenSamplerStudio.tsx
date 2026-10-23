"use client";
import React, { useState } from 'react';
import { BookOpen, Sparkles, Sliders, Dices, RefreshCw } from 'lucide-react';

interface TokenSamplerStudioProps {
  onOpenChapter?: (key: string) => void;
}

interface CandidateToken {
  word: string;
  logit: number;
}

const CANDIDATE_TOKENS: CandidateToken[] = [
  { word: 'neural', logit: 3.8 },
  { word: 'artificial', logit: 3.2 },
  { word: 'deep', logit: 2.7 },
  { word: 'machine', logit: 2.1 },
  { word: 'quantum', logit: 0.9 },
  { word: 'biological', logit: -0.4 },
  { word: 'cellular', logit: -1.2 }
];

export const TokenSamplerStudio: React.FC<TokenSamplerStudioProps> = ({ onOpenChapter }) => {
  const [promptText, setPromptText] = useState<string>("The next major breakthrough will be powered by");
  const [temperature, setTemperature] = useState<number>(0.8);
  const [topK, setTopK] = useState<number>(5);
  const [topP, setTopP] = useState<number>(0.95);
  const [generatedTokens, setGeneratedTokens] = useState<string[]>([]);
  const [sampledWord, setSampledWord] = useState<string | null>(null);

  // 1. Sort candidate tokens descending by logit
  const sortedTokens = [...CANDIDATE_TOKENS].sort((a, b) => b.logit - a.logit);

  // 2. Apply Top-K filtering
  const topKTokens = sortedTokens.slice(0, topK);

  // 3. Compute Softmax with Temperature T: P_i = exp(z_i / T) / sum(exp(z_j / T))
  const expValues = topKTokens.map((t) => Math.exp(t.logit / Math.max(0.05, temperature)));
  const sumExp = expValues.reduce((acc, curr) => acc + curr, 0);
  let probabilities = expValues.map((val) => val / sumExp);

  // 4. Apply Top-P (Nucleus) filter
  let cumSum = 0;
  const filteredCandidates = topKTokens.map((t, idx) => {
    const prob = probabilities[idx];
    cumSum += prob;
    const inNucleus = cumSum - prob < topP;
    return { ...t, prob, cumSum, inNucleus };
  }).filter((t) => t.inNucleus);

  // Renormalize remaining nucleus tokens so sum(P) = 1.0
  const nucleusSum = filteredCandidates.reduce((acc, curr) => acc + curr.prob, 0);
  const finalCandidates = filteredCandidates.map((t) => ({
    ...t,
    normProb: nucleusSum > 0 ? t.prob / nucleusSum : 0
  }));

  // Perform stochastic sampling
  const sampleNextToken = () => {
    const rand = Math.random();
    let accum = 0;
    let picked = finalCandidates[0]?.word || 'intelligence';

    for (const c of finalCandidates) {
      accum += c.normProb;
      if (rand <= accum) {
        picked = c.word;
        break;
      }
    }

    setSampledWord(picked);
    setGeneratedTokens((prev) => [...prev, picked]);
  };

  const resetGeneration = () => {
    setGeneratedTokens([]);
    setSampledWord(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[var(--line)]">
        <div>
          <span className="kicker" style={{ marginBottom: 2 }}>
            <span className="dot"></span>Workstation 06 · Probabilistic Generative Models
          </span>
          <h3 className="text-xl font-bold text-stone-900">
            LLM Token Sampling & Temperature Studio
          </h3>
          <p className="text-xs text-stone-600 mt-1">
            Discover why LLMs aren't rigid calculators: explore how raw logits are converted into a probability distribution via Softmax (Class 11 Probability) and sampled using Temperature, Top-K, and Top-P (Nucleus).
          </p>
        </div>

        <button
          onClick={() => onOpenChapter && onOpenChapter('g11-math-ch7')}
          className="btn btn-ghost btn-sm text-xs flex items-center gap-1.5 self-start md:self-auto cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
          <span>Review Probability Distributions →</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sliders & Hyperparameters (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="card p-5 space-y-4">
            <h4 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
              1. Sampling Controls
            </h4>

            {/* Temperature Slider */}
            <div>
              <div className="flex justify-between items-center text-xs mb-1">
                <span className="font-bold text-stone-800">Temperature (T):</span>
                <span className="font-mono font-bold text-indigo-700">{temperature.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="2.0"
                step="0.05"
                value={temperature}
                onChange={(e) => setTemperature(parseFloat(e.target.value))}
                className="w-full accent-indigo-600"
              />
              <div className="flex justify-between text-[10px] text-stone-400 font-mono">
                <span>0.1 (Argmax Greedy)</span>
                <span>1.0 (Standard)</span>
                <span>2.0 (Hallucinatory)</span>
              </div>
            </div>

            {/* Top-K Slider */}
            <div className="pt-2 border-t border-stone-100">
              <div className="flex justify-between items-center text-xs mb-1">
                <span className="font-bold text-stone-800">Top-K Filter:</span>
                <span className="font-mono font-bold text-indigo-700">Top {topK} Tokens</span>
              </div>
              <input
                type="range"
                min="1"
                max="7"
                step="1"
                value={topK}
                onChange={(e) => setTopK(parseInt(e.target.value))}
                className="w-full accent-indigo-600"
              />
              <span className="text-[10px] text-stone-500 block">
                Discards all tokens beyond rank {topK} prior to sampling.
              </span>
            </div>

            {/* Top-P (Nucleus) Slider */}
            <div className="pt-2 border-t border-stone-100">
              <div className="flex justify-between items-center text-xs mb-1">
                <span className="font-bold text-stone-800">Top-P (Nucleus):</span>
                <span className="font-mono font-bold text-indigo-700">P = {topP.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="1.0"
                step="0.05"
                value={topP}
                onChange={(e) => setTopP(parseFloat(e.target.value))}
                className="w-full accent-indigo-600"
              />
              <span className="text-[10px] text-stone-500 block">
                Only samples from the top set whose cumulative probability sums to {Math.round(topP * 100)}%.
              </span>
            </div>

            {/* Interactive Dice Sample Button */}
            <div className="pt-3 border-t border-stone-100 flex gap-2">
              <button
                onClick={sampleNextToken}
                className="btn btn-primary flex-1 text-xs py-2.5 font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Dices className="w-4 h-4" />
                <span>Sample Next Token</span>
              </button>

              <button
                onClick={resetGeneration}
                className="btn btn-ghost text-xs px-3 border border-stone-300 cursor-pointer"
                title="Clear generated sentence"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Live Sentence Stream */}
          <div className="card p-4 space-y-2">
            <span className="text-xs font-bold text-stone-800 block">Generated Context:</span>
            <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 text-xs text-stone-800 leading-relaxed font-sans">
              <span>{promptText} </span>
              {generatedTokens.map((tok, idx) => (
                <span key={idx} className="font-bold text-indigo-600 underline ml-1">
                  {tok}
                </span>
              ))}
              {generatedTokens.length === 0 && (
                <span className="text-stone-400 italic"> [Click 'Sample Next Token' to roll the probability dice]</span>
              )}
            </div>
          </div>
        </div>

        {/* Right Candidate Probabilities Bar Chart (7 cols) */}
        <div className="lg:col-span-7 card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div>
              <h4 className="text-base font-bold text-stone-900">
                Candidate Softmax Probability Distribution
              </h4>
              <p className="text-xs text-stone-500">
                P(Token) = exp(Logit / T) / ∑ exp(Logit / T). Tokens meeting Top-K & Top-P criteria are highlighted.
              </p>
            </div>
            {sampledWord && (
              <span className="pill text-xs font-bold bg-indigo-50 text-indigo-800 border-indigo-200">
                Last Pick: "{sampledWord}"
              </span>
            )}
          </div>

          {/* Bar Chart */}
          <div className="space-y-2.5">
            {finalCandidates.map((candidate, idx) => {
              const pct = (candidate.normProb * 100).toFixed(1);
              const isSelected = sampledWord === candidate.word;

              return (
                <div
                  key={candidate.word}
                  className={`p-2.5 rounded-xl border transition-all ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/70 shadow-sm'
                      : 'border-stone-200 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-stone-800">
                        "{candidate.word}"
                      </span>
                      <span className="text-[10px] text-stone-400 font-mono">
                        (Raw Logit: {candidate.logit})
                      </span>
                    </div>
                    <span className="font-mono font-bold text-indigo-700">
                      {pct}%
                    </span>
                  </div>

                  {/* Horizontal Bar */}
                  <div className="w-full h-3 bg-stone-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-3.5 rounded-xl bg-purple-50/70 border border-purple-200 text-xs space-y-1">
            <span className="font-bold text-purple-950 block">High School Probability in Production LLMs:</span>
            <p className="text-purple-900 leading-relaxed text-[11.5px]">
              When temperature T → 0, the highest logit token absorbs 100% of the probability (deterministic, like a calculator). When T = 0.7, the model samples from multiple plausible continuations, generating human-like creativity and variety!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
