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
    slug: "fundamentals",
    label: "ML Fundamentals",
    description:
      "Core mathematical formulations of learning, bias-variance trade-offs, and empirical risk minimization.",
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
    description:
      "Linear regression proofs, decision trees, Random Forests, XGBoost ensembles, and SVM kernels.",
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
    label: "Advanced ML & Theory",
    description:
      "AutoML systems, transfer learning bounds, Bayesian uncertainty, causal inference, and federated learning.",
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
    label: "Production ML & MLOps",
    description:
      "Model deployment pipelines, data drift observability, continuous A/B evaluation, and edge quantization.",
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
    ],
  },
];

type Props = {
  topics?: LearnTopicMeta[];
  view?: AcademyIndexView;
  videos?: LearnVideosFile | null;
  extras?: CourseExtrasFile | null;
  defaultCategorySlug?: string;
};

export default function MachineLearningClient({
  topics: _topics = [],
  view = "theory",
  videos = null,
  extras = null,
  defaultCategorySlug,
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
        href: `/ai-ml/machine-learning/${cat.slug}/${ch.slug}`,
      })),
    }));
  }, []);

  return (
    <TrackEditorialClient
      trackNum="04"
      trackBadge="TRACK 04 • STATISTICAL LEARNING"
      headlineLine1="DECODE"
      headlineLine2Main="STATISTICAL"
      headlineLine2Italic="learning."
      headlineLine3="FROM FIRST PRINCIPLES."
      subtitle="Study machine learning from statistical bedrock: linear and logistic regression, decision trees, random forests, boosting ensembles, loss landscapes, and regularization bounds."
      metrics={{
        stat1Value: 29,
        stat1Label: "Curriculum Units",
        stat2Value: "4 Domains",
        stat2Label: "Fundamentals • Classic • Advanced • Ops",
        stat3Value: "100%",
        stat3Label: "Loss Surface Sandboxes",
        stat4Label: "Completed ML Units",
      }}
      baseHref="/ai-ml/machine-learning"
      categories={categories}
      defaultCategorySlug={defaultCategorySlug}
      view={view}
      videos={videos}
      extras={extras}
      workstationCallout={{
        badge: "Interactive Perceptron & Loss Sandbox",
        title: "Visualize Hyperplanes & Decision Boundaries Live.",
        description:
          "Observe how weights update across learning epochs. Test convergence on linearly separable and non-linear datasets, and inspect convex loss surfaces in real time.",
        primaryActionLabel: "Launch Perceptron Visualizer",
        primaryActionHref: "/ai-lab/machine-learning/perceptron",
        secondaryActionLabel: "Explore All AI Labs",
        secondaryActionHref: "/ai-lab",
      }}
    />
  );
}
