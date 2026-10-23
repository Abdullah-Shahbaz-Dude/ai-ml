"use client";
import React, { useState } from 'react';
import { 
  GitBranch, 
  RotateCcw, 
  Sparkles, 
  BookOpen, 
  Plus, 
  Search, 
  Sliders,
  CheckCircle2
} from 'lucide-react';

interface BinaryTreeLabProps {
  onOpenChapter?: (chapterKey: string) => void;
}

interface TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
}

export const BinaryTreeLab: React.FC<BinaryTreeLabProps> = ({ onOpenChapter }) => {
  // Tree values
  const [nodes, setNodes] = useState<number[]>([50, 25, 75, 12, 37, 62, 88]);
  const [newValue, setNewValue] = useState<string>('');
  const [searchVal, setSearchVal] = useState<string>('');
  const [searchPath, setSearchPath] = useState<number[]>([]);
  const [searchResult, setSearchResult] = useState<string | null>(null);

  // Build BST
  const insertIntoTree = (root: TreeNode | null, val: number): TreeNode => {
    if (!root) return { val, left: null, right: null };
    if (val < root.val) root.left = insertIntoTree(root.left, val);
    else if (val > root.val) root.right = insertIntoTree(root.right, val);
    return root;
  };

  const handleAdd = () => {
    const num = parseInt(newValue, 10);
    if (isNaN(num)) return;
    if (!nodes.includes(num)) {
      setNodes(prev => [...prev, num]);
    }
    setNewValue('');
  };

  const handleSearch = () => {
    const target = parseInt(searchVal, 10);
    if (isNaN(target)) return;

    // Build tree
    let root: TreeNode | null = null;
    for (const n of nodes) {
      root = insertIntoTree(root, n);
    }

    const path: number[] = [];
    let cur: TreeNode | null = root;
    let found = false;

    while (cur) {
      path.push(cur.val);
      if (cur.val === target) {
        found = true;
        break;
      }
      if (target < cur.val) cur = cur.left;
      else cur = cur.right;
    }

    setSearchPath(path);
    if (found) {
      setSearchResult(`Target ${target} found in ${path.length} comparisons (O(log N) efficiency)!`);
    } else {
      setSearchResult(`Target ${target} not in tree (stopped at null after ${path.length} steps).`);
    }
  };

  const handleReset = () => {
    setNodes([50, 25, 75, 12, 37, 62, 88]);
    setSearchPath([]);
    setSearchResult(null);
  };

  // In-order traversal gives sorted order
  const sortedOrder = [...nodes].sort((a, b) => a - b);

  return (
    <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-5">
        <div className="flex items-start gap-3.5">
          <div className="p-3 rounded-2xl bg-indigo-50 text-indigo-700 border border-indigo-100 shadow-xs">
            <GitBranch className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xl font-bold text-stone-900 font-['Sora',sans-serif]">
                Binary Search Trees & Priority Heap Queues
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-800 border border-indigo-200">
                CompSci • Tree Structures & Complexity
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Explore recursive logarithmic partitioning <strong>left &lt; root &lt; right</strong>, in-order sorting, and tree height balancing. 
              Discover how priority heap trees power <strong>Beam Search Token Decoding in Large Language Models (maintaining top-k hypotheses)</strong>.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleReset}
            className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors cursor-pointer"
            title="Reset Tree"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          {onOpenChapter && (
            <button
              onClick={() => onOpenChapter('cs-11-c06')}
              className="px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer border border-indigo-200"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Ch 6 Trees</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Sandbox Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Tree Visualizer & In-Order Sorted Ribbon */}
        <div className="lg:col-span-8 space-y-4">
          <div className="p-6 rounded-2xl bg-[#080d1a] border border-stone-800 text-white space-y-4 shadow-inner min-h-[360px] flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-stone-400">
              <span className="font-mono text-[11px]">BST Tree Hierarchy (Root = 50)</span>
              {searchPath.length > 0 && (
                <span className="font-mono text-amber-400">
                  Search Path Traversal: {searchPath.join(' → ')}
                </span>
              )}
            </div>

            {/* Visual Levels Display */}
            <div className="space-y-6 my-auto py-4">
              {/* Level 0: Root */}
              <div className="flex justify-center">
                <div className={`w-12 h-12 rounded-full border-2 flex items-center justify-center font-mono font-bold text-sm shadow-md transition-all ${
                  searchPath.includes(50) ? 'bg-amber-500 border-white text-stone-950 scale-110' : 'bg-indigo-600 border-indigo-400 text-white'
                }`}>
                  50
                </div>
              </div>

              {/* Level 1: Left / Right */}
              <div className="flex justify-around px-8">
                {[25, 75].map(val => (
                  <div
                    key={val}
                    className={`w-11 h-11 rounded-full border-2 flex items-center justify-center font-mono font-bold text-xs shadow-md transition-all ${
                      searchPath.includes(val) ? 'bg-amber-500 border-white text-stone-950 scale-110' : 'bg-indigo-800 border-indigo-500 text-white'
                    }`}
                  >
                    {val}
                  </div>
                ))}
              </div>

              {/* Level 2: Leaves */}
              <div className="flex justify-between px-4 sm:px-12">
                {[12, 37, 62, 88].map(val => (
                  <div
                    key={val}
                    className={`w-10 h-10 rounded-full border flex items-center justify-center font-mono font-bold text-xs shadow-md transition-all ${
                      searchPath.includes(val) ? 'bg-amber-500 border-white text-stone-950 scale-110' : 'bg-stone-800 border-stone-600 text-stone-200'
                    }`}
                  >
                    {val}
                  </div>
                ))}
              </div>
            </div>

            {/* In-Order Traversal Ribbon */}
            <div className="p-3 rounded-xl bg-black/40 border border-stone-800 flex items-center justify-between text-xs">
              <span className="text-stone-400 font-mono text-[11px]">In-Order Traversal (Sorted Output):</span>
              <div className="flex items-center gap-1.5 font-mono text-emerald-400 font-bold">
                {sortedOrder.join(' < ')}
              </div>
            </div>

            {searchResult && (
              <div className="p-3 rounded-xl bg-indigo-950/80 border border-indigo-500/50 text-indigo-200 text-xs flex items-center gap-2 animate-in fade-in">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{searchResult}</span>
              </div>
            )}
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-950">
              <span className="text-[10px] uppercase font-bold text-indigo-700 block">Total Nodes (N)</span>
              <span className="text-base font-extrabold font-mono">{nodes.length} items</span>
            </div>
            <div className="p-3 rounded-xl bg-purple-50 border border-purple-100 text-purple-950">
              <span className="text-[10px] uppercase font-bold text-purple-700 block">Tree Height (h)</span>
              <span className="text-base font-extrabold font-mono">3 levels</span>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-950">
              <span className="text-[10px] uppercase font-bold text-emerald-700 block">Lookup Cost</span>
              <span className="text-base font-extrabold font-mono">O(log₂ N)</span>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-100 text-amber-950">
              <span className="text-[10px] uppercase font-bold text-amber-700 block">Sorting Cost</span>
              <span className="text-base font-extrabold font-mono">O(N log N)</span>
            </div>
          </div>
        </div>

        {/* Right: Controls & AI Connection */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-4">
            <h4 className="font-bold text-xs uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-indigo-600" />
              <span>Tree Query Operations</span>
            </h4>

            {/* Search Node */}
            <div className="space-y-1.5">
              <span className="text-xs text-stone-600 font-medium">Binary Search Value:</span>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={searchVal}
                  onChange={(e) => setSearchVal(e.target.value)}
                  placeholder="e.g. 37, 62..."
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  className="px-3 py-1.5 rounded-xl bg-white border border-stone-300 text-xs flex-1 focus:outline-none focus:border-indigo-500 font-mono"
                />
                <button
                  onClick={handleSearch}
                  className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Search</span>
                </button>
              </div>
            </div>

            {/* Insert Node */}
            <div className="space-y-1.5 pt-2 border-t border-stone-200">
              <span className="text-xs text-stone-600 font-medium">Insert Key into BST:</span>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={newValue}
                  onChange={(e) => setNewValue(e.target.value)}
                  placeholder="e.g. 19, 81..."
                  onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                  className="px-3 py-1.5 rounded-xl bg-white border border-stone-300 text-xs flex-1 focus:outline-none focus:border-indigo-500 font-mono"
                />
                <button
                  onClick={handleAdd}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Insert</span>
                </button>
              </div>
            </div>
          </div>

          {/* AI Connection Box */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-950 to-stone-900 text-white space-y-2.5 shadow-sm">
            <div className="flex items-center gap-2 text-indigo-300 font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>LLM Beam Search Decoding Bridge</span>
            </div>
            <h5 className="font-bold text-sm text-stone-100">
              Maintaining Top-K Hypotheses in LLM Inference
            </h5>
            <p className="text-xs text-stone-300 leading-relaxed">
              When an LLM generates a translation or code solution, selecting the single highest token at each step (greedy search) often leads to sub-optimal endings. 
              <strong>Beam Search</strong> maintains a priority heap (k=4 or k=8 paths) of the highest cumulative probability sentences, 
              expanding each branch with O(log k) efficiency to yield superior text generation quality!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
