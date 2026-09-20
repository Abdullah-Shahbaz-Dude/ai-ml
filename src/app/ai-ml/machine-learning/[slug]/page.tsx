import { notFound } from "next/navigation";
import { Suspense } from "react";
import CourseCatalogClient from "../../components/CourseCatalogClient";

type Params = { slug: string };

// Define categories data
const CATEGORIES = [
  {
    slug: "fundamentals",
    title: "ML Fundamentals",
    description:
      "Core concepts, supervised/unsupervised learning, and model selection techniques.",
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
    color: "emerald",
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
    title: "Classic Algorithms",
    description:
      "Linear models, tree-based methods, ensemble techniques, and optimization algorithms.",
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
    color: "blue",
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
    title: "Advanced ML",
    description:
      "AutoML, meta-learning, transfer learning, and cutting-edge ML techniques.",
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
    color: "purple",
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
    title: "Production ML",
    description:
      "MLOps, deployment strategies, monitoring, and scalable ML systems.",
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
    color: "orange",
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
        sidebarSubtitle="Machine Learning Series"
        sidebarItems={[
          {
            label: "All Courses",
            href: "/learn/machine-learning",
            active: false,
            icon: "school",
          },
          ...CATEGORIES.map((c) => ({
            label: c.title,
            href: `/learn/machine-learning/${c.slug}`,
            active: c.slug === slug,
            icon: "psychology",
          })),
        ]}
        pageTitle="Visual Exploration"
        pageDescription="Discover our curated library of machine learning modules. Each path is designed for clarity, depth, and scholarly excellence."
        chapters={category.chapters}
        baseHref={`/learn/machine-learning/${slug}`}
      />
    </Suspense>
  );
}
