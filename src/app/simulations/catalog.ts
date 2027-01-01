import "server-only";
import { createHash } from "node:crypto";
import { academyExists, academyReaddirSync, academyReadUtf8Sync } from "@/lib/content/academyPaths";
import { canonicalAcademyPartSlug } from "@/lib/content/academyIndexability";
import { parseTabsBlocks } from "@/app/ai-ml/components/lessonMarkdownParsing";
import type { SimulationEntry, SimulationSource } from "./types";

const names: Record<string, string> = {
  "intersection-graph":"Intersecting curves", "domain-range-number-line":"Domain and range on a number line",
  "function-graph":"Function evaluation graph", "root-function-graph":"Root function graph",
  "function-bijectivity":"One-to-one and onto functions", "geometric-machine":"Geometric function machine",
  "falling-stone":"Falling stone model", "euler-machine":"Function notation machine",
  "difference-quotient":"Difference quotient", "vending-machine":"Function vending machine",
  "function-dependency":"How functions depend on inputs", "domain-range":"Domain, codomain and range",
  "vertical-line-test":"Vertical line test", "one-to-one-machine":"One-to-one function machine",
  "piecewise-function":"Piecewise functions", "real-life-growth-decay":"Growth and decay",
  "building-tree-race":"Building and tree height model", "stock-growth":"Stock growth model",
  "lake-pollution":"Lake pollution and decay", "cubic-parameter-sim":"Cubic function parameters",
  "radioactive-decay":"Radioactive decay", "interactive-graph":"Interactive function graph",
  "quadratic-vertex":"Quadratic vertex explorer", "reducible-quadratic":"Equation balance and roots",
  "absolute-quadratic":"Absolute-value quadratic", "word-problem":"Quadratic word problem",
  "quadratic-inverse":"Inverse of a quadratic", "braking-distance":"Braking distance model",
  "rocket-trajectory":"Vertical motion model", "matrix-gram-inverse-lab":"Matrix products and inverse",
  "matrix-determinant-root-lab":"Determinant roots and singularity", "matrix-arithmetic-grid":"Matrix arithmetic and transpose",
  "matrix-polynomial-algebra":"Matrix polynomial algebra", "matrix-commutator-geometry":"Matrix transformations and commutators",
  "matrix-row-operations-inverse-lab":"Row operations and Gauss–Jordan inverse", "matrix-cofactor-lab":"Matrix cofactors and determinants",
  "quadratic-vertex-transform":"Quadratic vertex transformations", "quadratic-discriminant":"Quadratic discriminant explorer",
};

function pretty(slug: string) {
  return slug.replace(/-/g, " ").replace(/\b\w/g, char => char.toUpperCase());
}

function sectionLabel(slug: string) {
  const ex = slug.match(/^exercise-(\d+)-(\d+)$/);
  if (ex) return `Exercise ${ex[1]}.${ex[2]}`;
  const section = slug.match(/^(\d+)-(\d+)-(.*)$/);
  return section ? `§ ${section[1]}.${section[2]} · ${pretty(section[3])}` : pretty(slug);
}

