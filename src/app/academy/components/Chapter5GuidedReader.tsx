"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { CHAPTER5_GUIDE, splitChapter5ExampleCards, chapter5QuestionSolution, chapter5NumberedSubtopics, chapter5StaticFigures, splitChapter5SupplementaryTheory } from "@/lib/content/chapter5Guide";
import { slugifyHeading } from "@/lib/slugifyHeading";
import AcademyLessonMarkdownClient from "./AcademyLessonMarkdownClient";
import AcademyVideoCard from "./AcademyVideoCard";
import { chapter5VideoId } from "@/lib/content/chapter5Videos";
import { chapter5Transition } from "@/lib/chapter5Transition";
import { renderMathLabel } from "@/lib/renderMathLabel";
import { questionPartId } from "./exerciseQuestions";
import type { ChapterTopicBundle } from "./AcademyLessonPageLayout";
import styles from "./AcademicReading.module.css";

type Props = {
  topic: string;
  markdown: string;
  chapterTopics?: ChapterTopicBundle[];
  explanationMarkdown?: string | null;
  basePath: string;
  navigateSection?: (slug: string, href: string) => boolean;
};

const sections = [
  { slug: "5-1-partial-fractions-intro", number: "5.1", title: "Introduction & Case I", short: "Distinct linear factors", exercise: "exercise-5-1", questions: [1,2,3,4,5,6,7,8,9] },
  { slug: "5-2-repeated-linear-factors", number: "5.2", title: "Case II", short: "Repeated linear factors", exercise: "exercise-5-1", questions: [10,11,12,13,14,15] },
  { slug: "5-3-irreducible-quadratic-factors", number: "5.3", title: "Case III", short: "Irreducible quadratics", exercise: "exercise-5-2", questions: [1,2,4] },
  { slug: "5-4-repeated-quadratic-factors", number: "5.4", title: "Case IV", short: "Repeated irreducible quadratics", exercise: "exercise-5-2", questions: [3,5,6] },
] as const;

const CaseRoadmapContext = createContext<ReactNode>(null);

function CaseRoadmap({ index, basePath, navigateSection }: { index: number; basePath: string; navigateSection?: Props["navigateSection"] }) {
  const numerals = ["I", "II", "III", "IV"];
  const factorExamples = ["$x+3$", "$(x+3)^2$", "$x^2+1$", "$(x^2+1)^2$"];
  const lefts = ["4.43%", "27.60%", "51.34%", "74.65%"];
  return (
    <nav id="case-roadmap" className={styles.caseRoadmap} aria-label="Four partial fraction cases">
      <div className={styles.caseRoadmapHeading}>
        <strong>Our four-case journey</strong>
        <span>Now studying: Case {numerals[index]} · {sections[index].short}</span>
      </div>
      <div className={styles.caseRoadmapVisual}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/academy/11th/math/05-partial-fractions/figures/four-partial-fraction-cases.svg" alt="Four cases: linear or irreducible quadratic factors, non-repeated or repeated." width={820} height={390} decoding="async" loading="lazy" />
        {sections.map((section, i) => {
          const state = i === index ? "current" : i < index ? "previous" : "later";
          const status = state === "current" ? "Current case" : state === "previous" ? "Review ↗" : "Coming next";
          const content = <>
            <span className={styles.caseRoadmapMobile}><strong>Case {numerals[i]}</strong><span>{section.short}</span><span>{renderMathLabel(factorExamples[i])}</span></span>
            <span className={styles.caseRoadmapStatus}>{status}</span>
          </>;
          const props = { className: styles.caseRoadmapNode, "data-case": i + 1, "data-state": state, style: { left: lefts[i] }, "aria-label": "Case " + numerals[i] + ": " + section.short + ", " + status };
          const href = basePath + "/" + section.slug + "#case-roadmap";
          return state === "current" ? <span key={section.slug} {...props} aria-current="step">{content}</span> : <Link key={section.slug} {...props} href={href} onClick={e => {
            if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && navigateSection?.(section.slug, href)) e.preventDefault();
          }}>{content}</Link>;
        })}
      </div>
      <p className={styles.caseRoadmapHint}>Select any earlier case to revisit its visual explanation.</p>
    </nav>
  );
}

function Chevron() {
  return <svg className={styles.chevron} aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>;
}

function QuestionCard({ id, label, statement, children, kind }: {
  id: string; label: string; statement: string; children: ReactNode; kind: "example" | "exercise";
}) {
  return (
    <details id={id} className={styles.questionCard} data-chapter5-question={kind}>
      <summary className={styles.questionSummary}>
        <span className={styles.questionNumber}>{label}</span>
        <span className={styles.questionStatement}>{renderMathLabel(statement.replace(/\s+/g, " ").trim())}</span>
        <Chevron />
      </summary>
      <div className={styles.questionBody}>{children}</div>
    </details>
  );
}

