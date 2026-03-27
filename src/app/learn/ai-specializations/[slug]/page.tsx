import { notFound } from "next/navigation";
import { Suspense } from "react";
import AiSpecializationCategoryClient from "./AiSpecializationCategoryClient";

type Params = { slug: string };

// AI Specializations categories data
const AI_CATEGORIES = [
  {
    slug: "computer-vision",
    title: "Computer Vision",
    description: "Learn computer vision techniques for image processing and analysis.",
    topics: ["Image Processing", "CNN Architectures", "Object Detection", "Image Segmentation", "Face Recognition", "Image Classification", "Transfer Learning", "GANs", "Style Transfer"],
    color: "blue"
  },
  {
    slug: "nlp",
    title: "Natural Language Processing", 
    description: "Master natural language processing for text understanding and generation.",
    topics: ["Text Preprocessing", "Word Embeddings", "Transformers", "BERT & GPT", "Sentiment Analysis", "Named Entity Recognition", "Machine Translation", "Question Answering", "Text Generation"],
    color: "purple"
  }
];

// Chapters data for each category
const CHAPTERS_DATA = {
  "computer-vision": [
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
  ],
  "nlp": [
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
};

export function generateStaticParams() {
  return AI_CATEGORIES.map((category) => ({
    slug: category.slug,
  }));
}

export default async function AiSpecializationCategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  
  const category = AI_CATEGORIES.find(c => c.slug === slug);
  
  if (!category) {
    notFound();
  }

  const chapters = CHAPTERS_DATA[slug as keyof typeof CHAPTERS_DATA] || [];

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <AiSpecializationCategoryClient 
        category={category}
        categories={AI_CATEGORIES}
        chapters={chapters}
        currentSlug={slug}
      />
    </Suspense>
  );
}
