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
    slug: "fundamentals",
    label: "ML Fundamentals",
    topics: [
      "Core Concepts",
      "Supervised Learning",
      "Unsupervised Learning",
      "Model Selection",
      "Bias-Variance",
      "Cross Validation",
      "Feature Selection",
      "Data Splits",
      "Performance Metrics",
    ],
    chapters: [
      {
        title: "Machine Learning Foundations",
        description:
          "Core concepts, data, features, models, and what 'learning' means in the context of AI systems.",
        slug: "ml-foundations",
      },
      {
        title: "Supervised Learning Mastery",
        description:
          "Classification and regression techniques, from linear models to ensemble methods.",
        slug: "supervised-learning-mastery",
      },
      {
        title: "Unsupervised Learning",
        description:
          "Clustering, dimensionality reduction, and discovering hidden patterns in data.",
        slug: "unsupervised-learning",
      },
      {
        title: "Model Selection & Validation",
        description:
          "Cross-validation, hyperparameter tuning, and choosing the right algorithm for your problem.",
        slug: "model-selection-validation",
      },
      {
        title: "Bias-Variance Trade-off",
        description:
          "Understanding overfitting, underfitting, and the fundamental trade-offs in machine learning.",
        slug: "bias-variance-tradeoff",
      },
      {
        title: "Performance Evaluation",
        description:
          "Metrics, confusion matrices, ROC curves, and comprehensive model assessment techniques.",
        slug: "performance-evaluation",
      },
      {
        title: "Feature Engineering for ML",
        description:
          "Feature selection, creation, and preprocessing techniques for better model performance.",
        slug: "feature-engineering-ml",
      },
    ],
  },
  {
    slug: "algorithms",
    label: "Classic Algorithms",
    topics: [
      "Linear Models",
      "Tree-Based Models",
      "Ensemble Methods",
      "SVM",
      "Naive Bayes",
      "k-NN",
      "Clustering",
      "Neural Networks",
      "Optimization",
    ],
    chapters: [
      {
        title: "Linear Models Deep Dive",
        description:
          "Linear regression, logistic regression, regularization (Ridge, Lasso, Elastic Net).",
        slug: "linear-models-deep-dive",
      },
      {
        title: "Tree-Based Algorithms",
        description:
          "Decision trees, Random Forest, and understanding tree-based model interpretability.",
        slug: "tree-based-algorithms",
      },
      {
        title: "Ensemble Methods",
        description:
          "Bagging, boosting, XGBoost, LightGBM, and advanced ensemble techniques.",
        slug: "ensemble-methods",
      },
      {
        title: "Support Vector Machines",
        description:
          "SVM theory, kernel tricks, and practical applications for classification and regression.",
        slug: "support-vector-machines",
      },
      {
        title: "Probabilistic Models",
        description:
          "Naive Bayes, Gaussian Mixture Models, and probabilistic approaches to ML.",
        slug: "probabilistic-models",
      },
      {
        title: "Instance-Based Learning",
        description:
          "k-Nearest Neighbors, distance metrics, and lazy learning approaches.",
        slug: "instance-based-learning",
      },
      {
        title: "Clustering Algorithms",
        description:
          "K-means, hierarchical clustering, DBSCAN, and modern clustering techniques.",
        slug: "clustering-algorithms",
      },
      {
        title: "Optimization for ML",
        description:
          "Gradient descent, Adam, advanced optimizers, and convergence analysis.",
        slug: "optimization-ml",
      },
    ],
  },
  {
    slug: "advanced-ml",
    label: "Advanced ML",
    topics: [
      "AutoML",
      "Meta-Learning",
      "Transfer Learning",
      "Multi-Task Learning",
      "Online Learning",
      "Reinforcement Learning",
      "Bayesian ML",
      "Causal Inference",
      "Federated Learning",
    ],
    chapters: [
      {
        title: "Automated Machine Learning",
        description:
          "AutoML frameworks, neural architecture search, and automated feature engineering.",
        slug: "automated-machine-learning",
      },
      {
        title: "Transfer Learning",
        description:
          "Domain adaptation, fine-tuning, and leveraging pre-trained models across tasks.",
        slug: "transfer-learning",
      },
      {
        title: "Meta-Learning",
        description:
          "Learning to learn, few-shot learning, and model-agnostic meta-learning (MAML).",
        slug: "meta-learning",
      },
      {
        title: "Multi-Task Learning",
        description:
          "Shared representations, task relationships, and joint optimization strategies.",
        slug: "multi-task-learning",
      },
      {
        title: "Online Learning",
        description:
          "Streaming algorithms, concept drift, and adaptive learning systems.",
        slug: "online-learning",
      },
      {
        title: "Bayesian Machine Learning",
        description:
          "Bayesian inference, uncertainty quantification, and probabilistic programming.",
        slug: "bayesian-machine-learning",
      },
      {
        title: "Causal Inference",
        description:
          "Causal discovery, do-calculus, and causal machine learning approaches.",
        slug: "causal-inference",
      },
      {
        title: "Federated Learning",
        description:
          "Distributed learning, privacy-preserving ML, and decentralized training.",
        slug: "federated-learning",
      },
    ],
  },
  {
    slug: "production-ml",
    label: "Production ML",
    topics: [
      "MLOps",
      "Model Deployment",
      "Monitoring",
      "A/B Testing",
      "Model Versioning",
      "Scalability",
      "Edge ML",
      "Real-time ML",
      "ML Security",
    ],
    chapters: [
      {
        title: "MLOps Fundamentals",
        description:
          "CI/CD for ML, model versioning, and production pipeline design.",
        slug: "mlops-fundamentals",
      },
      {
        title: "Model Deployment Strategies",
        description:
          "REST APIs, batch processing, real-time inference, and deployment patterns.",
        slug: "model-deployment-strategies",
      },
      {
        title: "ML Model Monitoring",
        description:
          "Data drift detection, model performance tracking, and alerting systems.",
        slug: "ml-model-monitoring",
      },
      {
        title: "A/B Testing for ML",
        description:
          "Experimental design, statistical significance, and ML-specific testing approaches.",
        slug: "ab-testing-ml",
      },
      {
        title: "Scalable ML Systems",
        description:
          "Distributed training, model serving at scale, and infrastructure considerations.",
        slug: "scalable-ml-systems",
      },
      {
        title: "Edge Machine Learning",
        description:
          "Model compression, quantization, and deploying ML on mobile and IoT devices.",
        slug: "edge-machine-learning",
      },
      {
        title: "Real-time ML Inference",
        description:
          "Low-latency serving, streaming ML, and real-time prediction systems.",
        slug: "realtime-ml-inference",
      },
      {
        title: "ML Security & Privacy",
        description:
          "Adversarial attacks, differential privacy, and secure ML practices.",
        slug: "ml-security-privacy",
      },
    ],
  },
] as const;

