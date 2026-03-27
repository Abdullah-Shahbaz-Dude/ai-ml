"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

const CATEGORIES = [
  { 
    slug: "fundamentals", 
    label: "ML Fundamentals",
    topics: ["Core Concepts", "Supervised Learning", "Unsupervised Learning", "Model Selection", "Bias-Variance", "Cross Validation", "Feature Selection", "Data Splits", "Performance Metrics"],
    chapters: [
      {
        title: "Machine Learning Foundations",
        description: "Core concepts, data, features, models, and what 'learning' means in the context of AI systems.",
        slug: "ml-foundations"
      },
      {
        title: "Supervised Learning Mastery", 
        description: "Classification and regression techniques, from linear models to ensemble methods.",
        slug: "supervised-learning-mastery"
      },
      {
        title: "Unsupervised Learning",
        description: "Clustering, dimensionality reduction, and discovering hidden patterns in data.",
        slug: "unsupervised-learning"
      },
      {
        title: "Model Selection & Validation",
        description: "Cross-validation, hyperparameter tuning, and choosing the right algorithm for your problem.",
        slug: "model-selection-validation"
      },
      {
        title: "Bias-Variance Trade-off",
        description: "Understanding overfitting, underfitting, and the fundamental trade-offs in machine learning.",
        slug: "bias-variance-tradeoff"
      },
      {
        title: "Performance Evaluation",
        description: "Metrics, confusion matrices, ROC curves, and comprehensive model assessment techniques.",
        slug: "performance-evaluation"
      },
      {
        title: "Feature Engineering for ML",
        description: "Feature selection, creation, and preprocessing techniques for better model performance.",
        slug: "feature-engineering-ml"
      }
    ]
  },
  { 
    slug: "algorithms", 
    label: "Classic Algorithms",
    topics: ["Linear Models", "Tree-Based Models", "Ensemble Methods", "SVM", "Naive Bayes", "k-NN", "Clustering", "Neural Networks", "Optimization"],
    chapters: [
      {
        title: "Linear Models Deep Dive",
        description: "Linear regression, logistic regression, regularization (Ridge, Lasso, Elastic Net).",
        slug: "linear-models-deep-dive"
      },
      {
        title: "Tree-Based Algorithms",
        description: "Decision trees, Random Forest, and understanding tree-based model interpretability.",
        slug: "tree-based-algorithms"
      },
      {
        title: "Ensemble Methods",
        description: "Bagging, boosting, XGBoost, LightGBM, and advanced ensemble techniques.",
        slug: "ensemble-methods"
      },
      {
        title: "Support Vector Machines",
        description: "SVM theory, kernel tricks, and practical applications for classification and regression.",
        slug: "support-vector-machines"
      },
      {
        title: "Probabilistic Models",
        description: "Naive Bayes, Gaussian Mixture Models, and probabilistic approaches to ML.",
        slug: "probabilistic-models"
      },
      {
        title: "Instance-Based Learning",
        description: "k-Nearest Neighbors, distance metrics, and lazy learning approaches.",
        slug: "instance-based-learning"
      },
      {
        title: "Clustering Algorithms",
        description: "K-means, hierarchical clustering, DBSCAN, and modern clustering techniques.",
        slug: "clustering-algorithms"
      },
      {
        title: "Optimization for ML",
        description: "Gradient descent, Adam, advanced optimizers, and convergence analysis.",
        slug: "optimization-ml"
      }
    ]
  },
  { 
    slug: "advanced-ml", 
    label: "Advanced ML",
    topics: ["AutoML", "Meta-Learning", "Transfer Learning", "Multi-Task Learning", "Online Learning", "Reinforcement Learning", "Bayesian ML", "Causal Inference", "Federated Learning"],
    chapters: [
      {
        title: "Automated Machine Learning",
        description: "AutoML frameworks, neural architecture search, and automated feature engineering.",
        slug: "automated-machine-learning"
      },
      {
        title: "Transfer Learning",
        description: "Domain adaptation, fine-tuning, and leveraging pre-trained models across tasks.",
        slug: "transfer-learning"
      },
      {
        title: "Meta-Learning",
        description: "Learning to learn, few-shot learning, and model-agnostic meta-learning (MAML).",
        slug: "meta-learning"
      },
      {
        title: "Multi-Task Learning",
        description: "Shared representations, task relationships, and joint optimization strategies.",
        slug: "multi-task-learning"
      },
      {
        title: "Online Learning",
        description: "Streaming algorithms, concept drift, and adaptive learning systems.",
        slug: "online-learning"
      },
      {
        title: "Bayesian Machine Learning",
        description: "Bayesian inference, uncertainty quantification, and probabilistic programming.",
        slug: "bayesian-machine-learning"
      },
      {
        title: "Causal Inference",
        description: "Causal discovery, do-calculus, and causal machine learning approaches.",
        slug: "causal-inference"
      },
      {
        title: "Federated Learning",
        description: "Distributed learning, privacy-preserving ML, and decentralized training.",
        slug: "federated-learning"
      }
    ]
  },
  { 
    slug: "production-ml", 
    label: "Production ML",
    topics: ["MLOps", "Model Deployment", "Monitoring", "A/B Testing", "Model Versioning", "Scalability", "Edge ML", "Real-time ML", "ML Security"],
    chapters: [
      {
        title: "MLOps Fundamentals",
        description: "CI/CD for ML, model versioning, and production pipeline design.",
        slug: "mlops-fundamentals"
      },
      {
        title: "Model Deployment Strategies",
        description: "REST APIs, batch processing, real-time inference, and deployment patterns.",
        slug: "model-deployment-strategies"
      },
      {
        title: "ML Model Monitoring",
        description: "Data drift detection, model performance tracking, and alerting systems.",
        slug: "ml-model-monitoring"
      },
      {
        title: "A/B Testing for ML",
        description: "Experimental design, statistical significance, and ML-specific testing approaches.",
        slug: "ab-testing-ml"
      },
      {
        title: "Scalable ML Systems",
        description: "Distributed training, model serving at scale, and infrastructure considerations.",
        slug: "scalable-ml-systems"
      },
      {
        title: "Edge Machine Learning",
        description: "Model compression, quantization, and deploying ML on mobile and IoT devices.",
        slug: "edge-machine-learning"
      },
      {
        title: "Real-time ML Inference",
        description: "Low-latency serving, streaming ML, and real-time prediction systems.",
        slug: "realtime-ml-inference"
      },
      {
        title: "ML Security & Privacy",
        description: "Adversarial attacks, differential privacy, and secure ML practices.",
        slug: "ml-security-privacy"
      }
    ]
  }
] as const;

export default function MachineLearningClient() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category") ?? "fundamentals"; // Default to fundamentals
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
          Learn / Machine Learning
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Machine Learning
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          The classical foundation: how learning is defined, trained, evaluated, and regularized.
          Master core concepts, loss and optimization, classic algorithms, evaluation, and regularization for 2026 AI systems.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 pb-4">
        <div className="flex flex-1 flex-wrap items-center justify-center gap-2">
          {CATEGORIES.map(({ slug, label }) => {
            const href = `/learn/machine-learning?category=${slug}`;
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
            ML Categories
          </p>
          <nav className="space-y-2 overflow-y-auto flex-1">
            {CATEGORIES.map((category) => (
              <div key={category.slug} className="space-y-1">
                <Link
                  href={`/learn/machine-learning?category=${category.slug}`}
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
                          href={`/learn/machine-learning?category=${category.slug}&topic=${encodeURIComponent(topic)}`}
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
                href={`/learn/machine-learning/${currentCategory.slug}?topic=${encodeURIComponent(chapter.title)}`}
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
