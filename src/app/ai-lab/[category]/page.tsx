import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategory, getCategoryStaticParams } from "@/lib/ai-lab/catalog";
import LabBreadcrumbs from "../LabBreadcrumbs";

type Props = { params: Promise<{ category: string }> };

export function generateStaticParams() {
  return getCategoryStaticParams();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { category: categorySlug } = await props.params;
  const category = getCategory(categorySlug);
  if (!category) return {};

  const title = `${category.title} Interactive Lab`;
  const description =
    category.description ||
    `Explore interactive visualizations and hands-on laboratory modules for ${category.title} on Theory of Intelligence (TOI).`;
  const url = `https://theoryofintelligence.com/ai-lab/${category.slug}`;

  return {
    title: `${title} | Theory of Intelligence`,
    description,
    keywords: [
      category.title,
      "AI Lab",
      "Interactive Visualization",
      "Simulation",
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

export default async function AiLabCategoryPage(props: Props) {
  const { category: categorySlug } = await props.params;
  const category = getCategory(categorySlug);
  if (!category) notFound();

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
          { label: category.title },
        ]}
      />

      <header className="space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-600">
          AI LAB
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          {category.title}
        </h1>
        {category.description ? (
          <p className="max-w-2xl text-sm text-slate-600">
            {category.description}
          </p>
        ) : null}
      </header>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">Topics</h2>
        <ul className="space-y-2">
          {category.topics.map((topic) => (
            <li key={topic.slug}>
              <Link
                href={`/ai-lab/${category.slug}/${topic.slug}`}
                className="block rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm transition hover:border-emerald-200 hover:bg-slate-50"
              >
                <span className="font-medium text-slate-900">
                  {topic.title}
                </span>
                {topic.description ? (
                  <span className="mt-0.5 block text-xs text-slate-600">
                    {topic.description}
                  </span>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      </section>
    </div>
  );
}
