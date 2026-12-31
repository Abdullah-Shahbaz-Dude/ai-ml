"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import type { AcademyCourseIndexModule } from "@/lib/content/academy";
import { deriveBookConceptEntries, type BookConceptIndex } from "@/lib/content/academyBookConceptIndex";
import AcademyLessonMarkdownClient from "./AcademyLessonMarkdownClient";
import styles from "./PublicSubjectTabs.module.css";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const PAGE_SIZE = 30;
export default function BookConceptIndexView({subjectTitle,modules,index}:{subjectTitle:string;modules:AcademyCourseIndexModule[];index:BookConceptIndex}) {
 const entries=useMemo(()=>deriveBookConceptEntries(modules,index.publishedHrefs),[modules,index.publishedHrefs]);
 const [search,setSearch]=useState(""); const [letter,setLetter]=useState(""); const [chapter,setChapter]=useState(""); const [page,setPage]=useState(1);
 const domains=useMemo(()=>[...new Set(entries.flatMap(e=>e.domains))],[entries]);
 const availableLetters=new Set([...entries.map(e=>e.letter),...index.articles.map(a=>a.letter)]);
 const query=search.trim().toLowerCase();
 const filtered=entries.filter(e=>(!letter||e.letter===letter)&&(!chapter||e.domains.includes(chapter))&&(!query||[e.title,...e.domains,...e.references.map(r=>r.lesson)].join(" ").toLowerCase().includes(query)));
 const articles=index.articles.filter(a=>(!letter||a.letter===letter)&&(!chapter||a.textbookReferences.some(ref=>filtered.some(e=>e.references.some(r=>r.href===ref.href))))&&(!query||[a.title,a.domain,a.summary,...a.tags].join(" ").toLowerCase().includes(query)));
 return <section className={styles.tab} data-book-concepts aria-label="Class-specific Concept Library">
 <header className={styles.header}><h2>{subjectTitle} Concept Library</h2><p>Explore concepts from your published textbook lessons and read the original explanations.</p><p className={styles.count}>{entries.length} indexed concepts · {index.lessonCount} published lessons · {index.articles.length} authored deep dives</p></header>
 <div className={styles.bookConceptFilters}>
  <label>Search concepts<input type="search" value={search} onChange={e=>{setSearch(e.target.value);setPage(1)}} placeholder="Search by concept, lesson or chapter"/></label>
  <label>Chapter<select value={chapter} onChange={e=>{setChapter(e.target.value);setPage(1)}}><option value="">Every chapter</option>{domains.map(d=><option key={d}>{d}</option>)}</select></label>
  <div className={styles.conceptLetters} aria-label="Filter concepts by letter"><button aria-pressed={!letter} onClick={()=>{setLetter("");setPage(1)}}>A–Z</button>{[...ALPHABET,...(availableLetters.has("#")?["#"]:[])].map(l=><button key={l} disabled={!availableLetters.has(l)} aria-pressed={letter===l} onClick={()=>{setLetter(l);setPage(1)}}>{l}</button>)}</div>
 </div>
 {articles.length>0&&<section className={styles.directory} aria-label="Authored concept explanations"><h3>Original concept explanations</h3>{articles.map(a=><details key={a.slug} className={styles.bookConceptRow}><summary><strong>{a.title}</strong><span>{a.domain} · Deep Dive</span></summary><p>{a.summary}</p>{a.formula&&<AcademyLessonMarkdownClient markdown={`$$\n${a.formula}\n$$`}/>}<div className={styles.conceptLinkList}>{a.textbookReferences.map(ref=><Link key={ref.href+ref.label} href={ref.href} prefetch={false}>{ref.label}</Link>)}<Link href={`/concepts/${a.subject}/${a.slug}`} prefetch={false}>Read full explanation</Link></div></details>)}</section>}
 <section className={styles.directory} aria-label="Published lesson concept index"><h3>Textbook concept index <span aria-live="polite">({filtered.length})</span></h3>
 {filtered.length===0?<p className={styles.bookConceptRow}>No matching concepts. Try a different search or chapter.</p>:filtered.slice(0,page*PAGE_SIZE).map(entry=><article key={entry.title} className={styles.bookConceptRow} data-book-concept-entry><h4>{entry.title}</h4><p>{entry.domains.join(" · ")}</p><div className={styles.conceptLinkList}>{entry.references.map(ref=><Link key={ref.href} href={ref.href} prefetch={false}>{ref.lesson}</Link>)}</div></article>)}
 {page*PAGE_SIZE<filtered.length&&<button className={styles.moreConcepts} onClick={()=>setPage(page+1)}>Show more concepts ({Math.min(page*PAGE_SIZE,filtered.length)} of {filtered.length})</button>}
 </section>
 </section>
}
