"use client";

import { EMBEDDED_LESSON_SIMULATIONS_ENABLED } from "@/app/ai-ml/components/simulationVisibility";
import { isValidElement, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { Printer, X } from "lucide-react";
import { normalizeDisplayMath, parseTabsBlocks } from "@/app/ai-ml/components/lessonMarkdownParsing";
import MermaidDiagram from "@/app/ai-ml/components/MermaidDiagram";
import { academicCardMeta } from "./academicCardMeta";
import { isQuestionVisual } from "./exerciseQuestions";
import { splitAcademicQuestionMarkers } from "@/lib/content/academicQuestionMarker";
import { chapter5StaticFigures, chapter5NumberedSubtopics } from "@/lib/content/chapter5Guide";
import { slugifyHeading } from "@/lib/slugifyHeading";
import { renderMathLabel } from "@/lib/renderMathLabel";
import type { AcademyWorkedExample } from "@/lib/content/academyUnitContent";
import logo from "@/app/logo.png";
import "./printable-notes.css";

type Props = {
  title: string;
  gradeLabel: string;
  subject: string;
  chapter: string;
  sourceUrl: string;
  chapterUrl: string;
  markdown: string;
  explanationMarkdown?: string | null;
  examples: AcademyWorkedExample[];
  chapter5?: boolean;
  onClose: () => void;
};

/** Carry the published section number into the PDF title without printing a
 * duplicate Markdown heading. Other genuine subheadings are left intact. */
function removeRepeatedTitle(title: string, markdown: string) {
  const heading = markdown.match(/^\s*#{1,6}[ \t]+([^\r\n]+)\r?\n/);
  const number = /^\d+(?:\.\d+)+[ \t]+/;
  const normalized = (value: string) => slugifyHeading(value.trim().replace(number, ""));
  if (!heading || normalized(heading[1]) !== normalized(title)) return { title, markdown };
  return {
    title: number.test(heading[1].trim()) ? heading[1].trim() : title,
    markdown: markdown.slice(heading[0].length),
  };
}

/** Convert only the reader's explicit local question-setup diagram marker
 * into an ordinary printable image. Do not touch fenced sample code. */
function printableVisuals(markdown: string) {
  let fence: string | null = null;
  return markdown.split("\n").map(line => {
    const boundary = line.match(/^\s{0,3}(`{3,}|~{3,})/);
    if (boundary) {
      if (fence && boundary[1][0] === fence[0] && boundary[1].length >= fence.length) fence = null;
      else if (!fence) fence = boundary[1];
      return line;
    }
    if (fence) return line;
    const match = line.match(/^\s*:::question-visual\{src="([^"\r\n]+)" alt="([^"\r\n]+)"\}\s*$/);
    if (!match) return line;
    const visual = { src: match[1], alt: match[2] };
    if (!isQuestionVisual(visual)) return "";
    return "\n![" + visual.alt.replace(/[\[\]\\]/g, "\\$&") + "](" + visual.src + ")\n";
  }).join("\n");
}

function PrintableFigure({ src, alt }: { src: string; alt?: string }) {
  return <span className="toi-notes-figure">
    {/* The published curriculum already uses local, authored image assets. */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={src} alt={alt ?? ""} loading="eager" decoding="async" />
    {alt ? <span className="toi-notes-caption">{alt}</span> : null}
  </span>;
}

/** Render from the same directive parser and KaTeX pipeline as LessonMarkdown.
 * The print rendering is static: disclosures are expanded, tabs linearized, and
 * interactive widgets point back to the online lesson rather than embedding JS. */
function PrintableMarkdown({ markdown, sourceUrl }: { markdown: string; sourceUrl: string }) {
  const blocks = parseTabsBlocks(normalizeDisplayMath(printableVisuals(markdown)));
  const components: Components = {
    img: ({ src, alt }) => typeof src === "string" && src ? <PrintableFigure src={src} alt={alt ?? ""} /> : null,
    a: ({ href, children }) => <a href={href?.startsWith("/") ? new URL(href, sourceUrl).href : href}>{children}</a>,
    pre: ({ children }) => {
      const child = Array.isArray(children) ? children[0] : children;
      if (isValidElement<{ className?: string; children?: ReactNode }>(child) && child.props.className === "language-mermaid") {
        return <div data-print-mermaid><MermaidDiagram chart={String(child.props.children ?? "")}/></div>;
      }
      return <pre>{children}</pre>;
    },
  };
  return <>{blocks.map((block, i) => {
    if (block.type === "markdown") {
      return <ReactMarkdown key={i} remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[[rehypeKatex, { strict: false }]]} components={components}>{block.content}</ReactMarkdown>;
    }
    if (block.type === "sim") return EMBEDDED_LESSON_SIMULATIONS_ENABLED ? <p key={i} className="toi-notes-online">Interactive activity: <a href={sourceUrl}>open the online lesson</a>.</p> : null;
    if (block.type === "media") {
      return <div key={i}><PrintableMarkdown markdown={block.content} sourceUrl={sourceUrl}/>{block.src && <PrintableFigure src={block.src} alt={block.alt}/>}</div>;
    }
    if (block.type === "details") {
      const card = academicCardMeta(block.kind ?? "default", block.title, block.content);
      return <section key={i} className="toi-notes-callout" data-tone={card.tone}>
        <h4>{renderMathLabel(card.title || block.title)}</h4>
        <PrintableMarkdown markdown={card.content} sourceUrl={sourceUrl}/>
      </section>;
    }
    return <div key={i}>{block.tabs.map((tab, j) => <section key={j}>
      <h3>{renderMathLabel(tab.label ?? tab.value ?? `Method ${j + 1}`)}</h3>
      <PrintableMarkdown markdown={tab.content} sourceUrl={sourceUrl}/>
    </section>)}</div>;
  })}</>;
}

function LessonNotes({ markdown, sourceUrl, chapterUrl }: { markdown: string; sourceUrl: string; chapterUrl: string }) {
  return <>{splitAcademicQuestionMarkers(markdown).map((block, i) => {
    if (block.kind === "markdown") return <PrintableMarkdown key={i} markdown={block.markdown} sourceUrl={sourceUrl}/>;
    // The original reader links these practice records separately. Export the
    // reference, not an entire practice answer bank.
    if (block.kind === "question") return <p key={i} className="toi-notes-online"><a href={`${chapterUrl}/${block.group}/q${block.number}`}>Related online practice: Question {block.number} ({block.group.replace(/^questions-/, "").replaceAll("-", " ")})</a></p>;
    return null;
  })}</>;
}

function fitDisplayMath(root: HTMLElement) {
  // A4 printable width: 210 mm minus 14 mm on either side. Scale only an
  // individual over-wide display; retain selectable vector math, never crop it.
  // The measure uses the natural KaTeX line width, not the mobile viewport.
  const printWidth = (210 - 28) * 96 / 25.4 - 6;
  for (const display of root.querySelectorAll<HTMLElement>(".katex-display")) {
    const formula = display.querySelector<HTMLElement>(".katex-html");
    if (!formula) continue;
    display.style.removeProperty("--toi-print-equation-zoom");
    const natural = Math.max(formula.scrollWidth, formula.getBoundingClientRect().width);
    if (natural > printWidth) display.style.setProperty("--toi-print-equation-zoom", String(printWidth / natural));
  }
}

function waitForMermaid(root: Element) {
  const figures = Array.from(root.querySelectorAll("[data-print-mermaid]"));
  if (!figures.length) return Promise.resolve(0);
  return new Promise<number>(resolve => {
    let timer: number;
    const done = () => {
      window.clearInterval(timer);
      resolve(figures.filter(figure => !figure.querySelector("svg")).length);
    };
    const start = Date.now();
    timer = window.setInterval(() => {
      if (figures.every(figure => figure.querySelector("svg")) || Date.now() - start > 12000) done();
    }, 150);
  });
}

export default function PrintableNotesDialog(props: Props) {
  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);
  const [mediaIssues, setMediaIssues] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLElement>(null);
  const printRef = useRef<HTMLButtonElement>(null);
  const notes = useMemo(() => {
    const result = removeRepeatedTitle(props.title, props.markdown);
    return {...result, markdown: props.chapter5
      ? chapter5StaticFigures(chapter5NumberedSubtopics(result.markdown), true)
      : result.markdown };
  }, [props.title, props.markdown, props.chapter5]);
  const extraExamples = /^#{2,4}\s+Examples?\b/im.test(props.markdown) ? [] : props.examples;

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!mounted) return;
    const dialog = dialogRef.current;
    const originalTitle = document.title;
    const focused = document.activeElement as HTMLElement | null;
    document.body.classList.add("toi-print-notes-open");
    document.title = `TOI - Class ${props.gradeLabel} ${props.subject} - ${notes.title}`;
    // Keep the print document in ordinary document flow, not the browser's
    // dialog top layer (which can suppress paged-media margins).
    const siblings = Array.from(document.body.children).filter(
      (element): element is HTMLElement => element instanceof HTMLElement && element !== dialog,
    );
    const previousInert = siblings.map(element => element.inert);
    siblings.forEach(element => { element.inert = true; });
    dialog?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); props.onClose(); return; }
      if (event.key !== "Tab" || !dialog) return;
      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex="0"]'));
      const first = focusable[0], last = focusable.at(-1);
      if (!first || !last) { event.preventDefault(); return; }
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first.focus();
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("keydown", handleKey);
      siblings.forEach((element, index) => { element.inert = previousInert[index]; });
      document.body.classList.remove("toi-print-notes-open");
      document.title = originalTitle;
      focused?.focus();
    };
  }, [mounted, notes.title, props.gradeLabel, props.subject]);

  useEffect(() => {
    if (!mounted || !paperRef.current) return;
    const root = paperRef.current;
    let cancelled = false;
    const images = Array.from(root.querySelectorAll<HTMLImageElement>("img"));
    // Eager loading is deliberate in the printable view: even below-fold
    // diagrams must be ready before the student's print dialog opens.
    const imageReady = Promise.all(images.map(async image => {
      try { await image.decode(); return image.naturalWidth > 0; }
      catch { return image.complete && image.naturalWidth > 0; }
    }));
    const timeout = new Promise<boolean[]>(resolve => {
      const id = window.setTimeout(() => resolve(images.map(image => image.complete && image.naturalWidth > 0)), 12000);
      // Resolution cancels the extra timeout; no long-lived request.
      void imageReady.then(() => window.clearTimeout(id));
    });
    void Promise.all([
      Promise.race([imageReady, timeout]),
      document.fonts?.ready,
      waitForMermaid(root),
    ]).then(([loaded, , missingDiagrams]) => {
      if (cancelled) return;
      fitDisplayMath(root);
      setMediaIssues(loaded.filter(value => !value).length + missingDiagrams);
      setReady(true);
    });
    return () => { cancelled = true; };
  }, [mounted, notes.markdown]);

  const print = () => {
    if (!ready) return;
    if (paperRef.current) fitDisplayMath(paperRef.current);
    window.print();
  };
  if (!mounted) return null;
  return createPortal(
    <div ref={dialogRef} className="toi-print-notes" role="dialog" aria-modal="true" aria-label="Printable lesson notes" tabIndex={-1}>
      <div className="toi-notes-toolbar">
        <div>
          <p className="toi-notes-toolbar-title">Printable lesson notes</p>
          <p className="toi-notes-toolbar-hint">Choose “Save as PDF” in your device’s print dialog.</p>
        </div>
        <div className="toi-notes-toolbar-actions">
          <button ref={printRef} type="button" onClick={print} disabled={!ready} className="toi-notes-print-button"><Printer size={18} aria-hidden="true"/>{ready ? "Print / Save PDF" : "Preparing notes…"}</button>
          <button type="button" onClick={props.onClose} className="toi-notes-close" aria-label="Close printable notes"><X size={21} aria-hidden="true"/></button>
        </div>
        {!!mediaIssues && <p role="status" className="toi-notes-warning">{mediaIssues} visual asset{mediaIssues === 1 ? "" : "s"} could not load. Return to the lesson or print with the text that is available.</p>}
      </div>
      <div className="toi-notes-scroll">
        <article ref={paperRef} className="toi-notes-paper" aria-label="Lesson notes">
          <header className="toi-notes-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logo.src} alt="Theory of Intelligence logo" width="52" height="52" loading="eager"/>
            <div><p className="toi-notes-brand-name">Theory of Intelligence</p><p className="toi-notes-brand-label">ACADEMY · STUDY NOTES</p></div>
          </header>
          <div className="toi-notes-kicker">CLASS {props.gradeLabel} · {props.subject.toUpperCase()}</div>
          <h1>{renderMathLabel(notes.title)}</h1>
          <p className="toi-notes-chapter">{props.chapter}</p>
          <p className="toi-notes-source">
            <strong>Source lesson:</strong>{" "}<a href={props.sourceUrl}>{props.sourceUrl}</a>
          </p>
          <div className="toi-notes-content">
            <LessonNotes markdown={notes.markdown} sourceUrl={props.sourceUrl} chapterUrl={props.chapterUrl}/>
            {props.explanationMarkdown?.trim() ? <section>
              <h2>Further understanding</h2>
              <LessonNotes markdown={props.explanationMarkdown} sourceUrl={props.sourceUrl} chapterUrl={props.chapterUrl}/>
            </section> : null}
            {extraExamples.length > 0 && <section>
              <h2>Worked examples</h2>
              {extraExamples.map((example, i) => <div key={example.id + i}>
                <h3>{renderMathLabel(example.title)}</h3>
                {example.solution ? <>
                  <PrintableMarkdown markdown={example.statement} sourceUrl={props.sourceUrl}/>
                  {isQuestionVisual(example.questionVisual) && <PrintableFigure {...example.questionVisual}/>}
                  <PrintableMarkdown markdown={example.solution} sourceUrl={props.sourceUrl}/>
                </> : <PrintableMarkdown markdown={removeRepeatedTitle(example.title, example.fullMarkdown).markdown} sourceUrl={props.sourceUrl}/>}
              </div>)}
            </section>}
          </div>

        </article>
      </div>
    </div>,
    document.body,
  );
}