export default function MachineLearningClient({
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
    "fundamentals",
    "algorithms",
    "advanced-ml",
    "production-ml",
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
          href: `/learn/machine-learning/${key}/${t.slug}`,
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
      href: `/learn/machine-learning/${cat.slug}/${ch.slug}`,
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
      "Course roadmap through classical machine learning. Click a lesson to open it.",
  };

  const baseHref = "/learn/machine-learning";
  const lecturesCopy = {
    title: "Lectures",
    description:
      "Watch unit-by-unit video lessons. Attach YouTube IDs in the videos JSON anytime.",
  };

  return (
    <CourseIndexClient
      sidebarKicker="Machine Learning"
      sidebarTitle="Module Index"
      progressPct={25}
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
        showSyllabus || showLecturesGallery || showExtras
          ? ""
          : "Machine Learning"
      }
      courseDescription={
        showSyllabus || showLecturesGallery || showExtras
          ? ""
          : "The classical foundation: how learning is defined, trained, evaluated, and regularized. Master core concepts, loss and optimization, classic algorithms, evaluation, and regularization for 2026 AI systems."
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
            courseLabel="Machine Learning"
          />
        ) : showSyllabus ? (
          <CourseSyllabusView
            title={syllabusCopy.title}
            description={syllabusCopy.description}
            tracks={[
              syllabusTrackFromModules(lectureModules, {
                title: syllabusCopy.title,
                description: syllabusCopy.description,
                phaseTitle: "Machine Learning",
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
