"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { renderMathLabel } from "@/lib/renderMathLabel";
import { slugifyHeading } from "@/lib/slugifyHeading";
import { splitChapter5ExampleCards } from "@/lib/content/chapter5Guide";
import type { AcademyWorkedExample } from "@/lib/content/academyUnitContent";
import type { ChapterTopicBundle } from "./AcademyLessonPageLayout";
import { splitAcademicQuestionMarkers } from "@/lib/content/academicQuestionMarker";
import { hasAuthoredQuestionSolution } from "@/lib/content/academySolutionStatus";
import type { ExerciseQuestion } from "./exerciseQuestions";
import { isQuestionVisual, questionPartId, splitNumericalTextbookAnswer, type QuestionVisual } from "./exerciseQuestions";
import AcademyLessonMarkdownClient from "./AcademyLessonMarkdownClient";
import AcademyVideoCard from "./AcademyVideoCard";
import styles from "./AcademicReading.module.css";

export type AcademicExerciseGroup = { slug: string; label: string; questions: ExerciseQuestion[]; markdown?: string | null; topicSlug?: string };
type AcademicExample = AcademyWorkedExample & { key: string; number: string; topicSlug: string; topicTitle: string };
export type AcademicCatalog = { examples: AcademicExample[]; exercises: AcademicExerciseGroup[]; count: number };

export function academicExerciseLabel(slug: string) {
  if (/^exercise-\d+-\d+$/.test(slug)) return "Exercise " + slug.slice(9).replace(/-/g, ".");
  return slug.replace(/^questions-/, "").split("-").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
}

export function collectAcademicCatalog(topics: ChapterTopicBundle[] = [], extra: AcademicExerciseGroup[] = []): AcademicCatalog {
  const examples: AcademicExample[] = [];
  const groups = new Map<string, AcademicExerciseGroup>();
  const seenExamples = new Set<string>();
  for (const topic of topics) {
    for (const ex of topic.examples) {
      // Standalone examples may be bundled with multiple sections. Deduplicate only identical authored content within this chapter.
      const fingerprint = ex.title + "\n" + ex.fullMarkdown;
      if (seenExamples.has(fingerprint)) continue;
      seenExamples.add(fingerprint);
      examples.push({ ...ex, key: topic.slug + "-" + ex.id, number: ex.title.match(/^Example\s+([\d.]+)/i)?.[1] ?? String(examples.length + 1), topicSlug: topic.slug, topicTitle: topic.title });
    }
    if (topic.exerciseSlug && (topic.exerciseQuestions?.length || topic.exerciseMarkdown) && !groups.has(topic.exerciseSlug)) {
      groups.set(topic.exerciseSlug, { slug: topic.exerciseSlug, label: academicExerciseLabel(topic.exerciseSlug), questions: topic.exerciseQuestions ?? [], markdown: topic.exerciseMarkdown, topicSlug: topic.slug });
    }
  }
  for (const group of extra) if (!groups.has(group.slug)) groups.set(group.slug, group);
  const exercises = [...groups.values()].sort((a,b) => a.slug.localeCompare(b.slug, undefined, { numeric: true }));
  return { examples, exercises, count: examples.length + exercises.reduce((sum, group) => sum + group.questions.length + (!group.questions.length && group.markdown ? 1 : 0), 0) };
}

