"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

const CATEGORIES = [
  { 
    slug: "mlops-production", 
    label: "MLOps & Production",
    topics: ["CI/CD Pipelines", "Model Versioning", "Container Orchestration", "Cloud Deployment", "Model Registry", "Automated Testing", "Infrastructure as Code", "Monitoring Setup", "Production Pipelines"],
    chapters: [
      {
        title: "Production MLOps Fundamentals",
        description: "End-to-end MLOps workflows, CI/CD for ML, and building production-ready machine learning systems.",
        slug: "production-mlops-fundamentals"
      },
      {
        title: "Advanced Model Deployment", 
        description: "Blue-green deployments, canary releases, A/B testing, and safe model rollout strategies.",
        slug: "advanced-model-deployment"
      },
      {
        title: "Container Orchestration for ML",
        description: "Docker, Kubernetes, Helm charts, and orchestrating ML workloads at scale.",
        slug: "container-orchestration-ml"
      },
      {
        title: "Cloud-Native ML Platforms",
        description: "AWS SageMaker, GCP Vertex AI, Azure ML, and building cloud-native ML solutions.",
        slug: "cloud-native-ml-platforms"
      },
      {
        title: "Model Registry & Governance",
        description: "MLflow, DVC, model lineage, and enterprise-grade model management.",
        slug: "model-registry-governance"
      },
      {
        title: "Automated ML Testing",
        description: "Unit tests for ML, integration testing, data validation, and model testing frameworks.",
        slug: "automated-ml-testing"
      },
      {
        title: "Infrastructure as Code for ML",
        description: "Terraform, CloudFormation, and managing ML infrastructure with code.",
        slug: "infrastructure-as-code-ml"
      },
      {
        title: "Production Monitoring & Alerting",
        description: "Prometheus, Grafana, and comprehensive monitoring for ML systems in production.",
        slug: "production-monitoring-alerting"
      }
    ]
  },
  { 
    slug: "software-engineering-ai", 
    label: "Software Engineering for AI",
    topics: ["Clean Code", "Design Patterns", "Testing Strategies", "Code Quality", "Architecture Patterns", "API Design", "Performance Optimization", "Security", "Documentation"],
    chapters: [
      {
        title: "Clean Code for AI Systems",
        description: "Writing maintainable, readable code for ML applications and following software engineering best practices.",
        slug: "clean-code-ai-systems"
      },
      {
        title: "Design Patterns in AI",
        description: "Common design patterns for ML applications, microservices, and scalable AI architectures.",
        slug: "design-patterns-ai"
      },
      {
        title: "Testing Strategies for ML",
        description: "Unit testing, integration testing, property-based testing, and testing ML models effectively.",
        slug: "testing-strategies-ml"
      },
      {
        title: "Code Quality & Reviews",
        description: "Code reviews, static analysis, linting, and maintaining high code quality in AI projects.",
        slug: "code-quality-reviews"
      },
      {
        title: "AI System Architecture",
        description: "Microservices, event-driven architecture, and designing scalable AI system architectures.",
        slug: "ai-system-architecture"
      },
      {
        title: "API Design for ML Services",
        description: "RESTful APIs, GraphQL, gRPC, and designing robust interfaces for ML applications.",
        slug: "api-design-ml-services"
      },
      {
        title: "Performance Optimization",
        description: "Profiling, optimization techniques, and improving performance of AI applications.",
        slug: "performance-optimization"
      },
      {
        title: "Security in AI Systems",
        description: "Secure coding practices, authentication, authorization, and protecting AI systems.",
        slug: "security-ai-systems"
      }
    ]
  },
  { 
    slug: "dsa-for-ai", 
    label: "DSA for AI",
    topics: ["Algorithm Complexity", "Data Structures", "Graph Algorithms", "Dynamic Programming", "Optimization Algorithms", "Parallel Algorithms", "Memory Management", "Cache Optimization", "Distributed Algorithms"],
    chapters: [
      {
        title: "Algorithm Analysis for AI",
        description: "Time and space complexity analysis, Big O notation, and algorithm optimization for ML workloads.",
        slug: "algorithm-analysis-ai"
      },
      {
        title: "Data Structures in ML",
        description: "Arrays, trees, graphs, hash tables, and choosing the right data structures for AI applications.",
        slug: "data-structures-ml"
      },
      {
        title: "Graph Algorithms for AI",
        description: "Graph traversal, shortest paths, network analysis, and graph algorithms in AI contexts.",
        slug: "graph-algorithms-ai"
      },
      {
        title: "Dynamic Programming in ML",
        description: "DP techniques, memoization, and optimization problems commonly found in ML algorithms.",
        slug: "dynamic-programming-ml"
      },
      {
        title: "Optimization Algorithms",
        description: "Gradient descent variants, evolutionary algorithms, and optimization techniques for AI.",
        slug: "optimization-algorithms"
      },
      {
        title: "Parallel & Distributed Algorithms",
        description: "Parallel processing, MapReduce, and distributed algorithms for large-scale AI systems.",
        slug: "parallel-distributed-algorithms"
      },
      {
        title: "Memory Management for AI",
        description: "Memory optimization, garbage collection, and efficient memory usage in AI applications.",
        slug: "memory-management-ai"
      },
      {
        title: "Cache Optimization Strategies",
        description: "CPU cache optimization, memory hierarchy, and cache-friendly algorithms for AI workloads.",
        slug: "cache-optimization-strategies"
      }
    ]
  },
  { 
    slug: "production-systems", 
    label: "Production Systems",
    topics: ["Scalability", "Reliability", "Load Balancing", "Database Design", "Caching", "Message Queues", "Distributed Systems", "Fault Tolerance", "Performance Tuning"],
    chapters: [
      {
        title: "Scalable AI System Design",
        description: "Horizontal scaling, load balancing, and designing AI systems that scale to millions of users.",
        slug: "scalable-ai-system-design"
      },
      {
        title: "Reliability & Fault Tolerance",
        description: "Circuit breakers, retry mechanisms, and building resilient AI systems that handle failures gracefully.",
        slug: "reliability-fault-tolerance"
      },
      {
        title: "Load Balancing for AI Services",
        description: "Load balancing strategies, health checks, and distributing AI workloads across multiple instances.",
        slug: "load-balancing-ai-services"
      },
      {
        title: "Database Design for AI",
        description: "SQL vs NoSQL, database optimization, and designing databases for AI application requirements.",
        slug: "database-design-ai"
      },
      {
        title: "Caching Strategies",
        description: "Redis, Memcached, CDNs, and implementing effective caching for AI applications.",
        slug: "caching-strategies"
      },
      {
        title: "Message Queues & Event Streaming",
        description: "Kafka, RabbitMQ, and building event-driven AI systems with message queues.",
        slug: "message-queues-event-streaming"
      },
      {
        title: "Distributed AI Systems",
        description: "Microservices, service mesh, and building distributed AI systems at enterprise scale.",
        slug: "distributed-ai-systems"
      },
      {
        title: "Performance Tuning & Optimization",
        description: "Profiling, bottleneck identification, and optimizing AI systems for peak performance.",
        slug: "performance-tuning-optimization"
      }
    ]
  }
] as const;

export default function AiEngineeringProductionClient() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category") ?? "mlops-production"; // Default to mlops-production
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
          Learn / AI Engineering & Production
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          AI Engineering & Production
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          Comprehensive guide to production AI systems: MLOps, deployment, software engineering best practices, 
          data structures & algorithms, and scaling AI applications for enterprise environments.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 pb-4">
        <div className="flex flex-1 flex-wrap items-center justify-center gap-2">
          {CATEGORIES.map(({ slug, label }) => {
            const href = `/learn/ai-engineering-production?category=${slug}`;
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
            Production Categories
          </p>
          <nav className="space-y-2 overflow-y-auto flex-1">
            {CATEGORIES.map((category) => (
              <div key={category.slug} className="space-y-1">
                <Link
                  href={`/learn/ai-engineering-production?category=${category.slug}`}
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
                          href={`/learn/ai-engineering-production?category=${category.slug}&topic=${encodeURIComponent(topic)}`}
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
                href={`/learn/ai-engineering-production/${currentCategory.slug}?topic=${encodeURIComponent(chapter.title)}`}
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
