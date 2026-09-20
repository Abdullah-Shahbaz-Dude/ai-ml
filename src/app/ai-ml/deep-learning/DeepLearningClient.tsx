"use client";

import { useSearchParams } from "next/navigation";
import CourseIndexClient, {
  type CourseIndexModule,
} from "../components/CourseIndexClient";
import AcademyLecturesView from "@/app/academy/components/AcademyLecturesView";
import CourseSyllabusView from "../components/CourseSyllabusView";
import CourseExtrasView from "../components/CourseExtrasView";
import type {
  CourseExtraKind,
  CourseExtrasFile,
} from "@/lib/content/courseExtrasTypes";
import { isCourseExtraKind } from "@/lib/content/courseExtrasTypes";
import { syllabusTrackFromModules } from "@/lib/content/syllabusFromModules";
import type { AcademyIndexView } from "@/lib/content/academyExercises";
import type { LearnTopicMeta } from "@/lib/content/ai-ml";
import type { LearnVideosFile } from "@/lib/content/learnVideos";

const CATEGORIES = [
  {
    slug: "neural-networks",
    label: "Neural Networks",
    topics: [
      "Perceptrons",
      "Multilayer Networks",
      "Activation Functions",
      "Universal Approximation",
      "Backpropagation",
      "Gradient Descent",
      "Weight Initialization",
      "Regularization",
      "Batch Normalization",
    ],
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
          "SGD, Adam, AdamW, and advanced optimizers for deep learning in 2026.",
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
    topics: [
      "Transformers",
      "Vision Transformers",
      "CNNs",
      "RNNs",
      "Graph Networks",
      "Diffusion Models",
      "State Space Models",
      "Mixture of Experts",
      "Neural Architecture Search",
    ],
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
    topics: [
      "Distributed Training",
      "Mixed Precision",
      "Gradient Accumulation",
      "Learning Rate Scheduling",
      "Loss Functions",
      "Curriculum Learning",
      "Transfer Learning",
      "Fine-tuning",
      "PEFT Methods",
    ],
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
    topics: [
      "Large Language Models",
      "Multimodal Models",
      "Diffusion Models",
      "GANs",
      "VAEs",
      "Autoregressive Models",
      "Flow Models",
      "Energy-Based Models",
      "Neural Rendering",
    ],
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
      {
        title: "Flow-Based Models",
        description:
          "Normalizing flows, invertible neural networks, and exact likelihood models.",
        slug: "flow-based-models",
      },
      {
        title: "Neural Rendering & 3D",
        description:
          "NeRFs, 3D Gaussian splatting, and neural approaches to 3D generation.",
        slug: "neural-rendering-3d",
      },
    ],
  },
] as const;

