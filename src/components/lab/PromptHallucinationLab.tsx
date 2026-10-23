"use client";
import React, { useState } from 'react';
import { 
  Sparkles, 
  RotateCcw, 
  Cpu, 
  CheckCircle2, 
  AlertTriangle, 
  HelpCircle, 
  ArrowRight,
  ShieldCheck,
  BrainCircuit,
  Database
} from 'lucide-react';

interface PromptHallucinationLabProps {
  onOpenChapter?: (key: string) => void;
}

type PromptStrategy = 'zero-shot' | 'few-shot' | 'cot' | 'rag-grounded';

interface TestCase {
  id: string;
  subject: string;
  question: string;
  groundTruth: string;
  strategies: Record<PromptStrategy, {
    output: string;
    reasoning?: string[];
    isAccurate: boolean;
    hallucinationRisk: 'High' | 'Medium' | 'Low' | 'Zero';
    confidence: number;
    tokensUsed: number;
  }>;
}

const TEST_CASES: TestCase[] = [
  {
    id: 'physics-kinematics',
    subject: 'Physics (Class 11)',
    question: 'A 2 kg stone is dropped from a 45 m cliff. Taking g = 9.8 m/s², what is its impact velocity and time of fall?',
    groundTruth: 't = √(2h/g) = √(90/9.8) ≈ 3.03 s; v = gt = 9.8 × 3.03 ≈ 29.7 m/s',
    strategies: {
      'zero-shot': {
        output: 'The time of fall is 3 seconds and the velocity is 30 m/s (approximating g = 10 m/s²).',
        isAccurate: false,
        hallucinationRisk: 'Medium',
        confidence: 68,
        tokensUsed: 42
      },
      'few-shot': {
        output: 'Using standard equations: Time t = 3.03 seconds; Impact velocity v = 29.70 m/s.',
        isAccurate: true,
        hallucinationRisk: 'Low',
        confidence: 84,
        tokensUsed: 110
      },
      'cot': {
        output: 'Step 1: Formula h = 1/2 gt² → t = √(2h/g)\nStep 2: t = √(2 × 45 / 9.8) = √(90 / 9.8) = √9.1837 = 3.0305 s\nStep 3: Velocity v = gt = 9.8 × 3.0305 = 29.699 m/s.\nFinal Answer: t = 3.03 s, v = 29.7 m/s.',
        reasoning: [
          'Identify formula relating height to time under uniform gravity',
          'Substitute h=45 and g=9.8 into radical',
          'Calculate impact velocity from final velocity equation v=gt'
        ],
        isAccurate: true,
        hallucinationRisk: 'Low',
        confidence: 96,
        tokensUsed: 235
      },
      'rag-grounded': {
        output: '[Verified with Class 11 Physics Textbook Ch 3 & SymPy]\nt = 3.0305 seconds (exact: √(90/9.8) s)\nv = 29.6989 m/s (exact: √(2 × 9.8 × 45) m/s)\nZero hallucination verified against FBISE curriculum reference.',
        reasoning: [
          'Retrieved FBISE Physics 11 Chapter 3 equations of motion',
          'Executed exact floating-point evaluation in Python sandbox',
          'Verified mass m=2kg is irrelevant to fall time under vacuum'
        ],
        isAccurate: true,
        hallucinationRisk: 'Zero',
        confidence: 99,
        tokensUsed: 310
      }
    }
  },
  {
    id: 'chem-stoichiometry',
    subject: 'Chemistry (Class 11)',
    question: 'How many grams of H₂O are produced when 16 g of CH₄ reacts with 32 g of O₂ in combustion CH₄ + 2O₂ → CO₂ + 2H₂O?',
    groundTruth: 'Molar masses: CH₄=16g/mol (1 mol), O₂=32g/mol (1 mol). Limiting reactant is O₂ (needs 2 mol). 1 mol O₂ produces 1 mol H₂O = 18 g.',
    strategies: {
      'zero-shot': {
        output: '16 g of CH₄ produces 36 g of water because 1 mol CH₄ yields 2 mol H₂O (2 × 18 = 36 g).',
        isAccurate: false,
        hallucinationRisk: 'High',
        confidence: 92, // Hallucinated high confidence despite missing limiting reactant!
        tokensUsed: 54
      },
      'few-shot': {
        output: 'Combustion yields 18 g of H₂O because oxygen is the limiting reactant.',
        isAccurate: true,
        hallucinationRisk: 'Medium',
        confidence: 82,
        tokensUsed: 98
      },
      'cot': {
        output: 'Step 1: Calculate moles: CH₄ = 16g / 16g/mol = 1.0 mol; O₂ = 32g / 32g/mol = 1.0 mol.\nStep 2: Stoichiometric ratio: 1 mol CH₄ requires 2.0 mol O₂. We only have 1.0 mol O₂, so O₂ is the LIMITING REACTANT.\nStep 3: From equation: 2 mol O₂ → 2 mol H₂O (1:1 ratio). Thus 1.0 mol O₂ yields 1.0 mol H₂O.\nStep 4: Mass = 1.0 mol × 18 g/mol = 18.0 g H₂O.',
        reasoning: [
          'Check molar masses for both reactants',
          'Determine limiting reagent by comparing stoichiometric demand',
          'Recognize oxygen shortage cuts theoretical yield in half'
        ],
        isAccurate: true,
        hallucinationRisk: 'Low',
        confidence: 97,
        tokensUsed: 285
      },
      'rag-grounded': {
        output: '[Grounded in Class 11 Chemistry Limiting Reagents Chapter 1]\nLimiting reactant: O₂ (1.0 mol available vs 2.0 mol required).\nActual water yield: 18.015 g (1.0 mol H₂O).\nUnreacted excess CH₄: 8.0 g (0.5 mol remaining).',
        reasoning: [
          'Extracted balanced stoichiometric coefficients from database',
          'Checked limiting reagent condition via formal chemical logic solver',
          'Validated unreacted excess reagent mass balance'
        ],
        isAccurate: true,
        hallucinationRisk: 'Zero',
        confidence: 100,
        tokensUsed: 340
      }
    }
  }
];

