import { notFound } from "next/navigation";
import { Suspense } from "react";
import CourseCatalogClient from "../../components/CourseCatalogClient";
import { getLearnSectionTopics } from "@/lib/content/ai-ml";

type Params = { slug: string };

type Category = {
  slug: string;
  title: string;
  description: string;
};

const GENAI_CATEGORIES: Category[] = [
  {
    slug: "rag-fundamentals",
    title: "RAG Fundamentals",
    description:
      "Learn the core ideas behind retrieval-augmented generation: embeddings, chunking, vector search, and grounded prompting.",
  },
  {
    slug: "large-language-models",
    title: "Large Language Models",
    description:
      "Transformer architecture, model families (GPT/BERT), scaling, tokenization, and training fundamentals.",
  },
  {
    slug: "prompt-engineering",
    title: "Prompt Engineering",
    description:
      "Prompt patterns, in-context learning, structured outputs, tools/function calling, and safety fundamentals.",
  },
  {
    slug: "fine-tuning-adaptation",
    title: "Fine-tuning & Adaptation",
    description:
      "SFT, RLHF concepts, LoRA/QLoRA, instruction tuning, and domain adaptation strategies.",
  },
  {
    slug: "generative-applications",
    title: "Generative Applications",
    description:
      "Building GenAI products: chatbots, assistants, RAG apps, multimodal systems, and production patterns.",
  },
];

export function generateStaticParams() {
  return GENAI_CATEGORIES.map((c) => ({ slug: c.slug }));
}

export default async function Page(props: { params: Promise<Params> }) {
  const { slug } = await props.params;

  const category = GENAI_CATEGORIES.find((c) => c.slug === slug);
  if (!category) notFound();

  const topics = getLearnSectionTopics("generative-ai-llms");
  const topicsInCategory = topics
    .filter((t) => (t.frontmatter.category ?? "") === slug)
    .sort(
      (a, b) => (a.frontmatter.order ?? 1e9) - (b.frontmatter.order ?? 1e9),
    );

  const chapters = topicsInCategory.map((t) => ({
    title: t.frontmatter.title || t.slug,
    description: t.frontmatter.description || category.description,
    slug: t.slug,
  }));

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CourseCatalogClient
        brandLabel="ScholarAI"
        sidebarTitle="Course Catalog"
        sidebarSubtitle="Generative AI & LLMs"
        sidebarItems={[
          {
            label: "All Courses",
            href: "/learn/generative-ai-llms",
            active: false,
            icon: "school",
          },
          ...GENAI_CATEGORIES.map((c) => ({
            label: c.title,
            href: `/learn/generative-ai-llms/${c.slug}`,
            active: c.slug === slug,
            icon: "auto_awesome",
          })),
        ]}
        pageTitle={category.title}
        pageDescription={category.description}
        chapters={chapters}
        baseHref={`/learn/generative-ai-llms/${slug}`}
      />
    </Suspense>
  );
}
