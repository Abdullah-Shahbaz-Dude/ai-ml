import { memo, useMemo } from "react";
import remarkGfm from "remark-gfm";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { renderMathLabel } from "@/lib/renderMathLabel";
import CodeBlock from "@/app/ai-ml/components/CodeBlock";
import MermaidDiagram from "@/app/ai-ml/components/MermaidDiagram";
import Tabs from "@/app/ai-ml/components/Tabs";
import UniformAccelerationSim from "@/app/academy/components/UniformAccelerationSim";
import FunctionVendingMachineSim from "@/app/academy/components/FunctionVendingMachineSim";
import OneToOneMachineSim from "@/app/academy/components/OneToOneMachineSim";
import GeometricFunctionMachineSim, { type GeometricPart } from "@/app/academy/components/GeometricFunctionMachineSim";
import FunctionEvaluationGraphSim, { type Q1Part } from "@/app/academy/components/FunctionEvaluationGraphSim";
import FallingStoneSim, { type FallingStonePart } from "@/app/academy/components/FallingStoneSim";
import DesmosEmbed from "@/app/academy/components/DesmosEmbed";
import FunctionDependencySim, { type DependencyMode } from "@/app/academy/components/FunctionDependencySim";
import DomainCodomainRangeSim from "@/app/academy/components/DomainCodomainRangeSim";
import EulerFunctionMachineSim from "@/app/academy/components/EulerFunctionMachineSim";
import VerticalLineTestSim from "@/app/academy/components/VerticalLineTestSim";
import PiecewiseFunctionSim from "@/app/academy/components/PiecewiseFunctionSim";
import IntersectionGraphSim, { type IntersectionMode } from "@/app/academy/components/IntersectionGraphSim";
import RootFunctionGraphSim, { type RootMode } from "@/app/academy/components/RootFunctionGraphSim";
import RealLifeGrowthDecaySim, { type ApplicationMode } from "@/app/academy/components/RealLifeGrowthDecaySim";
import DomainRangeNumberLineSim from "@/app/academy/components/DomainRangeNumberLineSim";
import CubicParameterSim from "@/app/academy/components/CubicParameterSim";
import DifferenceQuotientSim, { type DifferenceQuotientPart } from "@/app/academy/components/DifferenceQuotientSim";
import FunctionBijectivitySim, { type BijectivityPreset } from "@/app/academy/components/FunctionBijectivitySim";
import RadioactiveDecaySim from "@/app/academy/components/RadioactiveDecaySim";
import LakePollutionDecaySim, { type LakeDecayPart } from "@/app/academy/components/LakePollutionDecaySim";
import BuildingTreeRaceSim, { type BuildingTreePart } from "@/app/academy/components/BuildingTreeRaceSim";
import StockGrowthSim, { type StockGrowthPart } from "@/app/academy/components/StockGrowthSim";
import QuadraticVertexSim, { type VertexPresetKey } from "@/app/academy/components/QuadraticVertexSim";
import InteractiveFunctionPlotter from "@/app/academy/components/InteractiveFunctionPlotter";
import QuadraticExplorerSim, { type QuadraticExplorerMode } from "@/app/academy/components/QuadraticExplorerSim";
import QuadraticInverseSim, { type InversePresetKey } from "@/app/academy/components/QuadraticInverseSim";
import AbsoluteValueQuadraticSim, { type AbsolutePresetKey } from "@/app/academy/components/AbsoluteValueQuadraticSim";
import ReducibleQuadraticSim, { type ReduciblePresetKey } from "@/app/academy/components/ReducibleQuadraticSim";
import QuadraticWordProblemSim, { type WordProblemPresetKey } from "@/app/academy/components/QuadraticWordProblemSim";
import BrakingDistanceSim from "@/app/academy/components/BrakingDistanceSim";
import RocketTrajectorySim from "@/app/academy/components/RocketTrajectorySim";
import MatrixMultiplicationLabSim from "@/app/academy/components/MatrixMultiplicationLabSim";
import MatrixArithmeticGridSim from "@/app/academy/components/MatrixArithmeticGridSim";
import MatrixCommutatorGeometrySim from "@/app/academy/components/MatrixCommutatorGeometrySim";
import MatrixPolynomialAlgebraSim from "@/app/academy/components/MatrixPolynomialAlgebraSim";
import MatrixCofactorLabSim from "@/app/academy/components/MatrixCofactorLabSim";
import MatrixDeterminantRootLabSim from "@/app/academy/components/MatrixDeterminantRootLabSim";
import MatrixGramAndInverseLabSim from "@/app/academy/components/MatrixGramAndInverseLabSim";
import MatrixRowOperationsInverseLabSim from "@/app/academy/components/MatrixRowOperationsInverseLabSim";
import NeuronLabSim from "@/app/academy/components/NeuronLabSim";
import ActivationDerivativePlotterSim from "@/app/academy/components/ActivationDerivativePlotterSim";
import SeismometerResponseSim from "@/app/academy/components/SeismometerResponseSim";
import CollapsibleSimCard from "@/app/academy/components/CollapsibleSimCard";

type Props = {
  markdown: string;
  headingId: (text: string) => string;
  hideSimulations?: boolean;
  collapseSimulationsByDefault?: boolean;
};

function normalizeText(children: unknown): string {
  if (typeof children === "string") return children;
  if (Array.isArray(children)) return children.map(normalizeText).join("");
  if (
    children &&
    typeof children === "object" &&
    "props" in (children as any)
  ) {
    const p = (children as any).props;
    const className = p?.className;
    if (typeof className === "string" && className.includes("katex-mathml")) {
      return "";
    }
    return normalizeText(p?.children);
  }
  return "";
}

type SimAttrs = {
  simType?: string;
  part?: string;
  mode?: string;
  preset?: string;
  expression?: string;
  expr?: string;
  labels?: string;
  points?: string;
  xmin?: number;
  xmax?: number;
  ymin?: number;
  ymax?: number;
  xsym?: number;
  color?: string;
  title?: string;
  vi?: number;
  a?: number;
  b?: number;
  t?: number;
  vf?: number;
  s?: number;
};

type ParsedBlock =
  | { type: "markdown"; content: string }
  | {
      type: "tabs";
      defaultValue?: string;
      tabs: Array<{ value?: string; label?: string; content: string }>;
    }
  | {
      type: "details";
      title: string;
      kind?: "solution" | "proof" | "tip" | "note" | "warning" | "important" | "caution" | "intuition" | "default";
      collapsible?: boolean;
      defaultOpen?: boolean;
      content: string;
    }
  | {
      type: "media";
      src: string;
      alt?: string;
      side?: "left" | "right";
      content: string;
    }
  | {
      type: "sim";
      attrs: SimAttrs;
    };

