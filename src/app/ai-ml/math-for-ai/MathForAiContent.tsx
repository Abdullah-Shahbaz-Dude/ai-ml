"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import type { LearnTopicMeta } from "@/lib/content/ai-ml";

const CATEGORIES = [
  {
    slug: "calculus",
    label: "Calculus",
    topics: [
      "Derivatives",
      "Integrals",
      "Chain Rule",
      "Partial Derivatives",
      "Gradients",
      "Optimization",
      "Limits",
      "Continuity",
      "Applications of Derivatives",
      "Multivariable Calculus",
    ],
    chapters: [
      {
        title: "Limits and Continuity",
        description:
          "Understanding the fundamental concept of limits and continuous functions in calculus.",
        slug: "limits-continuity",
      },
      {
        title: "Derivatives",
        description:
          "Learn differentiation rules, applications, and geometric interpretation of derivatives.",
        slug: "derivatives",
      },
      {
        title: "Chain Rule",
        description:
          "Master the chain rule for composite functions and its applications in machine learning.",
        slug: "chain-rule",
      },
      {
        title: "Partial Derivatives",
        description:
          "Multivariable calculus: partial derivatives and their role in optimization.",
        slug: "partial-derivatives",
      },
      {
        title: "Gradients and Optimization",
        description:
          "Gradient vectors, directional derivatives, and optimization techniques for AI.",
        slug: "gradients-optimization",
      },
      {
        title: "Integrals",
        description:
          "Integration techniques and applications in probability and machine learning.",
        slug: "integrals",
      },
      {
        title: "Multivariable Calculus",
        description:
          "Advanced calculus concepts for functions of multiple variables.",
        slug: "multivariable-calculus",
      },
    ],
  },
  {
    slug: "linear-algebra",
    label: "Linear algebra",
    topics: [
      "Vectors",
      "Matrices",
      "Eigenvalues",
      "Eigenvectors",
      "Matrix Operations",
      "Linear Transformations",
      "Vector Spaces",
      "Determinants",
      "Singular Value Decomposition",
    ],
    chapters: [
      {
        title: "Vectors and Vector Operations",
        description:
          "Introduction to vectors, dot products, cross products, and vector spaces.",
        slug: "vectors-operations",
      },
      {
        title: "Matrices and Matrix Operations",
        description:
          "Matrix arithmetic, multiplication, and properties essential for machine learning.",
        slug: "matrices-operations",
      },
      {
        title: "Linear Transformations",
        description:
          "Understanding how matrices represent linear transformations and their applications.",
        slug: "linear-transformations",
      },
      {
        title: "Eigenvalues and Eigenvectors",
        description:
          "Eigendecomposition and its crucial role in dimensionality reduction and PCA.",
        slug: "eigenvalues-eigenvectors",
      },
      {
        title: "Singular Value Decomposition",
        description:
          "SVD and its applications in data compression and recommendation systems.",
        slug: "svd",
      },
      {
        title: "Determinants and Matrix Properties",
        description:
          "Determinants, matrix rank, and invertibility in machine learning contexts.",
        slug: "determinants-properties",
      },
      {
        title: "Vector Spaces and Basis",
        description:
          "Abstract vector spaces, linear independence, and basis vectors.",
        slug: "vector-spaces-basis",
      },
    ],
  },
  {
    slug: "statistics",
    label: "Statistics",
    topics: [
      "Probability",
      "Distributions",
      "Bayes Theorem",
      "Hypothesis Testing",
      "Regression",
      "Correlation",
      "Sampling",
      "Confidence Intervals",
      "Statistical Inference",
    ],
    chapters: [
      {
        title: "Probability Fundamentals",
        description:
          "Basic probability theory, conditional probability, and probability rules.",
        slug: "probability-fundamentals",
      },
      {
        title: "Probability Distributions",
        description:
          "Common distributions: normal, binomial, Poisson, and their applications in ML.",
        slug: "probability-distributions",
      },
      {
        title: "Bayes' Theorem",
        description:
          "Bayesian inference and its fundamental role in machine learning algorithms.",
        slug: "bayes-theorem",
      },
      {
        title: "Statistical Inference",
        description:
          "Estimation, confidence intervals, and drawing conclusions from data.",
        slug: "statistical-inference",
      },
      {
        title: "Hypothesis Testing",
        description:
          "Statistical tests, p-values, and significance testing in data science.",
        slug: "hypothesis-testing",
      },
      {
        title: "Regression Analysis",
        description:
          "Linear and logistic regression: the foundation of predictive modeling.",
        slug: "regression-analysis",
      },
      {
        title: "Correlation and Causation",
        description:
          "Understanding relationships between variables and causal inference.",
        slug: "correlation-causation",
      },
      {
        title: "Sampling and Experimental Design",
        description:
          "Sampling methods and designing experiments for reliable statistical analysis.",
        slug: "sampling-experimental-design",
      },
    ],
  },
] as const;

