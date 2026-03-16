import type { LearnTopicMeta } from "@/lib/content/learn";
import type { ComponentType } from "react";

type Props = {
  Content: ComponentType;
  meta: LearnTopicMeta;
  sectionLabel: string;
};

export default function LearnTopicPage({ Content, meta, sectionLabel }: Props) {
  return (
    <section className="space-y-4">
      <header className="space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-300/80">
          Learn / {sectionLabel}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-50">
          {meta.frontmatter.title}
        </h1>
        {meta.frontmatter.description && (
          <p className="max-w-2xl text-sm text-slate-300">
            {meta.frontmatter.description}
          </p>
        )}
        <div className="flex flex-wrap gap-3 text-[11px] text-slate-400">
          {meta.frontmatter.date && <span>{meta.frontmatter.date}</span>}
          {meta.frontmatter.readingTime && (
            <span>{meta.frontmatter.readingTime}</span>
          )}
        </div>
      </header>

      <article className="prose prose-invert max-w-none text-sm">
        <Content />
      </article>
    </section>
  );
}
