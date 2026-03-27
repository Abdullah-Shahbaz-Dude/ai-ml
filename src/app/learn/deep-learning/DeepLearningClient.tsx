"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

const CATEGORIES = [
  { 
    slug: "neural-networks", 
    label: "Neural Networks",
    topics: ["Perceptrons", "Multilayer Networks", "Activation Functions", "Universal Approximation", "Backpropagation", "Gradient Descent", "Weight Initialization", "Regularization", "Batch Normalization"],
    chapters: [
      {
        title: "Neural Network Fundamentals",
        description: "Perceptrons, multilayer networks, activation functions, and the mathematical foundations of deep learning.",
        slug: "neural-network-fundamentals"
      },
      {
        title: "Backpropagation Deep Dive", 
        description: "Understanding gradient computation, chain rule, and the mechanics of training neural networks.",
        slug: "backpropagation-deep-dive"
      },
      {
        title: "Activation Functions & Architectures",
        description: "ReLU, GELU, Swish, and modern activation functions for different network architectures.",
        slug: "activation-functions-architectures"
      },
      {
        title: "Optimization Algorithms",
        description: "SGD, Adam, AdamW, and advanced optimizers for deep learning in 2026.",
        slug: "optimization-algorithms"
      },
      {
        title: "Regularization Techniques",
        description: "Dropout, batch normalization, layer normalization, and preventing overfitting.",
        slug: "regularization-techniques"
      },
      {
        title: "Weight Initialization Strategies",
        description: "Xavier, He initialization, and modern weight initialization for stable training.",
        slug: "weight-initialization-strategies"
      },
      {
        title: "Network Architecture Design",
        description: "Designing effective neural network architectures for different tasks and domains.",
        slug: "network-architecture-design"
      }
    ]
  },
  { 
    slug: "modern-architectures", 
    label: "Modern Architectures",
    topics: ["Transformers", "Vision Transformers", "CNNs", "RNNs", "Graph Networks", "Diffusion Models", "State Space Models", "Mixture of Experts", "Neural Architecture Search"],
    chapters: [
      {
        title: "Transformer Architecture Mastery",
        description: "Attention mechanisms, multi-head attention, and the transformer architecture that powers modern AI.",
        slug: "transformer-architecture-mastery"
      },
      {
        title: "Vision Transformers (ViTs)",
        description: "Applying transformers to computer vision, patch embeddings, and hybrid CNN-transformer models.",
        slug: "vision-transformers-vits"
      },
      {
        title: "Convolutional Neural Networks",
        description: "Modern CNN architectures: ResNet, EfficientNet, ConvNeXt, and convolution innovations.",
        slug: "convolutional-neural-networks"
      },
      {
        title: "Recurrent Neural Networks",
        description: "LSTMs, GRUs, and when to use recurrent architectures in the transformer era.",
        slug: "recurrent-neural-networks"
      },
      {
        title: "Graph Neural Networks",
        description: "GCNs, GraphSAGE, and neural networks for graph-structured data.",
        slug: "graph-neural-networks"
      },
      {
        title: "Diffusion Models",
        description: "DDPM, DDIM, and the mathematics behind diffusion-based generative models.",
        slug: "diffusion-models"
      },
      {
        title: "State Space Models",
        description: "Mamba, S4, and efficient alternatives to transformers for long sequences.",
        slug: "state-space-models"
      },
      {
        title: "Mixture of Experts",
        description: "Sparse models, routing mechanisms, and scaling neural networks efficiently.",
        slug: "mixture-of-experts"
      }
    ]
  },
  { 
    slug: "training-optimization", 
    label: "Training & Optimization",
    topics: ["Distributed Training", "Mixed Precision", "Gradient Accumulation", "Learning Rate Scheduling", "Loss Functions", "Curriculum Learning", "Transfer Learning", "Fine-tuning", "PEFT Methods"],
    chapters: [
      {
        title: "Distributed Training Strategies",
        description: "Data parallelism, model parallelism, and pipeline parallelism for large-scale training.",
        slug: "distributed-training-strategies"
      },
      {
        title: "Mixed Precision Training",
        description: "FP16, BF16, and efficient training with reduced precision arithmetic.",
        slug: "mixed-precision-training"
      },
      {
        title: "Advanced Optimization Techniques",
        description: "Learning rate scheduling, gradient clipping, and optimization strategies for deep networks.",
        slug: "advanced-optimization-techniques"
      },
      {
        title: "Loss Function Design",
        description: "Custom loss functions, multi-task learning, and loss function engineering.",
        slug: "loss-function-design"
      },
      {
        title: "Transfer Learning & Fine-tuning",
        description: "Pre-trained models, domain adaptation, and effective fine-tuning strategies.",
        slug: "transfer-learning-finetuning"
      },
      {
        title: "Parameter-Efficient Fine-tuning",
        description: "LoRA, AdaLoRA, prompt tuning, and efficient adaptation methods.",
        slug: "parameter-efficient-finetuning"
      },
      {
        title: "Curriculum Learning",
        description: "Progressive training strategies and learning curriculum design.",
        slug: "curriculum-learning"
      },
      {
        title: "Training Stability & Debugging",
        description: "Diagnosing training issues, gradient flow analysis, and ensuring stable training.",
        slug: "training-stability-debugging"
      }
    ]
  },
  { 
    slug: "generative-ai", 
    label: "Generative AI",
    topics: ["Large Language Models", "Multimodal Models", "Diffusion Models", "GANs", "VAEs", "Autoregressive Models", "Flow Models", "Energy-Based Models", "Neural Rendering"],
    chapters: [
      {
        title: "Large Language Model Architecture",
        description: "GPT, BERT, T5 architectures and the foundations of modern language models.",
        slug: "large-language-model-architecture"
      },
      {
        title: "Multimodal AI Systems",
        description: "Vision-language models, CLIP, DALL-E, and cross-modal understanding.",
        slug: "multimodal-ai-systems"
      },
      {
        title: "Diffusion Model Deep Dive",
        description: "Stable Diffusion, DALL-E 3, and the mathematics of diffusion-based generation.",
        slug: "diffusion-model-deep-dive"
      },
      {
        title: "Generative Adversarial Networks",
        description: "GAN training dynamics, StyleGAN, and adversarial training techniques.",
        slug: "generative-adversarial-networks"
      },
      {
        title: "Variational Autoencoders",
        description: "VAE theory, β-VAE, and variational inference for generative modeling.",
        slug: "variational-autoencoders"
      },
      {
        title: "Autoregressive Generation",
        description: "Language modeling, sequence generation, and autoregressive architectures.",
        slug: "autoregressive-generation"
      },
      {
        title: "Flow-Based Models",
        description: "Normalizing flows, invertible neural networks, and exact likelihood models.",
        slug: "flow-based-models"
      },
      {
        title: "Neural Rendering & 3D",
        description: "NeRFs, 3D Gaussian splatting, and neural approaches to 3D generation.",
        slug: "neural-rendering-3d"
      }
    ]
  }
] as const;

export default function DeepLearningClient() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category") ?? "neural-networks"; // Default to neural-networks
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
          Learn / Deep Learning
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Deep Learning
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          Neural networks as compositions of linear maps plus nonlinearities — and the training dynamics that make them work.
          Master modern architectures, training techniques, and generative AI for 2026 systems.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 pb-4">
        <div className="flex flex-1 flex-wrap items-center justify-center gap-2">
          {CATEGORIES.map(({ slug, label }) => {
            const href = `/learn/deep-learning?category=${slug}`;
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
            DL Categories
          </p>
          <nav className="space-y-2 overflow-y-auto flex-1">
            {CATEGORIES.map((category) => (
              <div key={category.slug} className="space-y-1">
                <Link
                  href={`/learn/deep-learning?category=${category.slug}`}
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
                          href={`/learn/deep-learning?category=${category.slug}&topic=${encodeURIComponent(topic)}`}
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
                href={`/learn/deep-learning/${currentCategory.slug}?topic=${encodeURIComponent(chapter.title)}`}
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