function parseAttrNumber(attrs: string, name: string): number | undefined {
  const match = attrs.match(
    new RegExp(`${name}\\s*=\\s*"([^"]+)"|${name}\\s*=\\s*'([^']+)'`),
  );
  const raw = match?.[1] ?? match?.[2];
  if (raw == null || raw === "") return undefined;
  const n = Number(raw);
  return Number.isFinite(n) ? n : undefined;
}

function parseAttrString(attrs: string, name: string): string | undefined {
  const match = attrs.match(
    new RegExp(`${name}\\s*=\\s*"([^"]+)"|${name}\\s*=\\s*'([^']+)'`),
  );
  return match?.[1] ?? match?.[2];
}

function parseSimAttrs(attrs: string): SimAttrs {
  const typeMatch = attrs.match(/type\s*=\s*"([^"]+)"|type\s*=\s*'([^']+)'/);
  const part = parseAttrString(attrs, "part")?.toLowerCase();
  const mode = parseAttrString(attrs, "mode")?.toLowerCase();
  const preset = parseAttrString(attrs, "preset");

  return {
    simType: typeMatch?.[1] ?? typeMatch?.[2],
    part,
    mode,
    preset,
    expression: parseAttrString(attrs, "expression")?.replace(/\\\*/g, "*"),
    expr: parseAttrString(attrs, "expr")?.replace(/\\\*/g, "*"),
    labels: parseAttrString(attrs, "labels")?.replace(/\\\*/g, "*"),
    points: parseAttrString(attrs, "points"),
    xmin: parseAttrNumber(attrs, "xmin"),
    xmax: parseAttrNumber(attrs, "xmax"),
    ymin: parseAttrNumber(attrs, "ymin"),
    ymax: parseAttrNumber(attrs, "ymax"),
    xsym: parseAttrNumber(attrs, "xsym"),
    color: parseAttrString(attrs, "color"),
    title: parseAttrString(attrs, "title"),
    vi: parseAttrNumber(attrs, "vi"),
    a: parseAttrNumber(attrs, "a"),
    b: parseAttrNumber(attrs, "b"),
    t: parseAttrNumber(attrs, "t"),
    vf: parseAttrNumber(attrs, "vf"),
    s: parseAttrNumber(attrs, "s"),
  };
}

