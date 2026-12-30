"use client";

import { useState } from "react";
import InteractiveFunctionPlotter from "./InteractiveFunctionPlotter";

type Slider = {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  initial: number;
};
type Graph = {
  title: string;
  sliders: Slider[];
  range: [number, number, number, number];
  curves: (v: Record<string, number>) => { expr: string; labels: string };
};
const graphs: Record<string, Graph> = {
  u5_asymptotes: {
    title: "Partial fraction superposition and vertical asymptotes",
    sliders: [
      { key: "A", label: "Residue A (at x = −3)", min: -6, max: 6, step: 1, initial: 4 },
      { key: "B", label: "Residue B (at x = −4)", min: -6, max: 6, step: 1, initial: 3 },
    ],
    range: [-7, 2, -12, 12],
    curves: ({ A, B }) => ({
      expr: `(${A})/(x+3)+(${B})/(x+4);(${A})/(x+3);(${B})/(x+4)`,
      labels: "Combined;A/(x+3);B/(x+4)",
    }),
  },
  u5_quadratic_decomp: {
    title: "Linear pole versus irreducible quadratic",
    sliders: [{ key: "c", label: "Quadratic constant c in (x² + c)", min: 0.5, max: 4, step: 0.5, initial: 1 }],
    range: [-4, 5, -5, 5],
    curves: ({ c }) => ({
      expr: `1/((x-1)*(x^2+${c}));1/((1+${c})*(x-1));(-x-1)/((1+${c})*(x^2+${c}))`,
      labels: "Combined;Linear pole;Smooth quadratic term",
    }),
  },
  u5_repeated_pole: {
    title: "Repeated linear pole: compare odd and even powers",
    sliders: [
      { key: "A", label: "A (1st power)", min: -3, max: 3, step: 1, initial: 1 },
      { key: "B", label: "B (2nd power)", min: -4, max: 4, step: 1, initial: -3 },
      { key: "C", label: "C (3rd power)", min: -3, max: 3, step: 1, initial: 1 },
    ],
    range: [-6, 2, -10, 10],
    curves: ({ A, B, C }) => ({
      expr: `(${A})/(x+2)+(${B})/(x+2)^2+(${C})/(x+2)^3;(${A})/(x+2);(${B})/(x+2)^2;(${C})/(x+2)^3`,
      labels: "Combined;First power;Second power;Third power",
    }),
  },
};

export default function PartialFractionsExplorer({ preset }: { preset?: string }) {
  const graph = graphs[preset ?? ""] ?? graphs.u5_asymptotes;
  const defaults = () => Object.fromEntries(graph.sliders.map(s => [s.key, s.initial]));
  const [values, setValues] = useState<Record<string, number>>(defaults);
  const { expr, labels } = graph.curves(values);
  const [xmin, xmax, ymin, ymax] = graph.range;

  return (
    <section data-partial-fractions-explorer className="not-prose my-6 min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
      <div data-partial-fractions-header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-neutral-800 dark:bg-neutral-900">
        <div>
          <div data-partial-fractions-label className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-300">Interactive explorer</div>
          <h4 className="mt-1 text-sm font-bold text-slate-900 dark:text-white sm:text-base">{graph.title}</h4>
        </div>
        <button type="button" onClick={() => setValues(defaults())} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-teal-600 focus-visible:outline-2 focus-visible:outline-teal-600 dark:border-neutral-700 dark:bg-neutral-900 dark:text-slate-200">Reset</button>
      </div>
      <div data-partial-fractions-plot className="min-w-0 px-2 pb-2 sm:px-4 sm:pb-4">
        <InteractiveFunctionPlotter stableLegend expr={expr} labels={labels} xmin={xmin} xmax={xmax} ymin={ymin} ymax={ymax} />
      </div>
      <div data-partial-fractions-controls className="grid grid-cols-1 gap-4 px-4 py-4 sm:grid-cols-2">
        {graph.sliders.map(s => (
          <label key={s.key} className="block min-w-0 text-sm text-slate-800 dark:text-slate-100">
            <span className="flex items-center justify-between gap-2"><span>{s.label}</span><output className="rounded-md bg-teal-50 px-2 py-1 font-mono font-semibold text-teal-800 dark:bg-teal-950 dark:text-teal-300">{values[s.key]}</output></span>
            <input type="range" min={s.min} max={s.max} step={s.step} value={values[s.key]} onChange={e => setValues(v => ({ ...v, [s.key]: Number(e.target.value) }))} className="mt-2 block w-full accent-teal-700 focus-visible:outline-2 focus-visible:outline-teal-600" aria-label={s.label} />
          </label>
        ))}
      </div>
    </section>
  );
}
