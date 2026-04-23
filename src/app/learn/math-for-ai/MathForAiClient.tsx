"use client";

import { useSearchParams } from "next/navigation";
import CourseIndexClient from "../components/CourseIndexClient";

const CATEGORIES = [
  {
    slug: "linear-algebra",
    label: "Linear Algebra",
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
    chapters: [
      {
        title: "Vectors & Vector Operations",
        description:
          "Understanding vectors, vector addition, scalar multiplication, and geometric interpretations.",
        slug: "vectors-vector-operations",
      },
      {
        title: "Matrices & Matrix Operations",
        description:
          "Matrix multiplication, transpose, inverse, and fundamental matrix operations for AI.",
        slug: "matrices-matrix-operations",
      },
      {
        title: "Eigenvalues & Eigenvectors",
        description:
          "Computing eigenvalues, eigenvectors, and their applications in dimensionality reduction.",
        slug: "eigenvalues-eigenvectors",
      },
      {
        title: "Singular Value Decomposition",
        description:
          "SVD theory, computation, and applications in machine learning and data compression.",
        slug: "singular-value-decomposition",
      },
      {
        title: "Matrix Decompositions",
        description:
          "LU, QR, Cholesky decompositions and their use in numerical algorithms.",
        slug: "matrix-decompositions",
      },
      {
        title: "Vector Spaces & Linear Maps",
        description:
          "Abstract vector spaces, linear transformations, and basis vectors.",
        slug: "vector-spaces-linear-maps",
      },
      {
        title: "Matrix Calculus for AI",
        description:
          "Gradients, Jacobians, Hessians, and matrix derivatives in machine learning.",
        slug: "matrix-calculus-ai",
      },
    ],
  },
  {
    slug: "calculus",
    label: "Calculus",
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
    chapters: [
      {
        title: "Derivatives & Differentiation",
        description:
          "Single-variable calculus, derivative rules, and applications to optimization.",
        slug: "derivatives-differentiation",
      },
      {
        title: "Partial Derivatives",
        description:
          "Multivariable functions, partial derivatives, and gradient computation.",
        slug: "partial-derivatives",
      },
      {
        title: "The Chain Rule",
        description:
          "Chain rule for composite functions and its crucial role in backpropagation.",
        slug: "chain-rule",
      },
      {
        title: "Gradients & Directional Derivatives",
        description:
          "Gradient vectors, directional derivatives, and geometric interpretation.",
        slug: "gradients-directional-derivatives",
      },
      {
        title: "Optimization Theory",
        description:
          "Finding minima/maxima, critical points, and optimization in machine learning.",
        slug: "optimization-theory",
      },
      {
        title: "Multivariable Calculus",
        description:
          "Functions of multiple variables, level curves, and optimization constraints.",
        slug: "multivariable-calculus",
      },
      {
        title: "Lagrange Multipliers",
        description: "Constrained optimization and Lagrange multiplier method.",
        slug: "lagrange-multipliers",
      },
      {
        title: "Taylor Series & Approximations",
        description:
          "Taylor expansions, linear approximations, and their use in ML algorithms.",
        slug: "taylor-series-approximations",
      },
    ],
  },
  {
    slug: "probability-statistics",
    label: "Probability & Statistics",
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
    chapters: [
      {
        title: "Probability Fundamentals",
        description:
          "Sample spaces, events, probability axioms, and conditional probability.",
        slug: "probability-fundamentals",
      },
      {
        title: "Probability Distributions",
        description:
          "Discrete and continuous distributions: Gaussian, Bernoulli, Poisson, and more.",
        slug: "probability-distributions",
      },
      {
        title: "Bayes' Theorem & Applications",
        description:
          "Bayesian reasoning, prior/posterior distributions, and Bayesian machine learning.",
        slug: "bayes-theorem-applications",
      },
      {
        title: "Statistical Inference",
        description:
          "Parameter estimation, confidence intervals, and statistical decision making.",
        slug: "statistical-inference",
      },
      {
        title: "Hypothesis Testing",
        description:
          "Null/alternative hypotheses, p-values, and statistical significance testing.",
        slug: "hypothesis-testing",
      },
      {
        title: "Regression & Correlation",
        description:
          "Linear regression, correlation analysis, and statistical modeling.",
        slug: "regression-correlation",
      },
      {
        title: "Information Theory",
        description:
          "Entropy, mutual information, KL divergence, and information-theoretic concepts.",
        slug: "information-theory",
      },
      {
        title: "Monte Carlo Methods",
        description:
          "Random sampling, Monte Carlo integration, and simulation techniques.",
        slug: "monte-carlo-methods",
      },
    ],
  },
  {
    slug: "optimization",
    label: "Optimization",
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
    chapters: [
      {
        title: "Gradient Descent Algorithms",
        description:
          "Batch, stochastic, and mini-batch gradient descent with convergence analysis.",
        slug: "gradient-descent-algorithms",
      },
      {
        title: "Convex Optimization",
        description:
          "Convex sets, convex functions, and guaranteed global optimization.",
        slug: "convex-optimization",
      },
      {
        title: "Advanced Optimizers",
        description:
          "Adam, RMSprop, AdaGrad, and modern optimization algorithms for deep learning.",
        slug: "advanced-optimizers",
      },
      {
        title: "Constrained Optimization",
        description:
          "Equality and inequality constraints, KKT conditions, and constrained ML problems.",
        slug: "constrained-optimization",
      },
      {
        title: "Linear Programming",
        description:
          "Simplex method, duality theory, and linear optimization applications.",
        slug: "linear-programming",
      },
      {
        title: "Stochastic Optimization",
        description:
          "Optimization under uncertainty, stochastic gradient methods, and variance reduction.",
        slug: "stochastic-optimization",
      },
      {
        title: "Evolutionary Algorithms",
        description:
          "Genetic algorithms, particle swarm optimization, and bio-inspired optimization.",
        slug: "evolutionary-algorithms",
      },
      {
        title: "Numerical Optimization Methods",
        description:
          "Newton's method, quasi-Newton methods, and numerical optimization techniques.",
        slug: "numerical-optimization-methods",
      },
    ],
  },
] as const;

