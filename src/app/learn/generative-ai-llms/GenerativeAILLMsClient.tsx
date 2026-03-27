"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

const CATEGORIES = [
  { 
    slug: "large-language-models", 
    label: "Large Language Models",
    topics: ["Transformer Architecture", "GPT Models", "BERT & Variants", "Model Scaling", "Training Dynamics", "Tokenization", "Attention Mechanisms", "Positional Encoding", "Model Architectures"],
    chapters: [
      {
        title: "LLM Architecture Fundamentals",
        description: "Deep dive into transformer architecture, attention mechanisms, and the foundations of modern language models.",
        slug: "llm-architecture-fundamentals"
      },
      {
        title: "GPT Family Models", 
        description: "GPT-1 through GPT-4, architectural evolution, and understanding autoregressive language modeling.",
        slug: "gpt-family-models"
      },
      {
        title: "BERT and Encoder Models",
        description: "Bidirectional transformers, masked language modeling, and encoder-based architectures.",
        slug: "bert-encoder-models"
      },
      {
        title: "Model Scaling Laws",
        description: "Understanding scaling behavior, compute-optimal training, and the relationship between model size and performance.",
        slug: "model-scaling-laws"
      },
      {
        title: "Advanced Tokenization",
        description: "BPE, SentencePiece, and modern tokenization strategies for multilingual and multimodal models.",
        slug: "advanced-tokenization"
      },
      {
        title: "Attention Mechanisms Deep Dive",
        description: "Multi-head attention, sparse attention, and attention pattern analysis in large models.",
        slug: "attention-mechanisms-deep-dive"
      },
      {
        title: "Training Large Language Models",
        description: "Distributed training, gradient accumulation, and optimization strategies for billion-parameter models.",
        slug: "training-large-language-models"
      }
    ]
  },
  { 
    slug: "prompt-engineering", 
    label: "Prompt Engineering",
    topics: ["Prompt Design", "Few-Shot Learning", "Chain-of-Thought", "In-Context Learning", "Prompt Optimization", "Advanced Techniques", "Evaluation Methods", "Prompt Security", "Tool Integration"],
    chapters: [
      {
        title: "Prompt Engineering Fundamentals",
        description: "Basic prompt design principles, structure, and understanding how LLMs respond to different prompts.",
        slug: "prompt-engineering-fundamentals"
      },
      {
        title: "Few-Shot and In-Context Learning",
        description: "Leveraging examples in prompts, in-context learning dynamics, and few-shot performance optimization.",
        slug: "few-shot-in-context-learning"
      },
      {
        title: "Chain-of-Thought Reasoning",
        description: "Step-by-step reasoning, complex problem solving, and advanced reasoning techniques.",
        slug: "chain-of-thought-reasoning"
      },
      {
        title: "Advanced Prompting Techniques",
        description: "Tree of thoughts, self-consistency, and cutting-edge prompting methodologies.",
        slug: "advanced-prompting-techniques"
      },
      {
        title: "Prompt Optimization & Evaluation",
        description: "Systematic prompt improvement, A/B testing, and measuring prompt effectiveness.",
        slug: "prompt-optimization-evaluation"
      },
      {
        title: "Tool-Augmented Generation",
        description: "Function calling, tool use, and integrating LLMs with external systems and APIs.",
        slug: "tool-augmented-generation"
      },
      {
        title: "Prompt Security & Safety",
        description: "Prompt injection attacks, jailbreaking prevention, and secure prompt design.",
        slug: "prompt-security-safety"
      },
      {
        title: "Domain-Specific Prompting",
        description: "Specialized prompting for code, math, creative writing, and domain expertise.",
        slug: "domain-specific-prompting"
      }
    ]
  },
  { 
    slug: "fine-tuning-adaptation", 
    label: "Fine-tuning & Adaptation",
    topics: ["Supervised Fine-tuning", "RLHF", "Parameter-Efficient Methods", "LoRA & Adapters", "Instruction Tuning", "Domain Adaptation", "Multi-task Learning", "Continual Learning", "Model Merging"],
    chapters: [
      {
        title: "Supervised Fine-tuning",
        description: "Full parameter fine-tuning, dataset preparation, and training strategies for task-specific adaptation.",
        slug: "supervised-fine-tuning"
      },
      {
        title: "Reinforcement Learning from Human Feedback",
        description: "RLHF pipeline, reward modeling, PPO training, and aligning models with human preferences.",
        slug: "reinforcement-learning-human-feedback"
      },
      {
        title: "Parameter-Efficient Fine-tuning",
        description: "LoRA, AdaLoRA, QLoRA, and efficient adaptation methods for large models.",
        slug: "parameter-efficient-fine-tuning"
      },
      {
        title: "Instruction Tuning",
        description: "Creating instruction datasets, multi-task instruction following, and instruction-tuned models.",
        slug: "instruction-tuning"
      },
      {
        title: "Domain Adaptation Strategies",
        description: "Adapting general models to specific domains, continued pre-training, and domain expertise.",
        slug: "domain-adaptation-strategies"
      },
      {
        title: "Advanced Adapter Methods",
        description: "Prefix tuning, P-tuning, and modern parameter-efficient adaptation techniques.",
        slug: "advanced-adapter-methods"
      },
      {
        title: "Model Merging & Composition",
        description: "Merging fine-tuned models, task arithmetic, and model composition strategies.",
        slug: "model-merging-composition"
      },
      {
        title: "Continual Learning for LLMs",
        description: "Learning new tasks without forgetting, catastrophic forgetting prevention, and lifelong learning.",
        slug: "continual-learning-llms"
      }
    ]
  },
  { 
    slug: "generative-applications", 
    label: "Generative Applications",
    topics: ["RAG Systems", "Multimodal Generation", "Code Generation", "Creative AI", "Conversational AI", "Content Generation", "AI Agents", "Workflow Automation", "Production Systems"],
    chapters: [
      {
        title: "Retrieval-Augmented Generation",
        description: "RAG architecture, vector databases, retrieval strategies, and building knowledge-grounded systems.",
        slug: "retrieval-augmented-generation"
      },
      {
        title: "Multimodal AI Systems",
        description: "Vision-language models, DALL-E, GPT-4V, and cross-modal generation and understanding.",
        slug: "multimodal-ai-systems"
      },
      {
        title: "Code Generation & Programming",
        description: "GitHub Copilot, CodeT5, and building AI-powered development tools and code assistants.",
        slug: "code-generation-programming"
      },
      {
        title: "Creative AI Applications",
        description: "Text generation, storytelling, poetry, and creative content generation with LLMs.",
        slug: "creative-ai-applications"
      },
      {
        title: "Conversational AI & Chatbots",
        description: "Building intelligent chatbots, dialogue systems, and conversational interfaces.",
        slug: "conversational-ai-chatbots"
      },
      {
        title: "AI Agents & Autonomous Systems",
        description: "LangChain, AutoGPT, and building autonomous AI agents that can plan and execute tasks.",
        slug: "ai-agents-autonomous-systems"
      },
      {
        title: "Content Generation Pipelines",
        description: "Automated content creation, marketing copy, and scalable content generation systems.",
        slug: "content-generation-pipelines"
      },
      {
        title: "Production LLM Systems",
        description: "Deploying LLMs at scale, API design, caching strategies, and production best practices.",
        slug: "production-llm-systems"
      }
    ]
  }
] as const;

export default function GenerativeAILLMsClient() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category") ?? "large-language-models"; // Default to large-language-models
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
          Learn / Generative AI & LLMs
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Generative AI & Large Language Models
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          Dive deep into Large Language Models, prompt engineering, fine-tuning, and building 
          generative AI applications for the modern AI landscape. Master the technologies powering 2026 AI systems.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 pb-4">
        <div className="flex flex-1 flex-wrap items-center justify-center gap-2">
          {CATEGORIES.map(({ slug, label }) => {
            const href = `/learn/generative-ai-llms?category=${slug}`;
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
            GenAI Categories
          </p>
          <nav className="space-y-2 overflow-y-auto flex-1">
            {CATEGORIES.map((category) => (
              <div key={category.slug} className="space-y-1">
                <Link
                  href={`/learn/generative-ai-llms?category=${category.slug}`}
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
                          href={`/learn/generative-ai-llms?category=${category.slug}&topic=${encodeURIComponent(topic)}`}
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
                href={`/learn/generative-ai-llms/${currentCategory.slug}?topic=${encodeURIComponent(chapter.title)}`}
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
