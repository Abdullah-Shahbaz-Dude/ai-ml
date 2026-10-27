import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import {
  getCategory,
  getDemo,
  getTopic,
  getDemoStaticParams,
} from "@/lib/ai-lab/catalog";
import LabBreadcrumbs from "../../../LabBreadcrumbs";
import LabDemoFrame from "../../../LabDemoFrame";
import PageHero, { PAGE_BODY } from "@/components/PageHero";

type Props = {
  params: Promise<{ category: string; topic: string; demo: string }>;
};

export function generateStaticParams() {
  return getDemoStaticParams();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { category: cSlug, topic: tSlug, demo: dSlug } = await props.params;
  const category = getCategory(cSlug);
  const topic = getTopic(cSlug, tSlug);
  const demo = getDemo(cSlug, tSlug, dSlug);
  if (!category || !topic || !demo) return {};

  const title = `${demo.title} - ${topic.title} Simulation`;
  const description =
    demo.description ||
    `Interactive 3D simulation and visual lab for ${demo.title} on Theory of Intelligence (TOI). Experiment with real parameters and learn intuitively.`;
  const url = `https://theoryofintelligence.com/ai-lab/${category.slug}/${topic.slug}/${demo.slug}`;

  return {
    title: `${title} | Theory of Intelligence`,
    description,
    keywords: [
      demo.title,
      topic.title,
      category.title,
      "AI Lab",
      "Interactive Simulation",
      "Machine Learning Lab",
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

export default async function AiLabDemoPage(props: Props) {
  const { category: cSlug, topic: tSlug, demo: dSlug } = await props.params;
  const category = getCategory(cSlug);
  const topic = getTopic(cSlug, tSlug);
  const demo = getDemo(cSlug, tSlug, dSlug);
  if (!category || !topic || !demo) notFound();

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
      {
        "@type": "ListItem",
        "position": 5,
        "name": demo.title,
        "item": `https://theoryofintelligence.com/ai-lab/${category.slug}/${topic.slug}/${demo.slug}`,
      },
    ],
  };

  return (
    <>
      <PageHero eyebrow={<LabBreadcrumbs
        items={[
          { href: "/ai-lab", label: "AI Lab" },
          { href: `/ai-lab/${category.slug}`, label: category.title },
          {
            href: `/ai-lab/${category.slug}/${topic.slug}`,
            label: topic.title,
          },
          { label: demo.title },
        ]}
      />} title={demo.title} subtitle={demo.description} />
    <div className={`${PAGE_BODY} flex-1`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <section className="space-y-6">
      {demo.introMarkdown ? (
        <div className="prose prose-slate max-w-2xl text-sm prose-p:text-slate-600 prose-strong:text-slate-900">
          <ReactMarkdown>{demo.introMarkdown}</ReactMarkdown>
        </div>
      ) : null}

      <LabDemoFrame embed={demo.embed} />
      </section>
    </div>
    </>
  );
}
