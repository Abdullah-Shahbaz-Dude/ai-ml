"use client";
import React, { useState } from 'react';
import { 
  Database, 
  RotateCcw, 
  Sparkles, 
  BookOpen, 
  Plus, 
  Search, 
  Sliders,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

interface HashTableLabProps {
  onOpenChapter?: (chapterKey: string) => void;
}

export const HashTableLab: React.FC<HashTableLabProps> = ({ onOpenChapter }) => {
  const BUCKET_COUNT = 8;
  const [buckets, setBuckets] = useState<string[][]>([
    ['apple', 'banana'],
    [],
    ['cherry'],
    ['date'],
    [],
    ['elderberry', 'fig'],
    ['grape'],
    []
  ]);

  const [inputKey, setInputKey] = useState<string>('');
  const [searchKey, setSearchKey] = useState<string>('');
  const [searchResult, setSearchResult] = useState<string | null>(null);

  // Hash function: sum of char codes mod BUCKET_COUNT
  const computeHash = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash * 31 + str.charCodeAt(i)) % BUCKET_COUNT;
    }
    return hash;
  };

  const handleInsert = () => {
    const k = inputKey.trim().toLowerCase();
    if (!k) return;

    const idx = computeHash(k);
    setBuckets(prev => {
      const next = prev.map(b => [...b]);
      if (!next[idx].includes(k)) {
        next[idx].push(k);
      }
      return next;
    });
    setInputKey('');
  };

  const handleSearch = () => {
    const k = searchKey.trim().toLowerCase();
    if (!k) return;

    const idx = computeHash(k);
    const found = buckets[idx].includes(k);
    if (found) {
      setSearchResult(`Found "${k}" in Bucket #${idx} (O(1) Direct Lookup!)`);
    } else {
      setSearchResult(`"${k}" not found in Bucket #${idx}.`);
    }
  };

  const handleReset = () => {
    setBuckets([['apple'], [], ['cherry'], [], ['fig'], [], ['grape'], []]);
    setSearchResult(null);
  };

  const totalItems = buckets.reduce((acc, b) => acc + b.length, 0);
  const loadFactor = (totalItems / BUCKET_COUNT).toFixed(2);
  const collisionCount = buckets.filter(b => b.length > 1).length;

  return (
    <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-5">
        <div className="flex items-start gap-3.5">
          <div className="p-3 rounded-2xl bg-blue-50 text-blue-700 border border-blue-100 shadow-xs">
            <Database className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xl font-bold text-stone-900 font-['Sora',sans-serif]">
                Hash Tables: O(1) Lookups & Collision Chaining
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-800 border border-blue-200">
                CompSci • Data Structures & Algorithms
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Explore hash hashing functions <strong>h(k) = k mod m</strong>, load factors <strong>α = n/m</strong>, and linked-list collision chaining. 
              Understand how hash tables enable <strong>O(1) Embedding Tables in PyTorch and Locality-Sensitive Hashing (LSH) in Vector Databases</strong>.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleReset}
            className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors cursor-pointer"
            title="Reset Hash Table"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          {onOpenChapter && (
            <button
              onClick={() => onOpenChapter('cs-11-c03')}
              className="px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-800 text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer border border-blue-200"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Ch 3 Algorithms</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Sandbox Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Bucket Array & Chaining Visualization */}
        <div className="lg:col-span-8 space-y-4">
          <div className="p-6 rounded-2xl bg-[#080d1a] border border-stone-800 text-white space-y-4 shadow-inner min-h-[360px]">
            <div className="flex items-center justify-between text-xs text-stone-400">
              <span className="font-mono text-[11px]">Bucket Array [0 ... 7] with Chained Nodes</span>
              <span className="font-mono text-amber-400">Load Factor α = {loadFactor}</span>
            </div>

            {/* Buckets List */}
            <div className="space-y-2.5">
              {buckets.map((chain, bIdx) => (
                <div key={bIdx} className="flex items-center gap-3">
                  {/* Bucket Index Cell */}
                  <div className="w-14 h-9 rounded-xl bg-indigo-950/80 border border-indigo-500/40 flex items-center justify-center font-mono text-xs font-bold text-indigo-300 shrink-0">
                    [{bIdx}]
                  </div>

                  {/* Arrow */}
                  <span className="text-stone-600 font-mono text-xs">→</span>

                  {/* Chained Linked List Items */}
                  <div className="flex items-center gap-2 flex-wrap flex-1">
                    {chain.length === 0 ? (
                      <span className="text-[11px] font-mono text-stone-600 italic">null (empty)</span>
                    ) : (
                      chain.map((item, itemIdx) => (
                        <div
                          key={itemIdx}
                          className="px-3 py-1.5 rounded-lg bg-stone-900 border border-stone-700 text-emerald-300 font-mono text-xs flex items-center gap-1.5 shadow-xs animate-in zoom-in-95"
                        >
                          <span>"{item}"</span>
                          {itemIdx < chain.length - 1 && (
                            <span className="text-stone-500 font-bold">→</span>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>

            {searchResult && (
              <div className="p-3 rounded-xl bg-indigo-950/80 border border-indigo-500/50 text-indigo-200 text-xs flex items-center gap-2 mt-3 animate-in fade-in">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{searchResult}</span>
              </div>
            )}
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 text-blue-950">
              <span className="text-[10px] uppercase font-bold text-blue-700 block">Total Items (n)</span>
              <span className="text-base font-extrabold font-mono">{totalItems} keys</span>
            </div>
            <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-950">
              <span className="text-[10px] uppercase font-bold text-indigo-700 block">Buckets (m)</span>
              <span className="text-base font-extrabold font-mono">{BUCKET_COUNT} slots</span>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-100 text-amber-950">
              <span className="text-[10px] uppercase font-bold text-amber-700 block">Load Factor (n/m)</span>
              <span className="text-base font-extrabold font-mono">{loadFactor}</span>
            </div>
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-100 text-rose-950">
              <span className="text-[10px] uppercase font-bold text-rose-700 block">Buckets with Collisions</span>
              <span className="text-base font-extrabold font-mono">{collisionCount}</span>
            </div>
          </div>
        </div>

        {/* Right: Insert & Query Controls & AI Connection */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-4">
            <h4 className="font-bold text-xs uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-blue-600" />
              <span>Hash Table Operations</span>
            </h4>

            {/* Insert Key */}
            <div className="space-y-1.5">
              <span className="text-xs text-stone-600 font-medium">Insert New Key:</span>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputKey}
                  onChange={(e) => setInputKey(e.target.value)}
                  placeholder="e.g. mango, lemon..."
                  onKeyDown={(e) => e.key === 'Enter' && handleInsert()}
                  className="px-3 py-1.5 rounded-xl bg-white border border-stone-300 text-xs flex-1 focus:outline-none focus:border-blue-500 font-mono"
                />
                <button
                  onClick={handleInsert}
                  className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Insert</span>
                </button>
              </div>
              {inputKey && (
                <span className="text-[10px] font-mono text-stone-500 block">
                  Hash preview: h("{inputKey}") = <strong>Bucket #{computeHash(inputKey)}</strong>
                </span>
              )}
            </div>

            {/* Query / Search Key */}
            <div className="space-y-1.5 pt-2 border-t border-stone-200">
              <span className="text-xs text-stone-600 font-medium">Lookup Key (O(1) Query):</span>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={searchKey}
                  onChange={(e) => setSearchKey(e.target.value)}
                  placeholder="Query existing key..."
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  className="px-3 py-1.5 rounded-xl bg-white border border-stone-300 text-xs flex-1 focus:outline-none focus:border-blue-500 font-mono"
                />
                <button
                  onClick={handleSearch}
                  className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Find</span>
                </button>
              </div>
            </div>
          </div>

          {/* AI Connection Box */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-950 to-stone-900 text-white space-y-2.5 shadow-sm">
            <div className="flex items-center gap-2 text-blue-300 font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>PyTorch Embeddings & LSH Search</span>
            </div>
            <h5 className="font-bold text-sm text-stone-100">
              O(1) Embedding Tables in Neural Networks
            </h5>
            <p className="text-xs text-stone-300 leading-relaxed">
              When an LLM converts token ID <code>42918</code> into a 4096-dimensional dense vector, it does not perform a matrix scan. 
              It performs an <strong>O(1) direct memory hash lookup into `nn.Embedding`</strong>! 
              Similarly, <strong>Locality-Sensitive Hashing (LSH)</strong> hashes high-dimensional vector embeddings into buckets so nearest neighbors can be found in milliseconds without scanning billions of points.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
