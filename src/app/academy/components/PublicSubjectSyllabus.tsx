import Link from "next/link";
import type { SyllabusTrack } from "@/lib/content/syllabusFromModules";
import styles from "./PublicSubjectTabs.module.css";

export default function PublicSubjectSyllabus({ track }: { track:SyllabusTrack }) {
  const chapters = track.phases.flatMap(phase => phase.sections);
  const count = chapters.reduce((n, section) => n + section.nodes.length, 0);
  return <section aria-label="Public curriculum syllabus" data-public-syllabus className={styles.tab}>
    <header className={styles.header}><h2>{track.title}</h2><p>{track.description}</p><p className={styles.count}>{chapters.length} chapters · {count} lessons</p></header>
    {track.phases.map(phase => <section key={phase.id} className={styles.directory}>
      <h3>{phase.title}</h3>
      {phase.sections.map(section => <div key={section.number+section.title} className={styles.chapterRow}>
        <div className={styles.chapterLabel}><span>{section.number}</span><h4>{section.title}</h4></div>
        <ol className={styles.lessonList}>{section.nodes.map((node,index) => <li key={node.href ?? index}>{node.href ? <Link href={node.href} prefetch={false}>{node.label}</Link> : <span>{node.label}</span>}</li>)}</ol>
      </div>)}
    </section>)}
  </section>;
}
