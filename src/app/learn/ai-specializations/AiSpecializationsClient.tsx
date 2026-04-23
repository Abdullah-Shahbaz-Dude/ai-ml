"use client";

import { useSearchParams } from "next/navigation";
import CourseIndexClient from "../components/CourseIndexClient";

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

export default function AiSpecializationsClient() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category") ?? "computer-vision"; // Default to computer-vision

  const modules = CATEGORIES.map((cat, index) => ({
    numberLabel: String(index + 1).padStart(2, "0"),
    title: cat.label,
    open: cat.slug === categoryParam,
    lessons: cat.chapters.map((ch, i) => ({
      label: `LESSON ${index + 1}.${i + 1}`,
      title: ch.title,
      href: `/learn/ai-specializations/${cat.slug}?topic=${encodeURIComponent(ch.title)}`,
    })),
  }));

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
    />
  );
}
