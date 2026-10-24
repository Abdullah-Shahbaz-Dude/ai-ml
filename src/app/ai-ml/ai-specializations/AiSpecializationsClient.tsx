"use client";

import { useMemo } from "react";
import type { AcademyIndexView } from "@/lib/content/academyExercises";
import type { LearnTopicMeta } from "@/lib/content/ai-ml";
import type { LearnVideosFile } from "@/lib/content/learnVideos";
import type { CourseExtrasFile } from "@/lib/content/courseExtrasTypes";
import TrackEditorialClient, {
  type TrackCategory,
} from "../components/TrackEditorialClient";

const CATEGORIES_DATA = [
  {
    slug: "computer-vision",
    label: "Computer Vision",
    description:
      "Spatial convolutional filters, feature map geometry, YOLO bounding box detection, and semantic segmentation.",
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
    description:
      "Word embeddings, byte-pair tokenization, contextual transformer attention, and sequence transduction.",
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
        title: "Text Classification",
        description:
          "Sentiment analysis, intent detection, and document categorization techniques.",
        slug: "text-classification",
      },
      {
        title: "Sequence-to-Sequence Models",
        description:
          "Machine translation, summarization, and encoder-decoder architectures.",
        slug: "seq2seq-models",
      },
      {
        title: "Named Entity Recognition",
        description:
          "Information extraction, entity recognition, and structured data from text.",
        slug: "named-entity-recognition",
      },
      {
        title: "Advanced Language Models",
        description:
          "Modern LLMs, instruction tuning, and deploying NLP models at scale.",
        slug: "advanced-language-models",
      },
    ],
  },
];

type Props = {
  topics?: LearnTopicMeta[];
  view?: AcademyIndexView;
  videos?: LearnVideosFile | null;
  extras?: CourseExtrasFile | null;
};

export default function AiSpecializationsClient({
  topics: _topics = [],
  view = "theory",
  videos = null,
  extras = null,
}: Props) {
  const categories: TrackCategory[] = useMemo(() => {
    return CATEGORIES_DATA.map((cat, i) => ({
      slug: cat.slug,
      label: cat.label,
      description: cat.description,
      lessons: cat.chapters.map((ch, j) => ({
        label: `LESSON ${i + 1}.${j + 1}`,
        title: ch.title,
        description: ch.description,
        href: `/ai-ml/ai-specializations/${cat.slug}/${ch.slug}`,
      })),
    }));
  }, []);

  return (
    <TrackEditorialClient
      trackNum="10"
      trackBadge="TRACK 10 • DOMAIN SPECIALIZATIONS"
      headlineLine1="EXPLORE"
      headlineLine2Main="PERCEPTION"
      headlineLine2Italic="models."
      headlineLine3="FROM FIRST PRINCIPLES."
      subtitle="Apply deep neural models to specialized perception tasks: bounding-box object detection, semantic segmentation, sequence classification, and language transformers."
      metrics={{
        stat1Value: 14,
        stat1Label: "Domain Units",
        stat2Value: "2 Fields",
        stat2Label: "Computer Vision • NLP",
        stat3Value: "100%",
        stat3Label: "Perception & Sequence Labs",
        stat4Label: "Completed Domain Units",
      }}
      baseHref="/ai-ml/ai-specializations"
      categories={categories}
      view={view}
      videos={videos}
      extras={extras}
      workstationCallout={{
        badge: "Perception Lab",
        title: "Inspect Spatial Kernels & Attention Saliency.",
        description:
          "Visualize receptive fields in deep CNN layers, bounding-box anchor IoUs, and token-level attention saliency maps live in the browser.",
        primaryActionLabel: "Start Computer Vision",
        primaryActionHref: "/ai-ml/ai-specializations/computer-vision/computer-vision-basics",
        secondaryActionLabel: "Explore All AI Labs",
        secondaryActionHref: "/ai-lab",
      }}
    />
  );
}
