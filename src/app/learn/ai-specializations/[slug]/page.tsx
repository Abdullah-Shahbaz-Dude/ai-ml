import { notFound } from "next/navigation";
import { Suspense } from "react";
import AiSpecializationCategoryClient from "./AiSpecializationCategoryClient";

type Params = { slug: string };

// Define categories data
const CATEGORIES = [
  { 
    slug: "computer-vision", 
    title: "Computer Vision",
    description: "Introduction to image processing, pixel manipulation, and basic computer vision concepts.",
    topics: ["Image Processing", "CNN Architectures", "Object Detection", "Image Segmentation", "Face Recognition", "Image Classification", "Transfer Learning", "GANs", "Style Transfer"],
    color: "emerald",
    chapters: [
      {
        title: "Computer Vision Basics",
        description: "Introduction to image processing, pixel manipulation, and basic computer vision concepts.",
        slug: "computer-vision-basics"
      }
    ]
  },
  { 
    slug: "nlp", 
    title: "Natural Language Processing",
    description: "Text preprocessing, tokenization, and basic natural language processing concepts.",
    topics: ["Text Preprocessing", "Word Embeddings", "Transformers", "BERT & GPT", "Sentiment Analysis", "Named Entity Recognition", "Machine Translation", "Question Answering", "Text Generation"],
    color: "blue",
    chapters: [
      {
        title: "NLP Fundamentals",
        description: "Text preprocessing, tokenization, and basic natural language processing concepts.",
        slug: "nlp-fundamentals"
      }
    ]
  }
];

export function generateStaticParams() {
  return CATEGORIES.map((category) => ({
    slug: category.slug,
  }));
}

export default async function Page(props: { params: Promise<Params> }) {
  const { slug } = await props.params;
  
  const category = CATEGORIES.find((cat) => cat.slug === slug);
  if (!category) notFound();

  return (
    <Suspense fallback={<div className="h-12 animate-pulse rounded bg-slate-200" />}>
      <AiSpecializationCategoryClient
        category={category}
        categories={CATEGORIES}
        chapters={category.chapters}
        currentSlug={slug}
      />
    </Suspense>
  );
}