export const PromptHallucinationLab: React.FC<PromptHallucinationLabProps> = ({ onOpenChapter }) => {
  const [selectedCaseId, setSelectedCaseId] = useState<string>('chem-stoichiometry');
  const [activeStrategy, setActiveStrategy] = useState<PromptStrategy>('cot');

  const currentCase = TEST_CASES.find(c => c.id === selectedCaseId) || TEST_CASES[0];
  const currentResult = currentCase.strategies[activeStrategy];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-6 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-amber-500/10 text-amber-700 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
                <BrainCircuit className="w-4 h-4" />
                Modern AI Systems: Reasoning & Hallucination Mitigation
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-mono font-bold">
                Frontier 2026
              </span>
            </div>
            <h3 className="text-xl font-extrabold text-stone-900 mt-2">
              Prompt Engineering, Chain-of-Thought (CoT) & Hallucination Elimination
            </h3>
            <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Compare how Zero-Shot, Few-Shot, Chain-of-Thought (CoT) reasoning, and Retrieval-Augmented Grounding (RAG) 
              perform on deceptive high-school STEM questions where naive LLMs hallucinate incorrect answers with high confidence!
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setSelectedCaseId('chem-stoichiometry');
                setActiveStrategy('cot');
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
          <div className={`p-3 rounded-2xl border ${
            currentResult.isAccurate
              ? 'bg-emerald-50 border-emerald-100 text-emerald-950'
              : 'bg-rose-50 border-rose-100 text-rose-950'
          }`}>
            <span className="text-[10px] uppercase font-bold block">Factual Accuracy</span>
            <span className="text-lg font-black font-mono">
              {currentResult.isAccurate ? '✓ Exact Correct' : '✗ Hallucination'}
            </span>
            <span className="text-[10px] block mt-0.5">
              {currentResult.isAccurate ? 'Passes curriculum check' : 'Failed limiting reagent / units'}
            </span>
          </div>
          <div className="p-3 rounded-2xl bg-amber-50 border border-amber-100 text-amber-950">
            <span className="text-[10px] uppercase font-bold text-amber-700 block">Hallucination Vulnerability</span>
            <span className="text-lg font-black font-mono">{currentResult.hallucinationRisk} Risk</span>
            <span className="text-[10px] text-amber-600 block mt-0.5">Confidence calibration safety</span>
          </div>
          <div className="p-3 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-950">
            <span className="text-[10px] uppercase font-bold text-indigo-700 block">Calibrated Confidence</span>
            <span className="text-lg font-black font-mono">{currentResult.confidence}%</span>
            <span className="text-[10px] text-indigo-600 block mt-0.5">Model internal probability</span>
          </div>
          <div className="p-3 rounded-2xl bg-purple-50 border border-purple-100 text-purple-950">
            <span className="text-[10px] uppercase font-bold text-purple-700 block">Compute / Token Cost</span>
            <span className="text-lg font-black font-mono">{currentResult.tokensUsed} Tokens</span>
            <span className="text-[10px] text-purple-600 block mt-0.5">Inference FLOP budget</span>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls Column */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-white border border-stone-200 shadow-xs space-y-5">
          <h4 className="font-bold text-sm text-stone-900 flex items-center gap-2">
            <BrainCircuit className="w-4 h-4 text-amber-600" />
            <span>Select Benchmark Problem & Prompt Strategy</span>
          </h4>

          {/* Test Case Selector */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-stone-700 block">Deceptive Pakistani Syllabus Benchmark:</span>
            <div className="space-y-1.5">
              {TEST_CASES.map((tc) => (
                <button
                  key={tc.id}
                  onClick={() => setSelectedCaseId(tc.id)}
                  className={`w-full p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    selectedCaseId === tc.id
                      ? 'border-amber-500 bg-amber-50 text-amber-950 font-bold ring-2 ring-amber-200'
                      : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                  }`}
                >
                  <span className="text-[10px] font-mono uppercase text-amber-700 block">{tc.subject}</span>
                  <span className="text-xs font-semibold line-clamp-1 mt-0.5 block">{tc.question}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Strategy Selector */}
          <div className="space-y-2 pt-2 border-t border-stone-100">
            <span className="text-xs font-semibold text-stone-700 block">Prompting & Reasoning Architecture:</span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { id: 'zero-shot', label: 'Zero-Shot Prompting', sub: 'Direct generation (High hallucination)' },
                { id: 'few-shot', label: 'Few-Shot (In-Context)', sub: '3 input-output examples' },
                { id: 'cot', label: 'Chain-of-Thought (CoT)', sub: 'Step-by-step reasoning trace' },
                { id: 'rag-grounded', label: 'RAG Grounded + Code', sub: 'Verified textbook retrieval' }
              ].map((strat) => (
                <button
                  key={strat.id}
                  onClick={() => setActiveStrategy(strat.id as any)}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    activeStrategy === strat.id
                      ? 'border-amber-500 bg-amber-50 text-amber-950 font-bold ring-2 ring-amber-200'
                      : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                  }`}
                >
                  <span className="block text-[11px] font-bold">{strat.label}</span>
                  <span className="text-[9px] text-stone-500 block mt-0.5">{strat.sub}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Prompt Architecture Guide */}
          <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-950 leading-relaxed">
            <strong>Why LLMs Hallucinate on Chemistry & Math:</strong><br />
            Next-token prediction predicts the most <em>plausible-sounding string</em> rather than executing logical arithmetic. 
            In combustion reactions, models frequently ignore limiting reagents because standard textbook training data usually has stoichiometric 2:1 ratios!
          </div>
        </div>

        {/* Output & Reasoning Trace Column */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-slate-950 text-white shadow-md flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-bold font-mono tracking-wider text-slate-200 uppercase">
                Model Response & Internal Reasoning Trace
              </span>
            </div>
            <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold ${
              currentResult.isAccurate ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
            }`}>
              {activeStrategy.toUpperCase()}
            </span>
          </div>

          {/* Model Generated Output Box */}
          <div className="space-y-3">
            <div>
              <span className="text-[10px] text-slate-400 font-mono uppercase block mb-1">
                Prompt Given to Model:
              </span>
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 font-mono">
                {currentCase.question}
              </div>
            </div>

            <div>
              <span className="text-[10px] text-slate-400 font-mono uppercase block mb-1">
                Model Output:
              </span>
              <div className={`p-3.5 rounded-xl border text-xs font-mono leading-relaxed whitespace-pre-wrap ${
                currentResult.isAccurate
                  ? 'bg-emerald-950/40 border-emerald-600/60 text-emerald-100'
                  : 'bg-rose-950/40 border-rose-600/60 text-rose-100'
              }`}>
                {currentResult.output}
              </div>
            </div>

            {/* Step-by-step reasoning trace if present */}
            {currentResult.reasoning && (
              <div>
                <span className="text-[10px] text-amber-400 font-mono uppercase block mb-1">
                  Hidden Reasoning Thoughts (CoT Scaffold):
                </span>
                <div className="space-y-1">
                  {currentResult.reasoning.map((step, idx) => (
                    <div key={idx} className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-slate-300 flex items-start gap-2">
                      <span className="text-amber-400 font-mono font-bold shrink-0">{idx + 1}.</span>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-slate-300 leading-relaxed">
            <strong>Ground Truth Reference:</strong> {currentCase.groundTruth}
          </div>
        </div>
      </div>

      {/* Modern AI Bridge */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 via-amber-950/40 to-slate-900 border border-amber-900/40 text-white shadow-xl space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-amber-500/20 border border-amber-500/30 text-amber-300">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase font-bold text-amber-400 tracking-wider block">
              ⚡ Modern AI & Machine Learning Bridge
            </span>
            <h4 className="text-base font-bold text-white">
              Test-Time Compute Scaling & Reinforcement Learning for Verifiable Reasoning (o1 / R1)
            </h4>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed text-slate-300 pt-2">
          <div className="p-4 rounded-2xl bg-black/40 border border-slate-800 space-y-1.5">
            <span className="font-bold text-amber-300 block text-sm">Test-Time Compute Scaling</span>
            <p>
              Frontier models (OpenAI o1, DeepSeek-R1) shift compute from pre-training to inference time. 
              By spending 20 seconds exploring hundreds of reasoning paths before emitting the final answer, 
              mathematics benchmark accuracy jumps from 60% to 95%!
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-slate-800 space-y-1.5">
            <span className="font-bold text-amber-300 block text-sm">Process Reward Models (PRMs)</span>
            <p>
              Outcome-based reward models only judge if the final answer is right (rewarding lucky guesses). 
              Process Reward Models score <em>every individual intermediate reasoning step</em>, penalizing invalid 
              logic even if the final number matches by coincidence.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-black/40 border border-slate-800 space-y-1.5">
            <span className="font-bold text-amber-300 block text-sm">RAG & Code Sandboxing</span>
            <p>
              Rather than trusting pure probabilistic generation for arithmetic, modern AI systems emit Python code 
              that executes in a sandboxed interpreter, guaranteeing 100% mathematical fidelity.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
