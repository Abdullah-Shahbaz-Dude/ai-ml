"use client";
import React, { useState, useMemo } from 'react';
import { 
  Terminal, 
  RotateCcw, 
  BookOpen, 
  Cpu, 
  Search, 
  Database,
  Layers
} from 'lucide-react';

interface DataStructureTreeLabProps {
  onOpenChapter?: (key: string) => void;
}

export const DataStructureTreeLab: React.FC<DataStructureTreeLabProps> = ({ onOpenChapter }) => {
  // Array of keys inserted: [50, 30, 70, 20, 40, 60, 80]
  const [searchTarget, setSearchTarget] = useState<number>(60);
  const [hashTableCapacity, setHashTableCapacity] = useState<number>(7);

  // Hash function: key % hashTableCapacity
  const hashTable = useMemo(() => {
    const buckets: { [bucket: number]: number[] } = {};
    for (let i = 0; i < hashTableCapacity; i++) {
      buckets[i] = [];
    }

    const items = [50, 30, 70, 20, 40, 60, 80];
    items.forEach(val => {
      const idx = val % hashTableCapacity;
      buckets[idx].push(val);
    });

    return buckets;
  }, [hashTableCapacity]);

  // Binary Search Tree lookup path for searchTarget
  const bstSearchTrace = useMemo(() => {
    const path: number[] = [];
    let current = 50;

    // Fixed tree structure:
    // Root: 50
    // L1: Left 30, Right 70
    // L2: 30 has (20, 40), 70 has (60, 80)
    path.push(50);
    if (searchTarget < 50) {
      path.push(30);
      if (searchTarget < 30) path.push(20);
      else if (searchTarget > 30) path.push(40);
    } else if (searchTarget > 50) {
      path.push(70);
      if (searchTarget < 70) path.push(60);
      else if (searchTarget > 70) path.push(80);
    }

    const found = path[path.length - 1] === searchTarget;
    return { path, found, comparisons: path.length };
  }, [searchTarget]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-6 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-orange-500/10 text-orange-700 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
                <Terminal className="w-4 h-4" />
                Computer Science: Data Structures
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-600 font-mono">
                Class 11 Ch 5
              </span>
            </div>
            <h3 className="text-xl font-extrabold text-stone-900 mt-2">
              Binary Search Trees (BST) vs Hash Table Direct Addressing
            </h3>
            <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Compare tree branching logarithmic time complexity O(log N) against constant time O(1) hash tables. 
              Observe collision chaining and tree traversal search comparisons in real-time.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setSearchTarget(60);
                setHashTableCapacity(7);
              }}
              className="p-2.5 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50 transition-colors cursor-pointer"
              title="Reset parameters"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            {onOpenChapter && (
              <button
                onClick={() => onOpenChapter('cs-11-c05')}
                className="px-3.5 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Chapter 5</span>
              </button>
            )}
          </div>
        </div>

        {/* Quick Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="p-3 rounded-2xl bg-orange-50 border border-orange-100 text-orange-950">
            <span className="text-[10px] uppercase font-bold text-orange-700 block">BST Lookups</span>
            <span className="text-lg font-black font-mono">{bstSearchTrace.comparisons} Steps</span>
            <span className="text-[10px] text-orange-600 block mt-0.5">O(log N) depth comparisons</span>
          </div>
          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-950">
            <span className="text-[10px] uppercase font-bold text-emerald-700 block">Hash Table Lookups</span>
            <span className="text-lg font-black font-mono">1.0 Steps</span>
            <span className="text-[10px] text-emerald-600 block mt-0.5">Average O(1) direct bucket</span>
          </div>
          <div className="p-3 rounded-2xl bg-blue-50 border border-blue-100 text-blue-950">
            <span className="text-[10px] uppercase font-bold text-blue-700 block">Hash Modulo</span>
            <span className="text-lg font-black font-mono">Bucket #{searchTarget % hashTableCapacity}</span>
            <span className="text-[10px] text-blue-600 block mt-0.5">index = key % {hashTableCapacity}</span>
          </div>
          <div className="p-3 rounded-2xl bg-purple-50 border border-purple-100 text-purple-950">
            <span className="text-[10px] uppercase font-bold text-purple-700 block">Collision Status</span>
            <span className="text-lg font-black font-mono">{hashTable[searchTarget % hashTableCapacity]?.length || 0} Items</span>
            <span className="text-[10px] text-purple-600 block mt-0.5">Linked list chaining depth</span>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls Column */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-5">
          <h4 className="font-bold text-sm text-stone-900 flex items-center gap-2">
            <Search className="w-4 h-4 text-orange-600" />
            <span>Select Target Key to Search</span>
          </h4>

          {/* Target Key Selector */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-stone-700 block">Target Key in Set &#123;20, 30, 40, 50, 60, 70, 80&#125;:</span>
            <div className="grid grid-cols-4 gap-2 font-mono text-xs">
              {[20, 30, 40, 50, 60, 70, 80].map((num) => (
                <button
                  key={num}
                  onClick={() => setSearchTarget(num)}
                  className={`p-2.5 rounded-xl border font-bold transition-all cursor-pointer text-center ${
                    searchTarget === num
                      ? 'border-orange-500 bg-orange-50 text-orange-950 ring-2 ring-orange-200'
                      : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          {/* Hash Table Modulo Buckets Slider */}
          <div className="space-y-1.5 pt-2 border-t border-stone-100">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-stone-700">Hash Buckets Capacity (M):</span>
              <span className="font-mono font-bold text-orange-700">{hashTableCapacity} Buckets</span>
            </div>
            <input
              type="range"
              min={3}
              max={11}
              step={2}
              value={hashTableCapacity}
              onChange={(e) => setHashTableCapacity(Number(e.target.value))}
              className="w-full accent-orange-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-stone-400">
              <span>3 (High Collisions)</span>
              <span>7 (Prime)</span>
              <span>11 (Sparse)</span>
            </div>
          </div>

          {/* Hash Table Buckets Preview */}
          <div className="space-y-2 pt-2 border-t border-stone-100 text-xs">
            <span className="font-bold text-stone-800 block">Hash Array Bucket Chaining:</span>
            <div className="space-y-1 font-mono">
              {Object.entries(hashTable).map(([bIdx, list]) => {
                const isTargetBucket = Number(bIdx) === (searchTarget % hashTableCapacity);
                return (
                  <div
                    key={bIdx}
                    className={`flex items-center gap-2 p-1.5 rounded-lg border text-[11px] ${
                      isTargetBucket ? 'bg-orange-50 border-orange-300 text-orange-950 font-bold' : 'bg-stone-50 border-stone-200 text-stone-700'
                    }`}
                  >
                    <span className="w-12 text-stone-500">[{bIdx}]:</span>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {list.length === 0 ? (
                        <span className="text-stone-400 text-[10px] italic">empty</span>
                      ) : (
                        list.map((val, i) => (
                          <span
                            key={i}
                            className={`px-1.5 py-0.5 rounded ${
                              val === searchTarget ? 'bg-orange-500 text-white font-bold' : 'bg-stone-200 text-stone-800'
                            }`}
                          >
                            {val}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Visual BST Column */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-slate-950 text-white shadow-md flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-orange-400" />
              <span className="text-xs font-bold font-mono tracking-wider text-slate-200 uppercase">
                Binary Search Tree Hierarchy & Trace
              </span>
            </div>
            <span className="text-[11px] px-2 py-0.5 rounded bg-orange-500/20 text-orange-300 font-mono">
              Comparison Path: {bstSearchTrace.path.join(' → ')}
            </span>
          </div>

          {/* SVG Binary Search Tree */}
          <div className="relative w-full aspect-[16/10] bg-[#070c18] rounded-2xl border border-slate-800 flex items-center justify-center p-2">
            <svg viewBox="0 0 380 240" className="w-full h-full overflow-visible">
              {/* Tree Branches */}
              <line x1="190" y1="36" x2="100" y2="90" stroke={bstSearchTrace.path.includes(30) ? '#f97316' : '#334155'} strokeWidth={bstSearchTrace.path.includes(30) ? 2.5 : 1.5} />
              <line x1="190" y1="36" x2="280" y2="90" stroke={bstSearchTrace.path.includes(70) ? '#f97316' : '#334155'} strokeWidth={bstSearchTrace.path.includes(70) ? 2.5 : 1.5} />

              <line x1="100" y1="90" x2="55" y2="170" stroke={bstSearchTrace.path.includes(20) ? '#f97316' : '#334155'} strokeWidth={bstSearchTrace.path.includes(20) ? 2.5 : 1.5} />
              <line x1="100" y1="90" x2="145" y2="170" stroke={bstSearchTrace.path.includes(40) ? '#f97316' : '#334155'} strokeWidth={bstSearchTrace.path.includes(40) ? 2.5 : 1.5} />

              <line x1="280" y1="90" x2="235" y2="170" stroke={bstSearchTrace.path.includes(60) ? '#f97316' : '#334155'} strokeWidth={bstSearchTrace.path.includes(60) ? 2.5 : 1.5} />
              <line x1="280" y1="90" x2="325" y2="170" stroke={bstSearchTrace.path.includes(80) ? '#f97316' : '#334155'} strokeWidth={bstSearchTrace.path.includes(80) ? 2.5 : 1.5} />

              {/* Tree Nodes */}
              {[
                { val: 50, x: 190, y: 36 },
                { val: 30, x: 100, y: 90 },
                { val: 70, x: 280, y: 90 },
                { val: 20, x: 55, y: 170 },
                { val: 40, x: 145, y: 170 },
                { val: 60, x: 235, y: 170 },
                { val: 80, x: 325, y: 170 }
              ].map((node) => {
                const isTarget = node.val === searchTarget;
                const isVisited = bstSearchTrace.path.includes(node.val);

                return (
                  <g key={node.val}>
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="16"
                      fill={isTarget ? '#ea580c' : isVisited ? '#7c2d12' : '#1e293b'}
                      stroke={isTarget ? '#fdba74' : isVisited ? '#f97316' : '#475569'}
                      strokeWidth="2"
                      className={isTarget ? 'filter drop-shadow-[0_0_8px_#ea580c]' : ''}
                    />
                    <text x={node.x} y={node.y + 4} fill="#ffffff" fontSize="10" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
                      {node.val}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-slate-300 leading-relaxed">
            <strong>BST Invariant:</strong> For any node N, all values in its left subtree are strictly less than N, 
            and all values in its right subtree are strictly greater. Searching takes O(log N) on balanced trees, but degrades to O(N) if unbalanced (linked list).
          </div>
        </div>
      </div>

      {/* Modern AI Bridge */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 via-orange-950/40 to-slate-900 border border-orange-900/40 text-white shadow-xl space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-orange-500/20 border border-orange-500/30 text-orange-300">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase font-bold text-orange-400 tracking-wider block">
              ⚡ Modern AI & Machine Learning Bridge
            </span>
            <h4 className="text-base font-bold text-white">
              Hierarchical Navigable Small World (HNSW) Graphs & Vector Database Indexing
            </h4>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed text-slate-300 pt-2">
          <div className="p-4 rounded-2xl bg-black/40 border border-slate-800 space-y-1.5">
            <span className="font-bold text-orange-300 block text-sm">Vector DBs (Pinecone, Chroma)</span>
            <p>
              In Retrieval-Augmented Generation (RAG), searching across 10 million 1536-dimensional text embeddings 
              with exact linear scan takes seconds. HNSW builds multi-layer skip-graphs inspired by balanced trees 
              to execute Approximate Nearest Neighbor (ANN) search in 2 milliseconds!
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-slate-800 space-y-1.5">
            <span className="font-bold text-orange-300 block text-sm">Locality Sensitive Hashing (LSH)</span>
            <p>
              Traditional hash tables guarantee identical keys land in identical buckets. 
              In AI, Locality-Sensitive Hashing (LSH) ensures that <em>semantically similar embeddings</em> 
              hash to the same bucket with high probability.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-slate-800 space-y-1.5">
            <span className="font-bold text-orange-300 block text-sm">KV Cache Radix Trees</span>
            <p>
              High-throughput LLM serving systems (vLLM, SGLang) store attention Key-Value activations in 
              prefix radix trees to share context across concurrent user chats and eliminate redundant compute.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
