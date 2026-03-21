export type LabEmbed = {
  kind: "iframe";
  src: string;
  title: string;
  /** Tailwind aspect ratio class, e.g. aspect-[16/11] */
  aspectClass?: string;
  /** Optional inner wrapper classes (e.g. min height for tall demos); overrides aspect when both set—prefer one or the other */
  frameClass?: string;
};

export type LabDemo = {
  slug: string;
  title: string;
  description?: string;
  introMarkdown?: string;
  embed: LabEmbed;
};

export type LabTopic = {
  slug: string;
  title: string;
  description?: string;
  demos: LabDemo[];
};

export type LabCategory = {
  slug: string;
  title: string;
  description?: string;
  topics: LabTopic[];
};

const CATALOG: LabCategory[] = [
  {
    slug: "linear-algebra",
    title: "Linear algebra",
    description:
      "Vectors, matrices, eigenvalues — the geometry behind transformations in ML.",
    topics: [
      {
        slug: "matrix",
        title: "Matrix",
        description: "Linear maps, mixing, and spectral intuition.",
        demos: [
          {
            slug: "mixing-eigenvectors",
            title: "Matrix mixing & eigenvectors",
            description:
              "Move the sliders to see how a symmetric matrix stretches and rotates space, and how eigenvectors become the “unmixed” axes.",
            introMarkdown: `Move the sliders to see how a symmetric matrix stretches and rotates space, and how eigenvectors align with the ellipse axes.

**Tip:** set mixing **b** → 0 to watch the mixing disappear.`,
            embed: {
              kind: "iframe",
              src: "/demos/matrix.html",
              title: "Matrix mixing & eigenvectors",
              aspectClass: "aspect-[16/11]",
            },
          },
        ],
      },
      {
        slug: "vectors",
        title: "Vectors",
        description: "Dot products, projections, and bases — coming soon.",
        demos: [],
      },
    ],
  },
  {
    slug: "statistics",
    title: "Statistics",
    description: "Distributions, estimation, and uncertainty — demos arriving over time.",
    topics: [
      {
        slug: "foundations",
        title: "Foundations",
        description: "Core statistical visualizations.",
        demos: [],
      },
    ],
  },
  {
    slug: "machine-learning",
    title: "Machine learning",
    description: "Classical models and learning rules, interactive.",
    topics: [
      {
        slug: "perceptron",
        title: "Perceptron",
        description: "Geometry, anatomy, the learning rule, and the XOR limitation.",
        demos: [
          {
            slug: "deep-dive",
            title: "Perceptron — deep dive",
            description:
              "Interactive explorer: geometry, anatomy, learning rule, and XOR limitation.",
            introMarkdown: `Explore **geometry** (decision boundary and weight vector), **anatomy** (clickable diagram), **learning rule** (step-by-step updates), and why **XOR** cannot be solved by a single linear threshold unit.`,
            embed: {
              kind: "iframe",
              src: "/demos/perceptron-deep-dive.html",
              title: "Perceptron deep dive",
              frameClass:
                "h-[min(78vh,820px)] min-h-[560px] w-full overflow-hidden",
            },
          },
        ],
      },
    ],
  },
];

export function getCategories(): LabCategory[] {
  return CATALOG;
}

export function getCategory(slug: string): LabCategory | undefined {
  return CATALOG.find((c) => c.slug === slug);
}

export function getTopic(
  categorySlug: string,
  topicSlug: string,
): LabTopic | undefined {
  const cat = getCategory(categorySlug);
  return cat?.topics.find((t) => t.slug === topicSlug);
}

export function getDemo(
  categorySlug: string,
  topicSlug: string,
  demoSlug: string,
): LabDemo | undefined {
  const topic = getTopic(categorySlug, topicSlug);
  return topic?.demos.find((d) => d.slug === demoSlug);
}

export function getCategoryStaticParams(): { category: string }[] {
  return CATALOG.map((c) => ({ category: c.slug }));
}

export function getTopicStaticParams(): { category: string; topic: string }[] {
  const out: { category: string; topic: string }[] = [];
  for (const c of CATALOG) {
    for (const t of c.topics) {
      out.push({ category: c.slug, topic: t.slug });
    }
  }
  return out;
}

export function getDemoStaticParams(): {
  category: string;
  topic: string;
  demo: string;
}[] {
  const out: { category: string; topic: string; demo: string }[] = [];
  for (const c of CATALOG) {
    for (const t of c.topics) {
      for (const d of t.demos) {
        out.push({ category: c.slug, topic: t.slug, demo: d.slug });
      }
    }
  }
  return out;
}
