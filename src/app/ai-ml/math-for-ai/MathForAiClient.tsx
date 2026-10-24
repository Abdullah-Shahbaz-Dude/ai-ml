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
    slug: "linear-algebra",
    label: "Linear Algebra",
    description:
      "Vector spaces, geometric projections, matrix transformations, eigenvalues, and SVD.",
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
    description:
      "Multivariable derivatives, directional gradients, and optimization surfaces.",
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
    description:
      "Probability theory, continuous distributions, Bayesian inference, and information theory.",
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
    description:
      "Convex analysis, gradient descent mechanics, stochastic algorithms, and constrained KKT systems.",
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
];

type Props = {
  topics?: LearnTopicMeta[];
  view?: AcademyIndexView;
  videos?: LearnVideosFile | null;
  extras?: CourseExtrasFile | null;
};

export default function MathForAiClient({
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
        href: `/ai-ml/math-for-ai/${cat.slug}/${ch.slug}`,
      })),
    }));
  }, []);

  return (
    <TrackEditorialClient
      trackNum="02"
      trackBadge="TRACK 02 • MATHEMATICAL FOUNDATIONS"
      headlineLine1="MASTER"
      headlineLine2Main="MATHEMATICAL"
      headlineLine2Italic="geometry."
      headlineLine3="FROM FIRST PRINCIPLES."
      subtitle="Develop intuitive geometric mastery over vector spaces, dot products, projections, matrix transformations, eigenvalues, Singular Value Decomposition (SVD), and multivariate gradients."
      metrics={{
        stat1Value: 31,
        stat1Label: "Interactive Units",
        stat2Value: "4 Domains",
        stat2Label: "Linear • Calc • Prob • Opt",
        stat3Value: "100%",
        stat3Label: "Matrix & Vector Sandbox",
        stat4Label: "Completed Math Units",
      }}
      baseHref="/ai-ml/math-for-ai"
      categories={categories}
      view={view}
      videos={videos}
      extras={extras}
      workstationCallout={{
        badge: "Interactive Geometry Lab",
        title: "Visualize Matrix Transformations & Eigenvectors.",
        description:
          "Explore 2D and 3D geometric transformations in real-time. Watch how matrices stretch, rotate, and shear space, and locate eigenvectors where span directions remain invariant.",
        primaryActionLabel: "Launch Eigenvector Visualizer",
        primaryActionHref: "/ai-lab/linear-algebra/matrix/mixing-eigenvectors",
        secondaryActionLabel: "Explore All Math Labs",
        secondaryActionHref: "/ai-lab/linear-algebra",
      }}
    />
  );
}
