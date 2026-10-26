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

type Props = {
  markdown: string;
  headingId: (text: string) => string;
  hideSimulations?: boolean;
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
  | { type: "sim"; attrs: SimAttrs };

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
}: Props) {
  const normalized = markdown
    .replace(/^\s*#\s+.*\n+/, "")
    .replace(/^\s*\n+/, "");

  const parsed = parseTabsBlocks(normalized);

  const mdComponents = {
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
      <div className="not-prose my-10 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-[0_10px_24px_rgba(15,23,42,0.06)]">
        <table className="w-full border-collapse text-sm">{children}</table>
      </div>
    ),
    thead: ({ children }: any) => (
      <thead className="bg-slate-50/80 text-slate-900">{children}</thead>
    ),
    th: ({ children }: any) => (
      <th className="px-4 py-3 text-left font-semibold">{children}</th>
    ),
    td: ({ children }: any) => (
      <td className="px-4 py-3 align-top text-slate-700">{children}</td>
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
            return <EulerFunctionMachineSim key={`sim-${idx}`} />;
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
                key={`sim-intersect-${idx}`}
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
                key={`sim-root-${idx}`}
                initialMode={initialMode}
                initialPreset={block.attrs.preset}
                allowSwitching={!block.attrs.preset}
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
                key={`sim-growth-${idx}`}
                initialMode={(block.attrs.mode as ApplicationMode) ?? "stock-growth"}
                allowSwitching={!block.attrs.mode}
              />
            );
          }
          return null;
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
