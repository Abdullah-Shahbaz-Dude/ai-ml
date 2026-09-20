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
    slug: "mlops-workflows",
    label: "MLOps & Workflows",
    topics: [
      "CI/CD for ML",
      "Model Versioning",
      "Experiment Tracking",
      "Model Registry",
      "Pipeline Orchestration",
      "Infrastructure as Code",
      "Automated Testing",
      "Workflow Management",
      "Version Control",
    ],
    chapters: [
      {
        title: "MLOps Fundamentals",
        description:
          "CI/CD for machine learning, version control for models, and building reproducible ML workflows.",
        slug: "mlops-fundamentals",
      },
      {
        title: "ML Pipeline Orchestration",
        description:
          "Kubeflow, Airflow, and building automated ML pipelines for training and inference.",
        slug: "ml-pipeline-orchestration",
      },
      {
        title: "Experiment Tracking & Management",
        description:
          "MLflow, Weights & Biases, and systematic experiment management for ML projects.",
        slug: "experiment-tracking-management",
      },
      {
        title: "Automated ML Testing",
        description:
          "Unit testing for ML, data validation, model testing, and continuous integration practices.",
        slug: "automated-ml-testing",
      },
      {
        title: "Infrastructure as Code for ML",
        description:
          "Terraform, CloudFormation, and managing ML infrastructure with version control.",
        slug: "infrastructure-as-code-ml",
      },
      {
        title: "ML Workflow Orchestration",
        description:
          "Advanced workflow management, dependency handling, and complex ML pipeline design.",
        slug: "ml-workflow-orchestration",
      },
      {
        title: "Model Serving Architecture",
        description:
          "REST APIs, gRPC, and building scalable model serving infrastructure.",
        slug: "model-serving-architecture",
      },
    ],
  },
  {
    slug: "deployment-scaling",
    label: "Deployment & Scaling",
    topics: [
      "Model Serving",
      "API Design",
      "Load Balancing",
      "Auto-scaling",
      "Edge Deployment",
      "Batch Processing",
      "Real-time Inference",
      "Caching Strategies",
      "Performance Optimization",
    ],
    chapters: [
      {
        title: "Model Deployment Strategies",
        description:
          "Blue-green deployments, canary releases, and safe model deployment practices.",
        slug: "model-deployment-strategies",
      },
      {
        title: "API Design for ML Services",
        description:
          "RESTful APIs, GraphQL, and designing robust interfaces for ML applications.",
        slug: "api-design-ml-services",
      },
      {
        title: "Scalable Inference Systems",
        description:
          "Load balancing, auto-scaling, and handling high-throughput inference workloads.",
        slug: "scalable-inference-systems",
      },
      {
        title: "Edge AI Deployment",
        description:
          "Mobile deployment, IoT devices, and optimizing models for edge computing.",
        slug: "edge-ai-deployment",
      },
      {
        title: "Batch vs Real-time Processing",
        description:
          "Choosing the right processing paradigm and implementing both batch and streaming inference.",
        slug: "batch-realtime-processing",
      },
      {
        title: "Caching & Performance Optimization",
        description:
          "Redis, CDNs, and optimizing ML service performance and latency.",
        slug: "caching-performance-optimization",
      },
      {
        title: "Multi-Model Serving",
        description:
          "Serving multiple models, model ensembles, and managing complex ML systems.",
        slug: "multi-model-serving",
      },
      {
        title: "Global Model Distribution",
        description:
          "CDNs for models, geographic distribution, and serving models worldwide.",
        slug: "global-model-distribution",
      },
    ],
  },
  {
    slug: "monitoring-observability",
    label: "Monitoring & Observability",
    topics: [
      "Model Monitoring",
      "Data Drift Detection",
      "Performance Tracking",
      "Alerting Systems",
      "Logging",
      "Metrics Collection",
      "A/B Testing",
      "Model Debugging",
      "Incident Response",
    ],
    chapters: [
      {
        title: "ML Model Monitoring",
        description:
          "Tracking model performance, detecting degradation, and maintaining model health in production.",
        slug: "ml-model-monitoring",
      },
      {
        title: "Data Drift Detection",
        description:
          "Statistical tests, distribution monitoring, and detecting when input data changes.",
        slug: "data-drift-detection",
      },
      {
        title: "Performance Metrics & KPIs",
        description:
          "Business metrics, technical metrics, and comprehensive ML system performance tracking.",
        slug: "performance-metrics-kpis",
      },
      {
        title: "Alerting & Incident Response",
        description:
          "Setting up alerts, on-call procedures, and responding to ML system incidents.",
        slug: "alerting-incident-response",
      },
      {
        title: "Logging & Observability",
        description:
          "Structured logging, distributed tracing, and observability for ML systems.",
        slug: "logging-observability",
      },
      {
        title: "A/B Testing for ML",
        description:
          "Experimental design, statistical significance, and testing ML models in production.",
        slug: "ab-testing-ml",
      },
      {
        title: "Model Debugging & Diagnostics",
        description:
          "Debugging production models, root cause analysis, and diagnostic tools.",
        slug: "model-debugging-diagnostics",
      },
      {
        title: "Compliance & Governance",
        description:
          "Model governance, regulatory compliance, and audit trails for ML systems.",
        slug: "compliance-governance",
      },
    ],
  },
  {
    slug: "ai-systems-architecture",
    label: "AI Systems Architecture",
    topics: [
      "System Design",
      "Microservices",
      "Event-Driven Architecture",
      "Data Architecture",
      "Security",
      "Cost Optimization",
      "Reliability",
      "Scalability Patterns",
      "Cloud Architecture",
    ],
    chapters: [
      {
        title: "AI System Design Principles",
        description:
          "Designing robust, scalable AI systems and understanding system architecture patterns.",
        slug: "ai-system-design-principles",
      },
      {
        title: "Microservices for AI",
        description:
          "Breaking down AI systems into microservices and managing service communication.",
        slug: "microservices-ai",
      },
      {
        title: "Event-Driven AI Architecture",
        description:
          "Event streaming, message queues, and building reactive AI systems.",
        slug: "event-driven-ai-architecture",
      },
      {
        title: "Data Architecture for AI",
        description:
          "Data lakes, warehouses, and designing data infrastructure for AI applications.",
        slug: "data-architecture-ai",
      },
      {
        title: "AI Security & Privacy",
        description:
          "Securing AI systems, privacy-preserving ML, and handling sensitive data.",
        slug: "ai-security-privacy",
      },
      {
        title: "Cost Optimization Strategies",
        description:
          "Managing compute costs, resource optimization, and cost-effective AI deployment.",
        slug: "cost-optimization-strategies",
      },
      {
        title: "Reliability & Fault Tolerance",
        description:
          "Building resilient AI systems, handling failures, and ensuring high availability.",
        slug: "reliability-fault-tolerance",
      },
      {
        title: "Cloud-Native AI Architecture",
        description:
          "AWS, GCP, Azure patterns and building cloud-native AI applications.",
        slug: "cloud-native-ai-architecture",
      },
    ],
  },
  {
    slug: "production-systems",
    label: "Production Systems",
    topics: [
      "Containerization",
      "Kubernetes",
      "Cloud Platforms",
      "Model Serving",
      "Auto-scaling",
      "Load Balancing",
      "Monitoring",
      "Security",
      "Performance",
    ],
    chapters: [
      {
        title: "Containerization for ML",
        description:
          "Docker, Kubernetes, and containerizing ML applications for scalable deployment.",
        slug: "containerization-ml",
      },
      {
        title: "Cloud ML Platforms",
        description:
          "AWS SageMaker, GCP Vertex AI, Azure ML, and building cloud-native ML solutions.",
        slug: "cloud-ml-platforms",
      },
      {
        title: "Model Serving & APIs",
        description:
          "FastAPI, Flask, gRPC, and building production ML APIs with proper error handling.",
        slug: "model-serving-apis",
      },
      {
        title: "Advanced Deployment Strategies",
        description:
          "Blue-green deployments, canary releases, A/B testing, and safe model rollout strategies.",
        slug: "advanced-deployment-strategies",
      },
      {
        title: "Container Orchestration for ML",
        description:
          "Kubernetes operators, Helm charts, and orchestrating ML workloads at enterprise scale.",
        slug: "container-orchestration-ml",
      },
      {
        title: "Production Monitoring & Alerting",
        description:
          "Prometheus, Grafana, and comprehensive monitoring for production ML systems.",
        slug: "production-monitoring-alerting",
      },
      {
        title: "High-Availability ML Systems",
        description:
          "Redundancy, failover strategies, and building fault-tolerant ML infrastructure.",
        slug: "high-availability-ml-systems",
      },
      {
        title: "Enterprise ML Security",
        description:
          "Authentication, authorization, encryption, and securing ML systems in enterprise environments.",
        slug: "enterprise-ml-security",
      },
    ],
  },
] as const;

