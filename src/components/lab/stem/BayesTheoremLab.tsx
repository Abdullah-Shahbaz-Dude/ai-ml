"use client";
import React, { useState } from 'react';
import { 
  BarChart2, 
  RotateCcw, 
  Sparkles, 
  BookOpen, 
  Sliders, 
  CheckCircle2, 
  AlertTriangle,
  Layers
} from 'lucide-react';

interface BayesTheoremLabProps {
  onOpenChapter?: (chapterKey: string) => void;
}

export const BayesTheoremLab: React.FC<BayesTheoremLabProps> = ({ onOpenChapter }) => {
  // Scenario: Medical Test or Spam Classifier
  // Prior probability P(A): Prevalence of condition in population (e.g. 1%)
  const [priorPct, setPriorPct] = useState<number>(2); // 2%
  // True Positive Rate (Sensitivity): P(Test + | Condition A) (e.g. 95%)
  const [sensitivityPct, setSensitivityPct] = useState<number>(95); // 95%
  // False Positive Rate: P(Test + | Not A) (e.g. 5%)
  const [falsePositivePct, setFalsePositivePct] = useState<number>(5); // 5%

  const population = 10000;

  // Actual diseased / spam:
  const actualA = Math.round(population * (priorPct / 100));
  const actualNotA = population - actualA;

  // Test positive outcomes:
  const truePositives = Math.round(actualA * (sensitivityPct / 100));
  const falseNegatives = actualA - truePositives;

  const falsePositives = Math.round(actualNotA * (falsePositivePct / 100));
  const trueNegatives = actualNotA - falsePositives;

  const totalPositives = truePositives + falsePositives;

  // Bayes' Theorem Posterior P(A | +):
  // P(A | +) = P(+ | A) * P(A) / P(+)
  const posteriorProbabilityPct = totalPositives > 0
    ? ((truePositives / totalPositives) * 100)
    : 0;

  return (
    <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-5">
        <div className="flex items-start gap-3.5">
          <div className="p-3 rounded-2xl bg-violet-50 text-violet-700 border border-violet-100 shadow-xs">
            <BarChart2 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xl font-bold text-stone-900 font-['Sora',sans-serif]">
                Bayes' Theorem & Probabilistic Inference Engine
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-violet-50 text-violet-800 border border-violet-200">
                Mathematics • Class 12 Chapter 7 Probability
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Master conditional probability and Bayesian updating: <strong>P(A|B) = [P(B|A) · P(A)] / P(B)</strong>. 
              Discover why even high-accuracy tests yield counterintuitive posterior results (the Base Rate Fallacy) and how this powers 
              <strong>Naive Bayes classifiers, Bayesian Neural Networks, and LLM uncertainty quantification</strong>.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => { setPriorPct(2); setSensitivityPct(95); setFalsePositivePct(5); }}
            className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors cursor-pointer"
            title="Reset to Standard Medical Screening Case"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          {onOpenChapter && (
            <button
              onClick={() => onOpenChapter('math-12-c07')}
              className="px-3 py-2 rounded-xl bg-violet-50 hover:bg-violet-100 text-violet-800 text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer border border-violet-200"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Ch 7 Probability</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Sandbox Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: 10,000 Population Visual Grid & Confusion Matrix */}
        <div className="lg:col-span-8 space-y-4">
          <div className="p-6 rounded-2xl bg-[#090d18] text-white border border-stone-800 space-y-5 shadow-inner">
            <div className="flex items-center justify-between text-xs">
              <span className="text-stone-300 font-bold uppercase tracking-wider text-[11px]">
                Synthetic Population Distribution (10,000 Individuals)
              </span>
              <span className="font-mono text-amber-400">
                Prior P(A) = {priorPct}% • Total Positive Alerts = {totalPositives}
              </span>
            </div>

            {/* Confusion Matrix Visual Breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {/* True Positive */}
              <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-200 space-y-1">
                <div className="flex items-center justify-between font-bold">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>True Positives (TP)</span>
                  </span>
                  <span className="font-mono text-base">{truePositives}</span>
                </div>
                <p className="text-[11px] text-emerald-300/80">
                  Actually have condition A AND test flagged positive.
                </p>
              </div>

              {/* False Positive */}
              <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-200 space-y-1">
                <div className="flex items-center justify-between font-bold">
                  <span className="flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-rose-400" />
                    <span>False Positives (FP)</span>
                  </span>
                  <span className="font-mono text-base">{falsePositives}</span>
                </div>
                <p className="text-[11px] text-rose-300/80">
                  Healthy individuals who falsely tested positive (False Alarms).
                </p>
              </div>

              {/* False Negative */}
              <div className="p-4 rounded-xl bg-stone-900 border border-stone-800 text-stone-300 space-y-1">
                <div className="flex items-center justify-between font-bold">
                  <span>False Negatives (FN)</span>
                  <span className="font-mono text-base text-amber-400">{falseNegatives}</span>
                </div>
                <p className="text-[11px] text-stone-400">
                  Had condition A but test missed it (Type II error).
                </p>
              </div>

              {/* True Negative */}
              <div className="p-4 rounded-xl bg-stone-900 border border-stone-800 text-stone-300 space-y-1">
                <div className="flex items-center justify-between font-bold">
                  <span>True Negatives (TN)</span>
                  <span className="font-mono text-base text-cyan-400">{trueNegatives}</span>
                </div>
                <p className="text-[11px] text-stone-400">
                  Healthy individuals correctly cleared by the test.
                </p>
              </div>
            </div>

            {/* Posterior Probability Highlight Card */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-violet-900/80 to-indigo-900/80 border border-violet-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-violet-300">
                  Posterior Probability P(Condition | Positive Test):
                </span>
                <h4 className="text-xl sm:text-2xl font-black font-mono text-white mt-0.5">
                  {posteriorProbabilityPct.toFixed(1)}%
                </h4>
                <p className="text-[11px] text-violet-200 mt-1 max-w-md">
                  Even with a 95% accurate test, if you test positive, there is only a <strong>{posteriorProbabilityPct.toFixed(1)}% chance</strong> you actually have condition A due to low prior prevalence!
                </p>
              </div>

              <div className="p-3 rounded-xl bg-black/40 border border-violet-400/20 font-mono text-[11px] text-stone-300 shrink-0">
                <div>TP / (TP + FP)</div>
                <div className="text-white font-bold">{truePositives} / ({truePositives} + {falsePositives})</div>
              </div>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-violet-50 border border-violet-100 text-violet-950">
              <span className="text-[10px] uppercase font-bold text-violet-700 block">Prior P(A)</span>
              <span className="text-base font-extrabold font-mono">{priorPct}%</span>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-950">
              <span className="text-[10px] uppercase font-bold text-emerald-700 block">Sensitivity</span>
              <span className="text-base font-extrabold font-mono">{sensitivityPct}%</span>
            </div>
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-100 text-rose-950">
              <span className="text-[10px] uppercase font-bold text-rose-700 block">False Alarm Rate</span>
              <span className="text-base font-extrabold font-mono">{falsePositivePct}%</span>
            </div>
            <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-950">
              <span className="text-[10px] uppercase font-bold text-indigo-700 block">Posterior P(A|+)</span>
              <span className="text-base font-extrabold font-mono text-indigo-800">{posteriorProbabilityPct.toFixed(1)}%</span>
            </div>
          </div>
        </div>

        {/* Right: Controls & AI Connection */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-4">
            <h4 className="font-bold text-xs uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-violet-600" />
              <span>Bayesian Prior & Likelihood Controls</span>
            </h4>

            {/* Prior Probability */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-stone-600 font-medium">Prior Base Rate P(A):</span>
                <span className="font-mono font-bold text-stone-900">{priorPct}%</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={20}
                step={0.5}
                value={priorPct}
                onChange={(e) => setPriorPct(Number(e.target.value))}
                className="w-full accent-violet-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-stone-400 font-mono">
                <span>0.5% (Rare Condition)</span>
                <span>20% (Common)</span>
              </div>
            </div>

            {/* Sensitivity */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-stone-600 font-medium">True Positive Sensitivity P(+|A):</span>
                <span className="font-mono font-bold text-stone-900">{sensitivityPct}%</span>
              </div>
              <input
                type="range"
                min={70}
                max={99}
                step={1}
                value={sensitivityPct}
                onChange={(e) => setSensitivityPct(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
            </div>

            {/* False Positive Rate */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-stone-600 font-medium">False Positive Rate P(+|¬A):</span>
                <span className="font-mono font-bold text-stone-900">{falsePositivePct}%</span>
              </div>
              <input
                type="range"
                min={1}
                max={25}
                step={1}
                value={falsePositivePct}
                onChange={(e) => setFalsePositivePct(Number(e.target.value))}
                className="w-full accent-rose-500 cursor-pointer"
              />
            </div>
          </div>

          {/* AI Connection Box */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-violet-950 to-stone-900 text-white space-y-2.5 shadow-sm">
            <div className="flex items-center gap-2 text-violet-300 font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Bayesian Machine Learning Bridge</span>
            </div>
            <h5 className="font-bold text-sm text-stone-100">
              From Spam Filters to Bayesian Optimization
            </h5>
            <p className="text-xs text-stone-300 leading-relaxed">
              Every spam filter calculates word log-likelihoods using <strong>Naive Bayes: P(Spam|words) ∝ P(Spam) · ∏ P(w_i|Spam)</strong>. 
              In frontier research, <strong>Bayesian Neural Networks (BNNs)</strong> treat neural weights as probability distributions rather than static floats, 
              enabling self-driving cars and medical diagnostic models to output <strong>calibrated uncertainty scores: "I am only 42% confident"</strong>!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