function Chapter5MarkdownBlock({ markdown }: { markdown: string }) {
  const roadmap = useContext(CaseRoadmapContext);
  const supplementary = splitChapter5SupplementaryTheory(markdown);
  if (supplementary) return <>
    <Chapter5MarkdownBlock markdown={supplementary.before} />
    <details className={styles.optionalTheory} id="extra-understanding-equality" data-chapter5-extra="equality">
      <summary><span className={styles.optionalTitle}>Extra explanation: equality and truth-set checks</span><span className={styles.optionalTag}>Optional</span><Chevron /></summary>
      <div className={styles.optionalTheoryContent}><Chapter5MarkdownBlock markdown={supplementary.extra} /></div>
    </details>
    <Chapter5MarkdownBlock markdown={supplementary.after} />
  </>;
  const intuition = /:::note\s*\n\s*\*\*Why proper and improper are different\*\*\s*\n([\s\S]*?)\n:::/m.exec(markdown);
  if (intuition) return <>
    <Chapter5MarkdownBlock markdown={markdown.slice(0, intuition.index)} />
    <details className={styles.optionalTheory} id="extra-understanding-proper-improper" data-chapter5-extra="proper-improper">
      <summary><span className={styles.optionalTitle}>Extra explanation: why proper and improper are different</span><span className={styles.optionalTag}>Optional</span><Chevron /></summary>
      <div className={styles.optionalTheoryContent}><Chapter5MarkdownBlock markdown={intuition[1].trim()} /></div>
    </details>
    <Chapter5MarkdownBlock markdown={markdown.slice(intuition.index + intuition[0].length)} />
  </>;
  const tipsStart = markdown.search(/^\*\*Quick Degree Tip\*\*/m);
  const tipsEnd = markdown.indexOf("### Reducing an Improper Fraction", Math.max(0, tipsStart));
  if (tipsStart >= 0 && tipsEnd > tipsStart) return <>
    <Chapter5MarkdownBlock markdown={markdown.slice(0, tipsStart)} />
    <details className={styles.optionalTheory} id="extra-understanding-degree-tips" data-chapter5-extra="degree-tips">
      <summary><span className={styles.optionalTitle}>Extra explanation: comparing degrees quickly</span><span className={styles.optionalTag}>Optional</span><Chevron /></summary>
      <div className={styles.optionalTheoryContent}><Chapter5MarkdownBlock markdown={markdown.slice(tipsStart, tipsEnd)} /></div>
    </details>
    <Chapter5MarkdownBlock markdown={markdown.slice(tipsEnd)} />
  </>;
  const graphStart = markdown.indexOf("**See the three curves**");
  const graphEnd = markdown.indexOf("### Equal Polynomials Theorem", Math.max(0, graphStart));
  if (graphStart >= 0 && graphEnd > graphStart) return <>
    <Chapter5MarkdownBlock markdown={markdown.slice(0, graphStart)} />
    <details className={styles.optionalTheory} id="extra-understanding-quotient-remainder">
      <summary><span className={styles.optionalTitle}>Extra explanation: quotient and remainder on a graph</span><span className={styles.optionalTag}>Optional</span><Chevron /></summary>
      <div className={styles.optionalTheoryContent}><Chapter5MarkdownBlock markdown={markdown.slice(graphStart, graphEnd)} /></div>
    </details>
    <Chapter5MarkdownBlock markdown={markdown.slice(graphEnd)} />
  </>;
  const factoringStart = markdown.indexOf("### Factoring Refresher");
  const factoringEnd = markdown.indexOf("### Four Cases of Partial Fraction Resolution", Math.max(0, factoringStart));
  if (factoringStart >= 0 && factoringEnd > factoringStart) return <>
    <Chapter5MarkdownBlock markdown={markdown.slice(0, factoringStart)} />
    <details className={styles.optionalTheory} id="factoring-refresher" data-chapter5-extra="factoring-refresher">
      <summary><span className={styles.optionalTitle}>Factoring Refresher</span><span className={styles.optionalTag}>Optional</span><Chevron /></summary>
      <div className={styles.optionalTheoryContent}><Chapter5MarkdownBlock markdown={markdown.slice(factoringStart + "### Factoring Refresher".length, factoringEnd).trim()} /></div>
    </details>
    <Chapter5MarkdownBlock markdown={markdown.slice(factoringEnd)} />
  </>;
  const threeTermsHeading = "#### Do we really need all three partial fractions?";
  const threeTermsStart = markdown.indexOf(threeTermsHeading);
  const threeTermsEnd = markdown.indexOf("### Why Do We Need Every Power?", Math.max(0, threeTermsStart));
  if (threeTermsStart >= 0 && threeTermsEnd > threeTermsStart) return <>
    <Chapter5MarkdownBlock markdown={markdown.slice(0, threeTermsStart)} />
    <details className={styles.optionalTheory} id="do-we-really-need-all-three-partial-fractions" data-chapter5-extra="case-two-three-terms">
      <summary><span className={styles.optionalTitle}>Do we really need all three partial fractions?</span><span className={styles.optionalTag}>Optional</span><Chevron /></summary>
      <div className={styles.optionalTheoryContent}><Chapter5MarkdownBlock markdown={markdown.slice(threeTermsStart + threeTermsHeading.length, threeTermsEnd).trim()} /></div>
    </details>
    <Chapter5MarkdownBlock markdown={markdown.slice(threeTermsEnd)} />
  </>;
  const whyPowersHeading = "### Why Do We Need Every Power?";
  const whyPowersStart = markdown.indexOf(whyPowersHeading);
  const whyPowersEnd = markdown.indexOf("### Extra explanation: a simpler x-cubed example", Math.max(0, whyPowersStart));
  if (whyPowersStart >= 0 && whyPowersEnd > whyPowersStart) return <>
    <Chapter5MarkdownBlock markdown={markdown.slice(0, whyPowersStart)} />
    <details className={styles.optionalTheory} id="why-do-we-need-every-power" data-chapter5-extra="case-two-why-every-power">
      <summary><span className={styles.optionalTitle}>Why Do We Need Every Power?</span><span className={styles.optionalTag}>Optional</span><Chevron /></summary>
      <div className={styles.optionalTheoryContent}><Chapter5MarkdownBlock markdown={markdown.slice(whyPowersStart + whyPowersHeading.length, whyPowersEnd).trim()} /></div>
    </details>
    <Chapter5MarkdownBlock markdown={markdown.slice(whyPowersEnd)} />
  </>;
  const simplePowerHeading = "### Extra explanation: a simpler x-cubed example";
  const simplePowerStart = markdown.indexOf(simplePowerHeading);
  const simplePowerEnd = markdown.indexOf("The same pattern applies to any linear factor.", Math.max(0, simplePowerStart));
  if (simplePowerStart >= 0 && simplePowerEnd > simplePowerStart) return <>
    <Chapter5MarkdownBlock markdown={markdown.slice(0, simplePowerStart)} />
    <details className={styles.optionalTheory} id="extra-explanation-a-simpler-x-cubed-example" data-chapter5-extra="case-two-simple-powers">
      <summary><span className={styles.optionalTitle}>Extra explanation: a simpler x-cubed example</span><span className={styles.optionalTag}>Optional</span><Chevron /></summary>
      <div className={styles.optionalTheoryContent}><Chapter5MarkdownBlock markdown={markdown.slice(simplePowerStart + simplePowerHeading.length, simplePowerEnd).trim()} /></div>
    </details>
    <Chapter5MarkdownBlock markdown={markdown.slice(simplePowerEnd)} />
  </>;
  const shiftHeading = "### Extra explanation: shifting the variable";
  const shiftStart = markdown.indexOf(shiftHeading);
  const shiftEnd = markdown.indexOf("## Worked examples", Math.max(0, shiftStart));
  if (shiftStart >= 0 && shiftEnd > shiftStart) return <>
    <Chapter5MarkdownBlock markdown={markdown.slice(0, shiftStart)} />
    <details className={styles.optionalTheory} id="extra-explanation-shifting-the-variable" data-chapter5-extra="case-two-shift">
      <summary><span className={styles.optionalTitle}>Extra explanation: shifting the variable</span><span className={styles.optionalTag}>Optional</span><Chevron /></summary>
      <div className={styles.optionalTheoryContent}><Chapter5MarkdownBlock markdown={markdown.slice(shiftStart + shiftHeading.length, shiftEnd).trim()} /></div>
    </details>
    <Chapter5MarkdownBlock markdown={markdown.slice(shiftEnd)} />
  </>;
  const cubesHeading = "### Extra explanation: recognizing a sum or difference of cubes";
  const cubesStart = markdown.indexOf(cubesHeading);
  const cubesEnd = markdown.indexOf("## Worked examples", Math.max(0, cubesStart));
  if (cubesStart >= 0 && cubesEnd > cubesStart) return <>
    <Chapter5MarkdownBlock markdown={markdown.slice(0, cubesStart)} />
    <details className={styles.optionalTheory} id="extra-explanation-recognizing-a-sum-or-difference-of-cubes" data-chapter5-extra="case-three-cubes">
      <summary><span className={styles.optionalTitle}>Extra explanation: recognizing a sum or difference of cubes</span><span className={styles.optionalTag}>Optional</span><Chevron /></summary>
      <div className={styles.optionalTheoryContent}><Chapter5MarkdownBlock markdown={markdown.slice(cubesStart + cubesHeading.length, cubesEnd).trim()} /></div>
    </details>
    <Chapter5MarkdownBlock markdown={markdown.slice(cubesEnd)} />
  </>;
  const repeatedQuadraticHeading = "### Extra explanation: a repeated-quadratic shortcut";
  const repeatedQuadraticStart = markdown.indexOf(repeatedQuadraticHeading);
  const repeatedQuadraticEnd = markdown.indexOf("## Worked examples", Math.max(0, repeatedQuadraticStart));
  if (repeatedQuadraticStart >= 0 && repeatedQuadraticEnd > repeatedQuadraticStart) return <>
    <Chapter5MarkdownBlock markdown={markdown.slice(0, repeatedQuadraticStart)} />
    <details className={styles.optionalTheory} id="extra-explanation-a-repeated-quadratic-shortcut" data-chapter5-extra="case-four-shortcut">
      <summary><span className={styles.optionalTitle}>Extra explanation: a repeated-quadratic shortcut</span><span className={styles.optionalTag}>Optional</span><Chevron /></summary>
      <div className={styles.optionalTheoryContent}><Chapter5MarkdownBlock markdown={markdown.slice(repeatedQuadraticStart + repeatedQuadraticHeading.length, repeatedQuadraticEnd).trim()} /></div>
    </details>
    <Chapter5MarkdownBlock markdown={markdown.slice(repeatedQuadraticEnd)} />
  </>;
  const oldRoadmap = roadmap && /!\[[^\n]+\]\(\/academy\/11th\/math\/05-partial-fractions\/figures\/four-partial-fraction-cases\.svg\)/.exec(markdown);
  if (oldRoadmap) return <>
    <Chapter5MarkdownBlock markdown={markdown.slice(0, oldRoadmap.index)} />
    {roadmap}
    <Chapter5MarkdownBlock markdown={markdown.slice(oldRoadmap.index + oldRoadmap[0].length)} />
  </>;
  const content = chapter5StaticFigures(markdown);
  const match = /^(\s*## Introduction: Partial Fractions, Conditional Equation vs Identity\s*\n\s*[^\n]+)\n(?=\s*### Reversing Addition of Algebraic Fractions)/.exec(content);
  if (!match) return <AcademyLessonMarkdownClient variant="academic" markdown={content} />;
  return <>
    <div className={styles.introNote}><AcademyLessonMarkdownClient variant="academic" markdown={match[1]} /></div>
    <AcademyLessonMarkdownClient variant="academic" markdown={content.slice(match[0].length).trimStart()} />
  </>;
}

function Chapter5ReadingContent({ markdown }: { markdown: string }) {
  const blocks = useMemo(() => splitChapter5ExampleCards(chapter5NumberedSubtopics(markdown)), [markdown]);
  const supplementary = useMemo(() => splitChapter5SupplementaryTheory(markdown), [markdown]);
  const domainDisclosure = supplementary ? <details className={styles.optionalTheory} id="extra-understanding-clearing-denominators" data-chapter5-extra="clearing-denominators">
    <summary><span className={styles.optionalTitle}>Extra explanation: why excluded values work after clearing denominators</span><span className={styles.optionalTag}>Optional</span><Chevron /></summary>
    <div className={styles.optionalTheoryContent}><Chapter5MarkdownBlock markdown={supplementary.domain} /></div>
  </details> : null;
  const hasExampleOne = blocks.some(block => block.kind === "example" && block.number === "1");
  return <div className={styles.chapterContent}>
    {blocks.map((block, i) => block.kind === "markdown" ?
      <Chapter5MarkdownBlock key={i} markdown={block.markdown} /> :
      <div key={i} className={styles.exampleGroup}>
        <QuestionCard id={slugifyHeading(block.title)} kind="example" label={`Example ${block.number}`} statement={block.statement}>
          <p className={styles.exampleDescription}>{renderMathLabel(block.title.replace(/^Example \d+\s*[—–-]\s*/, ""))}</p>
          <AcademyLessonMarkdownClient variant="academic" markdown={chapter5StaticFigures(chapter5QuestionSolution(block.body), true)} />
        </QuestionCard>
        {block.number === "1" ? domainDisclosure : null}
      </div>
    )}
    {!hasExampleOne ? domainDisclosure : null}
  </div>;
}

export function collectChapter5Practice(chapterTopics: ChapterTopicBundle[] | undefined) {
  const topics = chapterTopics ?? [];
  const examples = sections.flatMap(section => {
    const bundle = topics.find(topic => topic.slug === section.slug);
    return splitChapter5ExampleCards(bundle?.markdown ?? "").filter(block => block.kind === "example");
  });
  const exercises = ["exercise-5-1", "exercise-5-2"].map(slug => {
    const source = topics.find(topic => topic.exerciseSlug === slug && topic.exerciseQuestions?.length);
    return { slug, questions: [...(source?.exerciseQuestions ?? [])].sort((a, b) => a.number - b.number) };
  });
  return { examples, exercises, count: examples.length + exercises.reduce((total, exercise) => total + exercise.questions.length, 0) };
}

export type Chapter5PracticeGroup = "examples" | "exercise-5-1" | "exercise-5-2";

export function Chapter5Practice({ data, group, onGroupChange, mobileOutline }: { data: ReturnType<typeof collectChapter5Practice>; group: Chapter5PracticeGroup; onGroupChange: (group: Chapter5PracticeGroup) => void; mobileOutline?: ReactNode }) {
  const groups: { id: Chapter5PracticeGroup; label: string; count: number }[] = [
    { id: "examples", label: "Examples", count: data.examples.length },
    { id: "exercise-5-1", label: "Exercise 5.1", count: data.exercises[0]?.questions.length ?? 0 },
    { id: "exercise-5-2", label: "Exercise 5.2", count: data.exercises[1]?.questions.length ?? 0 },
  ];
  return <section className={`${styles.studio} ${styles.practiceStudio}`} aria-label="Chapter 5 Practice">
    <header className={styles.studioHeader}>
      <p className={styles.breadcrumb}>Class 11 Mathematics <span>›</span> Partial Fractions</p>
      <h1 className={styles.studioTitle}>Chapter 5 Practice</h1>
      <p className={styles.meta}>Try each question first, then reveal the complete worked solution.</p>
    </header>
    <div className={styles.practiceTabs} role="tablist" aria-label="Practice groups">
      {groups.map(item => <button key={item.id} type="button" role="tab" id={`practice-tab-${item.id}`} aria-selected={group === item.id} aria-controls={`practice-panel-${item.id}`} onClick={() => onGroupChange(item.id)} className={styles.practiceTab}><span>{item.label}</span><span className={styles.practiceTabCount}>{item.count}</span></button>)}
    </div>
    {mobileOutline}
    <div role="tabpanel" data-practice-mode={group} id={`practice-panel-${group}`} aria-labelledby={`practice-tab-${group}`}>
    {group === "examples" && <section id="practice-examples" className={styles.sectionExercise}>
      <div className={styles.exerciseHeader}><div><h2 className={styles.sectionHeading}>Worked examples</h2><p>All textbook examples</p></div><span className={styles.exerciseCount}>{data.examples.length} examples</span></div>
      <div className={styles.questionStack}>{data.examples.map(block => <QuestionCard key={block.number} id={`practice-example-${block.number}`} kind="example" label={`Example ${block.number}`} statement={block.statement}>
        <p className={styles.exampleDescription}>{renderMathLabel(block.title.replace(/^Example \d+\s*[—–-]\s*/, ""))}</p>
        <AcademyLessonMarkdownClient variant="academic" markdown={chapter5StaticFigures(chapter5QuestionSolution(block.body), true)} />
      </QuestionCard>)}</div>
    </section>}
    {data.exercises.filter(exercise => exercise.slug === group).map(exercise => <section id={`practice-${exercise.slug}`} key={exercise.slug} className={styles.sectionExercise}>
      <div className={styles.exerciseHeader}><div><h2 className={styles.sectionHeading}>Exercise {exercise.slug === "exercise-5-1" ? "5.1" : "5.2"}</h2><p>Original textbook question numbers</p></div><span className={styles.exerciseCount}>{exercise.questions.length} questions</span></div>
      <div className={styles.questionStack}>{exercise.questions.map(question => <QuestionCard key={question.number} id={`practice-${exercise.slug}-q${question.number}`} kind="exercise" label={`Q${question.number}`} statement={question.statement}>
        {question.parts?.length ? <>
          {question.theoryMarkdown && <AcademyLessonMarkdownClient variant="academic" markdown={question.theoryMarkdown} />}
          {question.parts.map(part => <div key={part.label}><p className={styles.exampleDescription}>{renderMathLabel(`(${part.label}) ${part.text}`)}</p>{part.solutionMarkdown && <AcademyLessonMarkdownClient variant="academic" markdown={chapter5QuestionSolution(part.solutionMarkdown, part.text)} />}</div>)}
        </> : question.solutionMarkdown ? <AcademyLessonMarkdownClient variant="academic" markdown={chapter5QuestionSolution(question.solutionMarkdown, question.statement)} /> : <p>Detailed working steps are available in the solution reference.</p>}
      </QuestionCard>)}</div>
    </section>)}
    </div>
  </section>;
}

type Chapter5VideoGroup = "theory" | Chapter5PracticeGroup;
type Recording = { id: string; title: string; subtitle?: string; href: string; youtubeId?: string; notes?: string; children?: Recording[] };

export function Chapter5VideoLessons({ chapterTopics, basePath }: Pick<Props, "chapterTopics" | "basePath" | "navigateSection">) {
  const [group, setGroup] = useState<Chapter5VideoGroup>("theory");
  const [notesOpen, setNotesOpen] = useState(false);
  const [theorySection, setTheorySection] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
  const data = useMemo(() => collectChapter5Practice(chapterTopics), [chapterTopics]);
  const theory = useMemo(() => sections.map(section => {
    const bundle = chapterTopics?.find(topic => topic.slug === section.slug);
    const markdown = chapter5NumberedSubtopics(bundle?.markdown ?? "").split("## Worked examples")[0];
    const lines = markdown.split("\n");
    const headings = lines.flatMap((line, index) => {
      const heading = line.match(/^#{2,3}\s+(.+)$/)?.[1];
      return heading ? [{ heading, index }] : [];
    });
    const recordings: Recording[] = headings.flatMap(({ heading, index }, i) => {
      if (heading.startsWith("Extra explanation:")) return [];
      const headingText = heading.replace(/&amp;/g, "&");
      const fragment = slugifyHeading(headingText);
      const id = `theory:${section.slug}:${fragment}`;
      const notes = lines.slice(index, headings[i+1]?.index ?? lines.length).join("\n");
      return [{ id, title: headingText, href: `${basePath}/${section.slug}#${fragment}`, youtubeId: chapter5VideoId(id), notes }];
    });
    // A previous whole-section recording, if one is assigned, remains a separate overview.
    if (bundle?.video?.youtubeId) recordings.unshift({ id: `overview:${section.slug}`, title: "Section overview", href: `${basePath}/${section.slug}`, youtubeId: bundle.video.youtubeId, notes: markdown });
    return { section, recordings };
  }), [chapterTopics, basePath]);
  const examples: Recording[] = data.examples.map(block => {
    const section = sections[Number(block.number) <= 3 ? 0 : Number(block.number) <= 5 ? 1 : Number(block.number) <= 7 ? 2 : 3];
    const id = `example:${block.number}`;
    return { id, title: `Example ${block.number}`, subtitle: block.statement, href: `${basePath}/${section.slug}#${slugifyHeading(block.title)}`, youtubeId: chapter5VideoId(id), notes: chapter5StaticFigures(chapter5QuestionSolution(block.body), true) };
  });
  const exercises = data.exercises.map(exercise => ({
    slug: exercise.slug,
    recordings: exercise.questions.map((q): Recording => {
      const section = sections.find(section => section.exercise === exercise.slug && (section.questions as readonly number[]).includes(q.number));
      const href = `${basePath}/${section?.slug ?? exercise.slug}#question-${q.number}`;
      const id = `${exercise.slug}:q${q.number}`;
      return { id, title: `Question ${q.number}`, subtitle: q.statement, href, youtubeId: chapter5VideoId(id), notes: q.solutionMarkdown ? chapter5QuestionSolution(q.solutionMarkdown, q.statement) : q.theoryMarkdown,
        children: q.parts?.map(part => {
          const partId = `${id}:part:${part.label.toLowerCase()}`;
          return { id: partId, title: `Part (${part.label})`, subtitle: part.text, href: `${basePath}/${section?.slug ?? exercise.slug}#${questionPartId(q.number, part.label)}`, youtubeId: chapter5VideoId(partId), notes: part.solutionMarkdown ? chapter5QuestionSolution(part.solutionMarkdown, part.text) : part.explanationMarkdown };
        }),
      };
    }),
  }));
  const countRecordings = (records: Recording[]) => records.reduce((sum, row) => sum + (row.children?.length ? row.children.length : 1), 0);
  const groups: { id: Chapter5VideoGroup; label: string; count: number }[] = [
    { id: "theory", label: "Theory", count: theory.reduce((n, item) => n + item.recordings.length, 0) },
    { id: "examples", label: "Examples", count: countRecordings(examples) },
    { id: "exercise-5-1", label: "Exercise 5.1", count: countRecordings(exercises[0]?.recordings ?? []) },
    { id: "exercise-5-2", label: "Exercise 5.2", count: countRecordings(exercises[1]?.recordings ?? []) },
  ];
  const recordings = group === "theory" ? theory[theorySection]?.recordings ?? [] : group === "examples" ? examples : exercises.find(item => item.slug === group)?.recordings ?? [];
  const selected = recordings.find(item => item.id === selectedId) ?? recordings[0];
  const parts = selected?.children ?? [];
  const current = parts.length ? parts.find(part => part.id === selectedPartId) ?? parts[0] : selected;
  const select = (id: string) => { setSelectedId(id); setSelectedPartId(null); };
  const currentIndex = recordings.findIndex(item => item.id === selected?.id);
  const ready = !!current?.youtubeId;

  return <section className={`${styles.studio} ${styles.videoStudio}`} aria-label="Chapter 5 Video Lessons" data-video-notes-open={notesOpen}>
    <h1 className="sr-only">Chapter 5 Video Lessons</h1>
    <div className={styles.practiceTabs} role="tablist" aria-label="Video categories">
      {groups.map(item => <button key={item.id} type="button" role="tab" id={`video-tab-${item.id}`} aria-selected={group === item.id} aria-controls={`video-panel-${item.id}`} onClick={() => { if (group !== item.id) chapter5Transition(() => { setGroup(item.id); setSelectedId(null); setSelectedPartId(null); }); }} className={styles.practiceTab}><span>{item.label}</span><span className={styles.practiceTabCount}>{item.count}</span></button>)}
    </div>
    <div role="tabpanel" data-video-mode={group} id={`video-panel-${group}`} aria-labelledby={`video-tab-${group}`} className={styles.videoWatchLayout}>
      {notesOpen && current && <aside className={styles.videoNotesPanel} aria-label="Written lesson notes">
        <header className={styles.videoNotesHeading}><strong>Written notes</strong><button type="button" aria-label="Close written notes" onClick={() => chapter5Transition(() => setNotesOpen(false))}>✕</button></header>
        <div key={current.id} className={styles.videoNotesContent}>
          {current.subtitle && <p className={styles.videoNotesQuestion}>{renderMathLabel(current.subtitle)}</p>}
          {current.notes ? <Chapter5MarkdownBlock markdown={current.notes} /> : <p>No inline notes are available for this recording yet.</p>}
          <Link className={styles.videoSelectedRead} href={current.href}>Open full lesson ↗</Link>
        </div>
      </aside>}
      <div className={styles.videoWatchMain}>
        {current ? <article className={styles.videoSelected} data-video-recording={current.id}>
          <div className={styles.videoSelectedHeader}>
            <span className={styles.videoLessonIcon} aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/></svg></span>
            <div className={styles.videoLessonInfo}><h2>{parts.length ? `${selected?.title} · ${current.title}` : current.title}</h2><p>{current.subtitle ? renderMathLabel(current.subtitle) : "Theory concept"}</p></div>
            <span className={styles.videoLessonStatus} data-ready={ready}>{ready ? "Available" : "Coming soon"}</span>
          </div>
          {ready ? <AcademyVideoCard key={current.id} variant="lesson" title={current.title} youtubeId={current.youtubeId} /> : <div className={styles.videoPendingArea}><span aria-hidden="true"><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/></svg></span><strong>Recording in preparation</strong><p>The written explanation is available now.</p></div>}
          <button type="button" className={styles.videoSelectedRead} aria-expanded={notesOpen} onClick={() => chapter5Transition(() => setNotesOpen(open => !open))}>{notesOpen ? "Close written notes" : "Read written lesson →"}</button>
        </article> : <p>No recordings are listed for this selection yet.</p>}
        <nav aria-label="Previous and next recording" className={styles.videoPlaylistNav}>
          <button type="button" disabled={currentIndex <= 0} onClick={() => select(recordings[currentIndex-1].id)}>← Previous</button>
          <span>{currentIndex+1} of {recordings.length}</span>
          <button type="button" disabled={currentIndex < 0 || currentIndex >= recordings.length-1} onClick={() => select(recordings[currentIndex+1].id)}>Next →</button>
        </nav>
      </div>
      <aside className={styles.videoPlaylistSidebar} aria-label="Video playlist">
        <div className={styles.videoPlaylistHeading}><strong>{groups.find(item => item.id === group)?.label}</strong><span>{recordings.length} items</span></div>
        {group === "theory" && <div className={styles.videoPlaylistSections} aria-label="Select theory section">
          {theory.map(({ section }, i) => <button key={section.slug} type="button" aria-label={`${section.number} ${section.short}`} aria-pressed={theorySection === i} onClick={() => { if (theorySection !== i) chapter5Transition(() => { setTheorySection(i); setSelectedId(null); setSelectedPartId(null); }); }}>{section.number}</button>)}
        </div>}
        <nav className={styles.videoPlaylistItems} aria-label="Select recording">
          {recordings.map((item, i) => <div key={item.id} className={styles.videoPlaylistItem}>
            <button type="button" aria-pressed={selected?.id === item.id} onClick={() => select(item.id)}>
              <span className={styles.videoPlaylistIndex}>{i+1}</span>
              <span className={styles.videoPlaylistTitle}><strong>{item.title}</strong><small>{item.children?.length ? `${item.children.length} parts` : item.youtubeId ? "Available" : "Coming soon"}</small></span>
              {selected?.id === item.id && <span aria-hidden="true" className={styles.videoPlaylistActive}>›</span>}
            </button>
            {selected?.id === item.id && parts.length > 0 && <div className={styles.videoPlaylistParts} aria-label="Select subpart">{parts.map(part => <button type="button" key={part.id} aria-pressed={current?.id === part.id} onClick={() => setSelectedPartId(part.id)}>{part.title}<small>{part.youtubeId ? "Available" : "Coming soon"}</small></button>)}</div>}
          </div>)}
        </nav>
      </aside>
    </div>
  </section>;
}

export default function Chapter5GuidedReader({ topic, markdown, chapterTopics, explanationMarkdown, basePath, navigateSection }: Props) {
  const index = sections.findIndex(section => section.slug === topic);
  const current = sections[index];
  const revisionMarker = "\n## Chapter 5 Quick Revision\n";
  const chapterRevisionStart = index === 3 ? markdown.indexOf(revisionMarker) : -1;
  const theoryMarkdown = chapterRevisionStart >= 0 ? markdown.slice(0, chapterRevisionStart) : markdown;
  const previous = sections[index - 1];
  const next = sections[index + 1];
  const exerciseSource = current ? chapterTopics?.find(bundle => bundle.exerciseSlug === current.exercise && bundle.exerciseQuestions?.length) : undefined;
  const questions = useMemo(() => {
    const numbers: readonly number[] = current?.questions ?? [];
    return exerciseSource?.exerciseQuestions?.filter(q => numbers.includes(q.number)) ?? [];
  }, [current, exerciseSource]);

  // Old guided-reader links still land at the matching heading in the complete section.
  useEffect(() => {
    const sync = () => {
      const url = new URL(window.location.href);
      const requested = url.searchParams.get("section");
      let fragment = url.hash.slice(1);
      try { fragment = decodeURIComponent(fragment); } catch { /* keep original */ }
      if (!fragment && requested === "extra") fragment = "unified-explanation";
      if (!fragment && requested) {
        const marker = CHAPTER5_GUIDE.find(page => page.topic === topic && page.id === requested)?.start;
        if (marker) {
          const line = markdown.split("\n").find(l => l.startsWith(marker));
          if (line) fragment = slugifyHeading(line.replace(/^#{1,6}\s+/, "").replace(/&amp;/g, "&"));
        }
      }
      if (!fragment) return;
      const target = document.getElementById(fragment);
      if (target) {
        let disclosure = target.closest("details");
        while (disclosure) { disclosure.open = true; disclosure = disclosure.parentElement?.closest("details") ?? null; }
        target.scrollIntoView({ block: "start" });
      }
    };
    const frame = requestAnimationFrame(sync);
    window.addEventListener("hashchange", sync);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("hashchange", sync); };
  }, [topic, markdown]);

  if (topic === "5-quick-revision") return <section className={styles.studio} aria-label="Chapter 5 Quick Revision">
    <header className={styles.studioHeader}><p className={styles.breadcrumb}>Class 11 Mathematics <span>›</span> Partial Fractions</p><h1 className={styles.studioTitle}>Chapter 5 Quick Revision</h1><p className={styles.meta}>All four cases, key formulas and exam-ready reminders.</p></header>
    <article className="quarto-cosmo-article w-full max-w-none break-words"><Chapter5ReadingContent markdown={markdown} /></article>
    <nav className={styles.sectionBottomNav}><Link href={`${basePath}/5-4-repeated-quadratic-factors`} className={styles.previousSection}><span>← Previous section</span><strong>5.4 Case IV</strong></Link><Link href={`${basePath}/5-quick-revision?tab=exercise`} className={styles.nextSection}><span>Ready to practise →</span><strong>Chapter 5 Practice</strong></Link></nav>
  </section>;
  if (!current) return <article className="quarto-cosmo-article w-full max-w-none break-words"><Chapter5ReadingContent markdown={markdown} /></article>;

  const range = current.questions;
  const exerciseNumber = current.exercise === "exercise-5-1" ? "5.1" : "5.2";
  const exerciseLabel = range.every((n, i) => i === 0 || n === range[i - 1] + 1)
    ? `Q${range[0]}–Q${range[range.length - 1]}`
    : range.map(n => `Q${n}`).join(", ");
  return (
    <section className={styles.studio} aria-label="Chapter 5 reader">
      <header className={styles.studioHeader}>
        <p className={styles.breadcrumb}>Academy <span>›</span> Class 11 <span>›</span> Mathematics <span>›</span> <strong>Partial fractions</strong></p>
        <h1 id="chapter5-current-section" className={styles.studioTitle}>{current.number} {current.title}</h1>
        <div className={styles.meta}><span className={styles.chapterLabel}>CHAPTER 5</span><span>{current.short}</span><span>Section {index + 1} of 4</span></div>
      </header>
      <article id="unified-theory" className="quarto-cosmo-article w-full max-w-none break-words" aria-labelledby="chapter5-current-section">
        {index === 0 && <figure className={styles.puzzleIllustration} aria-label="Partial fractions illustrated as a puzzle being separated into simpler pieces">
          <div className={styles.puzzleCloud}>
            <svg className={styles.puzzleCloudShape} viewBox="0 0 820 150" preserveAspectRatio="none" aria-hidden="true" focusable="false">
              <path d="M45 18 C65 2 111 1 137 14 C174 1 225 0 258 12 C302 0 355 0 393 11 C440 0 498 0 535 13 C576 1 623 0 661 15 C704 2 751 6 778 22 C811 32 818 52 808 75 C825 100 806 125 778 131 C742 149 700 147 662 136 C623 151 575 148 534 138 C490 151 440 149 397 137 C355 150 306 150 263 138 C225 152 172 149 136 137 C97 149 54 145 32 129 C7 122 -1 98 12 76 C-1 50 12 29 45 18 Z" fill="currentColor" />
            </svg>
          <div className={styles.puzzleHeading}>One complicated fraction, three simpler pieces</div>
          <div className={styles.puzzleEquation}>
              <span>{renderMathLabel(String.raw`$\dfrac{5x^2+5x-3}{(x+1)^2(x-2)}$`)}</span>
              <span className={styles.puzzleArrow} aria-label="resolves into">→ <small>Resolve</small></span>
              <span className={styles.puzzleTerms}>
                <span className={styles.puzzleTeal}>{renderMathLabel(String.raw`$\dfrac{2}{x+1}$`)}</span>
                <span>+</span><span className={styles.puzzleAmber}>{renderMathLabel(String.raw`$\dfrac{1}{(x+1)^2}$`)}</span>
                <span>+</span><span className={styles.puzzlePurple}>{renderMathLabel(String.raw`$\dfrac{3}{x-2}$`)}</span>
              </span>
          </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/academy/11th/math/05-partial-fractions/figures/student-puzzle-decomposition.svg" alt="A student separating a teal, amber and purple jigsaw puzzle into three pieces." width={460} height={250} decoding="async" />
          <figcaption>
            <p className={styles.puzzleProblem}>Just as a puzzle can be taken apart into smaller pieces, a complicated fraction can be separated into simpler fractions. This is called partial fraction resolution.</p>

          </figcaption>
        </figure>}
        {index === 0 && <figure className={styles.puzzleChallenge}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/academy/11th/math/05-partial-fractions/figures/partial-fractions-challenge.svg" alt="Two unknown fractions on the left combine to produce the known fraction on the right." width={820} height={157} decoding="async" loading="lazy" />
          <figcaption>Two unknown fractions were added to form the known fraction on the right. Our goal is to reverse this process and find the missing fractions.</figcaption>
        </figure>}
        {index > 0 && <CaseRoadmap index={index} basePath={basePath} navigateSection={navigateSection} />}
        <CaseRoadmapContext.Provider value={index === 0 ? <CaseRoadmap index={index} basePath={basePath} navigateSection={navigateSection} /> : null}>
          <Chapter5ReadingContent markdown={theoryMarkdown} />
        </CaseRoadmapContext.Provider>
      </article>
      {explanationMarkdown ? (
        <details id="unified-explanation" className={styles.optionalTheory}>
          <summary><span className={styles.optionalTitle}>{index === 0 ? "Where is partial fraction resolution used?" : "Deeper understanding"}</span><span className={styles.optionalTag}>Optional</span><Chevron /></summary>
          <div className={styles.optionalTheoryContent}><article className="quarto-cosmo-article w-full max-w-none break-words"><Chapter5ReadingContent markdown={explanationMarkdown} /></article></div>
        </details>
      ) : null}
      <section id="unified-exercises" className={styles.sectionExercise}>
        <div className={styles.exerciseHeader}>
          <div><span className={styles.chapterLabel}>PRACTISE THIS SECTION</span><h2 className={styles.sectionHeading}>Exercise {exerciseNumber}</h2><p>{exerciseLabel} · Original textbook question numbers</p></div>
          <span className={styles.exerciseCount}>{questions.length} questions</span>
        </div>
        {questions.length > 0 ? <div className={styles.questionStack}>{questions.map(question => (
          <QuestionCard key={question.number} id={`question-${question.number}`} kind="exercise" label={`Q${question.number}`} statement={question.statement}>
            {question.parts?.length ? (
              <>
                {question.theoryMarkdown ? <AcademyLessonMarkdownClient variant="academic" markdown={question.theoryMarkdown} /> : null}
                {question.parts.map(part => (
                  <div key={part.label} id={questionPartId(question.number, part.label)}>
                    <p className={styles.exampleDescription}>{renderMathLabel(`(${part.label}) ${part.text}`)}</p>
                    {part.solutionMarkdown ? <AcademyLessonMarkdownClient variant="academic" markdown={chapter5QuestionSolution(part.solutionMarkdown, part.text)} /> : <p>Detailed working steps are available in the solution reference.</p>}
                  </div>
                ))}
              </>
            ) : question.solutionMarkdown ? <AcademyLessonMarkdownClient variant="academic" markdown={chapter5QuestionSolution(question.solutionMarkdown, question.statement)} /> : <p>Detailed working steps are available in the solution reference.</p>}
          </QuestionCard>
        ))}</div> : <Link href={`${basePath}/${current.exercise}`} className={styles.inlineLink}>Open complete Exercise {exerciseNumber}</Link>}
      </section>
      <nav aria-label="Previous and next textbook sections" className={styles.sectionBottomNav}>
        {previous ? <Link href={`${basePath}/${previous.slug}`} onClick={e => { if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && navigateSection?.(previous.slug, `${basePath}/${previous.slug}`)) e.preventDefault(); }} className={styles.previousSection}><span>← Previous section</span><strong>{previous.number} {previous.title}</strong></Link> : <span />}
        {next ? <Link href={`${basePath}/${next.slug}`} onClick={e => { if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && navigateSection?.(next.slug, `${basePath}/${next.slug}`)) e.preventDefault(); }} className={styles.nextSection}><span>Next section →</span><strong>{next.number} {next.title}</strong></Link> : <Link id="chapter-5-quick-revision" href={`${basePath}/5-quick-revision`} onClick={e => { if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && navigateSection?.("5-quick-revision", `${basePath}/5-quick-revision`)) e.preventDefault(); }} className={styles.nextSection}><span>Chapter complete →</span><strong>Review Chapter 5</strong></Link>}
      </nav>
    </section>
  );
}
