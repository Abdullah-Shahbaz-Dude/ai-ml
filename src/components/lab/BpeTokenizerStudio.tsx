"use client";
import React, { useState, useMemo } from 'react';
import { 
  Sparkles, 
  RotateCcw, 
  Play, 
  Binary, 
  Layers, 
  Scissors, 
  Sliders, 
  CheckCircle2,
  BookOpen
} from 'lucide-react';

interface BpeTokenizerStudioProps {
  onOpenChapter?: (chapterKey: string) => void;
}

const PRESET_TEXTS = [
  { label: 'English AI', text: 'transformers attention neural network intelligence' },
  { label: 'Python Code', text: 'def compute_loss(y_true, y_pred):\n    return ((y_true - y_pred) ** 2).mean()' },
  { label: 'Repeated Subwords', text: 'low lower lowest widening wider widest' },
  { label: 'Multilingual Math', text: 'Calculus: f(x) = x² + 2x + 1 where x ∈ ℝ' }
];

export const BpeTokenizerStudio: React.FC<BpeTokenizerStudioProps> = ({ onOpenChapter }) => {
  const [inputText, setInputText] = useState<string>(PRESET_TEXTS[0].text);
  const [mergeStepsCount, setMergeStepsCount] = useState<number>(3);

  // Initial tokenization: split into individual characters (keeping spaces marked)
  const initialTokens = useMemo(() => {
    return inputText.split('').map(ch => (ch === ' ' ? 'Ġ' : ch));
  }, [inputText]);

  // Simulate BPE merge steps:
  // Step 1: Count most frequent adjacent pair
  // Step 2: Replace adjacent pair with merged token
  const { mergedTokens, mergeHistory } = useMemo(() => {
    let tokens = [...initialTokens];
    const history: { pair: string; merged: string; count: number }[] = [];

    for (let step = 0; step < mergeStepsCount; step++) {
      if (tokens.length < 2) break;

      // Count pairs
      const pairCounts: Record<string, number> = {};
      for (let i = 0; i < tokens.length - 1; i++) {
        const pairKey = `${tokens[i]}|||${tokens[i + 1]}`;
        pairCounts[pairKey] = (pairCounts[pairKey] || 0) + 1;
      }

      // Find top pair
      let bestPair = '';
      let bestCount = 0;
      for (const [pair, count] of Object.entries(pairCounts)) {
        if (count > bestCount) {
          bestCount = count;
          bestPair = pair;
        }
      }

      if (bestCount < 2 && step > 0) {
        // If no frequent pair left, break
        break;
      }

      if (!bestPair) break;

      const [first, second] = bestPair.split('|||');
      const mergedVal = first + second;

      history.push({
        pair: `("${first}", "${second}")`,
        merged: `"${mergedVal}"`,
        count: bestCount
      });

      // Perform merge
      const newTokens: string[] = [];
      for (let i = 0; i < tokens.length; i++) {
        if (i < tokens.length - 1 && tokens[i] === first && tokens[i + 1] === second) {
          newTokens.push(mergedVal);
          i++; // skip next
        } else {
          newTokens.push(tokens[i]);
        }
      }
      tokens = newTokens;
    }

    return { mergedTokens: tokens, mergeHistory: history };
  }, [initialTokens, mergeStepsCount]);

  const tokenColors = [
    'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
    'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    'bg-amber-500/20 text-amber-300 border-amber-500/40',
    'bg-purple-500/20 text-purple-300 border-purple-500/40',
    'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
    'bg-rose-500/20 text-rose-300 border-rose-500/40'
  ];

  const charCount = inputText.length;
  const tokenCount = mergedTokens.length;
  const compressionRatio = charCount > 0 ? (charCount / tokenCount).toFixed(2) : '1.0';

  return (
    <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-5">
        <div className="flex items-start gap-3.5">
          <div className="p-3 rounded-2xl bg-indigo-50 text-indigo-700 border border-indigo-100 shadow-xs">
            <Binary className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xl font-bold text-stone-900 font-['Sora',sans-serif]">
                Byte-Pair Encoding (BPE) Subword Tokenizer Studio
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                AI / ML • Natural Language Processing (LLM Tokenizer)
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Experience the foundational tokenization algorithm powering <strong>GPT-4 (tiktoken), Llama 3 (128k vocab), and DeepSeek</strong>. 
              Watch individual characters iteratively fuse into common subword tokens via frequency bigram merging.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => { setInputText(PRESET_TEXTS[0].text); setMergeStepsCount(3); }}
            className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors cursor-pointer"
            title="Reset Tokenizer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          {onOpenChapter && (
            <button
              onClick={() => onOpenChapter('cs-11-c04')}
              className="px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer border border-indigo-200"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Strings & Encoding</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Sandbox Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Token Display & Vocabulary Merge History */}
        <div className="lg:col-span-8 space-y-4">
          <div className="p-6 rounded-2xl bg-[#080d1a] border border-stone-800 text-white space-y-5 shadow-inner">
            <div className="flex items-center justify-between text-xs">
              <span className="text-stone-300 font-bold uppercase tracking-wider text-[11px]">
                Tokenized Output ({mergedTokens.length} Tokens)
              </span>
              <span className="font-mono text-cyan-400">
                Compression: ~{compressionRatio} chars / token
              </span>
            </div>

            {/* Tokenized Chips Ribbon */}
            <div className="p-4 rounded-xl bg-black/40 border border-stone-800 flex flex-wrap gap-1.5 min-h-[100px] items-center">
              {mergedTokens.map((tok, idx) => {
                const colorStyle = tokenColors[idx % tokenColors.length];
                return (
                  <span
                    key={idx}
                    className={`px-2 py-1 rounded-lg border font-mono text-xs flex items-center shadow-xs transition-all ${colorStyle}`}
                    title={`Token #${idx} | Length: ${tok.length}`}
                  >
                    {tok}
                  </span>
                );
              })}
            </div>

            {/* Merge History Log */}
            <div className="space-y-2 pt-2 border-t border-stone-800">
              <span className="text-[10px] uppercase font-mono text-stone-400 tracking-wider">
                Iterative BPE Merge Log:
              </span>
              {mergeHistory.length === 0 ? (
                <p className="text-xs text-stone-500 font-mono italic">
                  Raw character stage (0 merges applied). Increase the merge step slider to fuse tokens.
                </p>
              ) : (
                <div className="space-y-1">
                  {mergeHistory.map((step, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs font-mono text-stone-300">
                      <span className="w-5 h-5 rounded-full bg-indigo-600/30 text-indigo-400 flex items-center justify-center text-[10px]">
                        {idx + 1}
                      </span>
                      <span>Merged frequent bigram {step.pair}</span>
                      <span className="text-stone-500">→</span>
                      <span className="text-emerald-400 font-bold">{step.merged}</span>
                      <span className="text-[10px] text-stone-500">({step.count} occurrences)</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-950">
              <span className="text-[10px] uppercase font-bold text-indigo-700 block">Total Tokens</span>
              <span className="text-base font-extrabold font-mono">{tokenCount} tokens</span>
            </div>
            <div className="p-3 rounded-xl bg-cyan-50 border border-cyan-100 text-cyan-950">
              <span className="text-[10px] uppercase font-bold text-cyan-700 block">Raw Characters</span>
              <span className="text-base font-extrabold font-mono">{charCount} chars</span>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-950">
              <span className="text-[10px] uppercase font-bold text-emerald-700 block">Compression Ratio</span>
              <span className="text-base font-extrabold font-mono">{compressionRatio}x</span>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-100 text-amber-950">
              <span className="text-[10px] uppercase font-bold text-amber-700 block">BPE Merges</span>
              <span className="text-base font-extrabold font-mono">{mergeStepsCount} steps</span>
            </div>
          </div>
        </div>

        {/* Right: Text Input & Preset Controls */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-3.5">
            <h4 className="font-bold text-xs uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-indigo-600" />
              <span>Tokenizer Inputs</span>
            </h4>

            {/* Input Text Box */}
            <div className="space-y-1">
              <span className="text-xs text-stone-600 font-medium">Input Prompt Text:</span>
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                rows={3}
                className="w-full p-2.5 rounded-xl bg-white border border-stone-300 text-xs font-mono focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Merge Iteration Slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-stone-600 font-medium">Merge Steps:</span>
                <span className="font-mono font-bold text-stone-900">{mergeStepsCount}</span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                step={1}
                value={mergeStepsCount}
                onChange={(e) => setMergeStepsCount(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>

            {/* Quick Presets */}
            <div className="space-y-1">
              <span className="text-xs text-stone-600 font-medium">Preset Corpus Texts:</span>
              <div className="grid grid-cols-2 gap-1.5">
                {PRESET_TEXTS.map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => setInputText(p.text)}
                    className="p-1.5 rounded-lg bg-white border border-stone-200 hover:border-indigo-400 text-[11px] text-stone-800 text-left font-medium transition-colors cursor-pointer truncate"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* AI Connection Box */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-950 to-stone-900 text-white space-y-2.5 shadow-sm">
            <div className="flex items-center gap-2 text-indigo-300 font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Tiktoken & Llama 3 Architecture</span>
            </div>
            <h5 className="font-bold text-sm text-stone-100">
              Why Tokenization Governs LLM Behavior
            </h5>
            <p className="text-xs text-stone-300 leading-relaxed">
              LLMs do not read words; they process BPE integer IDs! 
              The leading prefix <code>Ġ</code> denotes whitespace. When tokenizers encounter rare languages or ASCII art, 
              tokens fragment into single bytes, multiplying inference cost and latency. 
              Upgrading from Llama 2 (32k vocab) to Llama 3 (128k vocab) improved compression by <strong>15% across all programming languages</strong>!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
