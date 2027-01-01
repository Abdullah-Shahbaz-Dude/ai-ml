import { memo, useMemo } from "react";
import remarkGfm from "remark-gfm";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { renderMathLabel } from "@/lib/renderMathLabel";
import CodeBlock from "@/app/ai-ml/components/CodeBlock";
import MermaidDiagram from "@/app/ai-ml/components/MermaidDiagram";
import Tabs from "@/app/ai-ml/components/Tabs";
import dynamic from "next/dynamic";
import CollapsibleSimCard from "@/app/academy/components/CollapsibleSimCard";
import { academicCardMeta } from "@/app/academy/components/academicCardMeta";
import type { LessonSimAttrs } from "./lessonSimTypes";
import { EMBEDDED_LESSON_SIMULATIONS_ENABLED } from "./simulationVisibility";
import AnimatedLessonFigure, { isAnimatedLessonFigure } from "./AnimatedLessonFigure";
import { normalizeDisplayMath, parseTabsBlocks } from "./lessonMarkdownParsing";

const LessonMarkdownSimRenderer = dynamic(
  () => import("./LessonMarkdownSimRenderer"),
  { loading: () => <div className="my-4 h-48 animate-pulse rounded-xl bg-slate-100 dark:bg-neutral-800" /> },
);


type Props = {
  markdown: string;
  headingId: (text: string) => string;
  hideSimulations?: boolean;
  collapseSimulationsByDefault?: boolean;
  variant?: "classic" | "academic";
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

const LessonMarkdown = memo(function LessonMarkdown({
  markdown,
  headingId,
  hideSimulations = false,
  collapseSimulationsByDefault = false,
  variant = "classic",
}: Props) {
  const academic = variant === "academic";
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
      const id = headingId(txt);
      const chapter5Intro = academic && id === "introduction-partial-fractions-conditional-equation-vs-identity";
      const chapter5Rational = academic && id === "rational-fraction-proper-511-improper-512-equal-polynomials";
      return <h2 id={id} data-chapter5-intro={chapter5Intro || undefined}>{chapter5Intro ? "Introduction" : chapter5Rational ? "5.1 Rational Fractions" : props.children}</h2>;
    },
    h3: (props: any) => {
      const txt = normalizeText(props.children);
      if (academic && txt.trim() === "5.1 Rational Fraction") return <span id={headingId(txt)} aria-hidden="true" />;
      return <h3 id={headingId(txt)} data-academic-example={academic && /^Example\s+\d/i.test(txt) ? true : undefined}>{props.children}</h3>;
    },
    h4: (props: any) => {
      const label = normalizeText(props.children).trim();
      const stage = label === "Common setup" ? "setup" : label === "Method 1: Equating coefficients" ? "coefficients" : label === "Method 2: Substitution" ? "substitution" : undefined;
      return <h4 data-chapter5-solution-stage={academic ? stage : undefined}>{props.children}</h4>;
    },
    ...(academic ? {
      p: (props: any) => {
        const text = normalizeText(props.children).trim();
        const contributionTakeaway = text === "Each of the three partial fractions contributes a different power of x + 2 to the numerator when the denominator is cleared.";
        const takeaway = text === "The improper fraction has become a sum of a polynomial and a proper rational fraction." || contributionTakeaway;
        return <p data-academic-solution={/^Solution$/.test(text) ? true : undefined} data-chapter5-division-takeaway={takeaway || undefined} data-chapter5-contribution-takeaway={contributionTakeaway || undefined}>{takeaway && <svg aria-hidden="true" viewBox="0 0 820 100" preserveAspectRatio="none" focusable="false" className="chapter5-takeaway-cloud"><path d="M45 15Q85 1 137 12Q200 0 258 10Q330 0 393 9Q465 0 535 12Q603 2 661 12Q739 2 779 18Q818 27 808 50Q823 77 776 87Q716 101 662 90Q596 100 534 89Q461 100 397 90Q328 100 263 89Q200 101 136 89Q73 100 32 86Q-4 77 12 50Q-1 29 45 15Z" fill="currentColor" /></svg>}{props.children}</p>;
      },
      ol: (props: any) => <ol start={props.start} data-academic-steps>{props.children}</ol>,
      tbody: (props: any) => <tbody role="rowgroup">{props.children}</tbody>,
      tr: (props: any) => <tr role="row">{props.children}</tr>,
    } : {}),
    hr: () => <hr className="my-10" />,
    img: (props: any) => academic && typeof props.src === "string" && isAnimatedLessonFigure(props.src) ? (
      <AnimatedLessonFigure src={props.src} alt={props.alt ?? ""} />
    ) : typeof props.src === "string" && props.src.startsWith("/academy/11th/math/05-partial-fractions/figures/") ? (
      <span className="not-prose my-5 block mx-auto max-w-[780px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={props.src} alt={props.alt ?? ""} width={820} height={props.src.endsWith("/what-are-partial-fractions.svg") ? 174 : props.src.endsWith("/degree-decision-tree.svg") ? 156 : props.src.endsWith("/degrees-without-expanding.svg") ? 160 : props.src.endsWith("/textbook-quotient-remainder-graph.svg") ? 330 : props.src.endsWith("/equal-polynomials-matching.svg") ? 210 : props.src.endsWith("/partial-fraction-five-step-roadmap.svg") ? 378 : props.src.endsWith("/case-one-factor-to-fraction.svg") ? 232 : props.src.endsWith("/case-one-factor-labels.svg") ? 223 : props.src.endsWith("/case-one-two-methods.svg") ? 316 : props.src.endsWith("/example-one-graph.svg") ? 326 : props.src.endsWith("/example-one-stacked-heights.svg") ? 225 : props.src.endsWith("/four-partial-fraction-cases.svg") ? 390 : props.src.endsWith("/factoring-cancel-common.svg") ? 199 : props.src.endsWith("/resolve-only-remainder.svg") ? 167 : props.src.endsWith("/student-sorting-division.svg") ? 223 : props.src.endsWith("/why-divide-first.svg") ? 161 : props.src.endsWith("/textbook-polynomial-long-division.svg") ? 254 : props.src.endsWith("/proper-improper-intuition.svg") ? 180 : props.src.endsWith("/rational-fraction-degree-stacks.svg") ? 310 : props.src.endsWith("/equality-substitution.svg") ? 110 : props.src.endsWith("/truth-set-numberlines.svg") ? 160 : props.src.endsWith("/clearing-denominators-domain.svg") ? 190 : props.src.endsWith("/excluded-roots.svg") ? 400 : props.src.endsWith("/equation-balance-illustration.svg") ? 260 : props.src.endsWith("/conditional-vs-identity.svg") ? 280 : props.src.endsWith("/degree-comparison.svg") ? 370 : 408} loading="lazy" decoding="async" className={`block w-full h-auto ${/\/degree-comparison\.svg$/.test(props.src) ? "rounded-lg border border-slate-200 dark:border-slate-700" : ""}`} />
        {props.alt && !/\/(what-are-partial-fractions|conditional-vs-identity|example-one-graph|example-one-stacked-heights|case-two-example4-clear)\.svg$/.test(props.src) ? <span className="mt-2 block text-center text-xs text-slate-500 dark:text-slate-400">{props.alt}</span> : null}
      </span>
    ) : academic && typeof props.src === "string" && (props.src.startsWith("/academy/") || props.src.startsWith("/images/ai-ml/")) ? (
      <span data-inline-ai-figure={props.src.startsWith("/images/ai-ml/") || undefined} className="not-prose my-6 block mx-auto max-w-[780px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img {...props} className={props.src.startsWith("/images/ai-ml/") ? "mx-auto max-h-[520px] h-auto w-auto max-w-full object-contain dark:bg-white" : "mx-auto max-h-[520px] h-auto w-auto max-w-full object-contain"} alt={props.alt ?? ""} decoding="async" loading="lazy" />
        {props.alt ? <span className="mt-2 block text-center text-xs text-slate-500 dark:text-slate-400">{props.alt}</span> : null}
      </span>
    ) : (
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
    table: ({ children }: any) => academic ? (
      <div data-academic-table className="not-prose">
        <table role="table">{children}</table>
      </div>
    ) : (
      <div className="not-prose my-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <table className="w-full border-collapse text-sm">{children}</table>
      </div>
    ),
    thead: ({ children }: any) => (
      <thead role={academic ? "rowgroup" : undefined} className={academic ? undefined : "bg-slate-50 border-b border-slate-200 text-slate-800 text-xs font-bold uppercase tracking-wider"}>{children}</thead>
    ),
    th: ({ children }: any) => (
      <th scope={academic ? "col" : undefined} role={academic ? "columnheader" : undefined} className={academic ? undefined : "px-4 py-3.5 text-left font-bold"}>{children}</th>
    ),
    td: ({ children }: any) => (
      <td role={academic ? "cell" : undefined} className={academic ? undefined : "px-4 py-3.5 align-middle text-slate-700 border-t border-slate-100"}>{children}</td>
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
              rehypePlugins={[[rehypeKatex, { strict: false }]]}
              components={mdComponents as any}
            >
              {block.content}
            </ReactMarkdown>
          );
        }

        if (block.type === "sim") {
          if (hideSimulations || !EMBEDDED_LESSON_SIMULATIONS_ENABLED) return null;

          const simElement = (
            <LessonMarkdownSimRenderer
              attrs={block.attrs as LessonSimAttrs}
              idx={idx}
              context="lesson"
            />
          );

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

          return (
            <div key={`sim-${idx}-${block.attrs.simType ?? "unknown"}`}>
              {simElement}
            </div>
          );
        }

        if (block.type === "details") {
          const kind = block.kind ?? "default";
          const isCollapsible = block.collapsible !== false;

          if (academic && isCollapsible && block.title.startsWith("Visual intuition:")) {
            return <details key={"visual-intuition-" + idx} data-academic-visual-intuition>
              <summary><span>Why this works · Visual explanation</span><span data-visual-intuition-action>Optional <span aria-hidden="true" data-why-chevron>⌄</span></span></summary>
              <div data-visual-intuition-body><LessonMarkdown markdown={block.content} headingId={headingId} hideSimulations={hideSimulations} variant={variant} /></div>
            </details>;
          }

          if (academic && isCollapsible && block.title.startsWith("Step detail: ")) {
            const step = block.title.slice("Step detail: ".length);
            return <details key={"step-detail-" + idx} data-academic-step-detail>
              <summary><span>{renderMathLabel(step)}</span><svg data-step-chevron aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg></summary>
              <div data-step-detail-body><LessonMarkdown markdown={block.content} headingId={headingId} hideSimulations={hideSimulations} variant={variant} /></div>
            </details>;
          }

          if (academic && isCollapsible && block.title.startsWith("Why? | ")) {
            const step = block.title.slice("Why? | ".length);
            const numberedStep = /^(\d+)\.\s+(.+)$/.exec(step);
            return <details key={"why-" + idx} data-academic-why>
              <summary><span data-why-step>{numberedStep ? <><span data-why-number>{numberedStep[1]}.</span> {renderMathLabel(numberedStep[2])}</> : renderMathLabel(step)}</span><span data-why-action>Why? <span aria-hidden="true" data-why-chevron>⌄</span></span></summary>
              <div data-why-explanation><LessonMarkdown markdown={block.content} headingId={headingId} hideSimulations={hideSimulations} variant={variant} /></div>
            </details>;
          }

          if (academic) {
            const card = academicCardMeta(kind, block.title, block.content);
            const header = (
              <>
                <span data-academic-tag>
                  <span aria-hidden="true" className="material-symbols-outlined">{card.icon}</span>
                  {card.label}
                </span>
                <span data-academic-title role="heading" aria-level={4}>{renderMathLabel(card.title)}</span>
              </>
            );
            const body = (
              <div data-academic-body>
                {card.layout === "combine" ? (
                  <div data-academic-flow aria-label="Combine from simple fractions to one fraction; resolve in reverse">
                    <span data-direction="combine"><span>Combine</span><span aria-hidden="true">→</span><span>One fraction</span></span>
                    <span data-direction="resolve"><span>Simple fractions</span><span aria-hidden="true">←</span><span>Resolve</span></span>
                  </div>
                ) : null}
                <LessonMarkdown markdown={card.content} headingId={headingId} hideSimulations={hideSimulations} variant={variant} />
              </div>
            );
            return isCollapsible ? (
              <details key={`academic-details-${idx}`} data-academic-card data-tone={card.tone} data-layout={card.layout} open={block.defaultOpen}>
                <summary data-academic-heading>{header}<span aria-hidden="true" data-academic-chevron className="material-symbols-outlined">expand_more</span></summary>
                {body}
              </details>
            ) : (
              <section key={`academic-card-${idx}`} data-academic-card data-tone={card.tone} data-layout={card.layout}>
                <header data-academic-heading>{header}</header>
                {body}
              </section>
            );
          }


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
                  variant={variant}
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
                  variant={variant}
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
                  rehypePlugins={[[rehypeKatex, { strict: false }]]}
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
