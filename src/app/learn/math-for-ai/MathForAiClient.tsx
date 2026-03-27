"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

const CATEGORIES = [
  { 
    slug: "linear-algebra", 
    label: "Linear Algebra",
    topics: ["Vectors & Matrices", "Matrix Operations", "Eigenvalues & Eigenvectors", "SVD", "Matrix Decomposition", "Vector Spaces", "Linear Transformations", "Dot Products", "Matrix Calculus"],
    chapters: [
      {
        title: "Vectors & Vector Operations",
        description: "Understanding vectors, vector addition, scalar multiplication, and geometric interpretations.",
        slug: "vectors-vector-operations"
      },
      {
        title: "Matrices & Matrix Operations", 
        description: "Matrix multiplication, transpose, inverse, and fundamental matrix operations for AI.",
        slug: "matrices-matrix-operations"
      },
      {
        title: "Eigenvalues & Eigenvectors",
        description: "Computing eigenvalues, eigenvectors, and their applications in dimensionality reduction.",
        slug: "eigenvalues-eigenvectors"
      },
      {
        title: "Singular Value Decomposition",
        description: "SVD theory, computation, and applications in machine learning and data compression.",
        slug: "singular-value-decomposition"
      },
      {
        title: "Matrix Decompositions",
        description: "LU, QR, Cholesky decompositions and their use in numerical algorithms.",
        slug: "matrix-decompositions"
      },
      {
        title: "Vector Spaces & Linear Maps",
        description: "Abstract vector spaces, linear transformations, and basis vectors.",
        slug: "vector-spaces-linear-maps"
      },
      {
        title: "Matrix Calculus for AI",
        description: "Gradients, Jacobians, Hessians, and matrix derivatives in machine learning.",
        slug: "matrix-calculus-ai"
      }
    ]
  },
  { 
    slug: "calculus", 
    label: "Calculus",
    topics: ["Derivatives", "Partial Derivatives", "Gradients", "Chain Rule", "Optimization", "Multivariable Calculus", "Vector Calculus", "Lagrange Multipliers", "Taylor Series"],
    chapters: [
      {
        title: "Derivatives & Differentiation",
        description: "Single-variable calculus, derivative rules, and applications to optimization.",
        slug: "derivatives-differentiation"
      },
      {
        title: "Partial Derivatives",
        description: "Multivariable functions, partial derivatives, and gradient computation.",
        slug: "partial-derivatives"
      },
      {
        title: "The Chain Rule",
        description: "Chain rule for composite functions and its crucial role in backpropagation.",
        slug: "chain-rule"
      },
      {
        title: "Gradients & Directional Derivatives",
        description: "Gradient vectors, directional derivatives, and geometric interpretation.",
        slug: "gradients-directional-derivatives"
      },
      {
        title: "Optimization Theory",
        description: "Finding minima/maxima, critical points, and optimization in machine learning.",
        slug: "optimization-theory"
      },
      {
        title: "Multivariable Calculus",
        description: "Functions of multiple variables, level curves, and optimization constraints.",
        slug: "multivariable-calculus"
      },
      {
        title: "Lagrange Multipliers",
        description: "Constrained optimization and Lagrange multiplier method.",
        slug: "lagrange-multipliers"
      },
      {
        title: "Taylor Series & Approximations",
        description: "Taylor expansions, linear approximations, and their use in ML algorithms.",
        slug: "taylor-series-approximations"
      }
    ]
  },
  { 
    slug: "probability-statistics", 
    label: "Probability & Statistics",
    topics: ["Probability Theory", "Distributions", "Bayes' Theorem", "Statistical Inference", "Hypothesis Testing", "Regression Analysis", "Information Theory", "Monte Carlo Methods", "Bayesian Statistics"],
    chapters: [
      {
        title: "Probability Fundamentals",
        description: "Sample spaces, events, probability axioms, and conditional probability.",
        slug: "probability-fundamentals"
      },
      {
        title: "Probability Distributions",
        description: "Discrete and continuous distributions: Gaussian, Bernoulli, Poisson, and more.",
        slug: "probability-distributions"
      },
      {
        title: "Bayes' Theorem & Applications",
        description: "Bayesian reasoning, prior/posterior distributions, and Bayesian machine learning.",
        slug: "bayes-theorem-applications"
      },
      {
        title: "Statistical Inference",
        description: "Parameter estimation, confidence intervals, and statistical decision making.",
        slug: "statistical-inference"
      },
      {
        title: "Hypothesis Testing",
        description: "Null/alternative hypotheses, p-values, and statistical significance testing.",
        slug: "hypothesis-testing"
      },
      {
        title: "Regression & Correlation",
        description: "Linear regression, correlation analysis, and statistical modeling.",
        slug: "regression-correlation"
      },
      {
        title: "Information Theory",
        description: "Entropy, mutual information, KL divergence, and information-theoretic concepts.",
        slug: "information-theory"
      },
      {
        title: "Monte Carlo Methods",
        description: "Random sampling, Monte Carlo integration, and simulation techniques.",
        slug: "monte-carlo-methods"
      }
    ]
  },
  { 
    slug: "optimization", 
    label: "Optimization",
    topics: ["Gradient Descent", "Convex Optimization", "Constrained Optimization", "Linear Programming", "Nonlinear Optimization", "Stochastic Optimization", "Evolutionary Algorithms", "Global Optimization", "Numerical Methods"],
    chapters: [
      {
        title: "Gradient Descent Algorithms",
        description: "Batch, stochastic, and mini-batch gradient descent with convergence analysis.",
        slug: "gradient-descent-algorithms"
      },
      {
        title: "Convex Optimization",
        description: "Convex sets, convex functions, and guaranteed global optimization.",
        slug: "convex-optimization"
      },
      {
        title: "Advanced Optimizers",
        description: "Adam, RMSprop, AdaGrad, and modern optimization algorithms for deep learning.",
        slug: "advanced-optimizers"
      },
      {
        title: "Constrained Optimization",
        description: "Equality and inequality constraints, KKT conditions, and constrained ML problems.",
        slug: "constrained-optimization"
      },
      {
        title: "Linear Programming",
        description: "Simplex method, duality theory, and linear optimization applications.",
        slug: "linear-programming"
      },
      {
        title: "Stochastic Optimization",
        description: "Optimization under uncertainty, stochastic gradient methods, and variance reduction.",
        slug: "stochastic-optimization"
      },
      {
        title: "Evolutionary Algorithms",
        description: "Genetic algorithms, particle swarm optimization, and bio-inspired optimization.",
        slug: "evolutionary-algorithms"
      },
      {
        title: "Numerical Optimization Methods",
        description: "Newton's method, quasi-Newton methods, and numerical optimization techniques.",
        slug: "numerical-optimization-methods"
      }
    ]
  }
] as const;

export default function MathForAiClient() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category") ?? "linear-algebra"; // Default to linear-algebra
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
          Learn / Math for AI
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Mathematics for AI
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          The mathematical foundations that keep showing up everywhere: vectors, dot products, gradients, 
          and the geometry of matrices. Essential math concepts for understanding modern AI systems.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 pb-4">
        <div className="flex flex-1 flex-wrap items-center justify-center gap-2">
          {CATEGORIES.map(({ slug, label }) => {
            const href = `/learn/math-for-ai?category=${slug}`;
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
            Math Categories
          </p>
          <nav className="space-y-2 overflow-y-auto flex-1">
            {CATEGORIES.map((category) => (
              <div key={category.slug} className="space-y-1">
                <Link
                  href={`/learn/math-for-ai?category=${category.slug}`}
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
                          href={`/learn/math-for-ai?category=${category.slug}&topic=${encodeURIComponent(topic)}`}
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
                href={`/learn/math-for-ai/${currentCategory.slug}?topic=${encodeURIComponent(chapter.title)}`}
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
