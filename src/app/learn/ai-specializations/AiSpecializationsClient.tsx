"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

const CATEGORIES = [
  { slug: "", label: "All" },
  { slug: "computer-vision", label: "Computer Vision" },
  { slug: "nlp", label: "Natural Language Processing" },
] as const;

export default function AiSpecializationsClient() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category") ?? "";
  const [contentsOpen, setContentsOpen] = useState(false);

  // Mock topics data - replace with actual data source
  const topics = [
    {
      slug: "computer-vision-basics",
      frontmatter: {
        title: "Computer Vision Basics",
        description: "Introduction to image processing, pixel manipulation, and basic computer vision concepts.",
        category: "computer-vision"
      }
    },
    {
      slug: "cnn-architectures",
      frontmatter: {
        title: "CNN Architectures",
        description: "Convolutional Neural Networks: LeNet, AlexNet, VGG, ResNet, and modern architectures.",
        category: "computer-vision"
      }
    },
    {
      slug: "object-detection",
      frontmatter: {
        title: "Object Detection",
        description: "YOLO, R-CNN, and modern object detection algorithms for real-world applications.",
        category: "computer-vision"
      }
    },
    {
      slug: "nlp-fundamentals",
      frontmatter: {
        title: "NLP Fundamentals",
        description: "Text preprocessing, tokenization, and basic natural language processing concepts.",
        category: "nlp"
      }
    },
    {
      slug: "transformers-attention",
      frontmatter: {
        title: "Transformers & Attention",
        description: "Understanding attention mechanisms, transformer architecture, and BERT/GPT models.",
        category: "nlp"
      }
    },
    {
      slug: "sentiment-analysis",
      frontmatter: {
        title: "Sentiment Analysis",
        description: "Building sentiment classifiers and understanding text emotion detection.",
        category: "nlp"
      }
    }
  ];

  const filteredItems = useMemo(() => {
    if (!categoryParam) return topics;
    return topics.filter((t) => t.frontmatter.category === categoryParam);
  }, [topics, categoryParam]);

  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-600">
          Learn / AI Specializations
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          AI Specializations
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          Computer Vision and Natural Language Processing — the core applied AI tracks 
          where foundational knowledge transforms into specialized real-world systems.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 pb-4">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          {CATEGORIES.map(({ slug, label }) => {
            const href = slug ? `/learn/ai-specializations?category=${slug}` : "/learn/ai-specializations";
            const isActive = (slug === "" && !categoryParam) || slug === categoryParam;
            return (
              <Link
                key={slug || "all"}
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
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setContentsOpen((o) => !o)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              contentsOpen
                ? "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-300"
                : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            }`}
            aria-expanded={contentsOpen}
            aria-label="Toggle contents list"
          >
            Contents
          </button>
        </div>
      </div>

      <div className="relative flex gap-6">
        {contentsOpen && (
          <aside
            className="sticky top-4 w-56 shrink-0 rounded-xl border border-slate-200 bg-slate-50 p-3"
            aria-label="Topics list"
          >
            <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Contents
            </p>
            <nav className="flex flex-col gap-0.5">
              {filteredItems.length === 0 ? (
                <p className="text-xs text-slate-500">No topics match.</p>
              ) : (
                filteredItems.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/learn/ai-specializations/${item.slug}`}
                    className="rounded-md px-2 py-1.5 text-sm text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  >
                    {item.frontmatter.title}
                  </Link>
                ))
              )}
            </nav>
          </aside>
        )}

        <div className="min-w-0 flex-1">
          {filteredItems.length === 0 ? (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-8 text-center">
              <h3 className="font-medium text-slate-900">No topics found</h3>
              <p className="mt-2 text-sm text-slate-600">
                Try adjusting your search or category filter.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredItems.map((item) => (
                <Link
                  key={item.slug}
                  href={`/learn/ai-specializations/${item.slug}`}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 shadow-sm shadow-slate-200/60 hover:border-emerald-400 hover:bg-slate-100"
                >
                  <h2 className="mb-1 text-sm font-semibold text-slate-900">
                    {item.frontmatter.title}
                  </h2>
                  <p className="text-xs text-slate-600">
                    {item.frontmatter.description}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
