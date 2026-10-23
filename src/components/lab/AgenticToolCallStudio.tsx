"use client";
import React, { useState } from 'react';
import { 
  Terminal, 
  RotateCcw, 
  Play, 
  Sparkles, 
  Code, 
  CheckCircle2, 
  Search, 
  Calculator, 
  Database,
  ArrowRight,
  BookOpen
} from 'lucide-react';

interface AgenticToolCallStudioProps {
  onOpenChapter?: (chapterKey: string) => void;
}

interface AgentStep {
  type: 'thought' | 'action' | 'observation' | 'answer';
  content: string;
  toolName?: string;
  toolArgs?: Record<string, any>;
}

const SCENARIOS = [
  {
    title: 'Calculate Projectile Range in Physics',
    query: 'What is the horizontal range of a ball thrown at 25 m/s at 45 degrees in Islamabad (g = 9.8 m/s²)?',
    steps: [
      {
        type: 'thought',
        content: 'I need to calculate the horizontal range using the formula R = (v₀² · sin(2θ)) / g. I should call the math_calculator tool with v0=25, angle=45, and g=9.8.'
      },
      {
        type: 'action',
        toolName: 'math_calculator',
        toolArgs: { expression: '(25^2 * sin(2 * 45 deg)) / 9.8' },
        content: 'Invoking scientific calculator tool with parameters...'
      },
      {
        type: 'observation',
        toolName: 'math_calculator',
        content: 'Result: 63.7755 meters'
      },
      {
        type: 'thought',
        content: 'The calculator returned 63.78 m. Now I can formulate the final verified explanation with proper units.'
      },
      {
        type: 'answer',
        content: 'The horizontal range of the projectile is approximately 63.78 meters (209.2 feet).'
      }
    ]
  },
  {
    title: 'Query School Exam Database for Chapter 3',
    query: 'Look up past paper question frequency for Class 11 Physics Ch 3 (Motion & Force).',
    steps: [
      {
        type: 'thought',
        content: 'I must query the Pakistani FBISE past papers database to retrieve question distributions for chapter code phys-11-c03.'
      },
      {
        type: 'action',
        toolName: 'sql_database_query',
        toolArgs: { table: 'past_papers', filter: "subject='Physics' AND class=11 AND chapter=3" },
        content: 'Executing SQL query against examination database...'
      },
      {
        type: 'observation',
        toolName: 'sql_database_query',
        content: 'Found: 14 Long Questions (Newton laws, momentum conservation), 28 MCQs, 19 Short Questions across 2018-2025.'
      },
      {
        type: 'thought',
        content: 'I have verified historical FBISE past paper occurrences. Formulating student study priority guidance.'
      },
      {
        type: 'answer',
        content: 'Chapter 3 (Motion & Force) has appeared in 100% of past FBISE exams since 2018, contributing 12 to 16 marks on average.'
      }
    ]
  }
];