export default function MathForAiClient() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category") ?? "linear-algebra"; // Default to linear-algebra
  const modules = CATEGORIES.map((cat, index) => ({
    numberLabel: String(index + 1).padStart(2, "0"),
    title: cat.label,
    open: cat.slug === categoryParam,
    lessons: cat.chapters.map((ch, i) => ({
      label: `LESSON ${index + 1}.${i + 1}`,
      title: ch.title,
      href: `/learn/math-for-ai/${cat.slug}?topic=${encodeURIComponent(ch.title)}`,
    })),
  }));

  return (
    <CourseIndexClient
      sidebarKicker="Math for AI"
      sidebarTitle="Module Index"
      progressPct={65}
      sidebarNav={[
        {
          label: "Syllabus",
          icon: "menu_book",
          href: "/learn/math-for-ai",
          active: true,
        },
        {
          label: "Lectures",
          icon: "video_library",
          href: "/learn/math-for-ai",
        },
        { label: "Labs", icon: "terminal", href: "/learn/math-for-ai" },
        { label: "Quizzes", icon: "quiz", href: "/learn/math-for-ai" },
        { label: "Resources", icon: "folder_open", href: "/learn/math-for-ai" },
      ]}
      courseMetaKickerLeft="Advanced Track"
      courseMetaKickerRight="24 Lessons • 8 Labs"
      courseTitle="Mathematics for AI"
      courseDescription="The mathematical foundations that keep showing up everywhere: vectors, dot products, gradients, and the geometry of matrices. Essential math concepts for understanding modern AI systems."
      modules={modules}
    />
  );
}
