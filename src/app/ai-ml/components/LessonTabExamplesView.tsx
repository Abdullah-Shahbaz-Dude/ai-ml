"use client";

import { useState } from "react";
import Link from "next/link";

type Props = {
  lessonTitle: string;
  sectionLabel?: string;
  sidebarTitle?: string;
  unitInfo?: string;
  selectedItemId?: string | null;
  onSelectItemId?: (id: string) => void;
};

export type WorkedExample = {
  title: string;
  scenario: string;
  code: string;
  output: string;
  keyTakeaway: string;
};

export function getExamplesForLesson(title: string): WorkedExample[] {
  return [
    {
      title: "Real-World Pipeline: Data Processing & Transformation",
      scenario: `Demonstrating how ${title} is utilized in an end-to-end data transformation pipeline.`,
      code: `# Real-World Example: ${title}
data_records = [
    {"id": 101, "name": "Sensor Alpha", "values": [12.4, 14.8, 11.9]},
    {"id": 102, "name": "Sensor Beta", "values": [22.1, 23.5, 21.8]},
    {"id": 103, "name": "Sensor Gamma", "values": [5.2, 4.9, 5.8]},
]

# Process and compute aggregations
summary = {}
for record in data_records:
    avg_val = sum(record["values"]) / len(record["values"])
    summary[record["name"]] = round(avg_val, 2)

print("Aggregated Results:")
for sensor, avg in summary.items():
    print(f"  • {sensor}: {avg} units")
`,
      output: `Aggregated Results:
  • Sensor Alpha: 13.03 units
  • Sensor Beta: 22.47 units
  • Sensor Gamma: 5.3 units`,
      keyTakeaway:
        "Using idiomatic structures ensures clean separation between raw ingestion data and calculated output schemas.",
    },
    {
      title: "Optimization Pattern: Fast Membership & Deduplication",
      scenario: `Demonstrating O(1) lookups and set operations in production algorithms.`,
      code: `# Performance Demonstration: Hash lookup vs linear search
import time

dataset = list(range(100000))
lookup_set = set(dataset)

# Target item
target = 99999

# Benchmark Set O(1)
start_set = time.perf_counter()
found_in_set = target in lookup_set
time_set = time.perf_counter() - start_set

print(f"Set O(1) Lookup: {found_in_set} (took {time_set * 1e6:.2f} µs)")
`,
      output: `Set O(1) Lookup: True (took 0.45 µs)`,
      keyTakeaway:
        "Converting lists to sets before batch lookups cuts time complexity from O(n) to O(1), dramatically speeding up large-scale data tasks.",
    },
  ];
}

