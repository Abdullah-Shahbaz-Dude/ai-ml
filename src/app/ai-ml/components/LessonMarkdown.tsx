import remarkGfm from "remark-gfm";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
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
    return normalizeText((children as any).props?.children);
  }
  return "";
}

type SimAttrs = {
  simType?: string;
  part?: string;
  mode?: string;
  preset?: string;
  expression?: string;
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
  | { type: "sim"; attrs: SimAttrs }
  | {
      type: "details";
      title: string;
      defaultOpen?: boolean;
      content: string;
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
    expression: parseAttrString(attrs, "expression"),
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

    const detailsStart = line.match(
      /^\s*:::(?:details|collapse|accordion)\{([^}]*)\}\s*$/,
    );
    if (detailsStart) {
      flushBuffer();
      const attrs = detailsStart[1] ?? "";
      const title =
        parseAttrString(attrs, "title") ??
        parseAttrString(attrs, "label") ??
        "Deep Dive & Conceptual Explanation";
      const openAttr = parseAttrString(attrs, "open");
      const defaultOpen = openAttr === "true" || openAttr === "1";

      i += 1;
      const detailLines: string[] = [];
      let depth = 1;
      while (i < lines.length) {
        const curLine = lines[i].replace(/\r$/, "");
        if (curLine.match(/^\s*:::(?:details|collapse|accordion)\{/)) {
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

      blocks.push({
        type: "details",
        title,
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

export default function LessonMarkdown({
  markdown,
  headingId,
  hideSimulations = false,
  collapseSimulationsByDefault = false,
}: Props) {
  const normalized = markdown
    .replace(/^\s*#\s+.*\n+/, "")
    .replace(/^\s*\n+/, "");

  const parsed = parseTabsBlocks(normalized);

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
      // eslint-disable-next-line @next/next/no-img-element
      <img
        {...props}
        className={
          "my-10 w-full rounded-2xl border border-slate-200 shadow-[0_16px_40px_rgba(15,23,42,0.08)]"
        }
        alt={props.alt ?? ""}
      />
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
          return (
            <details
              key={`details-${idx}`}
              className="my-5 rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4 sm:p-5 transition-all group open:bg-white open:shadow-sm open:border-[#00D2B4]/40"
              open={block.defaultOpen}
            >
              <summary className="flex items-center justify-between cursor-pointer list-none select-none font-bold text-slate-800 text-sm">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-50 text-[#00A890] group-open:bg-[#00A890] group-open:text-white transition-colors">
                    <span className="material-symbols-outlined text-[17px]">school</span>
                  </span>
                  <span className="text-[14px] font-semibold text-slate-900">{block.title}</span>
                </div>
                <span className="material-symbols-outlined text-slate-400 group-open:rotate-180 transition-transform text-lg">
                  expand_more
                </span>
              </summary>
              <div className="mt-4 pt-4 border-t border-slate-100 text-slate-700">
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
}