type Identity = { gradeLabel: string; subject: string; chapter: string; trackLabel?: string };
function Heading({ identity, title, description, anchorId }: { identity: Identity; title: string; description?: string; anchorId?: string }) {
  return <header className={styles.studioHeader}><p className={styles.breadcrumb}>{identity.trackLabel ? "AI & ML" : "Academy"} <span>›</span> {identity.trackLabel ?? `Class ${identity.gradeLabel}`} <span>›</span> {identity.subject} <span>›</span> {identity.chapter}</p><h1 id={anchorId} className={styles.studioTitle + " scroll-mt-24"}>{title}</h1>{description && <p className={styles.meta}>{description}</p>}</header>;
}
function Md({ markdown }: { markdown: string }) {
  return <AcademyLessonMarkdownClient variant="academic" markdown={markdown} />;
}
function Chevron() {
  return <svg className={styles.chevron} aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6"/></svg>;
}
function Row({ id, label, statement, children, kind, choices, visual, groupSlug }: { id: string; label: string; statement: string; children: ReactNode; kind: "example" | "exercise"; choices?: ExerciseQuestion["parts"]; visual?: QuestionVisual; groupSlug?: string }) {
  const showVisual = isQuestionVisual(visual);
  return <details id={id} className={styles.questionCard} data-chapter5-question={kind} data-academic-practice-category={academicPracticeCategory(kind === "example" ? "examples" : groupSlug)}><summary className={styles.questionSummary}><span className={styles.questionNumber}>{label}</span><span className={styles.questionStatement}>{renderMathLabel(statement.replace(/\s+/g, " ").trim())}{choices?.length ? <span className="block mt-2 text-sm font-normal">{choices.map(choice => <span key={choice.label} className="block">{renderMathLabel("(" + choice.label + ") " + choice.text)}</span>)}</span> : null}</span><Chevron/></summary><div className={styles.questionBody}>{showVisual && <figure className={styles.questionVisual}><img src={visual.src} alt={visual.alt} loading="lazy" decoding="async" /></figure>}{children}</div></details>;
}
function Question({ q, id, basePath, slug, anchorParts, label }: { q: ExerciseQuestion; id: string; basePath: string; slug: string; anchorParts?: boolean; label?: string }) {
  const href = basePath + "/" + slug + "/q" + q.number;
  const isChapterExercise = slug.startsWith("questions-");
  const hasSolution = hasAuthoredQuestionSolution(q.solutionMarkdown);
  const showInlineChoices = !!label && slug === "questions-multiple-choice";
  const { prompt, answer } = slug === "questions-numerical-problems"
    ? splitNumericalTextbookAnswer(q.statement)
    : { prompt: q.statement, answer: undefined };
  return <Row id={id} label={label ?? ("Q" + q.number)} statement={prompt} kind="exercise" groupSlug={slug} choices={showInlineChoices ? q.parts : undefined} visual={q.questionVisual}>
    {q.theoryMarkdown && !/content coming soon/i.test(q.theoryMarkdown) && <Md markdown={q.theoryMarkdown}/>}
    {isChapterExercise && q.parts?.length ? <>{!showInlineChoices && <ul>{q.parts.map(part => <li key={part.label}>{renderMathLabel("(" + part.label + ") " + part.text)}</li>)}</ul>}{hasSolution ? <Md markdown={q.solutionMarkdown!}/> : <p>Written solution not available yet.</p>}</> : q.parts?.length ? q.parts.map(part => <div key={part.label} id={anchorParts ? questionPartId(q.number,part.label) : undefined}><p className={styles.exampleDescription}>{renderMathLabel("(" + part.label + ") " + part.text)}</p>{part.solutionMarkdown ? <Md markdown={part.solutionMarkdown}/> : <p>Written solution not available yet.</p>}{part.explanationMarkdown && <details className={styles.optionalTheory}><summary><span className={styles.optionalTitle}>Further explanation</span><Chevron/></summary><div className={styles.optionalTheoryContent}><Md markdown={part.explanationMarkdown}/></div></details>}</div>) : hasSolution ? <Md markdown={q.solutionMarkdown!}/> : <p>Written solution not available yet.</p>}
    {!hasSolution && answer && <p><strong>Textbook answer:</strong> {renderMathLabel(answer)}</p>}
    {q.explanationMarkdown && <details className={styles.optionalTheory}><summary><span className={styles.optionalTitle}>Further explanation</span><Chevron/></summary><div className={styles.optionalTheoryContent}><Md markdown={q.explanationMarkdown}/></div></details>}
    {!basePath.startsWith("/ai-ml/") && (!isChapterExercise || hasSolution) && <Link className={styles.inlineLink} href={href}>Open individual question ↗</Link>}
  </Row>;
}
function ExamplesInFlow({ markdown, catalog, basePath, topic }: { markdown: string; catalog?: AcademicCatalog; basePath: string; topic: string }) {
  // Only explicit top-level authored references split markdown. Existing examples
  // retain their original parser and all statement/solution data stays shared.
  return <div className={styles.chapterContent}>{splitAcademicQuestionMarkers(markdown).map((part, partIndex) => {
    if (part.kind === "unavailable") return <p key={partIndex}>This practice question is not available yet.</p>;
    if (part.kind === "question") {
      const group = catalog?.exercises.find(item => item.slug === part.group);
      const q = group?.questions.find(item => item.number === part.number);
      if (!group || !q) return <p key={partIndex}>This practice question is not available yet.</p>;
      const chapter = topic.match(/^(\d+)-/)?.[1];
      const groupCode: Record<string, string> = { "questions-multiple-choice": "MCQ", "questions-short-answer": "Short", "questions-constructed-response": "CR", "questions-comprehensive": "Long", "questions-numerical-problems": "Numerical" };
      const label = (groupCode[group.slug] ?? group.label) + " " + (chapter && group.slug.startsWith("questions-") ? chapter + "." + q.number : "Q" + q.number);
      return <Question key={partIndex} id={"linked-" + group.slug + "-q" + q.number} q={q} basePath={basePath} slug={group.slug} label={label}/>;
    }
    return splitChapter5ExampleCards(part.markdown).map((block, i) => block.kind === "markdown" ? <Md key={partIndex + "-" + i} markdown={block.markdown}/> : <Row key={partIndex + "-" + i} id={slugifyHeading(block.title)} kind="example" label={"Example " + block.number} statement={block.statement} visual={block.questionVisual}><p className={styles.exampleDescription}>{renderMathLabel(block.title)}</p><Md markdown={block.body}/></Row>);
  })}</div>;
}
export function AcademicChapterReader({ identity, chapterTopics, topic, markdown, examples, explanationMarkdown, exerciseSlug, exerciseQuestions, exerciseMarkdown, basePath, navigateSection, onOpenPractice, canPractice, lab, questionCatalog }: { identity: Identity; chapterTopics: ChapterTopicBundle[]; topic: string; markdown: string; examples: AcademyWorkedExample[]; explanationMarkdown?: string | null; exerciseSlug?: string | null; exerciseQuestions?: ExerciseQuestion[] | null; exerciseMarkdown?: string | null; basePath: string; navigateSection: (slug: string, href: string) => boolean; onOpenPractice: () => void; canPractice: boolean; lab?: ReactNode; questionCatalog?: AcademicCatalog }) {
  const index = chapterTopics.findIndex(item => item.slug === topic);
  const current = chapterTopics[index];
  const sectionTitle = current?.title ?? topic;
  // Suppress only a leading heading that repeats the reader title, allowing a printed section number on one side. Keep its original anchor on the H1.
  const leadingHeading = markdown.match(/^\s*#{1,6}[ \t]+([^\r\n]+)\r?\n/);
  const printedTitle = leadingHeading?.[1]?.trim() ?? "";
  const sectionNumber = /^\d+(?:\.\d+)+[ \t]+/;
  const withoutNumber = (value: string) => slugifyHeading(value.replace(sectionNumber, ""));
  const matchingHeading = !!leadingHeading && (
    slugifyHeading(printedTitle) === slugifyHeading(sectionTitle) ||
    (sectionNumber.test(printedTitle) !== sectionNumber.test(sectionTitle) && withoutNumber(printedTitle) === withoutNumber(sectionTitle))
  );
  const title = matchingHeading && sectionNumber.test(printedTitle) ? printedTitle : sectionTitle;
  const lessonMarkdown = matchingHeading && leadingHeading ? markdown.slice(leadingHeading[0].length) : markdown;
  const titleAnchor = matchingHeading ? slugifyHeading(printedTitle) : undefined;
  const previous = chapterTopics[index-1], next = chapterTopics[index+1];
  const externalExamples = !/^#{2,4}\s+Example[s]?\b/im.test(markdown) ? examples : [];
  const hasInlineExercises = /^#{1,4}\s+(?:Complete\s+Solutions\s+to\s+)?(?:Review\s+)?Exercise/i.test(markdown);
  const sectionLink = (item: ChapterTopicBundle, next: boolean) => <Link href={basePath + "/" + item.slug} prefetch={false} onClick={event => { if (!event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey && event.button === 0 && navigateSection(item.slug, basePath + "/" + item.slug)) event.preventDefault(); }} className={next ? styles.nextSection : styles.previousSection}><span>{next ? "Next section →" : "← Previous section"}</span><strong>{renderMathLabel(item.title)}</strong></Link>;
  useEffect(() => {
    const sync = () => { let hash = window.location.hash.slice(1); try { hash = decodeURIComponent(hash); } catch {} if (!hash) return; const target = document.getElementById(hash); if (!target) return; let detail = target.closest("details"); while (detail) { detail.open = true; detail = detail.parentElement?.closest("details") ?? null; } target.scrollIntoView({block:"start"}); };
    const frame = requestAnimationFrame(sync); window.addEventListener("hashchange", sync);
    return () => {cancelAnimationFrame(frame); window.removeEventListener("hashchange", sync);};
  }, [topic]);
  return <section className={styles.studio} aria-label="Academic lesson guide">
    <Heading identity={identity} title={title} anchorId={titleAnchor} description={index >= 0 ? `Section ${index+1} of ${chapterTopics.length}` : undefined}/>
    <article id="unified-theory" className="quarto-cosmo-article w-full max-w-none break-words"><ExamplesInFlow markdown={lessonMarkdown} catalog={questionCatalog} basePath={basePath} topic={topic}/></article>
    {explanationMarkdown && <details id="unified-explanation" className={styles.optionalTheory}><summary><span className={styles.optionalTitle}>Further understanding</span><span className={styles.optionalTag}>Optional</span><Chevron/></summary><div className={styles.optionalTheoryContent}><Md markdown={explanationMarkdown}/></div></details>}
    {lab && <section id="unified-lab"><h2 className={styles.sectionHeading}>Interactive simulation</h2>{lab}</section>}
    {externalExamples.length > 0 && <section id="unified-examples" className={styles.sectionExercise}><h2 className={styles.sectionHeading}>Worked examples</h2>{externalExamples.map(ex => <Row key={ex.id} id={ex.id} label={ex.title} statement={ex.solution ? ex.statement : ""} kind="example" visual={ex.questionVisual}><Md markdown={ex.solution ?? ex.fullMarkdown}/></Row>)}</section>}
    {!hasInlineExercises && (exerciseQuestions?.length || exerciseMarkdown) ? <section id="unified-exercises" className={styles.sectionExercise}><div className={styles.exerciseHeader}><div><h2 className={styles.sectionHeading}>{exerciseSlug ? academicExerciseLabel(exerciseSlug) : "Exercises"}</h2><p>{identity.trackLabel ? "Original practice questions" : "Original textbook question numbers"}</p></div>{exerciseQuestions?.length ? <span className={styles.exerciseCount}>{exerciseQuestions.length} questions</span> : null}</div>{exerciseQuestions?.length ? <div className={styles.questionStack}>{exerciseQuestions.map(q => <Question key={q.number} q={q} id={"question-"+q.number} basePath={basePath} slug={exerciseSlug ?? topic} anchorParts/>)}</div> : exerciseMarkdown ? <Md markdown={exerciseMarkdown}/> : null}</section> : null}
    <nav aria-label="Previous and next textbook sections" className={styles.sectionBottomNav}>{previous ? sectionLink(previous,false) : <span/>}{next ? sectionLink(next,true) : canPractice ? <button type="button" className={styles.nextSection} onClick={onOpenPractice}><span>Chapter complete →</span><strong>Practice this chapter</strong></button> : <span/>}</nav>
  </section>;
}
// Visual category only: never change a textbook's real group name. Numbered
// exercises keep their established green and examples their established blue.
function academicPracticeCategory(slug?: string) {
  if (!slug) return undefined;
  if (slug === "theory" || slug === "examples") return slug;
  if (/^review-exercise-\d+(?:-\d+)?$/.test(slug)) return "review-exercise";
  if (/^exercise-\d+(?:-\d+)?$/.test(slug)) return "numbered-exercise";
  return ["questions-comprehensive", "questions-long", "questions-constructed-response", "questions-multiple-choice", "questions-short-answer", "questions-numerical-problems"].includes(slug) ? slug : undefined;
}
export function AcademicPractice({ catalog, identity, basePath, group, onGroupChange, mobileOutline }: { catalog: AcademicCatalog; identity: Identity; basePath: string; group: string; onGroupChange: (slug: string) => void; mobileOutline?: ReactNode }) {
  const groups = [{slug:"examples", label:"Examples", count:catalog.examples.length}, ...catalog.exercises.map(e => ({slug:e.slug,label:e.label,count:e.questions.length}))].filter(g=>g.slug !== "examples" || g.count > 0);
  const selected = groups.find(g=>g.slug===group) ?? groups[0];
  const exercise = catalog.exercises.find(e=>e.slug===selected?.slug);
  return <section className={`${styles.studio} ${styles.practiceStudio}`} aria-label="Chapter practice"><Heading identity={identity} title="Chapter practice" description="Try the question before revealing the working."/><div className={styles.practiceTabs} role="tablist" aria-label="Practice groups">{groups.map(g=><button key={g.slug} type="button" role="tab" aria-selected={selected?.slug===g.slug} data-academic-practice-category={academicPracticeCategory(g.slug)} className={styles.practiceTab} onClick={()=>onGroupChange(g.slug)}><span>{g.label}</span><span className={styles.practiceTabCount}>{g.count}</span></button>)}</div>{mobileOutline}<div role="tabpanel" data-practice-mode={selected?.slug} data-academic-practice-category={academicPracticeCategory(selected?.slug)}>{selected?.slug === "examples" && <section className={styles.sectionExercise}><div className={styles.questionStack}>{catalog.examples.map(ex=><Row key={ex.key} id={"practice-example-"+ex.key} label={"Example "+ex.number} statement={ex.solution ? ex.statement : ex.title} kind="example" visual={ex.questionVisual}><p className={styles.exampleDescription}>{renderMathLabel(ex.topicTitle)}</p><Md markdown={ex.solution ?? ex.fullMarkdown}/><Link className={styles.inlineLink} href={basePath+"/"+ex.topicSlug}>Open full lesson ↗</Link></Row>)}</div></section>}{exercise && <section className={styles.sectionExercise}><h2 className={styles.sectionHeading}>{exercise.label}</h2><div className={styles.questionStack}>{exercise.questions.map(q=><Question key={exercise.slug+"-q"+q.number} id={"practice-"+exercise.slug+"-q"+q.number} q={q} basePath={basePath} slug={exercise.slug}/>)}</div>{!exercise.questions.length && exercise.markdown && <Md markdown={exercise.markdown}/>}</section>}{!selected && <p>No practice material is available yet.</p>}</div></section>;
}
type Recording = { id:string; title:string; subtitle?:string; notesSubtitle?:string; href:string | null; notes?:string | null; video?:ChapterTopicBundle["video"]; children?:Recording[] };
export function AcademicVideoLessons({ catalog, topics, basePath }: { catalog: AcademicCatalog; topics: ChapterTopicBundle[]; basePath: string }) {
  const [group,setGroup]=useState("theory");
  const [selection,setSelection]=useState<string|null>(null);
  const [partSelection,setPartSelection]=useState<string|null>(null);
  const [notesOpen,setNotesOpen]=useState(false);
  const groups = useMemo(() => [
    {id:"theory",label:"Theory",items:topics.map(t=>({id:t.slug,title:t.title,href:basePath+"/"+t.slug,notes:splitAcademicQuestionMarkers(t.markdown).filter(part => part.kind === "markdown").map(part => part.markdown).join("\n\n"),video:t.video} as Recording))},
    {id:"examples",label:"Examples",items:catalog.examples.map(ex=>({id:ex.key,title:"Example "+ex.number,subtitle:ex.title,href:basePath+"/"+ex.topicSlug,notes:ex.fullMarkdown} as Recording))},
    ...catalog.exercises.map(ex=>({id:ex.slug,label:ex.label,items:ex.questions.map(q=>({id:ex.slug+"-q"+q.number,title:"Question "+q.number,subtitle:ex.slug === "questions-numerical-problems" ? splitNumericalTextbookAnswer(q.statement).prompt : q.statement,notesSubtitle:ex.slug === "questions-numerical-problems" ? q.statement : undefined,href:!basePath.startsWith("/ai-ml/") && (!ex.slug.startsWith("questions-") || hasAuthoredQuestionSolution(q.solutionMarkdown)) ? basePath+"/"+ex.slug+"/q"+q.number : null,notes:hasAuthoredQuestionSolution(q.solutionMarkdown) ? q.solutionMarkdown : null,children:ex.slug === "questions-multiple-choice" ? undefined : q.parts?.map(p=>({id:p.label,title:"Part ("+p.label+")",subtitle:p.text,href:basePath.startsWith("/ai-ml/") ? null : ex.slug.startsWith("questions-") ? (hasAuthoredQuestionSolution(q.solutionMarkdown) ? basePath+"/"+ex.slug+"/q"+q.number : null) : basePath+"/"+ex.slug+"/q"+q.number+"#"+questionPartId(q.number,p.label),notes:p.solutionMarkdown}))} as Recording))}))
  ].filter(g=>g.items.length),[catalog,topics,basePath]);
  const selectedGroup=groups.find(g=>g.id===group)??groups[0];
  const items=selectedGroup?.items??[];
  const selected=items.find(item=>item.id===selection)??items[0];
  const current=selected?.children?.find(p=>p.id===partSelection)??selected?.children?.[0]??selected;
  const index=items.findIndex(item=>item.id===selected?.id);
  const choose=(id:string)=>{setSelection(id);setPartSelection(null)};
  const ready=!!(current?.video?.youtubeId||current?.video?.embedUrl||current?.video?.watchUrl);
  return <section className={`${styles.studio} ${styles.videoStudio}`} aria-label="Chapter Video Lessons" data-video-notes-open={notesOpen}><h1 className="sr-only">Chapter Video Lessons</h1><div className={styles.practiceTabs} role="tablist" aria-label="Video categories">{groups.map(g=><button key={g.id} type="button" role="tab" aria-selected={g.id===selectedGroup?.id} data-academic-practice-category={academicPracticeCategory(g.id)} className={styles.practiceTab} onClick={()=>{setGroup(g.id);setSelection(null);setPartSelection(null)}}><span>{g.label}</span><span className={styles.practiceTabCount}>{g.items.length}</span></button>)}</div>
  <div role="tabpanel" data-academic-practice-category={academicPracticeCategory(selectedGroup?.id)} className={styles.videoWatchLayout}>{notesOpen && current && <aside className={styles.videoNotesPanel} aria-label="Written lesson notes"><header className={styles.videoNotesHeading}><strong>Written notes</strong><button type="button" aria-label="Close written notes" onClick={()=>setNotesOpen(false)}>✕</button></header><div className={styles.videoNotesContent}>{(current.notesSubtitle ?? current.subtitle) && <p>{renderMathLabel((current.notesSubtitle ?? current.subtitle)!)}</p>}{current.notes && <Md markdown={current.notes}/>}{current.href ? <Link className={styles.videoSelectedRead} href={current.href}>Open full lesson ↗</Link> : <p>Written solution not available yet.</p>}</div></aside>}
  <div className={styles.videoWatchMain}>{current ? <article className={styles.videoSelected}><div className={styles.videoSelectedHeader}><div className={styles.videoLessonInfo}><h2>{renderMathLabel(current.title)}</h2>{current.subtitle&&<p>{renderMathLabel(current.subtitle)}</p>}</div><span className={styles.videoLessonStatus} data-ready={ready}>{ready?"Available":"Coming soon"}</span></div>{ready&&current.video ? <AcademyVideoCard variant="lesson" {...current.video} title={current.title}/> : <div className={styles.videoPendingArea}><strong>Video coming soon</strong><p>No recording has been published for this material yet.</p></div>}<button type="button" className={styles.videoSelectedRead} aria-expanded={notesOpen} onClick={()=>setNotesOpen(v=>!v)}>{notesOpen?"Close written notes":"Read written lesson →"}</button></article>:<p>No lesson recordings are listed yet.</p>}
  <nav className={styles.videoPlaylistNav} aria-label="Previous and next recording"><button type="button" disabled={index<=0} onClick={()=>choose(items[index-1].id)}>← Previous</button><span>{index+1} of {items.length}</span><button type="button" disabled={index<0||index>=items.length-1} onClick={()=>choose(items[index+1].id)}>Next →</button></nav></div>
  <aside className={`${styles.videoPlaylistSidebar} ${styles.readerSidebarTint}`} aria-label="Video playlist" data-academic-practice-category={academicPracticeCategory(selectedGroup?.id)}><div data-reader-sidebar-heading className={styles.videoPlaylistHeading}><strong>{selectedGroup?.label}</strong><span>{items.length} items</span></div><nav className={styles.videoPlaylistItems} aria-label="Select recording">{items.map((item,i)=><div key={item.id} className={styles.videoPlaylistItem}><button type="button" aria-pressed={selected?.id===item.id} onClick={()=>choose(item.id)}><span className={styles.videoPlaylistIndex}>{i+1}</span><span className={styles.videoPlaylistTitle}><strong>{renderMathLabel(item.title)}</strong><small>{item.children?.length?item.children.length+" parts":item.video?.youtubeId||item.video?.embedUrl||item.video?.watchUrl?"Available":"Coming soon"}</small></span></button>{selected?.id===item.id&&item.children?.length ? <div className={styles.videoPlaylistParts}>{item.children.map(p=><button key={p.id} type="button" aria-pressed={current?.id===p.id} onClick={()=>setPartSelection(p.id)}>{p.title}<small>Coming soon</small></button>)}</div>:null}</div>)}</nav></aside>
  </div></section>;
}
