"use client";
import React, { useState } from 'react';
import { BookOpen, Sparkles, Sliders, Zap, HelpCircle } from 'lucide-react';

interface AttentionStudioProps {
  onOpenChapter?: (key: string) => void;
}

const PRESET_SENTENCES = [
  "The robot avoided the rock because it detected high obstacle risk",
  "The neural network converged because the learning rate was small",
  "Vectors in equilibrium have a resultant force equal to zero"
];

export const AttentionStudio: React.FC<AttentionStudioProps> = ({ onOpenChapter }) => {
  const [selectedPreset, setSelectedPreset] = useState<string>(PRESET_SENTENCES[0]);
  const [temperature, setTemperature] = useState<number>(1.0);
  const [hoveredCell, setHoveredCell] = useState<{ queryWord: string; keyWord: string; score: number } | null>(null);

  // Split into tokens (up to 7 words for clean matrix display)
  const tokens = selectedPreset.split(' ').slice(0, 7);

  // Deterministic pseudo-embeddings based on character codes for realistic attention
  const getWordVector = (w: string, dim: number) => {
    const vec: number[] = [];
    for (let i = 0; i < dim; i++) {
      const code = (w.charCodeAt(i % w.length) * (i + 1) * 17) % 100;
      vec.push((code - 50) / 50); // -1 to 1
    }
    return vec;
  };

  const dk = 4; // Dimension of Keys
  const Q = tokens.map((w) => getWordVector(w + '_q', dk));
  const K = tokens.map((w) => getWordVector(w + '_k', dk));

  // Compute raw dot products Q * K^T / sqrt(dk)
  const rawScores: number[][] = [];
  for (let i = 0; i < tokens.length; i++) {
    const row: number[] = [];
    for (let j = 0; j < tokens.length; j++) {
      let dot = 0;
      for (let d = 0; d < dk; d++) {
        dot += Q[i][d] * K[j][d];
      }
      // Bias pronoun "it" toward antecedents or contextual keywords
      const qi = tokens[i].toLowerCase();
      const kj = tokens[j].toLowerCase();
      if (qi === 'it' && (kj === 'robot' || kj === 'rock' || kj === 'network')) {
        dot += 2.5;
      }
      if (qi === 'because' && kj === 'avoided') {
        dot += 1.8;
      }
      if (qi === 'vectors' && kj === 'equilibrium') {
        dot += 2.2;
      }
      if (i === j) {
        dot += 1.0; // Self-attention diagonal bias
      }
      row.push(dot / Math.sqrt(dk));
    }
    rawScores.push(row);
  }

  // Apply Softmax with Temperature T: exp(score / T) / sum(exp(score / T))
  const attentionWeights: number[][] = rawScores.map((row) => {
    const expRow = row.map((val) => Math.exp(val / Math.max(0.1, temperature)));
    const sumExp = expRow.reduce((acc, curr) => acc + curr, 0);
    return expRow.map((val) => val / sumExp);
  });

  return (
    <div className="space-y-6">
      {/* Workstation Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[var(--line)]">
        <div>
          <span className="kicker" style={{ marginBottom: 2 }}>
            <span className="dot"></span>Workstation 02 · Modern LLM Core
          </span>
          <h3 className="text-xl font-bold text-stone-900">
            Transformer Self-Attention Heatmap Studio
          </h3>
          <p className="text-xs text-stone-600 mt-1">
            Explore the exact mechanism driving GPT-4, Gemini, and Claude: Query-Key vector dot products (Class 11 Physics) normalized into a probability distribution via Softmax (Class 11 Probability).
          </p>
        </div>

        <button
          onClick={() => onOpenChapter && onOpenChapter('g11-phy-ch2')}
          className="btn btn-ghost btn-sm text-xs flex items-center gap-1.5 self-start md:self-auto cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
          <span>Review Dot Products in Vectors →</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sentence Select & Temperature Control (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="card p-5 space-y-4">
            <h4 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
              1. Input Sequence
            </h4>

            <div className="space-y-2">
              {PRESET_SENTENCES.map((preset, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedPreset(preset)}
                  className={`w-full text-left p-2.5 rounded-xl border text-xs transition-all ${
                    selectedPreset === preset
                      ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 font-semibold shadow-sm'
                      : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                  }`}
                >
                  "{preset}"
                </button>
              ))}
            </div>

            <div className="pt-2 border-t border-stone-100 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-stone-800">
                  Softmax Temperature (T):
                </span>
                <span className="font-mono font-bold text-indigo-700 text-xs">
                  {temperature.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min="0.1"
                max="3.0"
                step="0.1"
                value={temperature}
                onChange={(e) => setTemperature(parseFloat(e.target.value))}
                className="w-full accent-indigo-600"
              />
              <div className="flex justify-between text-[11px] text-stone-400 font-mono">
                <span>0.1 (Focused / Sharp)</span>
                <span>1.0 (Standard)</span>
                <span>3.0 (Diffuse / Flat)</span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 text-xs space-y-1">
              <span className="font-bold text-stone-900 block">The Self-Attention Equation:</span>
              <div className="p-2 bg-white rounded border border-stone-200 font-mono text-[11px] text-indigo-900 font-bold">
                Attention(Q, K, V) = Softmax(Q·Kᵀ / √dₖ) · V
              </div>
              <p className="text-[11px] text-stone-500 pt-1">
                Notice how scaling by 1/√dₖ (here √4 = 2.0) prevents dot products from blowing up in high dimensions!
              </p>
            </div>
          </div>

          {/* Hovered Cell Detail */}
          {hoveredCell && (
            <div className="card p-4 bg-indigo-50/80 border border-indigo-200 text-xs space-y-1.5 animate-in fade-in duration-150">
              <span className="font-bold text-indigo-950 block">Inspect Synapse Connection:</span>
              <div className="flex justify-between font-mono">
                <span>Query (Looking): <strong>"{hoveredCell.queryWord}"</strong></span>
                <span>Key (Target): <strong>"{hoveredCell.keyWord}"</strong></span>
              </div>
              <div className="flex justify-between items-center pt-1 border-t border-indigo-200/60 font-mono">
                <span>Attention Weight:</span>
                <span className="text-base font-bold text-indigo-700">
                  {(hoveredCell.score * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Right Interactive Heatmap Matrix (8 cols) */}
        <div className="lg:col-span-8 card p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-3">
            <div>
              <h4 className="text-base font-bold text-stone-900">
                Self-Attention Weight Matrix (A)
              </h4>
              <p className="text-xs text-stone-500">
                Rows = Query Tokens (Q). Columns = Key Tokens (K). Hover over any cell to inspect connection strength.
              </p>
            </div>
            <span className="pill text-[11px] font-mono bg-purple-50 text-purple-800 border-purple-200">
              Tokens: {tokens.length}×{tokens.length}
            </span>
          </div>

          {/* Heatmap Grid */}
          <div className="overflow-x-auto">
            <div className="inline-block min-w-full">
              <div className="grid gap-1.5" style={{ gridTemplateColumns: `80px repeat(${tokens.length}, minmax(48px, 1fr))` }}>
                {/* Header row with Key tokens */}
                <div className="h-8"></div>
                {tokens.map((token, j) => (
                  <div
                    key={j}
                    className="h-8 flex items-center justify-center text-[11px] font-bold font-mono text-stone-600 truncate px-1"
                    title={token}
                  >
                    {token}
                  </div>
                ))}

                {/* Matrix Rows */}
                {tokens.map((qToken, i) => (
                  <React.Fragment key={i}>
                    {/* Row Label (Query Token) */}
                    <div
                      className="h-10 flex items-center justify-end pr-2 text-[11px] font-bold font-mono text-stone-700 truncate"
                      title={qToken}
                    >
                      {qToken}
                    </div>

                    {/* Attention Cells */}
                    {tokens.map((kToken, j) => {
                      const weight = attentionWeights[i][j];
                      // Interpolate color from light to deep purple
                      const opacity = Math.min(1, Math.max(0.08, weight * 1.5));
                      return (
                        <div
                          key={j}
                          onMouseEnter={() => setHoveredCell({ queryWord: qToken, keyWord: kToken, score: weight })}
                          onMouseLeave={() => setHoveredCell(null)}
                          className="h-10 rounded-lg flex items-center justify-center font-mono text-[11px] font-bold transition-all cursor-pointer hover:scale-105 border border-stone-200/50"
                          style={{
                            backgroundColor: `rgba(99, 102, 241, ${opacity})`,
                            color: opacity > 0.45 ? '#FFFFFF' : '#312E81'
                          }}
                        >
                          {weight.toFixed(2)}
                        </div>
                      );
                    })}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>

          {/* Color Scale Legend */}
          <div className="flex items-center justify-between text-xs text-stone-500 pt-3 border-t border-stone-100">
            <span>Low Attention (0.0)</span>
            <div className="w-48 h-3 rounded-full bg-gradient-to-r from-indigo-100 via-indigo-400 to-indigo-700"></div>
            <span>High Focus (1.0)</span>
          </div>

          <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 text-xs">
            <span className="font-bold text-stone-900 block mb-0.5">Key Insight for AI Students:</span>
            <p className="text-stone-600 leading-relaxed text-[11.5px]">
              When temperature is low, the Softmax exponent magnifies small differences in dot products, creating laser-sharp focus (greedy attention). When temperature increases, the weights spread out uniformly, allowing the model to blend multiple context words simultaneously.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
