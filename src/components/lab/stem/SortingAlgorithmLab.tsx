"use client";
import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, BarChart2, BookOpen, Sparkles, Sliders, ArrowUpDown } from 'lucide-react';

interface SortingAlgorithmLabProps {
  onOpenChapter?: (key: string) => void;
}

export const SortingAlgorithmLab: React.FC<SortingAlgorithmLabProps> = ({ onOpenChapter }) => {
  const [arraySize, setArraySize] = useState<number>(16);
  const [algorithm, setAlgorithm] = useState<'bubble' | 'selection' | 'quick'>('bubble');
  const [array, setArray] = useState<number[]>([]);
  const [comparingIndices, setComparingIndices] = useState<number[]>([]);
  const [sortedIndices, setSortedIndices] = useState<number[]>([]);
  const [comparisonsCount, setComparisonsCount] = useState<number>(0);
  const [swapsCount, setSwapsCount] = useState<number>(0);
  const [isSorting, setIsSorting] = useState<boolean>(false);

  // Generate random array
  const generateNewArray = (size: number) => {
    const newArr = Array.from({ length: size }, () => Math.floor(Math.random() * 85) + 15);
    setArray(newArr);
    setComparingIndices([]);
    setSortedIndices([]);
    setComparisonsCount(0);
    setSwapsCount(0);
    setIsSorting(false);
  };

  useEffect(() => {
    generateNewArray(arraySize);
  }, [arraySize]);

  // Run Bubble Sort animation step-by-step
  const runBubbleSort = async () => {
    setIsSorting(true);
    const arr = [...array];
    const n = arr.length;
    let comparisons = 0;
    let swaps = 0;

    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < n - i - 1; j++) {
        comparisons++;
        setComparisonsCount(comparisons);
        setComparingIndices([j, j + 1]);
        await new Promise(r => setTimeout(r, 60));

        if (arr[j] > arr[j + 1]) {
          swaps++;
          setSwapsCount(swaps);
          const temp = arr[j];
          arr[j] = arr[j + 1];
          arr[j + 1] = temp;
          setArray([...arr]);
          await new Promise(r => setTimeout(r, 60));
        }
      }
      setSortedIndices(prev => [...prev, n - i - 1]);
    }
    setSortedIndices(Array.from({ length: n }, (_, i) => i));
    setComparingIndices([]);
    setIsSorting(false);
  };

  return (
    <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-5">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-md">
            <BarChart2 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xl font-bold text-stone-900 font-['Sora',sans-serif]">
                Sorting Algorithms & Big-O Computational Complexity
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                CompSci • Class 11 Chapter 4 & Class 9 Ch 2
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Step through array comparisons, element swaps, and asymptotic complexity O(N²) vs O(N log N). 
              Understand why <strong>quadratic complexity O(N²) is the fundamental bottleneck in Transformer Attention context windows</strong>!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={runBubbleSort}
            disabled={isSorting}
            className={`px-3.5 py-2 rounded-xl text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs ${
              isSorting ? 'bg-stone-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            <Play className="w-3.5 h-3.5" />
            <span>{isSorting ? 'Sorting in Progress...' : 'Start Sort'}</span>
          </button>
          <button
            onClick={() => generateNewArray(arraySize)}
            disabled={isSorting}
            className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors cursor-pointer"
            title="Shuffle array"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          {onOpenChapter && (
            <button
              onClick={() => onOpenChapter('cs-11-c04')}
              className="px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer border border-blue-200"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Ch 4 Algorithms</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Sandbox Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Bar Visualizer & Metrics */}
        <div className="lg:col-span-8 space-y-4">
          <div className="p-6 rounded-2xl bg-[#090d16] border border-stone-800 space-y-6 shadow-inner relative overflow-hidden min-h-[340px] flex flex-col justify-end">
            {/* Visual Bars */}
            <div className="flex items-end justify-center gap-1.5 h-60 w-full px-2">
              {array.map((value, idx) => {
                const isComparing = comparingIndices.includes(idx);
                const isSorted = sortedIndices.includes(idx);

                let barColor = 'bg-indigo-500';
                if (isComparing) barColor = 'bg-amber-400 scale-105';
                else if (isSorted) barColor = 'bg-emerald-400';

                return (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-1 group">
                    <span className="text-[9px] font-mono text-stone-400 opacity-70 group-hover:opacity-100">
                      {value}
                    </span>
                    <div
                      className={`w-full rounded-t-md transition-all duration-100 ${barColor}`}
                      style={{ height: `${value * 2.2}px` }}
                    />
                  </div>
                );
              })}
            </div>

            {/* Visual Legend */}
            <div className="flex items-center justify-between pt-3 border-t border-stone-800 text-[11px] text-stone-400">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded bg-indigo-500"></span> Unsorted
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded bg-amber-400"></span> Active Comparison
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded bg-emerald-400"></span> In Place (Sorted)
                </span>
              </div>
              <span className="font-mono text-stone-400">Elements $N = {arraySize}$</span>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 text-blue-950">
              <span className="text-[10px] uppercase font-bold text-blue-700 block">Comparisons</span>
              <span className="text-base font-extrabold font-mono">{comparisonsCount}</span>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-100 text-amber-950">
              <span className="text-[10px] uppercase font-bold text-amber-700 block">Element Swaps</span>
              <span className="text-base font-extrabold font-mono">{swapsCount}</span>
            </div>
            <div className="p-3 rounded-xl bg-purple-50 border border-purple-100 text-purple-950">
              <span className="text-[10px] uppercase font-bold text-purple-700 block">Worst Case Big-O</span>
              <span className="text-base font-extrabold font-mono">O(N²) = {Math.pow(arraySize, 2)}</span>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-950">
              <span className="text-[10px] uppercase font-bold text-emerald-700 block">Merge/Quick Big-O</span>
              <span className="text-base font-extrabold font-mono">O(N log N) ≈ {Math.round(arraySize * Math.log2(arraySize))}</span>
            </div>
          </div>
        </div>

        {/* Right: Controls & AI Connection */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-4">
            <h4 className="font-bold text-xs uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-blue-600" />
              <span>Algorithm Parameters</span>
            </h4>

            {/* Array Size */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-stone-600 font-medium">Array Size ($N$):</span>
                <span className="font-mono font-bold text-stone-900">{arraySize} items</span>
              </div>
              <input
                type="range"
                min={8}
                max={28}
                step={2}
                value={arraySize}
                disabled={isSorting}
                onChange={(e) => setArraySize(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>

            {/* Algorithm Selector */}
            <div className="space-y-1.5">
              <span className="text-xs text-stone-600 font-medium">Select Algorithm:</span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={() => setAlgorithm('bubble')}
                  className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    algorithm === 'bubble' ? 'bg-blue-600 text-white shadow-xs' : 'bg-white text-stone-700 border border-stone-200'
                  }`}
                >
                  Bubble Sort
                </button>
                <button
                  onClick={() => setAlgorithm('quick')}
                  className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    algorithm === 'quick' ? 'bg-blue-600 text-white shadow-xs' : 'bg-white text-stone-700 border border-stone-200'
                  }`}
                >
                  Quick Sort
                </button>
              </div>
            </div>
          </div>

          {/* AI Bridge Box */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950 text-white space-y-2.5 shadow-sm">
            <div className="flex items-center gap-2 text-indigo-300 font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-blue-400" />
              <span>Transformer Scaling Bridge</span>
            </div>
            <h5 className="font-bold text-sm text-stone-100">
              The Quadratic O(N²) Transformer Attention Bottleneck
            </h5>
            <p className="text-xs text-stone-300 leading-relaxed">
              In Self-Attention, every token must compute a dot product with every other token in the prompt. For a sequence length N, the attention matrix requires N × N = N² operations!
              <code className="block p-1.5 bg-black/40 rounded mt-1.5 font-mono text-[10px] text-blue-300">
                Complexity = O(N² · d_k)
              </code>
              Just like Bubble Sort slows down exponentially when N doubles, increasing context from 8k to 128k tokens quadruples memory by (16)² = 256×. 
              Algorithms like FlashAttention use tiling to optimize memory bandwidth from O(N²) to hardware-efficient IO!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
