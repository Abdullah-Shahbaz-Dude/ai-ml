"use client";

import { useSearchParams } from "next/navigation";
import CourseIndexClient from "../components/CourseIndexClient";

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

export default function MachineLearningClient() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category") ?? "fundamentals"; // Default to fundamentals

  const modules = CATEGORIES.map((cat, index) => ({
    numberLabel: String(index + 1).padStart(2, "0"),
    title: cat.label,
    open: cat.slug === categoryParam,
    lessons: cat.chapters.map((ch, i) => ({
      label: `LESSON ${index + 1}.${i + 1}`,
      title: ch.title,
      href: `/learn/machine-learning/${cat.slug}?topic=${encodeURIComponent(ch.title)}`,
    })),
  }));

  return (
    <CourseIndexClient
      sidebarKicker="Machine Learning"
      sidebarTitle="Module Index"
      progressPct={25}
      sidebarNav={[
        {
          label: "Syllabus",
          icon: "menu_book",
          href: "/learn/machine-learning",
          active: true,
        },
        {
          label: "Lectures",
          icon: "video_library",
          href: "/learn/machine-learning",
        },
        { label: "Labs", icon: "terminal", href: "/learn/machine-learning" },
        { label: "Quizzes", icon: "quiz", href: "/learn/machine-learning" },
        {
          label: "Resources",
          icon: "folder_open",
          href: "/learn/machine-learning",
        },
      ]}
      courseMetaKickerLeft="Advanced Track"
      courseMetaKickerRight="24 Lessons • 8 Labs"
      courseTitle="Machine Learning"
      courseDescription="The classical foundation: how learning is defined, trained, evaluated, and regularized. Master core concepts, loss and optimization, classic algorithms, evaluation, and regularization for 2026 AI systems."
      modules={modules}
    />
  );
}
