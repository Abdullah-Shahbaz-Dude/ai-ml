import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getCategory,
  getTopic,
  getTopicStaticParams,
} from "@/lib/ai-lab/catalog";
import LabBreadcrumbs from "../../LabBreadcrumbs";

type Props = { params: Promise<{ category: string; topic: string }> };

export function generateStaticParams() {
  return getTopicStaticParams();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { category: categorySlug, topic: topicSlug } = await props.params;
  const category = getCategory(categorySlug);
  const topic = getTopic(categorySlug, topicSlug);
  if (!category || !topic) return {};

  const title = `${topic.title} - ${category.title} Lab`;
  const description =
    topic.description ||
    `Interactive exploration and visual simulation for ${topic.title} in the ${category.title} track on Theory of Intelligence (TOI).`;
  const url = `https://theoryofintelligence.com/ai-lab/${category.slug}/${topic.slug}`;

  return {
    title: `${title} | Theory of Intelligence`,
    description,
    keywords: [
      topic.title,
      category.title,
      "AI Lab",
      "Interactive Visualization",
      "Theory of Intelligence",
      "TOI",
    ],
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "website",
      images: [
        {
          url: "/apple-icon.png",
          width: 512,
          height: 512,
          alt: `${title} - Theory of Intelligence`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/apple-icon.png"],
    },
  };
}

export default async function AiLabTopicPage(props: Props) {
  const { category: categorySlug, topic: topicSlug } = await props.params;
  const category = getCategory(categorySlug);
  const topic = getTopic(categorySlug, topicSlug);
  if (!category || !topic) notFound();

  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://theoryofintelligence.com",
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "AI Lab",
        "item": "https://theoryofintelligence.com/ai-lab",
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": category.title,
        "item": `https://theoryofintelligence.com/ai-lab/${category.slug}`,
      },
      {
        "@type": "ListItem",
        "position": 4,
        "name": topic.title,
        "item": `https://theoryofintelligence.com/ai-lab/${category.slug}/${topic.slug}`,
      },
    ],
  };

  return (
    <div className="mx-auto max-w-6xl w-full px-4 py-8 sm:py-12 flex-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <section className="space-y-6">
      <LabBreadcrumbs
        items={[
          { href: "/ai-lab", label: "AI Lab" },
          { href: `/ai-lab/${category.slug}`, label: category.title },
          { label: topic.title },
        ]}
      />

      <header className="space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-600">
          AI LAB
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          {topic.title}
        </h1>
        {topic.description ? (
          <p className="max-w-2xl text-sm text-slate-600">
            {topic.description}
          </p>
        ) : null}
      </header>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">
          Visualizations
        </h2>
        {topic.demos.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-600">
            Coming soon — interactive demos for this topic are not published
            yet.
          </p>
        ) : (
          <ul className="space-y-2">
            {topic.demos.map((demo) => (
              <li key={demo.slug}>
                <Link
                  href={`/ai-lab/${category.slug}/${topic.slug}/${demo.slug}`}
                  className="block rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm transition hover:border-emerald-200 hover:bg-slate-50"
                >
                  <span className="font-medium text-slate-900">
                    {demo.title}
                  </span>
                  {demo.description ? (
                    <span className="mt-0.5 block text-xs text-slate-600">
                      {demo.description}
                    </span>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      </section>
    </div>
  );
}