function parseTabsBlocks(markdown: string): ParsedBlock[] {
  const lines = markdown.split("\n");
  const blocks: ParsedBlock[] = [];

  let i = 0;
  let buffer: string[] = [];

  const flushBuffer = () => {
    const content = buffer.join("\n").trimEnd();
    if (content.length) blocks.push({ type: "markdown", content });
    buffer = [];
  };

  while (i < lines.length) {
    const line = lines[i].replace(/\r$/, "");
    const simStart = line.match(/^\s*:::sim\{([^}]*)\}\s*$/);
    if (simStart) {
      flushBuffer();
      blocks.push({ type: "sim", attrs: parseSimAttrs(simStart[1] ?? "") });
      i += 1;
      if (
        i < lines.length &&
        lines[i].replace(/\r$/, "").match(/^\s*:::\s*$/)
      ) {
        i += 1;
      }
      continue;
    }

    const mediaStart = line.match(/^\s*:::media\{([^}]*)\}\s*$/i);
    if (mediaStart) {
      flushBuffer();
      const rawAttrs = mediaStart[1] ?? "";
      const src = parseAttrString(rawAttrs, "src") ?? "";
      const alt = parseAttrString(rawAttrs, "alt");
      const sideRaw = parseAttrString(rawAttrs, "side")?.toLowerCase();
      const side: "left" | "right" = sideRaw === "left" ? "left" : "right";
      i += 1;
      const bodyLines: string[] = [];
      let depth = 1;
      while (i < lines.length) {
        const curLine = lines[i].replace(/\r$/, "");
        if (
          curLine.match(/^\s*:::\s*\{\s*[^{}]*\.callout-/) ||
          curLine.match(/^\s*:::(?:callout-)?(?:note|tip|warning|caution|important|solution|proof|details|collapse|accordion|sim|tabs|tab|media)\b/)
        ) {
          depth += 1;
        } else if (curLine.match(/^\s*:::\s*$/)) {
          depth -= 1;
          if (depth === 0) {
            i += 1;
            break;
          }
        }
        bodyLines.push(curLine);
        i += 1;
      }
      blocks.push({
        type: "media",
        src,
        alt,
        side,
        content: bodyLines.join("\n").trim(),
      });
      continue;
    }

    // Match Quarto callouts: ::: {.callout-note} or ::: {.callout-tip collapse="true"}
    const quartoCalloutStart = line.match(
      /^\s*:::\s*\{\s*([^{}]*\.callout-[^{}]*)\s*\}\s*$/i,
    );
    // Match named tags: :::callout-note, :::note, :::tip, :::warning, :::important, :::caution, :::solution, :::proof, :::intuition, :::details, :::collapse, :::accordion
    const directTagStart = line.match(
      /^\s*:::(?:callout-)?(note|tip|warning|caution|important|solution|proof|intuition|details|collapse|accordion)\b(?:\{([^}]*)\})?\s*$/i,
    );

    if (quartoCalloutStart || directTagStart) {
      flushBuffer();
      let kind: "solution" | "proof" | "tip" | "note" | "warning" | "important" | "caution" | "intuition" | "default" = "default";
      let collapsible = false;
      let defaultOpen = true;
      let title = "";
      const rawAttrs = quartoCalloutStart ? quartoCalloutStart[1] : (directTagStart?.[2] ?? "");

      if (quartoCalloutStart) {
        const qKindMatch = rawAttrs.match(/\.callout-([a-zA-Z0-9_-]+)/i);
        const qKind = qKindMatch?.[1]?.toLowerCase();
        if (qKind === "tip") kind = "tip";
        else if (qKind === "note") kind = "note";
        else if (qKind === "warning") kind = "warning";
        else if (qKind === "caution") kind = "caution";
        else if (qKind === "important") kind = "important";
        else if (qKind === "solution") kind = "solution";
        else if (qKind === "proof") kind = "proof";
        else if (qKind === "intuition") kind = "intuition";

        const collapseMatch = rawAttrs.match(/\bcollapse\s*=\s*["']?([^"'\s]+)["']?/i);
        if (collapseMatch) {
          collapsible = true;
          defaultOpen = collapseMatch[1].toLowerCase() === "false";
        } else {
          collapsible = false;
          defaultOpen = true;
        }

        title = parseAttrString(rawAttrs, "title") ?? parseAttrString(rawAttrs, "label") ?? "";
      } else if (directTagStart) {
        const tag = directTagStart[1].toLowerCase();
        if (tag === "solution") kind = "solution";
        else if (tag === "proof") kind = "proof";
        else if (tag === "tip") kind = "tip";
        else if (tag === "note") kind = "note";
        else if (tag === "warning") kind = "warning";
        else if (tag === "caution") kind = "caution";
        else if (tag === "important") kind = "important";
        else if (tag === "intuition") kind = "intuition";

        const kindAttr = parseAttrString(rawAttrs, "type") || parseAttrString(rawAttrs, "kind");
        if (kindAttr) kind = kindAttr as any;

        title = parseAttrString(rawAttrs, "title") ?? parseAttrString(rawAttrs, "label") ?? "";

        const openAttr = parseAttrString(rawAttrs, "open");
        const collapseMatch = rawAttrs.match(/\bcollapse\s*=\s*["']?([^"'\s]+)["']?/i);

        if (tag === "details" || tag === "collapse" || tag === "accordion") {
          collapsible = true;
          defaultOpen = openAttr === "true" || openAttr === "1" || (collapseMatch ? collapseMatch[1].toLowerCase() === "false" : false);
        } else if (tag === "solution" || tag === "proof") {
          collapsible = true;
          defaultOpen = openAttr === "true" || openAttr === "1";
        } else if (collapseMatch) {
          collapsible = true;
          defaultOpen = collapseMatch[1].toLowerCase() === "false";
        } else {
          collapsible = false;
          defaultOpen = true;
        }
      }

      i += 1;
      const detailLines: string[] = [];
      let depth = 1;
      while (i < lines.length) {
        const curLine = lines[i].replace(/\r$/, "");
        if (
          curLine.match(/^\s*:::\s*\{\s*[^{}]*\.callout-/) ||
          curLine.match(/^\s*:::(?:callout-)?(?:note|tip|warning|caution|important|solution|proof|details|collapse|accordion|sim|tabs|tab)\b/)
        ) {
          depth += 1;
        } else if (curLine.match(/^\s*:::\s*$/)) {
          depth -= 1;
          if (depth === 0) {
            i += 1;
            break;
          }
        }
        detailLines.push(curLine);
        i += 1;
      }

      // Check first non-empty line inside detailLines for markdown heading (### Title)
      let firstNonEmptyIdx = 0;
      while (firstNonEmptyIdx < detailLines.length && detailLines[firstNonEmptyIdx].trim() === "") {
        firstNonEmptyIdx++;
      }

      if (firstNonEmptyIdx < detailLines.length) {
        const headingMatch = detailLines[firstNonEmptyIdx].match(/^#{1,4}\s+(.+)$/);
        if (headingMatch) {
          if (!title) {
            title = headingMatch[1].trim();
          }
          detailLines.splice(0, firstNonEmptyIdx + 1);
        }
      }

      if (title) {
        // Strip out noisy "(Click to expand)", "[Click to view]", etc.
        title = title.replace(/\s*[\(\[]\s*click to (?:expand|view|reveal|read)\s*[\)\]]/gi, "").trim();
      } else {
        title =
          kind === "tip"
            ? "Tip"
            : kind === "note"
              ? "Note"
              : kind === "warning"
                ? "Warning"
                : kind === "caution"
                  ? "Caution"
                  : kind === "important"
                    ? "Important"
                    : kind === "solution"
                      ? "Step-by-step Solution"
                      : kind === "proof"
                        ? "Mathematical Proof"
                        : "Details";
      }

      blocks.push({
        type: "details",
        title,
        kind,
        collapsible,
        defaultOpen,
        content: detailLines.join("\n").trim(),
      });
      continue;
    }

    const tabsStart = line.match(/^\s*:::tabs\{([^}]*)\}\s*$/);
    if (!tabsStart) {
      buffer.push(line);
      i += 1;
      continue;
    }

    flushBuffer();

    const attrs = tabsStart[1] ?? "";
    const defaultMatch = attrs.match(
      /default\s*=\s*"([^"]+)"|default\s*=\s*'([^']+)'/,
    );
    const defaultValue = defaultMatch?.[1] ?? defaultMatch?.[2];

    i += 1;
    const tabs: Array<{ value?: string; label?: string; content: string }> = [];

    while (
      i < lines.length &&
      !lines[i].replace(/\r$/, "").match(/^\s*:::\s*$/)
    ) {
      const current = lines[i].replace(/\r$/, "");
      const tabStart = current.match(/^\s*:::tab\{([^}]*)\}\s*$/);
      if (!tabStart) {
        i += 1;
        continue;
      }

      const tabAttrs = tabStart[1] ?? "";
      const valueMatch = tabAttrs.match(
        /value\s*=\s*"([^"]+)"|value\s*=\s*'([^']+)'/,
      );
      const labelMatch = tabAttrs.match(
        /label\s*=\s*"([^"]+)"|label\s*=\s*'([^']+)'/,
      );
      const value = valueMatch?.[1] ?? valueMatch?.[2];
      const label = labelMatch?.[1] ?? labelMatch?.[2];

      i += 1;
      const tabLines: string[] = [];
      while (
        i < lines.length &&
        !lines[i].replace(/\r$/, "").match(/^\s*:::\s*$/)
      ) {
        tabLines.push(lines[i].replace(/\r$/, ""));
        i += 1;
      }

      if (
        i < lines.length &&
        lines[i].replace(/\r$/, "").match(/^\s*:::\s*$/)
      ) {
        i += 1;
      }

      tabs.push({ value, label, content: tabLines.join("\n").trim() });
    }

    if (i < lines.length && lines[i].replace(/\r$/, "").match(/^\s*:::\s*$/)) {
      i += 1;
    }

    blocks.push({ type: "tabs", defaultValue, tabs });
  }

  flushBuffer();
  return blocks;
}

