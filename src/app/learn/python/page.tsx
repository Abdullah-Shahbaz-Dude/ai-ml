import Link from "next/link";
import { getLearnSectionTopics } from "@/lib/content/learn";

export default async function PythonPage() {
  const topics = getLearnSectionTopics("python");

  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-600">
          Learn / Python Programming
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Python Programming
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          Master Python fundamentals and advanced concepts for AI and data science applications.
          From basic syntax to object-oriented programming and AI libraries.
        </p>
      </header>

      <div className="space-y-4">
        {topics.length > 0 ? (
          <div className="grid gap-3">
            {topics.map((topic) => (
              <Link
                key={topic.slug}
                href={`/learn/python/${topic.slug}`}
                className="block rounded-lg border border-slate-200 p-4 hover:border-emerald-300 hover:bg-slate-50"
              >
                <h3 className="font-medium text-slate-900">
                  {topic.frontmatter.title}
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  {topic.frontmatter.description}
                </p>
                {topic.frontmatter.readingTime && (
                  <p className="mt-2 text-xs text-slate-500">
                    {topic.frontmatter.readingTime}
                  </p>
                )}
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-slate-200 p-8 text-center">
            <h3 className="font-medium text-slate-900">Coming Soon</h3>
            <p className="mt-2 text-sm text-slate-600">
              Python programming tutorials are being prepared. Check back soon for comprehensive
              Python content covering fundamentals, OOP, and AI libraries.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