export const AgenticToolCallStudio: React.FC<AgenticToolCallStudioProps> = ({ onOpenChapter }) => {
  const [selectedScenarioIdx, setSelectedScenarioIdx] = useState<number>(0);
  const [currentStepIdx, setCurrentStepIdx] = useState<number>(1); // 1-indexed

  const cur = SCENARIOS[selectedScenarioIdx];
  const visibleSteps = cur.steps.slice(0, currentStepIdx);

  const handleNextStep = () => {
    if (currentStepIdx < cur.steps.length) {
      setCurrentStepIdx(prev => prev + 1);
    }
  };

  const handleReset = () => {
    setCurrentStepIdx(1);
  };

  return (
    <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-5">
        <div className="flex items-start gap-3.5">
          <div className="p-3 rounded-2xl bg-cyan-50 text-cyan-700 border border-cyan-100 shadow-xs">
            <Terminal className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xl font-bold text-stone-900 font-['Sora',sans-serif]">
                Agentic AI: Function Calling & ReAct Execution Loops
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-cyan-50 text-cyan-800 border border-cyan-200">
                AI / ML • Autonomous Agents & Tool Use
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Step through the ReAct (Reasoning + Acting) execution lifecycle: <strong>Thought → Action (JSON Tool Call) → Environment Observation → Final Answer</strong>. 
              Understand how agentic loops eliminate hallucinations and connect LLMs to external APIs and databases.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleNextStep}
            disabled={currentStepIdx >= cur.steps.length}
            className="px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-40"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Next Agent Step ({currentStepIdx}/{cur.steps.length})</span>
          </button>
          <button
            onClick={handleReset}
            className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors cursor-pointer"
            title="Restart Agent Trace"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          {onOpenChapter && (
            <button
              onClick={() => onOpenChapter('cs-11-c01')}
              className="px-3 py-2 rounded-xl bg-cyan-50 hover:bg-cyan-100 text-cyan-800 text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer border border-cyan-200"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Agents & Functions</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Sandbox Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: ReAct Execution Trace */}
        <div className="lg:col-span-8 space-y-4">
          <div className="p-6 rounded-2xl bg-[#080d1a] border border-stone-800 text-white space-y-4 shadow-inner min-h-[380px]">
            {/* User Prompt Query */}
            <div className="p-3.5 rounded-xl bg-stone-900 border border-stone-700 space-y-1">
              <span className="text-[10px] uppercase font-mono font-bold text-stone-400">
                User Inquiry Prompt:
              </span>
              <p className="text-xs text-stone-200 font-medium">"{cur.query}"</p>
            </div>

            {/* Stepped Loop Trace */}
            <div className="space-y-3 pt-2">
              {visibleSteps.map((step, idx) => {
                let badge = 'bg-stone-800 text-stone-300';
                let border = 'border-stone-700';

                if (step.type === 'thought') {
                  badge = 'bg-indigo-950 text-indigo-300 border-indigo-700';
                  border = 'border-indigo-900/60';
                } else if (step.type === 'action') {
                  badge = 'bg-amber-950 text-amber-300 border-amber-700';
                  border = 'border-amber-900/60';
                } else if (step.type === 'observation') {
                  badge = 'bg-emerald-950 text-emerald-300 border-emerald-700';
                  border = 'border-emerald-900/60';
                } else if (step.type === 'answer') {
                  badge = 'bg-cyan-950 text-cyan-300 border-cyan-700';
                  border = 'border-cyan-500/60';
                }

                return (
                  <div
                    key={idx}
                    className={`p-3.5 rounded-xl border bg-black/40 space-y-1.5 animate-in fade-in zoom-in-95 duration-100 ${border}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-mono uppercase font-bold border ${badge}`}>
                        Step {idx + 1}: {step.type}
                      </span>
                      {step.toolName && (
                        <span className="text-[11px] font-mono text-cyan-400">
                          Tool: <code>{step.toolName}()</code>
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-stone-200 leading-relaxed font-mono">
                      {step.content}
                    </p>

                    {step.toolArgs && (
                      <div className="p-2 rounded-lg bg-black/60 border border-stone-800 text-[11px] font-mono text-amber-300">
                        <code>{JSON.stringify(step.toolArgs, null, 2)}</code>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-cyan-50 border border-cyan-100 text-cyan-950">
              <span className="text-[10px] uppercase font-bold text-cyan-700 block">Current Step</span>
              <span className="text-base font-extrabold font-mono">{currentStepIdx} of {cur.steps.length}</span>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-100 text-amber-950">
              <span className="text-[10px] uppercase font-bold text-amber-700 block">Tool Calls</span>
              <span className="text-base font-extrabold font-mono">1 Tool Invocation</span>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-950">
              <span className="text-[10px] uppercase font-bold text-emerald-700 block">Hallucination Risk</span>
              <span className="text-base font-extrabold font-mono">0% (Verified)</span>
            </div>
            <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-950">
              <span className="text-[10px] uppercase font-bold text-indigo-700 block">Agent Framework</span>
              <span className="text-base font-extrabold font-mono">ReAct Loop</span>
            </div>
          </div>
        </div>

        {/* Right: Scenario Selector & AI Connection */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
            <h4 className="font-bold text-xs uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
              <Code className="w-3.5 h-3.5 text-cyan-600" />
              <span>Select Agent Scenario</span>
            </h4>

            <div className="space-y-2">
              {SCENARIOS.map((sc, idx) => {
                const isSelected = selectedScenarioIdx === idx;
                return (
                  <button
                    key={idx}
                    onClick={() => { setSelectedScenarioIdx(idx); setCurrentStepIdx(1); }}
                    className={`w-full p-3 rounded-xl text-left border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-cyan-600 text-white font-bold shadow-xs'
                        : 'bg-white text-stone-700 border border-stone-200 hover:border-cyan-300'
                    }`}
                  >
                    <span className="text-xs font-bold block">{sc.title}</span>
                    <span className={`text-[10px] line-clamp-1 mt-0.5 ${isSelected ? 'text-cyan-100' : 'text-stone-400'}`}>
                      {sc.query}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* AI Connection Box */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-cyan-950 to-stone-900 text-white space-y-2.5 shadow-sm">
            <div className="flex items-center gap-2 text-cyan-300 font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>ReAct & Function Calling Bridge</span>
            </div>
            <h5 className="font-bold text-sm text-stone-100">
              How AI Agents Work in Production
            </h5>
            <p className="text-xs text-stone-300 leading-relaxed">
              Modern AI models (like Gemini 1.5, GPT-4, and Claude 3.5) do not attempt mental arithmetic or guess internal database rows. 
              Instead, they output a <strong>structured JSON function signature</strong>. 
              The host application runs the code and feeds the standard output back as an observation, 
              turning the model into a <strong>self-correcting reasoning agent with 100% computational fidelity</strong>!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
