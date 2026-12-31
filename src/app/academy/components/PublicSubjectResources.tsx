import Link from "next/link";
import type { CourseExtraItem } from "@/lib/content/courseExtrasTypes";
import styles from "./PublicSubjectTabs.module.css";

export default function PublicSubjectResources({ title, description, items }: { title:string; description:string; items:CourseExtraItem[] }) {
  const available = items.filter(item => item.status === "available" && Boolean(item.href)).length;
  return <section aria-label="Public subject resources" data-public-resources className={styles.tab}>
    <header className={styles.header}><h2>{title}</h2><p>{description}</p><p className={styles.count}>{available} available · {items.length} listed resources</p></header>
    <div className={styles.directory}>
      {items.length === 0 ? <p className={styles.resourceRow}>Resources will appear here as they are published.</p> : items.map(item => {
        const ready = item.status === "available" && Boolean(item.href);
        const content = <><div className={styles.resourceInfo}><div className={styles.resourceTitle}><h3>{item.title}</h3>{item.badge && <span>{item.badge}</span>}</div>{item.description && <p>{item.description}</p>}{item.meta && <small>{item.meta}</small>}</div><span className={ready ? styles.resourceReady : styles.resourcePending}>{ready ? "Open resource" : "Coming soon"}</span></>;
        return ready && item.href ? (/^https?:\/\//i.test(item.href) ? <a key={item.id} href={item.href} target="_blank" rel="noopener noreferrer" className={styles.resourceRow}>{content}</a> : <Link key={item.id} href={item.href} prefetch={false} className={styles.resourceRow}>{content}</Link>) : <div key={item.id} className={styles.resourceRow}>{content}</div>;
      })}
    </div>
  </section>;
}