export default function DeepLearningClient({
  topics,
  view = "theory",
  videos = null,
  extras = null,
}: {
  topics: LearnTopicMeta[];
  view?: AcademyIndexView;
  videos?: LearnVideosFile | null;
  extras?: CourseExtrasFile | null;
}) {
  const searchParams = useSearchParams();

  const grouped = topics.reduce<Record<string, LearnTopicMeta[]>>((acc, t) => {
    const cat = t.frontmatter.category ?? "general";
    (acc[cat] ??= []).push(t);
    return acc;
  }, {});

  const categoryOrder = [
    "neural-networks",
    "modern-architectures",
    "training-optimization",
    "generative-ai",
    "general",
  ];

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

  const topicModules: CourseIndexModule[] = moduleKeys.map(
    (key, moduleIndex) => {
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
        title: key
          .split("-")
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" "),
        open: key === categoryParam,
        lessons: sortedItems.map((t, lessonIndex) => ({
          label: `LESSON ${moduleIndex + 1}.${t.frontmatter.order ?? lessonIndex + 1}`,
          title: t.frontmatter.title || t.slug,
          href: `/learn/deep-learning/${key}/${t.slug}`,
        })),
      };
    },
  );

  const chapterModules: CourseIndexModule[] = CATEGORIES.map((cat, i) => ({
    numberLabel: String(i + 1).padStart(2, "0"),
    title: cat.label,
    lessons: cat.chapters.map((ch, j) => ({
      label: `LESSON ${j + 1}`,
      title: ch.title,
      href: `/learn/deep-learning/${cat.slug}/${ch.slug}`,
    })),
  }));

  const lectureModules =
    topicModules.length > 0 ? topicModules : chapterModules;
  const showLecturesGallery =
    view === "lectures" && videos != null && lectureModules.length > 0;
  const modules = view === "lectures" ? lectureModules : topicModules;
  const showSyllabus = view === "syllabus";
  const showExtras = isCourseExtraKind(view);
  const extrasKind: CourseExtraKind | null = showExtras
    ? (view as CourseExtraKind)
    : null;
  const extrasCopy: Record<
    CourseExtraKind,
    { title: string; description: string }
  > = {
    labs: {
      title: "Labs",
      description:
        "Hands-on practicals that reinforce the course material. Open a lab when it’s ready.",
    },
    quizzes: {
      title: "Quizzes",
      description:
        "Short checks to lock in what you’ve learned. New quizzes appear here as they’re published.",
    },
    resources: {
      title: "Resources",
      description:
        "Cheatsheets, links, and extra files that support this course.",
    },
  };
  const syllabusCopy = {
    title: "Syllabus",
    description:
      "Course roadmap through deep learning. Click a lesson to open it.",
  };

  const baseHref = "/learn/deep-learning";
  const lecturesCopy = {
    title: "Lectures",
    description:
      "Watch unit-by-unit video lessons. Attach YouTube IDs in the videos JSON anytime.",
  };

  return (
    <CourseIndexClient
      sidebarKicker="Deep Learning"
      sidebarTitle="Module Index"
      progressPct={35}
      sidebarNav={[
        {
          label: "Syllabus",
          icon: "list_alt",
          href: `${baseHref}?view=syllabus`,
          active: view === "syllabus",
        },
        {
          label: "Theory",
          icon: "menu_book",
          href: baseHref,
          active: view === "theory",
        },
        {
          label: "Lectures",
          icon: "video_library",
          href: `${baseHref}?view=lectures`,
          active: view === "lectures",
        },
        {
          label: "Labs",
          icon: "terminal",
          href: `${baseHref}?view=labs`,
          active: view === "labs",
        },
        {
          label: "Quizzes",
          icon: "quiz",
          href: `${baseHref}?view=quizzes`,
          active: view === "quizzes",
        },
        {
          label: "Resources",
          icon: "folder_open",
          href: `${baseHref}?view=resources`,
          active: view === "resources",
        },
      ]}
      courseMetaKickerLeft={
        showLecturesGallery || showSyllabus || showExtras
          ? ""
          : "Advanced Track"
      }
      courseMetaKickerRight={
        showLecturesGallery || showSyllabus || showExtras
          ? ""
          : "24 Lessons • 8 Labs"
      }
      courseTitle={
        showSyllabus || showLecturesGallery || showExtras ? "" : "Deep Learning"
      }
      courseDescription={
        showSyllabus || showLecturesGallery || showExtras
          ? ""
          : "Neural networks as compositions of linear maps plus nonlinearities — and the training dynamics that make them work. Master modern architectures, training techniques, and generative AI for 2026 systems."
      }
      modules={showLecturesGallery || showSyllabus || showExtras ? [] : modules}
      sidebarFullHeight
      fullBleed
      sidebarBackHref="/learn"
      mainMaxWidthClassName={
        showLecturesGallery || showSyllabus || showExtras
          ? "max-w-4xl"
          : undefined
      }
      mainOverride={
        showExtras && extrasKind ? (
          <CourseExtrasView
            kind={extrasKind}
            title={extrasCopy[extrasKind].title}
            description={extrasCopy[extrasKind].description}
            items={extras?.items ?? []}
            courseLabel="Deep Learning"
          />
        ) : showSyllabus ? (
          <CourseSyllabusView
            title={syllabusCopy.title}
            description={syllabusCopy.description}
            tracks={[
              syllabusTrackFromModules(lectureModules, {
                title: syllabusCopy.title,
                description: syllabusCopy.description,
                phaseTitle: "Deep Learning",
              }),
            ]}
            activeTrackId="main"
          />
        ) : showLecturesGallery && videos ? (
          <AcademyLecturesView
            modules={lectureModules}
            videos={videos}
            courseTitle={lecturesCopy.title}
            courseDescription={lecturesCopy.description}
          />
        ) : undefined
      }
    />
  );
}