export default function AiEngineeringClient({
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
    "mlops-workflows",
    "deployment-scaling",
    "monitoring-observability",
    "ai-systems-architecture",
    "production-systems",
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
          href: `/ai-ml/ai-engineering/${key}/${t.slug}`,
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
      href: `/ai-ml/ai-engineering/${cat.slug}/${ch.slug}`,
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
      "Course roadmap through AI engineering. Click a lesson to open it.",
  };

  const baseHref = "/ai-ml/ai-engineering";
  const lecturesCopy = {
    title: "Lectures",
    description:
      "Watch unit-by-unit video lessons. Attach YouTube IDs in the videos JSON anytime.",
  };

  return (
    <CourseIndexClient
      sidebarKicker="AI Engineering"
      sidebarTitle="Module Index"
      progressPct={45}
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
          : "AI Engineering"
      }
      courseDescription={
        showSyllabus || showLecturesGallery || showExtras
          ? ""
          : "Complete AI Engineering: from MLOps workflows to production systems. Master deployment, scaling, monitoring, and architecture patterns for building enterprise-grade AI applications in 2026."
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
            courseLabel="AI Engineering"
          />
        ) : showSyllabus ? (
          <CourseSyllabusView
            title={syllabusCopy.title}
            description={syllabusCopy.description}
            tracks={[
              syllabusTrackFromModules(lectureModules, {
                title: syllabusCopy.title,
                description: syllabusCopy.description,
                phaseTitle: "AI Engineering",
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