type ManifestQuestion = {number: number; parts?: {label: string}[]};
const roman = ["i","ii","iii","iv","v","vi","vii","viii","ix","x"];
function sourceOf(grade: string, unit: string, rest: string[]): SimulationSource {
  const chapter = unit.match(/^\d+/)?.[0] || "";
  const chapterSlug = unit.replace(/^\d+-/, "");
  const chapterTitle = pretty(chapterSlug);
  const base = `/academy/${grade}/math/${chapterSlug}`;
  const prefix = { grade, chapter, chapterTitle };
  if (rest.length === 1) {
    const slug = rest[0].replace(/\.mdx$/, "");
    if (slug === "explanation") {
      return { ...prefix, label: "Chapter explanation (shared fallback)", placement: "supporting explanation" };
    }
    if (slug.endsWith("-explanation")) {
      const lesson = slug.replace(/-explanation$/, "");
      return { ...prefix, label: sectionLabel(lesson) + " · explanation", href: `${base}/${lesson}`, placement: "supporting explanation" };
    }
    return { ...prefix, label: sectionLabel(slug), href: `${base}/${slug}`, placement: "lesson" };
  }
  const [exercise,q,filename] = rest;
  const questionHref = `${base}/${exercise}/${q}`;
  const label = `${sectionLabel(exercise)} · Q${q.slice(1)}`;
  if (filename === "solution.mdx") {
    return { ...prefix, label, href: questionHref, placement: "exercise solution" };
  }
  const part = filename.replace(/^p-/, "").replace(/\.mdx$/, "");
  let parts: string[] = [];
  const manifestPath = [grade, "math", unit, exercise + ".questions.json"];
  if (academyExists(...manifestPath)) {
    try {
      const manifest = JSON.parse(academyReadUtf8Sync(...manifestPath)) as {questions: ManifestQuestion[]};
      parts = (manifest.questions.find(entry => entry.number === Number(q.slice(1)))?.parts || []).map(p => p.label.toLowerCase());
    } catch { /* a missing manifest must not create a fictitious route */ }
  }
  if (parts.includes(part)) {
    return { ...prefix, label: `${label} (${part})`, href: `${questionHref}/${canonicalAcademyPartSlug(part)}`, placement: "question part" };
  }
  // Historical p-pN files duplicate the manifest-backed Roman part; standalone
  // p-i files duplicate a whole-question solution. No invented part routes.
  const alias = /^p(\d+)$/.exec(part);
  if (alias && roman[Number(alias[1])-1] && parts.includes(roman[Number(alias[1])-1])) {
    const canonical = roman[Number(alias[1])-1];
    return { ...prefix, label: `${label} (${canonical})`, href: `${questionHref}/${canonicalAcademyPartSlug(canonical)}`, placement: "question part" };
  }
  return { ...prefix, label, href: questionHref, placement: "exercise solution" };
}

export function getSimulationCatalog() {
  const rows = new Map<string, SimulationEntry>();
  let fileCount = 0;
  let placementCount = 0;
  function walk(grade: string, unit: string, rest: string[] = []) {
    for (const entry of academyReaddirSync(grade, "math", unit, ...rest).sort((a,b) => a.name.localeCompare(b.name, undefined, {numeric:true}))) {
      if (entry.isDirectory()) {
        walk(grade, unit, [...rest,entry.name]);
      } else if (entry.name.endsWith(".mdx")) {
        const path = [...rest,entry.name];
        const content = academyReadUtf8Sync(grade,"math",unit,...path);
        const lines = content.match(/^\s*:::sim\{[^}]*\}\s*$/gm);
        if (!lines?.length) continue;
        fileCount++;
        for (const line of lines) {
          // Use the same parsing code as the lesson, including preset, expression
          // escaping, graph bounds and numerical values; never send the MDX body.
          const parsed = parseTabsBlocks(line.trim())[0];
          if (parsed?.type !== "sim" || !parsed.attrs.simType) continue;
          const attrs = parsed.attrs;
          const type = attrs.simType!;
          const key = JSON.stringify(attrs);
          let row = rows.get(key);
          if (!row) {
            row = {
              id: createHash("sha256").update(key).digest("hex").slice(0,14),
              title: attrs.title || names[type] || pretty(type),
              type, attrs, sources: [], placements:0
            };
            rows.set(key, row);
          }
          row.placements++;
          placementCount++;
          const source = sourceOf(grade,unit,path);
          if (!row.sources.some(s => s.href === source.href && s.label === source.label && s.grade === source.grade)) {
            row.sources.push(source);
          }
        }
      }
    }
  }
  for (const grade of ["9th","10th","11th","12th"]) {
    if (!academyExists(grade,"math")) continue;
    for (const unit of academyReaddirSync(grade,"math").filter(e=>e.isDirectory() && /^\d+-/.test(e.name)).sort((a,b)=>a.name.localeCompare(b.name))) {
      walk(grade,unit.name);
    }
  }
  const entries = Array.from(rows.values()).map(row => ({...row, sources: row.sources.sort((a,b) => Number(Boolean(b.href)) - Number(Boolean(a.href)) || Number(b.placement === "question part") - Number(a.placement === "question part") || a.label.localeCompare(b.label, undefined, {numeric:true}))}));
  return {entries, fileCount, placementCount, typeCount:new Set(entries.map(entry=>entry.type)).size};
}
