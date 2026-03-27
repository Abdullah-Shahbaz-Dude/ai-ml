"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

const CATEGORIES = [
  { 
    slug: "mlops-workflows", 
    label: "MLOps & Workflows",
    topics: ["CI/CD for ML", "Model Versioning", "Experiment Tracking", "Model Registry", "Pipeline Orchestration", "Infrastructure as Code", "Automated Testing", "Workflow Management", "Version Control"],
    chapters: [
      {
        title: "MLOps Fundamentals",
        description: "CI/CD for machine learning, version control for models, and building reproducible ML workflows.",
        slug: "mlops-fundamentals"
      },
      {
        title: "ML Pipeline Orchestration",
        description: "Kubeflow, Airflow, and building automated ML pipelines for training and inference.",
        slug: "ml-pipeline-orchestration"
      },
      {
        title: "Experiment Tracking & Management",
        description: "MLflow, Weights & Biases, and systematic experiment management for ML projects.",
        slug: "experiment-tracking-management"
      },
      {
        title: "Automated ML Testing",
        description: "Unit testing for ML, data validation, model testing, and continuous integration practices.",
        slug: "automated-ml-testing"
      },
      {
        title: "Infrastructure as Code for ML",
        description: "Terraform, CloudFormation, and managing ML infrastructure with version control.",
        slug: "infrastructure-as-code-ml"
      },
      {
        title: "ML Workflow Orchestration",
        description: "Advanced workflow management, dependency handling, and complex ML pipeline design.",
        slug: "ml-workflow-orchestration"
      },
      {
        title: "Model Serving Architecture",
        description: "REST APIs, gRPC, and building scalable model serving infrastructure.",
        slug: "model-serving-architecture"
      }
    ]
  },
  { 
    slug: "deployment-scaling", 
    label: "Deployment & Scaling",
    topics: ["Model Serving", "API Design", "Load Balancing", "Auto-scaling", "Edge Deployment", "Batch Processing", "Real-time Inference", "Caching Strategies", "Performance Optimization"],
    chapters: [
      {
        title: "Model Deployment Strategies",
        description: "Blue-green deployments, canary releases, and safe model deployment practices.",
        slug: "model-deployment-strategies"
      },
      {
        title: "API Design for ML Services",
        description: "RESTful APIs, GraphQL, and designing robust interfaces for ML applications.",
        slug: "api-design-ml-services"
      },
      {
        title: "Scalable Inference Systems",
        description: "Load balancing, auto-scaling, and handling high-throughput inference workloads.",
        slug: "scalable-inference-systems"
      },
      {
        title: "Edge AI Deployment",
        description: "Mobile deployment, IoT devices, and optimizing models for edge computing.",
        slug: "edge-ai-deployment"
      },
      {
        title: "Batch vs Real-time Processing",
        description: "Choosing the right processing paradigm and implementing both batch and streaming inference.",
        slug: "batch-realtime-processing"
      },
      {
        title: "Caching & Performance Optimization",
        description: "Redis, CDNs, and optimizing ML service performance and latency.",
        slug: "caching-performance-optimization"
      },
      {
        title: "Multi-Model Serving",
        description: "Serving multiple models, model ensembles, and managing complex ML systems.",
        slug: "multi-model-serving"
      },
      {
        title: "Global Model Distribution",
        description: "CDNs for models, geographic distribution, and serving models worldwide.",
        slug: "global-model-distribution"
      }
    ]
  },
  { 
    slug: "monitoring-observability", 
    label: "Monitoring & Observability",
    topics: ["Model Monitoring", "Data Drift Detection", "Performance Tracking", "Alerting Systems", "Logging", "Metrics Collection", "A/B Testing", "Model Debugging", "Incident Response"],
    chapters: [
      {
        title: "ML Model Monitoring",
        description: "Tracking model performance, detecting degradation, and maintaining model health in production.",
        slug: "ml-model-monitoring"
      },
      {
        title: "Data Drift Detection",
        description: "Statistical tests, distribution monitoring, and detecting when input data changes.",
        slug: "data-drift-detection"
      },
      {
        title: "Performance Metrics & KPIs",
        description: "Business metrics, technical metrics, and comprehensive ML system performance tracking.",
        slug: "performance-metrics-kpis"
      },
      {
        title: "Alerting & Incident Response",
        description: "Setting up alerts, on-call procedures, and responding to ML system incidents.",
        slug: "alerting-incident-response"
      },
      {
        title: "Logging & Observability",
        description: "Structured logging, distributed tracing, and observability for ML systems.",
        slug: "logging-observability"
      },
      {
        title: "A/B Testing for ML",
        description: "Experimental design, statistical significance, and testing ML models in production.",
        slug: "ab-testing-ml"
      },
      {
        title: "Model Debugging & Diagnostics",
        description: "Debugging production models, root cause analysis, and diagnostic tools.",
        slug: "model-debugging-diagnostics"
      },
      {
        title: "Compliance & Governance",
        description: "Model governance, regulatory compliance, and audit trails for ML systems.",
        slug: "compliance-governance"
      }
    ]
  },
  { 
    slug: "ai-systems-architecture", 
    label: "AI Systems Architecture",
    topics: ["System Design", "Microservices", "Event-Driven Architecture", "Data Architecture", "Security", "Cost Optimization", "Reliability", "Scalability Patterns", "Cloud Architecture"],
    chapters: [
      {
        title: "AI System Design Principles",
        description: "Designing robust, scalable AI systems and understanding system architecture patterns.",
        slug: "ai-system-design-principles"
      },
      {
        title: "Microservices for AI",
        description: "Breaking down AI systems into microservices and managing service communication.",
        slug: "microservices-ai"
      },
      {
        title: "Event-Driven AI Architecture",
        description: "Event streaming, message queues, and building reactive AI systems.",
        slug: "event-driven-ai-architecture"
      },
      {
        title: "Data Architecture for AI",
        description: "Data lakes, warehouses, and designing data infrastructure for AI applications.",
        slug: "data-architecture-ai"
      },
      {
        title: "AI Security & Privacy",
        description: "Securing AI systems, privacy-preserving ML, and handling sensitive data.",
        slug: "ai-security-privacy"
      },
      {
        title: "Cost Optimization Strategies",
        description: "Managing compute costs, resource optimization, and cost-effective AI deployment.",
        slug: "cost-optimization-strategies"
      },
      {
        title: "Reliability & Fault Tolerance",
        description: "Building resilient AI systems, handling failures, and ensuring high availability.",
        slug: "reliability-fault-tolerance"
      },
      {
        title: "Cloud-Native AI Architecture",
        description: "AWS, GCP, Azure patterns and building cloud-native AI applications.",
        slug: "cloud-native-ai-architecture"
      }
    ]
  },
  { 
    slug: "production-systems", 
    label: "Production Systems",
    topics: ["Containerization", "Kubernetes", "Cloud Platforms", "Model Serving", "Auto-scaling", "Load Balancing", "Monitoring", "Security", "Performance"],
    chapters: [
      {
        title: "Containerization for ML",
        description: "Docker, Kubernetes, and containerizing ML applications for scalable deployment.",
        slug: "containerization-ml"
      },
      {
        title: "Cloud ML Platforms",
        description: "AWS SageMaker, GCP Vertex AI, Azure ML, and building cloud-native ML solutions.",
        slug: "cloud-ml-platforms"
      },
      {
        title: "Model Serving & APIs",
        description: "FastAPI, Flask, gRPC, and building production ML APIs with proper error handling.",
        slug: "model-serving-apis"
      },
      {
        title: "Advanced Deployment Strategies",
        description: "Blue-green deployments, canary releases, A/B testing, and safe model rollout strategies.",
        slug: "advanced-deployment-strategies"
      },
      {
        title: "Container Orchestration for ML",
        description: "Kubernetes operators, Helm charts, and orchestrating ML workloads at enterprise scale.",
        slug: "container-orchestration-ml"
      },
      {
        title: "Production Monitoring & Alerting",
        description: "Prometheus, Grafana, and comprehensive monitoring for production ML systems.",
        slug: "production-monitoring-alerting"
      },
      {
        title: "High-Availability ML Systems",
        description: "Redundancy, failover strategies, and building fault-tolerant ML infrastructure.",
        slug: "high-availability-ml-systems"
      },
      {
        title: "Enterprise ML Security",
        description: "Authentication, authorization, encryption, and securing ML systems in enterprise environments.",
        slug: "enterprise-ml-security"
      }
    ]
  }
] as const;

export default function AiEngineeringClient() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category") ?? "mlops-workflows"; // Default to mlops-workflows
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
          Learn / AI Engineering
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          AI Engineering
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          Complete AI Engineering: from MLOps workflows to production systems. Master deployment, scaling, 
          monitoring, and architecture patterns for building enterprise-grade AI applications in 2026.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 pb-4">
        <div className="flex flex-1 flex-wrap items-center justify-center gap-2">
          {CATEGORIES.map(({ slug, label }) => {
            const href = `/learn/ai-engineering?category=${slug}`;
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
            AI Eng Categories
          </p>
          <nav className="space-y-2 overflow-y-auto flex-1">
            {CATEGORIES.map((category) => (
              <div key={category.slug} className="space-y-1">
                <Link
                  href={`/learn/ai-engineering?category=${category.slug}`}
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
                          href={`/learn/ai-engineering?category=${category.slug}&topic=${encodeURIComponent(topic)}`}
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
                href={`/learn/ai-engineering/${currentCategory.slug}?topic=${encodeURIComponent(chapter.title)}`}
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
