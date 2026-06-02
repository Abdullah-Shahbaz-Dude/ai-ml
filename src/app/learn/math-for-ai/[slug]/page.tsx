import { notFound } from "next/navigation";
import { Suspense } from "react";
import CourseCatalogClient from "../../components/CourseCatalogClient";

type Params = { slug: string };

// Math for AI categories data - updated to match new structure
const MATH_CATEGORIES = [
  {
    slug: "linear-algebra",
    title: "Linear Algebra",
    description:
      "Understanding vectors, vector addition, scalar multiplication, and geometric interpretations.",
    topics: [
      "Vectors & Matrices",
      "Matrix Operations",
      "Eigenvalues & Eigenvectors",
      "SVD",
      "Matrix Decomposition",
      "Vector Spaces",
      "Linear Transformations",
      "Dot Products",
      "Matrix Calculus",
    ],
    color: "emerald",
  },
  {
    slug: "calculus",
    title: "Calculus",
    description:
      "Single-variable calculus, derivative rules, and applications to optimization.",
    topics: [
      "Derivatives",
      "Partial Derivatives",
      "Gradients",
      "Chain Rule",
      "Optimization",
      "Multivariable Calculus",
      "Vector Calculus",
      "Lagrange Multipliers",
      "Taylor Series",
    ],
    color: "blue",
  },
  {
    slug: "probability-statistics",
    title: "Probability & Statistics",
    description:
      "Sample spaces, events, probability axioms, and conditional probability.",
    topics: [
      "Probability Theory",
      "Distributions",
      "Bayes' Theorem",
      "Statistical Inference",
      "Hypothesis Testing",
      "Regression Analysis",
      "Information Theory",
      "Monte Carlo Methods",
      "Bayesian Statistics",
    ],
    color: "purple",
  },
  {
    slug: "optimization",
    title: "Optimization",
    description:
      "Batch, stochastic, and mini-batch gradient descent with convergence analysis.",
    topics: [
      "Gradient Descent",
      "Convex Optimization",
      "Constrained Optimization",
      "Linear Programming",
      "Nonlinear Optimization",
      "Stochastic Optimization",
      "Evolutionary Algorithms",
      "Global Optimization",
      "Numerical Methods",
    ],
    color: "orange",
  },
];

// Chapters data for each category
const CHAPTERS_DATA = {
  calculus: [
    {
      title: "Limits and Continuity",
      description:
        "Understanding the fundamental concept of limits and continuous functions in calculus.",
      slug: "limits-continuity",
    },
    {
      title: "Derivatives",
      description:
        "Learn differentiation rules, applications, and geometric interpretation of derivatives.",
      slug: "derivatives",
    },
    {
      title: "Chain Rule",
      description:
        "Master the chain rule for composite functions and its applications in machine learning.",
      slug: "chain-rule",
    },
    {
      title: "Partial Derivatives",
      description:
        "Multivariable calculus: partial derivatives and their role in optimization.",
      slug: "partial-derivatives",
    },
    {
      title: "Gradients and Optimization",
      description:
        "Gradient vectors, directional derivatives, and optimization techniques for AI.",
      slug: "gradients-optimization",
    },
    {
      title: "Integrals",
      description:
        "Integration techniques and applications in probability and machine learning.",
      slug: "integrals",
    },
    {
      title: "Multivariable Calculus",
      description:
        "Advanced calculus concepts for functions of multiple variables.",
      slug: "multivariable-calculus",
    },
  ],
  "linear-algebra": [
    {
      title: "Vectors and Vector Operations",
      description:
        "Introduction to vectors, dot products, cross products, and vector spaces.",
      slug: "vectors-operations",
    },
    {
      title: "Matrices and Matrix Operations",
      description:
        "Matrix arithmetic, multiplication, and properties essential for machine learning.",
      slug: "matrices-operations",
    },
    {
      title: "Linear Transformations",
      description:
        "Understanding how matrices represent linear transformations and their applications.",
      slug: "linear-transformations",
    },
    {
      title: "Eigenvalues and Eigenvectors",
      description:
        "Eigendecomposition and its crucial role in dimensionality reduction and PCA.",
      slug: "eigenvalues-eigenvectors",
    },
    {
      title: "Singular Value Decomposition",
      description:
        "SVD and its applications in data compression and recommendation systems.",
      slug: "svd",
    },
    {
      title: "Determinants and Matrix Properties",
      description:
        "Determinants, matrix rank, and invertibility in machine learning contexts.",
      slug: "determinants-properties",
    },
    {
      title: "Vector Spaces and Basis",
      description:
        "Abstract vector spaces, linear independence, and basis vectors.",
      slug: "vector-spaces-basis",
    },
  ],
  statistics: [
    {
      title: "Probability Fundamentals",
      description:
        "Basic probability theory, conditional probability, and probability rules.",
      slug: "probability-fundamentals",
    },
    {
      title: "Probability Distributions",
      description:
        "Common distributions: normal, binomial, Poisson, and their applications in ML.",
      slug: "probability-distributions",
    },
    {
      title: "Bayes' Theorem",
      description:
        "Bayesian inference and its fundamental role in machine learning algorithms.",
      slug: "bayes-theorem",
    },
    {
      title: "Statistical Inference",
      description:
        "Estimation, confidence intervals, and drawing conclusions from data.",
      slug: "statistical-inference",
    },
    {
      title: "Hypothesis Testing",
      description:
        "Statistical tests, p-values, and significance testing in data science.",
      slug: "hypothesis-testing",
    },
    {
      title: "Regression Analysis",
      description:
        "Linear and logistic regression: the foundation of predictive modeling.",
      slug: "regression-analysis",
    },
    {
      title: "Correlation and Causation",
      description:
        "Understanding relationships between variables and causal inference.",
      slug: "correlation-causation",
    },
    {
      title: "Sampling and Experimental Design",
      description:
        "Sampling methods and designing experiments for reliable statistical analysis.",
      slug: "sampling-experimental-design",
    },
  ],
};

export function generateStaticParams() {
  return MATH_CATEGORIES.map((category) => ({
    slug: category.slug,
  }));
}

export default async function MathCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const category = MATH_CATEGORIES.find((c) => c.slug === slug);

  if (!category) {
    notFound();
  }

  const chapters = CHAPTERS_DATA[slug as keyof typeof CHAPTERS_DATA] || [];

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CourseCatalogClient
        brandLabel="ScholarAI"
        sidebarTitle="Course Catalog"
        sidebarSubtitle="Math for AI"
        sidebarItems={[
          {
            label: "All Courses",
            href: "/learn/math-for-ai",
            active: false,
            icon: "school",
          },
          ...MATH_CATEGORIES.map((c) => ({
            label: c.title,
            href: `/learn/math-for-ai/${c.slug}`,
            active: c.slug === slug,
            icon: "calculate",
          })),
        ]}
        pageTitle="Visual Exploration"
        pageDescription="Discover our curated library of math modules for AI. Each path is designed for clarity, depth, and scholarly excellence."
        chapters={chapters}
        baseHref={`/learn/math-for-ai/${slug}`}
      />
    </Suspense>
  );
}