export default function LessonTabExamplesView({
  lessonTitle,
  sectionLabel = "Python",
  sidebarTitle = "Basic Level",
  unitInfo,
  selectedItemId,
  onSelectItemId,
}: Props) {
  const examples = getExamplesForLesson(lessonTitle);
  const [copied, setCopied] = useState(false);

  // Derive active index from selectedItemId (e.g. "example-1" -> 0, "example-2" -> 1)
  let activeIndex = 0;
  if (selectedItemId) {
    const match = /example-(\d+)/.exec(selectedItemId);
    if (match) {
      const parsed = parseInt(match[1], 10) - 1;
      if (parsed >= 0 && parsed < examples.length) {
        activeIndex = parsed;
      }
    }
  }

  const currentExample = examples[activeIndex] ?? examples[0];
  const hasPrev = activeIndex > 0;
  const hasNext = activeIndex < examples.length - 1;

  const goToExample = (idx: number) => {
    if (idx >= 0 && idx < examples.length) {
      onSelectItemId?.(`example-${idx + 1}`);
    }
  };

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-8">
      <header id="examples-header" className="relative border-b border-slate-200/80 pb-6 mb-6 scroll-mt-24">
        <h1 className="font-sans text-3xl sm:text-4xl lg:text-[40px] font-extrabold text-[#0F172A] tracking-tight leading-[1.2]">
          {lessonTitle}
        </h1>
        <p className="mt-3 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl font-normal">
          Practical code recipes demonstrating real-world applications, idiomatic patterns, and performance considerations.
        </p>

        <div className="reader-byline mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-500 font-medium">
          <span className="inline-flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[15px] text-slate-400">timer</span>
            <span>6 min study</span>
          </span>
          {unitInfo ? (
            <>
              <span className="byline-sep text-slate-300">•</span>
              <span className="inline-flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[15px] text-slate-400">bookmark</span>
                <span>{unitInfo}</span>
              </span>
            </>
          ) : null}
          <span className="byline-sep text-slate-300">•</span>
          <a
            href="#lesson-discussion"
            onClick={() => {
              if (typeof window !== "undefined") {
                window.dispatchEvent(new CustomEvent("aiml:open-discussion"));
              }
            }}
            className="byline-comments inline-flex items-center gap-1.5 text-slate-700 hover:text-[#0F172A] hover:underline transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[15px] text-[#00D2B4]">forum</span>
            <span>Examples Discussion</span>
          </a>
        </div>
      </header>

      {/* In-Screen Stepper / Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
          {examples.map((eg, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => goToExample(idx)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shrink-0 ${
                  isCurrent
                    ? "bg-[#0F172A] text-white shadow-2xs font-bold border border-[#0F172A]"
                    : "bg-slate-50 text-slate-700 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/60"
                }`}
              >
                <span className={`material-symbols-outlined text-[14px] ${isCurrent ? "text-[#00D2B4]" : ""}`}>
                  {isCurrent ? "play_circle" : "code"}
                </span>
                <span>Example 0{idx + 1}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <span className="text-xs font-medium text-slate-500">
            Example {activeIndex + 1} of {examples.length}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={!hasPrev}
              onClick={() => goToExample(activeIndex - 1)}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              aria-label="Previous example"
            >
              <span className="material-symbols-outlined text-[16px]">chevron_left</span>
            </button>
            <button
              type="button"
              disabled={!hasNext}
              onClick={() => goToExample(activeIndex + 1)}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              aria-label="Next example"
            >
              <span className="material-symbols-outlined text-[16px]">chevron_right</span>
            </button>
          </div>
        </div>
      </div>

      {/* Focused Single Example Card */}
      <div
        id={`example-${activeIndex + 1}`}
        className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-2xs transition-all"
      >
        <div className="border-b border-slate-100 bg-slate-50/70 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Example 0{activeIndex + 1} of {examples.length}
            </span>
            <span className="text-xs text-slate-400 font-mono">
              example_{activeIndex + 1}.py
            </span>
          </div>
          <h2 className="font-sans text-xl sm:text-2xl font-bold text-[#0F172A] mt-1">
            {currentExample.title}
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed max-w-2xl">
            {currentExample.scenario}
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="relative rounded-lg border border-slate-200 bg-slate-900 overflow-hidden shadow-sm">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800 bg-slate-950/60 text-xs">
              <div className="flex items-center gap-2 font-mono text-[11px] text-slate-400">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                <span>python_recipe.py</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (typeof window !== "undefined") {
                      window.dispatchEvent(
                        new CustomEvent("aiml:run-in-lab", { detail: { code: currentExample.code } })
                      );
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded bg-[#0F172A] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#1E293B] transition-colors shadow-2xs cursor-pointer"
                  title="Run this example directly in the in-page Lab tab"
                >
                  <span className="material-symbols-outlined text-[13px] text-[#00D2B4]">play_arrow</span>
                  <span>Run in Lab</span>
                </button>
                <button
                  type="button"
                  onClick={() => copyCode(currentExample.code)}
                  className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-white transition-colors"
                >
                  <span className="material-symbols-outlined text-[14px]">
                    {copied ? "check" : "content_copy"}
                  </span>
                  <span>{copied ? "Copied" : "Copy"}</span>
                </button>
              </div>
            </div>
            <pre className="p-4 text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed">
              <code>{currentExample.code}</code>
            </pre>
          </div>

          {/* Output Panel */}
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-slate-700">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 font-sans">
              Output:
            </div>
            <pre className="whitespace-pre-wrap">{currentExample.output}</pre>
          </div>

          {/* Key Takeaway */}
          <div className="flex items-start gap-2.5 rounded-lg bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-800">
            <span className="material-symbols-outlined text-[18px] text-[#00D2B4] mt-0.5 shrink-0">
              tips_and_updates
            </span>
            <div>
              <span className="font-bold text-[#0F172A]">Key Takeaway: </span>
              {currentExample.keyTakeaway}
            </div>
          </div>
        </div>

        {/* Bottom In-Screen Navigation Footer */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-t border-slate-100 bg-slate-50/40">
          <button
            type="button"
            disabled={!hasPrev}
            onClick={() => goToExample(activeIndex - 1)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:border-slate-300 transition-all shadow-2xs disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            <span>Previous Example</span>
          </button>

          <span className="text-xs font-medium text-slate-500 hidden sm:inline-block">
            Example {activeIndex + 1} of {examples.length}
          </span>

          <button
            type="button"
            disabled={!hasNext}
            onClick={() => goToExample(activeIndex + 1)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-bold text-white hover:bg-[#1E293B] transition-all shadow-2xs disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <span>Next Example</span>
            <span className="material-symbols-outlined text-[16px] text-[#00D2B4]">arrow_forward</span>
          </button>
        </div>
      </div>
    </div>
  );
}