type TopicItem =
  | LearnTopicMeta
  | { slug: string; frontmatter: { title: string; description: string } };

type Props = {
  topics: LearnTopicMeta[];
  showMatrixDemo: boolean;
};

export default function MathForAiContent({ topics, showMatrixDemo }: Props) {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category") ?? "calculus"; // Default to calculus
  const [contentsOpen, setContentsOpen] = useState(true); // Always show sidebar
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set(),
  );

  const toggleCategory = (slug: string) => {
    setExpandedCategories((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(slug)) {
        newSet.delete(slug);
      } else {
        newSet.add(slug);
      }
      return newSet;
    });
  };

  const allItems: TopicItem[] = useMemo(() => {
    const list: TopicItem[] = [...topics];
    if (showMatrixDemo) {
      list.push({
        slug: "matrix-mixing-eigenvectors",
        frontmatter: {
          title: "Matrix mixing & eigenvectors (demo)",
          description:
            "Your interactive visualization embedded inside the site.",
        },
      });
    }
    return list;
  }, [topics, showMatrixDemo]);

  const filteredItems = useMemo(() => {
    const cat = (t: TopicItem) =>
      "category" in t.frontmatter &&
      (t.frontmatter as { category?: string }).category;
    if (categoryParam === "linear-algebra") {
      return allItems.filter(
        (t) =>
          cat(t) === "linear-algebra" ||
          t.slug === "matrix-mixing-eigenvectors",
      );
    }
    return allItems.filter((t) => cat(t) === categoryParam);
  }, [allItems, categoryParam]);

  const currentCategory = CATEGORIES.find((cat) => cat.slug === categoryParam);

  return (
    <>
      <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 pb-4">
        <div className="flex flex-1 flex-wrap items-center justify-center gap-2">
          {CATEGORIES.map(({ slug, label }) => {
            const href = `/learn/math-for-ai?category=${slug}`;
            const isActive = slug === categoryParam;
            return (
              <Link
                key={slug}
                href={href}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-300"
                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="relative flex gap-6">
        <aside
          className="sticky top-4 w-64 shrink-0 rounded-xl border border-slate-200 bg-slate-50 p-4"
          aria-label="Categories list"
        >
          <p className="mb-3 text-[11px] font-medium uppercase tracking-wider text-slate-500">
            Math Categories
          </p>
          <nav className="space-y-2">
            {CATEGORIES.map((category) => (
              <div key={category.slug} className="space-y-1">
                <Link
                  href={`/learn/math-for-ai?category=${category.slug}`}
                  className={`block rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    category.slug === categoryParam
                      ? "bg-emerald-100 text-emerald-700"
                      : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {category.label}
                </Link>
                {/* Only show topics for the currently selected category */}
                {category.slug === categoryParam && (
                  <div className="ml-3 space-y-0.5">
                    {(expandedCategories.has(category.slug)
                      ? category.topics
                      : category.topics.slice(0, 3)
                    ).map((topic, index) => {
                      return (
                        <Link
                          key={index}
                          href={`/learn/math-for-ai?category=${category.slug}&topic=${encodeURIComponent(topic)}`}
                          className="block text-xs text-slate-500 hover:text-emerald-600 hover:font-medium transition-all duration-200"
                        >
                          • {topic}
                        </Link>
                      );
                    })}
                    {category.topics.length > 3 && (
                      <button
                        onClick={() => toggleCategory(category.slug)}
                        className="text-xs text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                      >
                        {expandedCategories.has(category.slug)
                          ? "- Show less"
                          : `+${category.topics.length - 3} more`}
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </nav>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="space-y-3">
            {currentCategory?.chapters.map((chapter) => (
              <Link
                key={chapter.slug}
                href={`/learn/math-for-ai/${currentCategory.slug}?topic=${encodeURIComponent(chapter.title)}`}
                className="block rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 shadow-sm shadow-slate-200/60 hover:border-emerald-400 hover:bg-slate-100 transition-all duration-200"
              >
                <div className="flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-semibold text-slate-900 mb-1">
                      {chapter.title}
                    </h3>
                    <p className="text-sm text-slate-600 mb-2">
                      {chapter.description}
                    </p>
                  </div>
                  <svg
                    className="h-5 w-5 text-slate-400 hover:text-emerald-500 transition-colors shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </div>
              </Link>
            )) || (
              <div className="text-center py-8">
                <p className="text-slate-500">
                  No chapters available for this category.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
