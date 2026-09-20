import { notFound } from "next/navigation";
import { Suspense } from "react";
import CourseCatalogClient from "../../components/CourseCatalogClient";

type Params = { slug: string };

// Define categories data - merged comprehensive AI Engineering
const CATEGORIES = [
  {
    slug: "mlops-workflows",
    title: "MLOps & Workflows",
    description:
      "CI/CD for ML, model versioning, pipeline orchestration, and production workflows.",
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
    color: "emerald",
    chapters: [
      {
        title: "MLOps Fundamentals",
        description:
          "CI/CD for machine learning, version control for models, and building reproducible ML workflows.",
        slug: "mlops-fundamentals",
      },
      {
        title: "Model Versioning & Registry",
        description:
          "MLflow, DVC, and managing model artifacts, experiments, and metadata at scale.",
        slug: "model-versioning-registry",
      },
      {
        title: "ML Pipeline Orchestration",
        description:
          "Kubeflow, Airflow, and building automated ML pipelines for training and inference.",
        slug: "ml-pipeline-orchestration",
      },
      {
        title: "Containerization for ML",
        description:
          "Docker, Kubernetes, and containerizing ML applications for scalable deployment.",
        slug: "containerization-ml",
      },
      {
        title: "Infrastructure as Code",
        description:
          "Terraform, CloudFormation, and managing ML infrastructure with code.",
        slug: "infrastructure-as-code",
      },
      {
        title: "Experiment Tracking & Management",
        description:
          "Weights & Biases, Neptune, and systematic experiment management for ML projects.",
        slug: "experiment-tracking-management",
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
    title: "Deployment & Scaling",
    description:
      "Model serving, API design, load balancing, and scaling ML applications.",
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
    color: "blue",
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
    title: "Monitoring & Observability",
    description:
      "Model monitoring, data drift detection, performance tracking, and system observability.",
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
    color: "purple",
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
    title: "AI Systems Architecture",
    description:
      "System design, microservices, data architecture, and cloud-native AI systems.",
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
    color: "orange",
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
    <Suspense
      fallback={<div className="h-12 animate-pulse rounded bg-slate-200" />}
    >
      <CourseCatalogClient
        brandLabel="ScholarAI"
        sidebarTitle="Course Catalog"
        sidebarSubtitle="AI Engineering Series"
        sidebarItems={[
          {
            label: "All Courses",
            href: "/learn/ai-engineering",
            active: false,
            icon: "school",
          },
          ...CATEGORIES.map((c) => ({
            label: c.title,
            href: `/learn/ai-engineering/${c.slug}`,
            active: c.slug === slug,
            icon: "school",
          })),
        ]}
        pageTitle="Visual Exploration"
        pageDescription="Discover our curated library of AI engineering modules. Each path is designed for clarity, depth, and scholarly excellence."
        chapters={category.chapters}
        baseHref={`/learn/ai-engineering/${slug}`}
      />
    </Suspense>
  );
}
