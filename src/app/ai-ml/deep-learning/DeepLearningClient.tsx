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
    slug: "neural-networks",
    label: "Neural Networks",
    description:
      "Perceptrons, multilayer networks, activation dynamics, reverse-mode autodiff, and weight initialization.",
    chapters: [
      {
        title: "Neural Network Fundamentals",
        description:
          "Perceptrons, multilayer networks, activation functions, and the mathematical foundations of deep learning.",
        slug: "neural-network-fundamentals",
      },
      {
        title: "Backpropagation Deep Dive",
        description:
          "Understanding gradient computation, chain rule, and the mechanics of training neural networks.",
        slug: "backpropagation-deep-dive",
      },
      {
        title: "Activation Functions & Architectures",
        description:
          "ReLU, GELU, Swish, and modern activation functions for different network architectures.",
        slug: "activation-functions-architectures",
      },
      {
        title: "Optimization Algorithms",
        description:
          "SGD, Adam, AdamW, and advanced optimizers for deep learning.",
        slug: "optimization-algorithms",
      },
      {
        title: "Regularization Techniques",
        description:
          "Dropout, batch normalization, layer normalization, and preventing overfitting.",
        slug: "regularization-techniques",
      },
      {
        title: "Weight Initialization Strategies",
        description:
          "Xavier, He initialization, and modern weight initialization for stable training.",
        slug: "weight-initialization-strategies",
      },
      {
        title: "Network Architecture Design",
        description:
          "Designing effective neural network architectures for different tasks and domains.",
        slug: "network-architecture-design",
      },
    ],
  },
  {
    slug: "modern-architectures",
    label: "Modern Architectures",
    description:
      "Scaled dot-product self-attention, multi-head projections, Vision Transformers (ViTs), and diffusion mechanics.",
    chapters: [
      {
        title: "Transformer Architecture Mastery",
        description:
          "Attention mechanisms, multi-head attention, and the transformer architecture that powers modern AI.",
        slug: "transformer-architecture-mastery",
      },
      {
        title: "Vision Transformers (ViTs)",
        description:
          "Applying transformers to computer vision, patch embeddings, and hybrid CNN-transformer models.",
        slug: "vision-transformers-vits",
      },
      {
        title: "Convolutional Neural Networks",
        description:
          "Modern CNN architectures: ResNet, EfficientNet, ConvNeXt, and convolution innovations.",
        slug: "convolutional-neural-networks",
      },
      {
        title: "Recurrent Neural Networks",
        description:
          "LSTMs, GRUs, and when to use recurrent architectures in the transformer era.",
        slug: "recurrent-neural-networks",
      },
      {
        title: "Graph Neural Networks",
        description:
          "GCNs, GraphSAGE, and neural networks for graph-structured data.",
        slug: "graph-neural-networks",
      },
      {
        title: "Diffusion Models",
        description:
          "DDPM, DDIM, and the mathematics behind diffusion-based generative models.",
        slug: "diffusion-models",
      },
      {
        title: "State Space Models",
        description:
          "Mamba, S4, and efficient alternatives to transformers for long sequences.",
        slug: "state-space-models",
      },
      {
        title: "Mixture of Experts",
        description:
          "Sparse models, routing mechanisms, and scaling neural networks efficiently.",
        slug: "mixture-of-experts",
      },
    ],
  },
  {
    slug: "training-optimization",
    label: "Training & Optimization",
    description:
      "Data and model parallelism, mixed-precision FP16/BF16 arithmetic, LoRA fine-tuning, and curriculum dynamics.",
    chapters: [
      {
        title: "Distributed Training Strategies",
        description:
          "Data parallelism, model parallelism, and pipeline parallelism for large-scale training.",
        slug: "distributed-training-strategies",
      },
      {
        title: "Mixed Precision Training",
        description:
          "FP16, BF16, and efficient training with reduced precision arithmetic.",
        slug: "mixed-precision-training",
      },
      {
        title: "Advanced Optimization Techniques",
        description:
          "Learning rate scheduling, gradient clipping, and optimization strategies for deep networks.",
        slug: "advanced-optimization-techniques",
      },
      {
        title: "Loss Function Design",
        description:
          "Custom loss functions, multi-task learning, and loss function engineering.",
        slug: "loss-function-design",
      },
      {
        title: "Transfer Learning & Fine-tuning",
        description:
          "Pre-trained models, domain adaptation, and effective fine-tuning strategies.",
        slug: "transfer-learning-finetuning",
      },
      {
        title: "Parameter-Efficient Fine-tuning",
        description:
          "LoRA, AdaLoRA, prompt tuning, and efficient adaptation methods.",
        slug: "parameter-efficient-finetuning",
      },
      {
        title: "Curriculum Learning",
        description:
          "Progressive training strategies and learning curriculum design.",
        slug: "curriculum-learning",
      },
      {
        title: "Training Stability & Debugging",
        description:
          "Diagnosing training issues, gradient flow analysis, and ensuring stable training.",
        slug: "training-stability-debugging",
      },
    ],
  },
  {
    slug: "generative-ai",
    label: "Generative AI",
    description:
      "Autoregressive generation, causal decoder masking, variational autoencoders, and multimodal cross-attention.",
    chapters: [
      {
        title: "Large Language Model Architecture",
        description:
          "GPT, BERT, T5 architectures and the foundations of modern language models.",
        slug: "large-language-model-architecture",
      },
      {
        title: "Multimodal AI Systems",
        description:
          "Vision-language models, CLIP, DALL-E, and cross-modal understanding.",
        slug: "multimodal-ai-systems",
      },
      {
        title: "Diffusion Model Deep Dive",
        description:
          "Stable Diffusion, DALL-E 3, and the mathematics of diffusion-based generation.",
        slug: "diffusion-model-deep-dive",
      },
      {
        title: "Generative Adversarial Networks",
        description:
          "GAN training dynamics, StyleGAN, and adversarial training techniques.",
        slug: "generative-adversarial-networks",
      },
      {
        title: "Variational Autoencoders",
        description:
          "VAE theory, β-VAE, and variational inference for generative modeling.",
        slug: "variational-autoencoders",
      },
      {
        title: "Autoregressive Generation",
        description:
          "Language modeling, sequence generation, and autoregressive architectures.",
        slug: "autoregressive-generation",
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

export default function DeepLearningClient({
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
        href: `/ai-ml/deep-learning/${cat.slug}/${ch.slug}`,
      })),
    }));
  }, []);

  return (
    <TrackEditorialClient
      trackNum="05"
      trackBadge="TRACK 05 • NEURAL ARCHITECTURES"
      headlineLine1="ARCHITECT"
      headlineLine2Main="NEURAL"
      headlineLine2Italic="computation."
      headlineLine3="FROM FIRST PRINCIPLES."
      subtitle="Construct reverse-mode automatic differentiation from scratch, implement convolutional networks, and master self-attention matrices and Transformer decoder blocks."
      metrics={{
        stat1Value: 29,
        stat1Label: "Compute Units",
        stat2Value: "4 Architectures",
        stat2Label: "Dense • Attention • Diffusion • Training",
        stat3Value: "100%",
        stat3Label: "PyTorch & DAG Visualizers",
        stat4Label: "Completed Neural Units",
      }}
      baseHref="/ai-ml/deep-learning"
      categories={categories}
      view={view}
      videos={videos}
      extras={extras}
      workstationCallout={{
        badge: "Interactive Transformer & Attention Lab",
        title: "Trace Scaled Dot-Product Attention Matrices in Real Time.",
        description:
          "Visualize query, key, and value projections. Inspect causal decoding masks, softmax probability distributions, and multi-head representation subspace splits.",
        primaryActionLabel: "Start Attention Lesson",
        primaryActionHref: "/ai-ml/deep-learning/modern-architectures/transformer-architecture-mastery",
        secondaryActionLabel: "Explore All AI Labs",
        secondaryActionHref: "/ai-lab",
      }}
    />
  );
}
