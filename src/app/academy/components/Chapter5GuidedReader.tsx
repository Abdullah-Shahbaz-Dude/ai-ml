"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { CHAPTER5_GUIDE, splitChapter5Guide, resolveChapter5GuideSelection, type Chapter5GuideSection } from "@/lib/content/chapter5Guide";
import type { SubtopicSection } from "@/lib/content/academySubtopics";
import AcademyLessonMarkdownClient from "./AcademyLessonMarkdownClient";
import type { ChapterTopicBundle } from "./AcademyLessonPageLayout";

type Props = {
  topic: string;
  markdown: string;
  chapterTopics?: ChapterTopicBundle[];
  explanationMarkdown?: string | null;
  subtopics: SubtopicSection[];
  basePath: string;
};

const focusClass = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600";
const buttonClass = `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:border-teal-500 hover:text-teal-800 dark:border-neutral-700 dark:bg-neutral-900 dark:text-slate-200 dark:hover:text-teal-300 ${focusClass}`;

export default function Chapter5GuidedReader({ topic, markdown, chapterTopics, explanationMarkdown, subtopics, basePath }: Props) {
  const router = useRouter();
  const pages = useMemo(() => splitChapter5Guide(topic, markdown), [topic, markdown]);
  const [section, setSection] = useState(pages[0]?.id ?? "");
  const heading = useRef<HTMLHeadingElement>(null);
  const [focusAfter, setFocusAfter] = useState(false);
  const [focusFragment, setFocusFragment] = useState("");

  useEffect(() => {
    const sync = () => {
      const url = new URL(window.location.href);
      setSection(resolveChapter5GuideSelection(pages, url.search, url.hash, subtopics, Boolean(explanationMarkdown)));
      if (url.searchParams.has("section") || url.hash || url.searchParams.has("subtopic")) {
        let fragment = url.hash.slice(1);
        try { fragment = decodeURIComponent(fragment); } catch { /* unmatched hash */ }
        setFocusFragment(fragment);
        setFocusAfter(true);
      }
    };
    sync();
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, [pages, subtopics, explanationMarkdown]);

  useEffect(() => {
    if (!focusAfter) return;
    const oldAnchor = focusFragment ? document.getElementById(focusFragment) : null;
    const target = oldAnchor ?? heading.current;
    if (target && oldAnchor) target.setAttribute("tabindex", "-1");
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "start" });
    setFocusFragment("");
    setFocusAfter(false);
  }, [section, focusAfter, focusFragment]);

  if (!pages.length) {
    return <article className="quarto-cosmo-article w-full max-w-none break-words"><AcademyLessonMarkdownClient variant="academic" markdown={markdown} /></article>;
  }

  const selected = pages.find(page => page.id === section) ?? pages[0];
  const index = CHAPTER5_GUIDE.findIndex(page => page.id === selected.id);
  const prev = CHAPTER5_GUIDE[index - 1];
  const next = CHAPTER5_GUIDE[index + 1];
  const allMode = section === "all";
  const extraMode = section === "extra";
  const chapterURL = (target: Chapter5GuideSection) => `${basePath}/${target.topic}?section=${target.id}`;
  const currentURL = (id: string) => `${basePath}/${topic}?section=${id}`;

  function navigate(event: MouseEvent<HTMLAnchorElement>, target: Chapter5GuideSection) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || target.topic !== topic) return;
    event.preventDefault();
    window.history.pushState(null, "", chapterURL(target));
    setSection(target.id);
    setFocusAfter(true);
  }

  function chooseMode(event: MouseEvent<HTMLAnchorElement>, id: string) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    window.history.pushState(null, "", currentURL(id));
    setSection(id);
    setFocusAfter(true);
  }

  function jump(id: string) {
    if (id === "all" || id === "extra") {
      window.history.pushState(null, "", currentURL(id));
      setSection(id);
      setFocusAfter(true);
      return;
    }
    const target = CHAPTER5_GUIDE.find(page => page.id === id);
    if (!target) return;
    if (target.topic !== topic) { router.push(chapterURL(target)); return; }
    window.history.pushState(null, "", chapterURL(target));
    setSection(id);
    setFocusAfter(true);
  }

  return (
    <section className="mx-auto w-full min-w-0 max-w-[1050px] space-y-7" aria-label="Chapter 5 guided reader">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-neutral-800 dark:bg-neutral-950 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-teal-700 dark:text-teal-300">Chapter 5 · Partial fractions</span>
          <span className="text-sm font-semibold tabular-nums text-slate-600 dark:text-slate-300">{allMode ? "Full chapter" : extraMode ? "Extra explanation" : `Section ${index + 1} of ${CHAPTER5_GUIDE.length}`}</span>
        </div>
        {!allMode && !extraMode ? (
          <progress aria-label="Chapter position" value={index + 1} max={CHAPTER5_GUIDE.length} className="mt-3 block h-2 w-full overflow-hidden rounded-full accent-teal-700" />
        ) : null}
        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
          <label htmlFor="chapter5-section-select" className="shrink-0 text-sm font-semibold text-slate-700 dark:text-slate-200">Jump to section</label>
          <select id="chapter5-section-select" value={allMode || extraMode ? section : selected.id} onChange={event => jump(event.target.value)} className={`min-h-11 min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-slate-100 ${focusClass}`}>
            {CHAPTER5_GUIDE.map((page, i) => <option key={page.id} value={page.id}>{i + 1}. {page.title}</option>)}
            <option value="all">Read full chapter</option>
            {explanationMarkdown ? <option value="extra">Additional explanation</option> : null}
          </select>
        </div>
        <details className="mt-4 border-t border-slate-100 pt-3 dark:border-neutral-800">
          <summary className={`cursor-pointer text-sm font-semibold text-slate-700 dark:text-slate-200 ${focusClass}`}>Complete chapter outline</summary>
          <nav aria-label="Chapter sections" className="mt-3 grid grid-cols-1 gap-1.5 lg:grid-cols-2">
            {CHAPTER5_GUIDE.map((page, i) => (
              <Link key={page.id} href={chapterURL(page)} onClick={event => navigate(event, page)} aria-current={!allMode && !extraMode && selected.id === page.id ? "page" : undefined}
                className={`flex min-w-0 items-start gap-2 rounded-lg px-3 py-2 text-sm leading-snug ${focusClass} ${selected.id === page.id && !allMode && !extraMode ? "bg-teal-50 font-semibold text-teal-900 dark:bg-teal-950 dark:text-teal-200" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-neutral-900"}`}>
                <span className="shrink-0 font-mono text-xs tabular-nums">{String(i + 1).padStart(2, "0")}</span><span>{page.title}</span>
              </Link>
            ))}
          </nav>
          <div className="mt-3 flex flex-wrap gap-3 border-t border-slate-100 pt-3 text-sm dark:border-neutral-800">
            <Link href={currentURL("all")} onClick={event => chooseMode(event, "all")} className={`font-semibold text-teal-700 underline underline-offset-2 dark:text-teal-300 ${focusClass}`}>Read full chapter</Link>
            {explanationMarkdown ? <Link href={currentURL("extra")} onClick={event => chooseMode(event, "extra")} className={`font-semibold text-teal-700 underline underline-offset-2 dark:text-teal-300 ${focusClass}`}>Additional explanation</Link> : null}
          </div>
        </details>
      </div>

      <div className="min-w-0">
        <h2 ref={heading} tabIndex={-1} id="chapter5-current-section" className="scroll-mt-6 text-2xl font-bold leading-tight tracking-tight text-slate-900 outline-none dark:text-white sm:text-[1.85rem]">
          {allMode ? "Full chapter: Partial fractions" : extraMode ? "Additional explanation" : selected.title}
        </h2>
        {!allMode && !extraMode ? <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">{selected.group} · ~{Math.max(1, Math.ceil(selected.markdown.split(/\s+/).length / 180))} min read</p> : null}
      </div>

      {allMode ? (
        <div className="space-y-8">
          {(chapterTopics?.length ? chapterTopics : [{ slug: topic, title: selected.title, markdown }]).map(bundle => (
            <section key={bundle.slug} id={`chapter-topic-${bundle.slug}`} className="min-w-0 scroll-mt-6 border-b border-slate-200 pb-6 dark:border-neutral-800">
              <article className="quarto-cosmo-article w-full max-w-none break-words"><AcademyLessonMarkdownClient variant="academic" markdown={bundle.markdown} /></article>
            </section>
          ))}
          <nav className="flex flex-wrap gap-2" aria-label="Chapter practice and guided reader">
            <Link href={chapterURL(CHAPTER5_GUIDE[0])} onClick={event => navigate(event, CHAPTER5_GUIDE[0])} className={buttonClass}>Return to guided lessons</Link>
            <Link href={`${basePath}/exercise-5-1`} className={buttonClass}>Practice Exercise 5.1</Link>
            <Link href={`${basePath}/exercise-5-2`} className={buttonClass}>Practice Exercise 5.2</Link>
            {explanationMarkdown ? <Link href={currentURL("extra")} onClick={event => chooseMode(event, "extra")} className={buttonClass}>Additional explanation</Link> : null}
          </nav>
        </div>
      ) : extraMode ? (
        <section id="unified-explanation" className="min-w-0">
          <article className="quarto-cosmo-article w-full max-w-none break-words"><AcademyLessonMarkdownClient variant="academic" markdown={explanationMarkdown || ""} /></article>
          <Link href={chapterURL(selected)} onClick={event => navigate(event, selected)} className={buttonClass}>Back to guided lesson</Link>
        </section>
      ) : (
        <>
          <article key={selected.id} className="quarto-cosmo-article w-full max-w-none break-words" aria-labelledby="chapter5-current-section">
            <AcademyLessonMarkdownClient variant="academic" markdown={selected.markdown} />
          </article>
          <nav aria-label="Previous and next chapter sections" className="grid grid-cols-1 gap-3 border-t border-slate-200 pt-5 dark:border-neutral-800 sm:grid-cols-2">
            {prev ? (
              <Link href={chapterURL(prev)} onClick={event => navigate(event, prev)} className={`${buttonClass} flex-col items-start text-left`}>
                <span className="text-xs uppercase tracking-wide text-slate-500">← Previous section</span>
                <span>{prev.title}</span>
              </Link>
            ) : <span className="hidden sm:block" />}
            {next ? (
              <Link href={chapterURL(next)} onClick={event => navigate(event, next)} className={`flex min-h-11 flex-col items-start justify-center gap-1 rounded-xl bg-teal-700 px-4 py-3 text-left text-white hover:bg-teal-800 dark:bg-teal-700 dark:hover:bg-teal-600 sm:items-end sm:text-right ${focusClass}`}>
                <span className="text-xs font-semibold uppercase tracking-wide text-teal-100">Next section →</span>
                <span className="text-sm font-semibold">{next.title}</span>
              </Link>
            ) : (
              <Link href={`${basePath}/exercise-5-2`} className={`flex min-h-11 flex-col items-start justify-center gap-1 rounded-xl bg-teal-700 px-4 py-3 text-white hover:bg-teal-800 sm:items-end ${focusClass}`}>
                <span className="text-xs font-semibold uppercase tracking-wide text-teal-100">Chapter complete · next step →</span>
                <span className="text-sm font-semibold">Practice Exercise 5.2</span>
              </Link>
            )}
          </nav>
          <div className="flex flex-wrap gap-2">
            {(selected.id === "example-3" || selected.id === "examples-4-5" || !next) ? <Link href={`${basePath}/exercise-5-1`} className={buttonClass}>Practice Exercise 5.1</Link> : null}
            {(selected.id === "examples-6-7" || !next) ? <Link href={`${basePath}/exercise-5-2`} className={buttonClass}>Practice Exercise 5.2</Link> : null}
            {explanationMarkdown ? <Link href={currentURL("extra")} onClick={event => chooseMode(event, "extra")} className={buttonClass}>Additional explanation</Link> : null}
          </div>
        </>
      )}
    </section>
  );
}
