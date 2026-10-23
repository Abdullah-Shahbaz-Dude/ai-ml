"use client";
import React, { useState } from 'react';
import { 
  Cpu, 
  RotateCcw, 
  Play, 
  Sparkles, 
  BookOpen, 
  CheckCircle2, 
  XCircle,
  Sliders,
  Layers
} from 'lucide-react';

interface FiniteAutomataLabProps {
  onOpenChapter?: (chapterKey: string) => void;
}

export const FiniteAutomataLab: React.FC<FiniteAutomataLabProps> = ({ onOpenChapter }) => {
  // Regex Scenario: Identifiers that match even number of zeros ending with 1: (00)*1
  // States: q0 (Start / Even 0s), q1 (Odd 0s), q2 (Accept after '1'), q_err (Trap)
  const [testString, setTestString] = useState<string>('00001');
  const [currentState, setCurrentState] = useState<string>('q0');
  const [executionHistory, setExecutionHistory] = useState<{ char: string; state: string }[]>([]);
  const [isAccepted, setIsAccepted] = useState<boolean | null>(null);

  // Evaluate DFA on input string
  const evaluateDFA = (input: string) => {
    let state = 'q0';
    const history: { char: string; state: string }[] = [{ char: 'START', state: 'q0' }];

    for (let i = 0; i < input.length; i++) {
      const ch = input[i];

      if (state === 'q0') {
        if (ch === '0') state = 'q1';
        else if (ch === '1') state = 'q2';
        else state = 'trap';
      } else if (state === 'q1') {
        if (ch === '0') state = 'q0';
        else state = 'trap';
      } else if (state === 'q2') {
        // Ending state - any further char leads to trap
        state = 'trap';
      } else {
        state = 'trap';
      }

      history.push({ char: ch, state });
    }

    setCurrentState(state);
    setExecutionHistory(history);
    setIsAccepted(state === 'q2');
  };

  const handleRun = () => {
    evaluateDFA(testString);
  };

  const handleReset = () => {
    setTestString('001');
    setCurrentState('q0');
    setExecutionHistory([]);
    setIsAccepted(null);
  };

  return (
    <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-5">
        <div className="flex items-start gap-3.5">
          <div className="p-3 rounded-2xl bg-cyan-50 text-cyan-700 border border-cyan-100 shadow-xs">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xl font-bold text-stone-900 font-['Sora',sans-serif]">
                Theory of Computation: Deterministic Finite Automata (DFA)
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-cyan-50 text-cyan-800 border border-cyan-200">
                CompSci • Formal Languages & Automata
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Explore 5-tuple formal machines <strong>M = (Q, Σ, δ, q₀, F)</strong>. 
              Understand how state transitions validate regular grammars and how this exact mathematical framework enforces 
              <strong>Structured JSON Output Decoding and Subword Tokenizers in Frontier LLMs</strong>.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRun}
            className="px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Trace DFA</span>
          </button>
          <button
            onClick={handleReset}
            className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors cursor-pointer"
            title="Reset Automaton"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          {onOpenChapter && (
            <button
              onClick={() => onOpenChapter('cs-11-c07')}
              className="px-3 py-2 rounded-xl bg-cyan-50 hover:bg-cyan-100 text-cyan-800 text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer border border-cyan-200"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Ch 7 Computation</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Sandbox Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: State Diagram Canvas & Execution Tape */}
        <div className="lg:col-span-8 space-y-4">
          <div className="p-6 rounded-2xl bg-[#080d1a] border border-stone-800 text-white space-y-5 shadow-inner min-h-[360px] flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-stone-400">
              <span className="font-mono text-[11px]">Grammar Rule: L = (00)* 1 (Even number of 0s ending with 1)</span>
              <span className="font-mono text-cyan-400">Current State: {currentState.toUpperCase()}</span>
            </div>

            {/* State Machine Nodes */}
            <div className="flex items-center justify-around py-6 my-auto">
              {/* q0: Start */}
              <div className="flex flex-col items-center gap-1.5">
                <div className={`w-14 h-14 rounded-full border-2 flex items-center justify-center font-mono font-bold text-sm shadow-md transition-all ${
                  currentState === 'q0'
                    ? 'bg-amber-500 border-white text-stone-950 scale-110 ring-4 ring-amber-500/30'
                    : 'bg-stone-900 border-indigo-500/50 text-indigo-200'
                }`}>
                  q₀
                </div>
                <span className="text-[10px] font-mono text-stone-400">Start / Even 0s</span>
              </div>

              {/* Arrow */}
              <div className="text-stone-500 font-mono text-xs flex flex-col items-center">
                <span>'0' ⇄ '0'</span>
                <span>──────►</span>
              </div>

              {/* q1: Odd 0s */}
              <div className="flex flex-col items-center gap-1.5">
                <div className={`w-14 h-14 rounded-full border-2 flex items-center justify-center font-mono font-bold text-sm shadow-md transition-all ${
                  currentState === 'q1'
                    ? 'bg-amber-500 border-white text-stone-950 scale-110 ring-4 ring-amber-500/30'
                    : 'bg-stone-900 border-indigo-500/50 text-indigo-200'
                }`}>
                  q₁
                </div>
                <span className="text-[10px] font-mono text-stone-400">Odd 0s</span>
              </div>

              {/* Arrow */}
              <div className="text-stone-500 font-mono text-xs flex flex-col items-center">
                <span>'1'</span>
                <span>──────►</span>
              </div>

              {/* q2: Accept (Double Ring) */}
              <div className="flex flex-col items-center gap-1.5">
                <div className={`w-14 h-14 rounded-full border-4 border-double flex items-center justify-center font-mono font-bold text-sm shadow-md transition-all ${
                  currentState === 'q2'
                    ? 'bg-emerald-500 border-white text-white scale-110 ring-4 ring-emerald-500/30'
                    : 'bg-stone-900 border-emerald-500/60 text-emerald-200'
                }`}>
                  q₂ ★
                </div>
                <span className="text-[10px] font-mono text-emerald-400">Accept State</span>
              </div>
            </div>

            {/* Execution Tape Trace */}
            {executionHistory.length > 0 && (
              <div className="p-3 rounded-xl bg-black/40 border border-stone-800 space-y-1">
                <span className="text-[10px] font-mono text-stone-400 block uppercase">Transition History:</span>
                <div className="flex items-center gap-2 flex-wrap font-mono text-xs">
                  {executionHistory.map((step, idx) => (
                    <span key={idx} className="flex items-center gap-1 text-stone-300">
                      <span className="px-1.5 py-0.5 rounded bg-stone-800 text-cyan-300">{step.char}</span>
                      <span>→</span>
                      <span className="font-bold text-amber-300">{step.state}</span>
                      {idx < executionHistory.length - 1 && <span className="text-stone-600 font-bold">•</span>}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Outcome Banner */}
            {isAccepted !== null && (
              <div className={`p-3 rounded-xl border text-xs flex items-center gap-2 animate-in fade-in ${
                isAccepted
                  ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200'
                  : 'bg-rose-950/80 border-rose-500 text-rose-200'
              }`}>
                {isAccepted ? <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> : <XCircle className="w-4 h-4 text-rose-400 shrink-0" />}
                <span>
                  {isAccepted
                    ? `String "${testString}" is ACCEPTED by the automaton! (Valid regular language word).`
                    : `String "${testString}" is REJECTED (ended in non-accept state ${currentState.toUpperCase()}).`}
                </span>
              </div>
            )}
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-cyan-50 border border-cyan-100 text-cyan-950">
              <span className="text-[10px] uppercase font-bold text-cyan-700 block">States Count |Q|</span>
              <span className="text-base font-extrabold font-mono">3 States</span>
            </div>
            <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-950">
              <span className="text-[10px] uppercase font-bold text-indigo-700 block">Alphabet (Σ)</span>
              <span className="text-base font-extrabold font-mono">&#123;0, 1&#125;</span>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-950">
              <span className="text-[10px] uppercase font-bold text-emerald-700 block">Accept States (F)</span>
              <span className="text-base font-extrabold font-mono">&#123;q₂&#125;</span>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-100 text-amber-950">
              <span className="text-[10px] uppercase font-bold text-amber-700 block">Status</span>
              <span className="text-base font-extrabold font-mono">
                {isAccepted === null ? 'Ready' : isAccepted ? 'ACCEPTED' : 'REJECTED'}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Input String Tester & AI Connection */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-4">
            <h4 className="font-bold text-xs uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-cyan-600" />
              <span>Input String Tester</span>
            </h4>

            <div className="space-y-1.5">
              <span className="text-xs text-stone-600 font-medium">Binary Input Word:</span>
              <input
                type="text"
                value={testString}
                onChange={(e) => setTestString(e.target.value)}
                placeholder="e.g. 001, 00001, 01..."
                className="w-full px-3 py-2 rounded-xl bg-white border border-stone-300 font-mono text-sm focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div className="space-y-1.5">
              <span className="text-xs text-stone-600 font-medium">Quick Test Cases:</span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={() => { setTestString('001'); evaluateDFA('001'); }}
                  className="p-2 rounded-xl bg-white border border-stone-200 hover:border-cyan-400 text-xs font-mono text-stone-800 transition-colors cursor-pointer"
                >
                  "001" (Valid)
                </button>
                <button
                  onClick={() => { setTestString('00001'); evaluateDFA('00001'); }}
                  className="p-2 rounded-xl bg-white border border-stone-200 hover:border-cyan-400 text-xs font-mono text-stone-800 transition-colors cursor-pointer"
                >
                  "00001" (Valid)
                </button>
                <button
                  onClick={() => { setTestString('01'); evaluateDFA('01'); }}
                  className="p-2 rounded-xl bg-white border border-stone-200 hover:border-rose-400 text-xs font-mono text-rose-700 transition-colors cursor-pointer"
                >
                  "01" (Invalid)
                </button>
                <button
                  onClick={() => { setTestString('000'); evaluateDFA('000'); }}
                  className="p-2 rounded-xl bg-white border border-stone-200 hover:border-rose-400 text-xs font-mono text-rose-700 transition-colors cursor-pointer"
                >
                  "000" (No ending 1)
                </button>
              </div>
            </div>
          </div>

          {/* AI Connection Box */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-cyan-950 to-stone-900 text-white space-y-2.5 shadow-sm">
            <div className="flex items-center gap-2 text-cyan-300 font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Constrained Decoding in vLLM</span>
            </div>
            <h5 className="font-bold text-sm text-stone-100">
              Grammar-Guided JSON Enforcement in AI Serving
            </h5>
            <p className="text-xs text-stone-300 leading-relaxed">
              When an enterprise API demands an LLM output strict JSON schema (e.g. <code>&#123;"score": float&#125;</code>), 
              the inference engine compiles the JSON Schema into a <strong>Deterministic Finite Automaton (DFA)</strong>. 
              At each sampling step, tokens that do not trigger valid DFA transitions are masked out with -∞ probability, 
              guaranteeing <strong>100% syntactically valid JSON output with zero hallucinations</strong>!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
