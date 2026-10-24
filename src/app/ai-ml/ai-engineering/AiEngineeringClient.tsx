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
    slug: "mlops-workflows",
    label: "MLOps & Workflows",
    description:
      "Automated CI/CD pipelines, Kubeflow DAG orchestration, experiment tracking, and model registries.",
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
    description:
      "Post-training quantization (FP16/INT8), blue-green canary rollouts, Triton inference, and edge runtimes.",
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
    description:
      "Data drift detection, Wasserstein distance metrics, Prometheus alerting, and distributed tracing.",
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
    description:
      "High-throughput microservices, event streaming brokers, GPU hardware sizing, and cost optimization.",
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
    ],
  },
];

type Props = {
  topics?: LearnTopicMeta[];
  view?: AcademyIndexView;
  videos?: LearnVideosFile | null;
  extras?: CourseExtrasFile | null;
};

export default function AiEngineeringClient({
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
        href: `/ai-ml/ai-engineering/${cat.slug}/${ch.slug}`,
      })),
    }));
  }, []);

  return (
    <TrackEditorialClient
      trackNum="08"
      trackBadge="TRACK 08 • PRODUCTION SYSTEMS"
      headlineLine1="ENGINEER"
      headlineLine2Main="PRODUCTION"
      headlineLine2Italic="mlops."
      headlineLine3="FROM FIRST PRINCIPLES."
      subtitle="Bridge research prototypes to reliable production scale: model quantization (FP16/INT8), containerized inference serving, GPU resource management, and drift observability."
      metrics={{
        stat1Value: 29,
        stat1Label: "Production Units",
        stat2Value: "4 Disciplines",
        stat2Label: "MLOps • Serving • Observability • Architecture",
        stat3Value: "100%",
        stat3Label: "Quantization & Drift Suites",
        stat4Label: "Completed Production Units",
      }}
      baseHref="/ai-ml/ai-engineering"
      categories={categories}
      view={view}
      videos={videos}
      extras={extras}
      workstationCallout={{
        badge: "Inference & Quantization Workbench",
        title: "Profile Low-Latency Model Serving & GPU Memory.",
        description:
          "Inspect memory footprint differences between FP32, FP16, and INT8 weights. Simulate latency bottlenecks under concurrency spikes and analyze data drift metrics.",
        primaryActionLabel: "Start MLOps Fundamentals",
        primaryActionHref: "/ai-ml/ai-engineering/mlops-workflows/mlops-fundamentals",
        secondaryActionLabel: "Explore All AI Labs",
        secondaryActionHref: "/ai-lab",
      }}
    />
  );
}
