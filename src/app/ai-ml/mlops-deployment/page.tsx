import Link from "next/link";
import { getAiMlSectionTopics } from "@/lib/content/ai-ml";
import PageHero, { PAGE_BODY } from "@/components/PageHero";

export default function MlopsDeploymentPage() {
  const topics = getAiMlSectionTopics("mlops-deployment");

  return (
    <>
      <PageHero eyebrow={<>Learn / MLOps &amp; Deployment</>} title={<>MLOps &amp; Deployment</>} subtitle={<>Taking models from a notebook into production: serving, monitoring, and iterating safely.</>} />
    <section className={`${PAGE_BODY} space-y-6`}>

      <div className="grid gap-4 md:grid-cols-2">
        {topics.map((topic) => (
          <Link
            key={topic.slug}
            href={`/learn/mlops-deployment/${topic.slug}`}
            className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 shadow-sm shadow-slate-200/60 hover:border-emerald-400 hover:bg-slate-100"
          >
            <h2 className="mb-1 text-sm font-semibold text-slate-900">
              {topic.frontmatter.title}
            </h2>
            <p className="text-xs text-slate-600">
              {topic.frontmatter.description}
            </p>
          </Link>
        ))}
      </div>
    </section>
    </>
  );
}