function normalizeDisplayMath(md: string): string {
  const lines = md.split("\n");
  const out: string[] = [];
  let inCodeFence = false;
  let inDisplayMath = false;

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i].replace(/\r$/, "");
    if (/^\s*```/.test(raw)) {
      inCodeFence = !inCodeFence;
      out.push(raw);
      continue;
    }
    if (inCodeFence) {
      out.push(raw);
      continue;
    }

    // Multi-line $$ delimiter line
    const fenceOnly = raw.match(/^([ \t]*)\$\$\s*$/);
    if (fenceOnly) {
      const indent = fenceOnly[1];
      if (!inDisplayMath) {
        if (out.length > 0 && out[out.length - 1].trim() !== "") {
          out.push("");
        }
        out.push(`${indent}$$`);
        inDisplayMath = true;
      } else {
        out.push(`${indent}$$`);
        inDisplayMath = false;
        if (i + 1 < lines.length && lines[i + 1].trim() !== "") {
          out.push("");
        }
      }
      continue;
    }

    if (inDisplayMath) {
      out.push(raw);
      continue;
    }

    // Single-line display math: $$ expr $$
    const singleLine = raw.match(/^([ \t]*)\$\$((?:(?!\$\$).)+)\$\$\s*$/);
    if (singleLine) {
      const indent = singleLine[1];
      const expr = singleLine[2].trim();
      if (out.length > 0 && out[out.length - 1].trim() !== "") {
        out.push("");
      }
      out.push(`${indent}$$`);
      out.push(`${indent}${expr}`);
      out.push(`${indent}$$`);
      if (i + 1 < lines.length && lines[i + 1].trim() !== "") {
        out.push("");
      }
      continue;
    }

    out.push(raw);
  }

  return out.join("\n");
}

const LessonMarkdown = memo(function LessonMarkdown({
  markdown,
  headingId,
  hideSimulations = false,
  collapseSimulationsByDefault = false,
}: Props) {
  const normalized = normalizeDisplayMath(
    markdown
      .replace(/^\s*#\s+.*\n+/, "")
      .replace(/^\s*\n+/, ""),
  );

  const parsed = useMemo(() => parseTabsBlocks(normalized), [normalized]);

  const mdComponents = {
    h1: (props: any) => {
      const txt = normalizeText(props.children);
      return (
        <h1
          id={headingId(txt)}
          className="font-sans text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A] dark:text-white mb-6 leading-tight"
        >
          {props.children}
        </h1>
      );
    },
    h2: (props: any) => {
      const txt = normalizeText(props.children);
      return <h2 id={headingId(txt)}>{props.children}</h2>;
    },
    h3: (props: any) => {
      const txt = normalizeText(props.children);
      return <h3 id={headingId(txt)}>{props.children}</h3>;
    },
    hr: () => <hr className="my-10" />,
    img: (props: any) => (
      <span className="not-prose my-6 block mx-auto max-w-lg rounded-xl border border-slate-200 dark:border-neutral-800 bg-white dark:bg-[#111827] p-3 shadow-[0_6px_20px_rgba(15,23,42,0.06)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          {...props}
          className="mx-auto max-h-[340px] w-auto max-w-full rounded-lg object-contain"
          alt={props.alt ?? ""}
        />
        {props.alt ? (
          <span className="mt-2 block text-center text-xs font-medium text-slate-500 dark:text-slate-400">
            {props.alt}
          </span>
        ) : null}
      </span>
    ),
    table: ({ children }: any) => (
      <div className="not-prose my-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <table className="w-full border-collapse text-sm">{children}</table>
      </div>
    ),
    thead: ({ children }: any) => (
      <thead className="bg-slate-50 border-b border-slate-200 text-slate-800 text-xs font-bold uppercase tracking-wider">{children}</thead>
    ),
    th: ({ children }: any) => (
      <th className="px-4 py-3.5 text-left font-bold">{children}</th>
    ),
    td: ({ children }: any) => (
      <td className="px-4 py-3.5 align-middle text-slate-700 border-t border-slate-100">{children}</td>
    ),
    pre: (props: any) => {
      const child = Array.isArray(props.children)
        ? props.children[0]
        : props.children;
      const className = (child as any)?.props?.className as string | undefined;
      const code = normalizeText((child as any)?.props?.children);
      const language = className?.startsWith("language-")
        ? className.replace("language-", "")
        : undefined;

      if (language === "mermaid") {
        return <MermaidDiagram chart={code} />;
      }

      if (language || className) {
        return <CodeBlock code={code} language={language} />;
      }

      return (
        <pre className="my-8 overflow-x-auto rounded-2xl border border-slate-200 bg-slate-50 px-5 py-5 text-[13px] leading-relaxed text-slate-900 shadow-[0_10px_24px_rgba(15,23,42,0.06)]">
          {props.children}
        </pre>
      );
    },
    blockquote: ({ children }: any) => (
      <blockquote className="not-prose my-8 rounded-xl border-l-4 border-blue-600 bg-blue-50/40 p-4 text-slate-800 shadow-2xs">
        <div className="flex items-start gap-3">
          <span className="material-symbols-outlined text-[20px] text-blue-600 mt-0.5 shrink-0">
            lightbulb
          </span>
          <div className="text-[16px] leading-relaxed italic">{children}</div>
        </div>
      </blockquote>
    ),
    code: (props: any) => {
      const inline = !props.className;
      if (inline) {
        return (
          <code className="rounded-md border border-slate-200/80 bg-slate-100/80 px-1.5 py-0.5 text-[0.88em] font-mono font-medium text-slate-900">
            {props.children}
          </code>
        );
      }
      return <code {...props} />;
    },
  };

  return (
    <>
      {parsed.map((block, idx) => {
        if (block.type === "markdown") {
          return (
            <ReactMarkdown
              key={`md-${idx}`}
              remarkPlugins={[remarkGfm, remarkMath]}
              rehypePlugins={[rehypeKatex]}
              components={mdComponents as any}
            >
              {block.content}
            </ReactMarkdown>
          );
        }

        if (block.type === "sim") {
          if (hideSimulations) return null;

          const renderSimElement = () => {
            if (
              block.attrs.simType === "interactive-graph" ||
              (block.attrs.simType === "function-graph" &&
                Boolean(block.attrs.expr || block.attrs.expression))
            ) {
              return (
                <InteractiveFunctionPlotter
                  key={`sim-fn-graph-${idx}`}
                  expr={block.attrs.expr || block.attrs.expression || "x^2"}
                  labels={block.attrs.labels}
                  title={block.attrs.title}
                  xmin={block.attrs.xmin}
                  xmax={block.attrs.xmax}
                  ymin={block.attrs.ymin}
                  ymax={block.attrs.ymax}
                  xsym={block.attrs.xsym}
                  color={block.attrs.color}
                  points={block.attrs.points}
                />
              );
            }
            if (
              block.attrs.simType === "quadratic-anatomy" ||
              block.attrs.simType === "quadratic-vertex-transform" ||
              block.attrs.simType === "quadratic-discriminant" ||
              block.attrs.simType === "quadratic-explorer"
            ) {
              const mode: QuadraticExplorerMode =
                block.attrs.simType === "quadratic-vertex-transform" || block.attrs.mode === "vertex-form"
                  ? "vertex-form"
                  : block.attrs.simType === "quadratic-discriminant" || block.attrs.mode === "discriminant"
                    ? "discriminant"
                    : "anatomy";
              return <QuadraticExplorerSim key={`sim-qexp-${idx}-${mode}`} mode={mode} />;
            }
            if (block.attrs.simType === "uniform-acceleration") {
            return (
              <UniformAccelerationSim
                key={`sim-${idx}`}
                vi={block.attrs.vi}
                a={block.attrs.a}
                t={block.attrs.t}
                vf={block.attrs.vf}
                s={block.attrs.s}
              />
            );
          }
          if (
            block.attrs.simType === "vending-machine" ||
            block.attrs.simType === "function-vending-machine"
          ) {
            return <FunctionVendingMachineSim key={`sim-${idx}`} />;
          }
          if (
            block.attrs.simType === "function-dependency" ||
            block.attrs.simType === "leibniz-dependency" ||
            block.attrs.simType === "leibniz-machine"
          ) {
            return (
              <FunctionDependencySim
                key={`sim-${idx}`}
                initialMode={(block.attrs.mode as DependencyMode) ?? "square"}
              />
            );
          }
          if (
            block.attrs.simType === "domain-range" ||
            block.attrs.simType === "domain-codomain-range"
          ) {
            return <DomainCodomainRangeSim key={`sim-${idx}`} />;
          }
          if (
            block.attrs.simType === "euler-machine" ||
            block.attrs.simType === "notation-machine"
          ) {
            return (
              <EulerFunctionMachineSim
                key={`sim-euler-${idx}-${block.attrs.part ?? "i"}`}
                initialSubpart={(block.attrs.part as any) ?? "i"}
              />
            );
          }
          if (
            block.attrs.simType === "vertical-line-test" ||
            block.attrs.simType === "vertical-line-sim"
          ) {
            return <VerticalLineTestSim key={`sim-${idx}`} />;
          }
          if (
            block.attrs.simType === "piecewise-function" ||
            block.attrs.simType === "piecewise-sim"
          ) {
            return <PiecewiseFunctionSim key={`sim-${idx}`} />;
          }
          if (
            block.attrs.simType === "one-to-one-machine" ||
            block.attrs.simType === "number-machine"
          ) {
            return <OneToOneMachineSim key={`sim-${idx}`} />;
          }
          if (
            block.attrs.simType === "geometric-machine" ||
            block.attrs.simType === "geometric-functions-sim"
          ) {
            return (
              <GeometricFunctionMachineSim
                key={`sim-geom-${idx}-${block.attrs.part ?? "all"}`}
                initialPart={block.attrs.part as GeometricPart}
                allowSwitching={!block.attrs.part}
              />
            );
          }
          if (
            block.attrs.simType === "function-graph" ||
            block.attrs.simType === "function-evaluation-graph"
          ) {
            return (
              <FunctionEvaluationGraphSim
                key={`sim-graph-${idx}-${block.attrs.part ?? "all"}`}
                initialPart={block.attrs.part as Q1Part}
                allowSwitching={!block.attrs.part}
              />
            );
          }
          if (
            block.attrs.simType === "falling-stone" ||
            block.attrs.simType === "stone-fall"
          ) {
            return (
              <FallingStoneSim
                key={`sim-stone-${idx}-${block.attrs.part ?? "all"}`}
                initialPart={block.attrs.part as FallingStonePart}
                allowSwitching={!block.attrs.part}
              />
            );
          }
          if (
            block.attrs.simType === "desmos" ||
            block.attrs.simType === "graphing-calculator"
          ) {
            return (
              <DesmosEmbed
                key={`sim-desmos-${idx}`}
                expression={block.attrs.expression}
                title={block.attrs.title}
              />
            );
          }
          if (
            block.attrs.simType === "intersection-graph" ||
            block.attrs.simType === "linear-intersection-sim" ||
            block.attrs.simType === "intersecting-points-sim"
          ) {
            return (
              <IntersectionGraphSim
                key={`sim-intersect-${idx}-${block.attrs.preset ?? ""}-${block.attrs.mode ?? ""}`}
                initialMode={(block.attrs.mode as IntersectionMode) ?? "axes"}
                initialPreset={block.attrs.preset}
                allowSwitching={!block.attrs.preset}
              />
            );
          }
          if (
            block.attrs.simType === "root-function-graph" ||
            block.attrs.simType === "root-graph-sim" ||
            block.attrs.simType === "square-root-graph" ||
            block.attrs.simType === "cube-root-graph"
          ) {
            const initialMode: RootMode =
              block.attrs.simType === "cube-root-graph" || block.attrs.mode === "cube-root"
                ? "cube-root"
                : "square-root";
            return (
              <RootFunctionGraphSim
                key={`sim-root-${idx}-${block.attrs.preset ?? ""}-${initialMode}`}
                initialMode={initialMode}
                initialPreset={block.attrs.preset}
                allowSwitching={!block.attrs.preset}
              />
            );
          }
          if (
            block.attrs.simType === "seismometer" ||
            block.attrs.simType === "inertial-seismometer" ||
            block.attrs.simType === "seismometer-response"
          ) {
            return <SeismometerResponseSim key={`sim-seismo-${idx}`} />;
          }
          if (
            block.attrs.simType === "radioactive-decay" ||
            block.attrs.simType === "half-life-animation" ||
            (block.attrs.simType === "real-life-growth-decay" && block.attrs.mode === "half-life")
          ) {
            return <RadioactiveDecaySim key={`sim-decay-${idx}`} />;
          }
          if (
            block.attrs.simType === "lake-pollution" ||
            block.attrs.simType === "lake-decay" ||
            block.attrs.simType === "pollutant-decay" ||
            (block.attrs.simType === "real-life-growth-decay" && block.attrs.mode === "lake-decay")
          ) {
            return (
              <LakePollutionDecaySim
                key={`sim-lake-${idx}-${block.attrs.part ?? "all"}`}
                initialPart={(block.attrs.part as LakeDecayPart) ?? "all"}
                allowSwitching={!block.attrs.part}
              />
            );
          }
          if (
            block.attrs.simType === "building-tree-race" ||
            block.attrs.simType === "building-tree" ||
            (block.attrs.simType === "real-life-growth-decay" && block.attrs.mode === "building-tree")
          ) {
            return (
              <BuildingTreeRaceSim
                key={`sim-btr-${idx}-${block.attrs.part ?? "all"}`}
                initialPart={(block.attrs.part as BuildingTreePart) ?? "all"}
                allowSwitching={!block.attrs.part}
              />
            );
          }
          if (
            block.attrs.simType === "stock-growth" ||
            block.attrs.simType === "stock-price" ||
            (block.attrs.simType === "real-life-growth-decay" && block.attrs.mode === "stock-growth")
          ) {
            return (
              <StockGrowthSim
                key={`sim-stock-${idx}-${block.attrs.part ?? "all"}`}
                initialPart={(block.attrs.part as StockGrowthPart) ?? "all"}
                allowSwitching={!block.attrs.part}
              />
            );
          }
          if (
            block.attrs.simType === "real-life-growth-decay" ||
            block.attrs.simType === "growth-decay-sim" ||
            block.attrs.simType === "application-graph"
          ) {
            return (
              <RealLifeGrowthDecaySim
                key={`sim-growth-${idx}-${block.attrs.mode ?? ""}`}
                initialMode={(block.attrs.mode as ApplicationMode) ?? "stock-growth"}
                allowSwitching={!block.attrs.mode}
              />
            );
          }
          if (
            block.attrs.simType === "domain-range-number-line" ||
            block.attrs.simType === "number-line-sim" ||
            block.attrs.simType === "real-number-line"
          ) {
            return (
              <DomainRangeNumberLineSim
                key={`sim-numline-${idx}-${block.attrs.preset ?? ""}`}
                preset={block.attrs.preset as any}
              />
            );
          }
          if (
            block.attrs.simType === "cubic-parameter-sim" ||
            block.attrs.simType === "polynomial-parameter-sim"
          ) {
            return (
              <CubicParameterSim
                key={`sim-cubic-${idx}`}
                initialA={block.attrs.a}
                initialB={block.attrs.b}
              />
            );
          }
          if (
            block.attrs.simType === "difference-quotient" ||
            block.attrs.simType === "difference-quotient-sim" ||
            block.attrs.simType === "secant-tangent-sim"
          ) {
            return (
              <DifferenceQuotientSim
                key={`sim-dq-${idx}-${block.attrs.part ?? "all"}`}
                initialPart={block.attrs.part as DifferenceQuotientPart}
                allowSwitching={!block.attrs.part}
              />
            );
          }
          if (
            block.attrs.simType === "function-bijectivity" ||
            block.attrs.simType === "bijectivity-sim" ||
            block.attrs.simType === "horizontal-line-test"
          ) {
            return (
              <FunctionBijectivitySim
                key={`sim-bij-${idx}-${block.attrs.preset ?? "all"}`}
                initialPreset={block.attrs.preset as BijectivityPreset}
                allowSwitching={!block.attrs.preset}
              />
            );
          }
          if (
            block.attrs.simType === "quadratic-vertex" ||
            block.attrs.simType === "quadratic-vertex-sim" ||
            block.attrs.simType === "quadratic-parabola"
          ) {
            return (
              <QuadraticVertexSim
                key={`sim-qvertex-${idx}-${block.attrs.preset ?? ""}`}
                initialPreset={block.attrs.preset as VertexPresetKey}
                allowSwitching={!block.attrs.preset}
              />
            );
          }
          if (
            block.attrs.simType === "quadratic-inverse" ||
            block.attrs.simType === "quadratic-inverse-sim" ||
            block.attrs.simType === "inverse-parabola"
          ) {
            return (
              <QuadraticInverseSim
                key={`sim-qinv-${idx}-${block.attrs.preset ?? ""}`}
                initialPreset={block.attrs.preset as InversePresetKey}
                allowSwitching={!block.attrs.preset}
              />
            );
          }
          if (
            block.attrs.simType === "absolute-quadratic" ||
            block.attrs.simType === "absolute-value-quadratic" ||
            block.attrs.simType === "folded-parabola"
          ) {
            return (
              <AbsoluteValueQuadraticSim
                key={`sim-qabs-${idx}-${block.attrs.preset ?? ""}`}
                initialPreset={block.attrs.preset as AbsolutePresetKey}
                allowSwitching={!block.attrs.preset}
              />
            );
          }
          if (
            block.attrs.simType === "reducible-quadratic" ||
            block.attrs.simType === "reducible-quadratic-sim" ||
            block.attrs.simType === "quadratic-reducible"
          ) {
            return (
              <ReducibleQuadraticSim
                key={`sim-qred-${idx}-${block.attrs.preset ?? ""}`}
                initialPreset={block.attrs.preset as ReduciblePresetKey}
              />
            );
          }
          if (
            block.attrs.simType === "word-problem" ||
            block.attrs.simType === "quadratic-word-problem" ||
            block.attrs.simType === "word-problem-sim"
          ) {
            return (
              <QuadraticWordProblemSim
                key={`sim-qword-${idx}-${block.attrs.preset ?? ""}`}
                initialPreset={block.attrs.preset as WordProblemPresetKey}
              />
            );
          }
          if (
            block.attrs.simType === "braking-distance" ||
            block.attrs.simType === "braking-sim" ||
            block.attrs.simType === "car-braking"
          ) {
            return (
              <BrakingDistanceSim
                key={`sim-qbrake-${idx}`}
              />
            );
          }
          if (
            block.attrs.simType === "rocket-trajectory" ||
            block.attrs.simType === "rocket-sim" ||
            block.attrs.simType === "rocket-flight"
          ) {
            return (
              <RocketTrajectorySim
                key={`sim-qrocket-${idx}`}
              />
            );
          }
          if (
            block.attrs.simType === "matrix-multiplication-lab" ||
            block.attrs.simType === "matrix-mult" ||
            block.attrs.simType === "matrix-multiplication"
          ) {
            return (
              <MatrixMultiplicationLabSim
                key={`sim-matmul-${idx}-${block.attrs.preset ?? ""}`}
                preset={block.attrs.preset as any}
              />
            );
          }
          if (
            block.attrs.simType === "matrix-arithmetic-grid" ||
            block.attrs.simType === "matrix-arithmetic" ||
            block.attrs.simType === "matrix-transpose"
          ) {
            return (
              <MatrixArithmeticGridSim
                key={`sim-matarith-${idx}-${block.attrs.preset ?? ""}`}
                preset={block.attrs.preset as any}
              />
            );
          }
          if (
            block.attrs.simType === "matrix-commutator-geometry" ||
            block.attrs.simType === "matrix-commutator" ||
            block.attrs.simType === "matrix-geometry"
          ) {
            return (
              <MatrixCommutatorGeometrySim
                key={`sim-matcomm-${idx}-${block.attrs.preset ?? ""}`}
                preset={block.attrs.preset as any}
              />
            );
          }
          if (
            block.attrs.simType === "matrix-polynomial-algebra" ||
            block.attrs.simType === "matrix-polynomial" ||
            block.attrs.simType === "matrix-algebra"
          ) {
            return (
              <MatrixPolynomialAlgebraSim
                key={`sim-matpoly-${idx}-${block.attrs.preset ?? ""}`}
                preset={block.attrs.preset as any}
              />
            );
          }
          if (
            block.attrs.simType === "matrix-cofactor-lab" ||
            block.attrs.simType === "matrix-cofactor" ||
            block.attrs.simType === "matrix-homogeneity"
          ) {
            return (
              <MatrixCofactorLabSim
                key={`sim-matcofactor-${idx}-${block.attrs.preset ?? ""}`}
                preset={block.attrs.preset as any}
              />
            );
          }
          if (
            block.attrs.simType === "matrix-determinant-root-lab" ||
            block.attrs.simType === "matrix-determinant-roots" ||
            block.attrs.simType === "matrix-roots" ||
            block.attrs.simType === "matrix-singular"
          ) {
            return (
              <MatrixDeterminantRootLabSim
                key={`sim-matroot-${idx}-${block.attrs.preset ?? ""}`}
                preset={block.attrs.preset as any}
              />
            );
          }
          if (
            block.attrs.simType === "matrix-gram-inverse-lab" ||
            block.attrs.simType === "matrix-gram-inverse" ||
            block.attrs.simType === "matrix-gram" ||
            block.attrs.simType === "matrix-inverse"
          ) {
            return (
              <MatrixGramAndInverseLabSim
                key={`sim-matgraminv-${idx}-${block.attrs.preset ?? ""}`}
                preset={block.attrs.preset as any}
              />
            );
          }
          if (
            block.attrs.simType === "matrix-row-operations-inverse-lab" ||
            block.attrs.simType === "matrix-row-inverse" ||
            block.attrs.simType === "matrix-row-operations" ||
            block.attrs.simType === "matrix-gauss-jordan"
          ) {
            return (
              <MatrixRowOperationsInverseLabSim
                key={`sim-rowinv-${idx}-${block.attrs.preset ?? ""}`}
                preset={block.attrs.preset as any}
              />
            );
          }
          if (
            block.attrs.simType === "neuron-lab" ||
            block.attrs.simType === "neuron-laboratory" ||
            block.attrs.simType === "neuron-sim" ||
            block.attrs.simType === "artificial-neuron"
          ) {
            return <NeuronLabSim key={`sim-neuron-${idx}`} />;
          }
          if (
            block.attrs.simType === "activation-plotter" ||
            block.attrs.simType === "activation-derivative-plotter" ||
            block.attrs.simType === "activation-response" ||
            block.attrs.simType === "relu-plotter"
          ) {
            return <ActivationDerivativePlotterSim key={`sim-actplot-${idx}`} />;
          }
          return null;
        };

        const simElement = renderSimElement();
        if (!simElement) return null;

        if (collapseSimulationsByDefault) {
          return (
            <CollapsibleSimCard
              key={`sim-card-${idx}-${block.attrs.preset ?? ""}-${block.attrs.mode ?? ""}`}
              simType={block.attrs.simType}
              preset={block.attrs.preset}
              mode={block.attrs.mode}
              title={block.attrs.title}
              defaultOpen={true}
            >
              {simElement}
            </CollapsibleSimCard>
          );
        }

        return simElement;
      }

        if (block.type === "details") {
          const kind = block.kind ?? "default";
          const isCollapsible = block.collapsible !== false;

          const themes: Record<
            string,
            {
              border: string;
              borderLeft: string;
              bg: string;
              headerBg: string;
              headerText: string;
              iconColor: string;
              icon: string;
              contentBorder: string;
              contentBg: string;
            }
          > = {
            note: {
              border: "border-[#e1e1e2] dark:border-neutral-800",
              borderLeft: "border-l-[#2780e3] dark:border-l-[#2780e3]",
              bg: "bg-white dark:bg-[#16181c]",
              headerBg: "bg-[#e9f2fc] dark:bg-sky-950/50",
              headerText: "text-[#373a3c] dark:text-sky-100",
              iconColor: "text-[#2373cc] dark:text-sky-400",
              icon: "info",
              contentBorder: "border-transparent",
              contentBg: "bg-white dark:bg-transparent",
            },
            tip: {
              border: "border-[#e1e1e2] dark:border-neutral-800",
              borderLeft: "border-l-[#3fb618] dark:border-l-[#3fb618]",
              bg: "bg-white dark:bg-[#16181c]",
              headerBg: "bg-[#ecf8e8] dark:bg-emerald-950/50",
              headerText: "text-[#373a3c] dark:text-emerald-100",
              iconColor: "text-[#38a416] dark:text-emerald-400",
              icon: "lightbulb",
              contentBorder: "border-transparent",
              contentBg: "bg-white dark:bg-transparent",
            },
            warning: {
              border: "border-[#e1e1e2] dark:border-neutral-800",
              borderLeft: "border-l-[#ff7518] dark:border-l-[#ff7518]",
              bg: "bg-white dark:bg-[#16181c]",
              headerBg: "bg-[#fff1e8] dark:bg-amber-950/50",
              headerText: "text-[#373a3c] dark:text-amber-100",
              iconColor: "text-[#e56916] dark:text-amber-400",
              icon: "warning",
              contentBorder: "border-transparent",
              contentBg: "bg-white dark:bg-transparent",
            },
            caution: {
              border: "border-[#e1e1e2] dark:border-neutral-800",
              borderLeft: "border-l-[#f0ad4e] dark:border-l-[#f0ad4e]",
              bg: "bg-white dark:bg-[#16181c]",
              headerBg: "bg-[#fef7ed] dark:bg-yellow-950/50",
              headerText: "text-[#373a3c] dark:text-yellow-100",
              iconColor: "text-[#d89b46] dark:text-yellow-400",
              icon: "report_problem",
              contentBorder: "border-transparent",
              contentBg: "bg-white dark:bg-transparent",
            },
            important: {
              border: "border-[#e1e1e2] dark:border-neutral-800",
              borderLeft: "border-l-[#ff0039] dark:border-l-[#ff0039]",
              bg: "bg-white dark:bg-[#16181c]",
              headerBg: "bg-[#ffe6eb] dark:bg-rose-950/50",
              headerText: "text-[#373a3c] dark:text-rose-100",
              iconColor: "text-[#e50033] dark:text-rose-400",
              icon: "error_outline",
              contentBorder: "border-transparent",
              contentBg: "bg-white dark:bg-transparent",
            },
            solution: {
              border: "border-[#e1e1e2] dark:border-neutral-800",
              borderLeft: "border-l-[#3fb618] dark:border-l-[#3fb618]",
              bg: "bg-white dark:bg-[#16181c]",
              headerBg: "bg-[#ecf8e8] dark:bg-emerald-950/50",
              headerText: "text-[#373a3c] dark:text-emerald-100",
              iconColor: "text-[#38a416] dark:text-emerald-400",
              icon: "check_circle",
              contentBorder: "border-transparent",
              contentBg: "bg-white dark:bg-transparent",
            },
            proof: {
              border: "border-[#e1e1e2] dark:border-neutral-800",
              borderLeft: "border-l-[#2780e3] dark:border-l-[#2780e3]",
              bg: "bg-white dark:bg-[#16181c]",
              headerBg: "bg-[#e9f2fc] dark:bg-sky-950/50",
              headerText: "text-[#373a3c] dark:text-sky-100",
              iconColor: "text-[#2373cc] dark:text-sky-400",
              icon: "functions",
              contentBorder: "border-transparent",
              contentBg: "bg-white dark:bg-transparent",
            },
            intuition: {
              border: "border-slate-200 dark:border-neutral-800",
              borderLeft: "",
              bg: "bg-slate-50/40 dark:bg-neutral-900/30",
              headerBg: "bg-transparent hover:bg-slate-100/70 dark:hover:bg-neutral-800/50",
              headerText: "text-slate-700 dark:text-slate-200",
              iconColor: "text-slate-500 dark:text-slate-400",
              icon: "chevron_right",
              contentBorder: "border-t border-slate-200/70 dark:border-neutral-800",
              contentBg: "bg-white/70 dark:bg-transparent",
            },
            default: {
              border: "border-[#e1e1e2] dark:border-neutral-800",
              borderLeft: "border-l-[#6c757d] dark:border-l-slate-500",
              bg: "bg-white dark:bg-[#16181c]",
              headerBg: "bg-[#f8f9fa] dark:bg-neutral-800/60",
              headerText: "text-[#373a3c] dark:text-slate-100",
              iconColor: "text-[#6c757d] dark:text-slate-400",
              icon: "info",
              contentBorder: "border-transparent",
              contentBg: "bg-white dark:bg-transparent",
            },
          };

          const t = themes[kind] ?? themes.default;
          const isIntuition = kind === "intuition";

          if (isCollapsible) {
            return (
              <details
                key={`callout-details-${idx}`}
                className={`my-4 overflow-hidden group ${
                  isIntuition
                    ? `rounded-lg border ${t.border} ${t.bg}`
                    : `rounded-[0.375rem] border border-l-[5px] ${t.border} ${t.borderLeft} ${t.bg}`
                }`}
                open={block.defaultOpen}
              >
                <summary className={`flex items-center justify-between cursor-pointer list-none [&::-webkit-details-marker]:hidden select-none px-3.5 py-2 text-[14.5px] font-medium ${t.headerBg} ${t.headerText} transition-colors`}>
                  <div className="flex items-center gap-2 min-w-0 pr-2">
                    <span className={`material-symbols-outlined text-[18px] shrink-0 ${t.iconColor} ${isIntuition ? "group-open:rotate-90 transition-transform duration-150" : ""}`}>
                      {t.icon}
                    </span>
                    <span className="font-semibold leading-snug">
                      {renderMathLabel(block.title)}
                    </span>
                  </div>
                  {!isIntuition ? (
                    <span className="material-symbols-outlined text-[#373a3c]/70 dark:text-neutral-400 text-[20px] group-open:rotate-180 transition-transform duration-200 shrink-0">
                      expand_more
                    </span>
                  ) : null}
                </summary>
                <div className={`px-5 py-4 text-[16px] leading-[1.8] text-[#334155] dark:text-slate-200 [&>:first-child]:mt-0 [&>:last-child]:mb-0 [&_.katex-display]:my-4 [&_.katex-display]:text-[1.12em] [&_ol]:space-y-3 [&_ul]:space-y-2 [&_li]:leading-[1.75] [&_p]:my-3 ${t.contentBg}`}>
                  <LessonMarkdown
                    markdown={block.content}
                    headingId={headingId}
                    hideSimulations={hideSimulations}
                  />
                </div>
              </details>
            );
          }

          return (
            <div
              key={`callout-static-${idx}`}
              className={`my-5 rounded-[0.375rem] border border-l-[5px] overflow-hidden ${t.border} ${t.borderLeft} ${t.bg}`}
            >
              <div className={`flex items-center gap-2.5 px-4 py-2.5 text-[15px] font-semibold opacity-95 ${t.headerBg} ${t.headerText}`}>
                <span className={`material-symbols-outlined text-[19px] shrink-0 ${t.iconColor}`}>
                  {t.icon}
                </span>
                <span className="font-semibold leading-snug">
                  {renderMathLabel(block.title)}
                </span>
              </div>
              <div className={`px-5 py-4 text-[16px] leading-[1.8] text-[#334155] dark:text-slate-200 [&>:first-child]:mt-0 [&>:last-child]:mb-0 [&_.katex-display]:my-4 [&_.katex-display]:text-[1.12em] [&_ol]:space-y-3 [&_ul]:space-y-2 [&_li]:leading-[1.75] [&_p]:my-3 ${t.contentBg}`}>
                <LessonMarkdown
                  markdown={block.content}
                  headingId={headingId}
                  hideSimulations={hideSimulations}
                />
              </div>
            </div>
          );
        }

        if (block.type === "media") {
          const isLeft = block.side === "left";
          return (
            <div
              key={`media-${idx}`}
              className="my-6 grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-6 items-center"
            >
              <div className={`min-w-0 ${isLeft ? "lg:order-2" : ""}`}>
                <LessonMarkdown
                  markdown={block.content}
                  headingId={headingId}
                  hideSimulations={hideSimulations}
                />
              </div>
              <div
                className={`not-prose rounded-xl border border-slate-200 dark:border-neutral-800 bg-white dark:bg-[#111827] p-3 shadow-[0_6px_20px_rgba(15,23,42,0.06)] ${
                  isLeft ? "lg:order-1" : ""
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={block.src}
                  alt={block.alt ?? ""}
                  className="mx-auto max-h-[340px] w-auto max-w-full rounded-lg object-contain"
                />
                {block.alt ? (
                  <p className="mt-2 text-center text-xs font-medium text-slate-500 dark:text-slate-400">
                    {block.alt}
                  </p>
                ) : null}
              </div>
            </div>
          );
        }

        return (
          <Tabs
            key={`tabs-${idx}`}
            defaultValue={block.defaultValue}
            items={block.tabs.map((t, tIdx) => ({
              value: t.value ?? String(tIdx),
              label: t.label ?? t.value ?? `Tab ${tIdx + 1}`,
              content: (
                <ReactMarkdown
                  remarkPlugins={[remarkGfm, remarkMath]}
                  rehypePlugins={[rehypeKatex]}
                  components={mdComponents as any}
                >
                  {t.content}
                </ReactMarkdown>
              ),
            }))}
          />
        );
      })}
    </>
  );
});

export default LessonMarkdown;
