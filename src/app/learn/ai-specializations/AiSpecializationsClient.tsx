"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

const CATEGORIES = [
  { 
    slug: "computer-vision", 
    label: "Computer Vision",
    topics: ["Image Processing", "CNN Architectures", "Object Detection", "Image Segmentation", "Face Recognition", "Image Classification", "Transfer Learning", "GANs", "Style Transfer"],
    chapters: [
      {
        title: "Computer Vision Basics",
        description: "Introduction to image processing, pixel manipulation, and basic computer vision concepts.",
        slug: "computer-vision-basics"
      },
      {
        title: "CNN Architectures", 
        description: "Convolutional Neural Networks: LeNet, AlexNet, VGG, ResNet, and modern architectures.",
        slug: "cnn-architectures"
      },
      {
        title: "Object Detection",
        description: "YOLO, R-CNN, and modern object detection algorithms for real-world applications.",
        slug: "object-detection"
      },
      {
        title: "Image Segmentation",
        description: "Semantic and instance segmentation techniques for pixel-level image understanding.",
        slug: "image-segmentation"
      },
      {
        title: "Face Recognition Systems",
        description: "Face detection, recognition, and verification using deep learning approaches.",
        slug: "face-recognition"
      },
      {
        title: "Transfer Learning in Vision",
        description: "Leveraging pre-trained models for custom computer vision tasks.",
        slug: "transfer-learning-vision"
      },
      {
        title: "Generative Adversarial Networks",
        description: "GANs for image generation, style transfer, and data augmentation.",
        slug: "gans-computer-vision"
      }
    ]
  },
  { 
    slug: "nlp", 
    label: "Natural Language Processing",
    topics: ["Text Preprocessing", "Word Embeddings", "Transformers", "BERT & GPT", "Sentiment Analysis", "Named Entity Recognition", "Machine Translation", "Question Answering", "Text Generation"],
    chapters: [
      {
        title: "NLP Fundamentals",
        description: "Text preprocessing, tokenization, and basic natural language processing concepts.",
        slug: "nlp-fundamentals"
      },
      {
        title: "Word Embeddings",
        description: "Word2Vec, GloVe, and FastText for representing words as dense vectors.",
        slug: "word-embeddings"
      },
      {
        title: "Transformers & Attention",
        description: "Understanding attention mechanisms, transformer architecture, and BERT/GPT models.",
        slug: "transformers-attention"
      },
      {
        title: "BERT and Language Models",
        description: "Bidirectional transformers and pre-trained language models for NLP tasks.",
        slug: "bert-language-models"
      },
      {
        title: "Sentiment Analysis",
        description: "Building sentiment classifiers and understanding text emotion detection.",
        slug: "sentiment-analysis"
      },
      {
        title: "Named Entity Recognition",
        description: "Extracting and classifying named entities from text using deep learning.",
        slug: "named-entity-recognition"
      },
      {
        title: "Machine Translation",
        description: "Sequence-to-sequence models and neural machine translation systems.",
        slug: "machine-translation"
      },
      {
        title: "Question Answering Systems",
        description: "Building AI systems that can understand and answer questions from text.",
        slug: "question-answering"
      }
    ]
  }
] as const;

export default function AiSpecializationsClient() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category") ?? "computer-vision"; // Default to computer-vision
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  const toggleCategory = (slug: string) => {
    setExpandedCategories(prev => {
      const newSet = new Set(prev);
      if (newSet.has(slug)) {
        newSet.delete(slug);
      } else {
        newSet.add(slug);
      }
      return newSet;
    });
  };

  const currentCategory = CATEGORIES.find(cat => cat.slug === categoryParam);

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
        <div className="flex flex-1 flex-wrap items-center justify-center gap-2">
          {CATEGORIES.map(({ slug, label }) => {
            const href = `/learn/ai-specializations?category=${slug}`;
            const isActive = slug === categoryParam;
            return (
              <Link
                key={slug}
                href={href}
                scroll={false}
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
          className="sticky top-20 w-64 shrink-0 rounded-xl border border-slate-200 bg-slate-50 p-4 self-start max-h-[calc(100vh-6rem)] flex flex-col"
          aria-label="Categories list"
        >
          <p className="mb-3 text-[11px] font-medium uppercase tracking-wider text-slate-500">
            AI Categories
          </p>
          <nav className="space-y-2 overflow-y-auto flex-1">
            {CATEGORIES.map((category) => (
              <div key={category.slug} className="space-y-1">
                <Link
                  href={`/learn/ai-specializations?category=${category.slug}`}
                  scroll={false}
                  className={`block rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    category.slug === categoryParam
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {category.label}
                </Link>
                {/* Only show topics for the currently selected category */}
                {category.slug === categoryParam && (
                  <div className="ml-3 space-y-0.5">
                    {(expandedCategories.has(category.slug) ? category.topics : category.topics.slice(0, 3)).map((topic, index) => {
                      return (
                        <Link
                          key={index}
                          href={`/learn/ai-specializations?category=${category.slug}&topic=${encodeURIComponent(topic)}`}
                          scroll={false}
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
                          ? '- Show less' 
                          : `+${category.topics.length - 3} more`
                        }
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
                href={`/learn/ai-specializations/${currentCategory.slug}?topic=${encodeURIComponent(chapter.title)}`}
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
                  <svg className="h-5 w-5 text-slate-400 hover:text-emerald-500 transition-colors shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </Link>
            )) || (
              <div className="text-center py-8">
                <p className="text-slate-500">No chapters available for this category.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
