"use client";
import React, { useState } from 'react';
import { Search, BookOpen, Sparkles, Compass, Database, ArrowRight, ExternalLink } from 'lucide-react';
import { RAG_CORPUS, RagDocument } from '@/lib/ai-lab/labData';

interface VectorRagExplorerProps {
  onOpenChapter?: (key: string) => void;
}

const PRESET_QUERIES = [
  "How does backpropagation calculate matrix parameter derivatives?",
  "Solving systems of equations using matrices and Cramer's rule",
  "Equations of motion for autonomous vehicle trajectory tracking",
  "Using standard deviation and variance to normalize hidden layers",
  "Cosine angle between vectors for finding semantic similarity"
];

export const VectorRagExplorer: React.FC<VectorRagExplorerProps> = ({ onOpenChapter }) => {
  const [searchQuery, setSearchQuery] = useState<string>(PRESET_QUERIES[0]);
  const [topK, setTopK] = useState<number>(3);

  // Compute a 5D query embedding based on keyword matches and term frequencies
  const computeQueryEmbedding = (query: string): number[] => {
    const qLower = query.toLowerCase();
    const vec = [0.1, 0.1, 0.1, 0.1, 0.1];

    if (qLower.includes('matrix') || qLower.includes('linear') || qLower.includes('cramer') || qLower.includes('weight')) {
      vec[0] += 0.8;
    }
    if (qLower.includes('motion') || qLower.includes('kinematic') || qLower.includes('velocity') || qLower.includes('vehicle') || qLower.includes('speed')) {
      vec[1] += 0.8;
    }
    if (qLower.includes('statistic') || qLower.includes('mean') || qLower.includes('deviation') || qLower.includes('variance') || qLower.includes('normalize')) {
      vec[2] += 0.8;
    }
    if (qLower.includes('vector') || qLower.includes('cosine') || qLower.includes('angle') || qLower.includes('dot') || qLower.includes('similarity')) {
      vec[3] += 0.8;
    }
    if (qLower.includes('derivative') || qLower.includes('calculus') || qLower.includes('backprop') || qLower.includes('gradient') || qLower.includes('probability')) {
      vec[4] += 0.8;
    }

    // Normalize vector to unit length
    const mag = Math.sqrt(vec.reduce((sum, v) => sum + v * v, 0));
    return vec.map((v) => (mag > 0 ? v / mag : 0));
  };

  const queryVec = computeQueryEmbedding(searchQuery);

  // Cosine Similarity between 2 vectors: dot(u, v) / (|u| * |v|)
  const cosineSimilarity = (u: number[], v: number[]) => {
    let dot = 0;
    let magU = 0;
    let magV = 0;
    for (let i = 0; i < u.length; i++) {
      dot += u[i] * v[i];
      magU += u[i] * u[i];
      magV += v[i] * v[i];
    }
    const denom = Math.sqrt(magU) * Math.sqrt(magV);
    return denom > 0 ? dot / denom : 0;
  };

  // Rank documents by similarity
  const rankedDocs = RAG_CORPUS.map((doc) => {
    const score = cosineSimilarity(queryVec, doc.embedding);
    return { ...doc, score };
  }).sort((a, b) => b.score - a.score);

  const topResults = rankedDocs.slice(0, topK);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[var(--line)]">
        <div>
          <span className="kicker" style={{ marginBottom: 2 }}>
            <span className="dot"></span>Workstation 05 · Retrieval-Augmented Generation (RAG)
          </span>
          <h3 className="text-xl font-bold text-stone-900">
            Vector Embedding Database & Semantic RAG Search
          </h3>
          <p className="text-xs text-stone-600 mt-1">
            See how modern AI search engines and Chatbots retrieve grounded textbook passages: queries are converted to high-dimensional vectors and searched via Class 11 Vector Dot Products (cos θ = (u · v) / (||u|| ||v||)).
          </p>
        </div>

        <button
          onClick={() => onOpenChapter && onOpenChapter('g11-phy-ch2')}
          className="btn btn-ghost btn-sm text-xs flex items-center gap-1.5 self-start md:self-auto cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
          <span>Review Vector Dot Products →</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Search Controls & Embedding Space (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="card p-5 space-y-4">
            <h4 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
              1. Semantic User Query
            </h4>

            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ask any STEM or AI question..."
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-300 text-xs font-semibold focus:border-indigo-600 focus:outline-none"
              />
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
            </div>

            <div className="space-y-1.5">
              <span className="text-[11px] font-bold text-stone-500 block uppercase">
                Quick Sample Questions:
              </span>
              {PRESET_QUERIES.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => setSearchQuery(q)}
                  className={`w-full text-left p-2 rounded-lg text-xs truncate transition-all ${
                    searchQuery === q
                      ? 'bg-indigo-50 text-indigo-900 font-bold border border-indigo-200'
                      : 'hover:bg-stone-50 text-stone-600'
                  }`}
                >
                  "{q}"
                </button>
              ))}
            </div>

            {/* Top-K Selector */}
            <div className="pt-2 border-t border-stone-100 flex items-center justify-between">
              <span className="text-xs font-semibold text-stone-700">Retrieve Top-K Chunks:</span>
              <div className="flex gap-1.5">
                {[2, 3, 5].map((k) => (
                  <button
                    key={k}
                    onClick={() => setTopK(k)}
                    className={`px-3 py-1 text-xs font-bold rounded-lg border ${
                      topK === k
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white text-stone-600 border-stone-200'
                    }`}
                  >
                    Top {k}
                  </button>
                ))}
              </div>
            </div>

            {/* Query Vector 5D Readout */}
            <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 text-xs space-y-1">
              <span className="font-bold text-stone-800 block">5D Query Vector Coordinates:</span>
              <div className="p-2 bg-white rounded border border-stone-200 font-mono text-[11px] text-indigo-900 font-bold overflow-x-auto">
                [{queryVec.map((v) => v.toFixed(2)).join(', ')}]
              </div>
              <span className="text-[10px] text-stone-500 block pt-0.5">
                Normalized unit vector: ||q|| = 1.0
              </span>
            </div>
          </div>
        </div>

        {/* Right Top-K Retrieved Document Cards (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
              2. Retrieved Textbook Chunks (Ranked by Cosine Similarity)
            </h4>
            <span className="text-xs font-mono font-bold text-stone-500">
              Corpus: {RAG_CORPUS.length} Documents
            </span>
          </div>

          <div className="space-y-3">
            {topResults.map((doc, idx) => {
              const pct = (doc.score * 100).toFixed(1);
              const isMatch = doc.score > 0.65;

              return (
                <div
                  key={doc.id}
                  className={`card p-4 transition-all ${
                    idx === 0 ? 'ring-2 ring-indigo-500/80 bg-indigo-50/20' : ''
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-2 mb-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="pill text-[10px] font-bold bg-stone-100 text-stone-800 border-stone-200">
                        {doc.grade} · {doc.subject}
                      </span>
                      <span className="text-xs font-bold text-stone-900">
                        {doc.title}
                      </span>
                    </div>

                    {/* Similarity Badge */}
                    <div className="flex items-center gap-1.5 self-start sm:self-auto font-mono text-xs">
                      <span className="text-stone-400">cos(θ):</span>
                      <span
                        className={`font-bold px-2 py-0.5 rounded ${
                          isMatch
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {doc.score.toFixed(3)} ({pct}%)
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-stone-600 leading-relaxed mb-3">
                    {doc.content}
                  </p>

                  <div className="flex items-center justify-between pt-2 border-t border-stone-100">
                    <span className="text-[11px] font-mono text-stone-400">
                      {doc.chapter}
                    </span>

                    <button
                      onClick={() => onOpenChapter && onOpenChapter(doc.chapterKey)}
                      className="text-xs font-bold text-indigo-600 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <span>Open Full Chapter Workspace</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-50/80 border border-emerald-200 text-xs space-y-1">
            <span className="font-bold text-emerald-950 block">How Modern LLMs Eliminate Hallucinations:</span>
            <p className="text-emerald-900 leading-relaxed text-[11.5px]">
              Instead of relying strictly on weights, systems like ChatGPT and Gemini use Vector RAG. They convert your question into an embedding, calculate dot products against millions of textbook passages, and pass the top chunks into the prompt context as grounded facts!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
