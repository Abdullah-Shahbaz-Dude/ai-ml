"use client";

import { useSearchParams } from "next/navigation";
import CourseIndexClient from "../components/CourseIndexClient";

import type { LearnTopicMeta } from "@/lib/content/ai-ml";

const CATEGORIES = [
  {
    slug: "computer-vision",
    label: "Computer Vision",
    topics: [
      "Image Processing",
      "CNN Architectures",
      "Object Detection",
      "Image Segmentation",
      "Face Recognition",
      "Image Classification",
      "Transfer Learning",
      "GANs",
      "Style Transfer",
    ],
    chapters: [
      {
        title: "Computer Vision Basics",
        description:
          "Introduction to image processing, pixel manipulation, and basic computer vision concepts.",
        slug: "computer-vision-basics",
      },
      {
        title: "CNN Architectures",
        description:
          "Convolutional Neural Networks: LeNet, AlexNet, VGG, ResNet, and modern architectures.",
        slug: "cnn-architectures",
      },
      {
        title: "Object Detection",
        description:
          "YOLO, R-CNN, and modern object detection algorithms for real-world applications.",
        slug: "object-detection",
      },
      {
        title: "Image Segmentation",
        description:
          "Semantic and instance segmentation techniques for pixel-level image understanding.",
        slug: "image-segmentation",
      },
      {
        title: "Face Recognition Systems",
        description:
          "Face detection, recognition, and verification using deep learning approaches.",
        slug: "face-recognition",
      },
      {
        title: "Transfer Learning in Vision",
        description:
          "Leveraging pre-trained models for custom computer vision tasks.",
        slug: "transfer-learning-vision",
      },
      {
        title: "Generative Adversarial Networks",
        description:
          "GANs for image generation, style transfer, and data augmentation.",
        slug: "gans-computer-vision",
      },
    ],
  },
  {
    slug: "nlp",
    label: "Natural Language Processing",
    topics: [
      "Text Preprocessing",
      "Word Embeddings",
      "Transformers",
      "BERT & GPT",
      "Sentiment Analysis",
      "Named Entity Recognition",
      "Machine Translation",
      "Question Answering",
      "Text Generation",
    ],
    chapters: [
      {
        title: "NLP Fundamentals",
        description:
          "Text preprocessing, tokenization, and basic natural language processing concepts.",
        slug: "nlp-fundamentals",
      },
      {
        title: "Word Embeddings",
        description:
          "Word2Vec, GloVe, and FastText for representing words as dense vectors.",
        slug: "word-embeddings",
      },
      {
        title: "Transformers & Attention",
        description:
          "Understanding attention mechanisms, transformer architecture, and BERT/GPT models.",
        slug: "transformers-attention",
      },
      {
        title: "BERT and Language Models",
        description:
          "Bidirectional transformers and pre-trained language models for NLP tasks.",
        slug: "bert-language-models",
      },
      {
        title: "Sentiment Analysis",
        description:
          "Building sentiment classifiers and understanding text emotion detection.",
        slug: "sentiment-analysis",
      },
      {
        title: "Named Entity Recognition",
        description:
          "Extracting and classifying named entities from text using deep learning.",
        slug: "named-entity-recognition",
      },
      {
        title: "Machine Translation",
        description:
          "Sequence-to-sequence models and neural machine translation systems.",
        slug: "machine-translation",
      },
      {
        title: "Question Answering Systems",
        description:
          "Building AI systems that can understand and answer questions from text.",
        slug: "question-answering",
      },
    ],
  },
] as const;

export default function AiSpecializationsClient({
  topics,
}: {
  topics: LearnTopicMeta[];
}) {
  const searchParams = useSearchParams();

  const grouped = topics.reduce<Record<string, LearnTopicMeta[]>>((acc, t) => {
    const cat = t.frontmatter.category ?? "general";
    (acc[cat] ??= []).push(t);
    return acc;
  }, {});

  const categoryOrder = ["computer-vision", "nlp", "general"];
  const moduleKeys = Array.from(
    new Set([...categoryOrder, ...Object.keys(grouped)]),
  )
    .filter((k) => (grouped[k]?.length ?? 0) > 0)
    .sort((a, b) => {
      const aVals = (grouped[a] ?? [])
        .map((t) => t.frontmatter.categoryOrder)
        .filter((n): n is number => typeof n === "number" && !Number.isNaN(n));
      const bVals = (grouped[b] ?? [])
        .map((t) => t.frontmatter.categoryOrder)
        .filter((n): n is number => typeof n === "number" && !Number.isNaN(n));

      const aExplicit = aVals.length > 0 ? Math.min(...aVals) : undefined;
      const bExplicit = bVals.length > 0 ? Math.min(...bVals) : undefined;
      if (typeof aExplicit === "number" || typeof bExplicit === "number") {
        return (aExplicit ?? 1e9) - (bExplicit ?? 1e9);
      }

      const aIdx = categoryOrder.indexOf(a);
      const bIdx = categoryOrder.indexOf(b);
      if (aIdx !== -1 || bIdx !== -1)
        return (aIdx === -1 ? 1e9 : aIdx) - (bIdx === -1 ? 1e9 : bIdx);

      return a.localeCompare(b);
    });

  const categoryParam =
    searchParams.get("category") ?? moduleKeys[0] ?? "general";

  const modules = moduleKeys.map((key, moduleIndex) => {
    const items = grouped[key] ?? [];
    const sortedItems = [...items].sort((a, b) => {
      const aOrder = a.frontmatter.order;
      const bOrder = b.frontmatter.order;
      if (typeof aOrder === "number" || typeof bOrder === "number") {
        return (aOrder ?? 1e9) - (bOrder ?? 1e9);
      }
      const aTitle = a.frontmatter.title || a.slug;
      const bTitle = b.frontmatter.title || b.slug;
      return aTitle.localeCompare(bTitle);
    });
    return {
      numberLabel: String(moduleIndex + 1).padStart(2, "0"),
      title:
        key === "nlp"
          ? "Natural Language Processing"
          : key
              .split("-")
              .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
              .join(" "),
      open: key === categoryParam,
      lessons: sortedItems.map((t, lessonIndex) => ({
        label: `LESSON ${moduleIndex + 1}.${t.frontmatter.order ?? lessonIndex + 1}`,
        title: t.frontmatter.title || t.slug,
        href: `/learn/ai-specializations/${key}/${t.slug}`,
      })),
    };
  });

  return (
    <CourseIndexClient
      sidebarKicker="AI Specializations"
      sidebarTitle="Module Index"
      progressPct={40}
      sidebarNav={[
        {
          label: "Syllabus",
          icon: "menu_book",
          href: "/learn/ai-specializations",
          active: true,
        },
        {
          label: "Lectures",
          icon: "video_library",
          href: "/learn/ai-specializations",
        },
        { label: "Labs", icon: "terminal", href: "/learn/ai-specializations" },
        { label: "Quizzes", icon: "quiz", href: "/learn/ai-specializations" },
        {
          label: "Resources",
          icon: "folder_open",
          href: "/learn/ai-specializations",
        },
      ]}
      courseMetaKickerLeft="Advanced Track"
      courseMetaKickerRight="24 Lessons • 8 Labs"
      courseTitle="AI Specializations"
      courseDescription="Computer Vision and Natural Language Processing — the core applied AI tracks where foundational knowledge transforms into specialized real-world systems."
      modules={modules}
      sidebarFullHeight
      fullBleed
      sidebarBackHref="/learn"
    />
  );
}
