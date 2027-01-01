import type { NextConfig } from "next";
import path from "node:path";
import createMDX from "@next/mdx";
import { LEGACY_TRACK_REDIRECTS } from "./src/lib/content/legacyTrackRedirects";

/** @type {import('@next/mdx').NextConfigWithMDX} */
const nextConfig: NextConfig = {
  pageExtensions: ["ts", "tsx", "md", "mdx"],

  turbopack: {
    root: path.resolve(__dirname),
  },

  experimental: {
    mdxRs: true,
    // Optional local worker cap for a lightweight verification build.
    // Production retains Next/Vercel's default CPU settings.
    ...(process.env.TOI_LOCAL_BUILD_CPUS === "2" ? { cpus: 2 } : {}),
  },

  // Academy MDX/JSON is read from disk at request time (ISR + dynamicParams).
  // Keep explicit includes so Vercel serverless functions still ship those files
  // after fs traces are scoped to content/academy instead of the whole repo.
  outputFileTracingIncludes: {
    "/academy": [
      "./content/academy/**/*",
      "./generated/academy-module-map.json",
      "./generated/academy-lesson-map.json",
    ],
    "/academy/**": [
      "./content/academy/**/*",
      "./generated/academy-module-map.json",
      "./generated/academy-lesson-map.json",
      "./generated/academy/**/*",
    ],
    // Original board mock data is separate from academy lesson content.
    "/academy/exam-prep/mock-papers": ["./content/mock-papers/**/*", "./public/mock-papers/**/*"],
    "/academy/exam-prep/mock-papers/**": ["./content/mock-papers/**/*", "./public/mock-papers/**/*"],
    "/api/mock-papers/**": ["./content/mock-papers/**/*", "./public/mock-papers/**/*"],
    "/sitemap.xml": ["./content/academy/**/*", "./content/mock-papers/**/*", "./public/mock-papers/**/*"],
    "/test-session": ["./content/academy/**/*", "./content/mock-papers/**/*", "./public/mock-papers/**/*"],
    "/test-session/**": ["./content/academy/**/*", "./content/mock-papers/**/*", "./public/mock-papers/**/*"],
    "/dashboard/tools/**": ["./content/mock-papers/**/*", "./public/mock-papers/**/*"],
    "/dashboard/tools/academy/**": [
      "./content/academy/9th/**/*", "./content/academy/10th/**/*",
      "./content/academy/11th/**/*", "./content/academy/12th/**/*",
      "./content/academy/videos/9th/**/*", "./content/academy/videos/10th/**/*",
      "./content/academy/videos/11th/**/*", "./content/academy/videos/12th/**/*",
      "./generated/academy-module-map.json", "./generated/academy-lesson-map.json",
      "./generated/academy/9th/**/*", "./generated/academy/10th/**/*",
      "./generated/academy/11th/**/*", "./generated/academy/12th/**/*",
    ],
    "/api/test-session": ["./content/academy/**/*"],
    "/api/test-session/**": ["./content/academy/**/*"],
    "/ai-ml/math-for-ai": [
      "./content/academy/ai-ml/**/*",
      "./content/academy/videos/ai-ml/**/*",
      "./content/academy/extras/ai-ml/**/*",
    ],
    "/ai-ml/math-for-ai/**": [
      "./content/academy/ai-ml/**/*",
      "./content/academy/videos/ai-ml/**/*",
      "./content/academy/extras/ai-ml/**/*",
      "./generated/academy-module-map.json",
      "./generated/academy-lesson-map.json",
      "./generated/academy/ai-ml/**/*",
    ],
    "/ai-ml/machine-learning": [
      "./content/academy/ml/**/*",
      "./content/academy/videos/ml/**/*",
      "./content/academy/extras/ml/**/*",
    ],
    "/ai-ml/machine-learning/**": [
      "./content/academy/ml/**/*",
      "./content/academy/videos/ml/**/*",
      "./content/academy/extras/ml/**/*",
      "./generated/academy-module-map.json",
      "./generated/academy-lesson-map.json",
      "./generated/academy/ml/**/*",
    ],
    "/ai-ml/deep-learning": [
      "./content/academy/dl/**/*",
      "./content/academy/videos/dl/**/*",
      "./content/academy/extras/dl/**/*",
    ],
    "/ai-ml/deep-learning/**": [
      "./content/academy/dl/**/*",
      "./content/academy/videos/dl/**/*",
      "./content/academy/extras/dl/**/*",
      "./generated/academy-module-map.json",
      "./generated/academy-lesson-map.json",
      "./generated/academy/dl/**/*",
    ],
    "/ai-ml/python": [
      "./content/academy/py/**/*",
      "./content/academy/videos/py/**/*",
      "./content/academy/extras/py/**/*",
    ],
    "/ai-ml/python/**": [
      "./content/academy/py/**/*",
      "./content/academy/videos/py/**/*",
      "./content/academy/extras/py/**/*",
      "./generated/academy-module-map.json",
      "./generated/academy-lesson-map.json",
      "./generated/academy/py/**/*",
    ],
    "/ai-ml/data-handling": [
      "./content/academy/dh/**/*",
      "./content/academy/videos/dh/**/*",
      "./content/academy/extras/dh/**/*",
    ],
    "/ai-ml/data-handling/**": [
      "./content/academy/dh/**/*",
      "./content/academy/videos/dh/**/*",
      "./content/academy/extras/dh/**/*",
      "./generated/academy-module-map.json",
      "./generated/academy-lesson-map.json",
      "./generated/academy/dh/**/*",
    ],
    "/ai-ml/dsa": [
      "./content/academy/dsa/**/*",
      "./content/academy/videos/dsa/**/*",
      "./content/academy/extras/dsa/**/*",
    ],
    "/ai-ml/dsa/**": [
      "./content/academy/dsa/**/*",
      "./content/academy/videos/dsa/**/*",
      "./content/academy/extras/dsa/**/*",
      "./generated/academy-module-map.json",
      "./generated/academy-lesson-map.json",
      "./generated/academy/dsa/**/*",
    ],
    "/ai-ml/generative-ai-llms": [
      "./content/academy/gai/**/*",
      "./content/academy/videos/gai/**/*",
      "./content/academy/extras/gai/**/*",
    ],
    "/ai-ml/generative-ai-llms/**": [
      "./content/academy/gai/**/*",
      "./content/academy/videos/gai/**/*",
      "./content/academy/extras/gai/**/*",
      "./generated/academy-module-map.json",
      "./generated/academy-lesson-map.json",
      "./generated/academy/gai/**/*",
    ],
    "/ai-ml/ai-engineering": [
      "./content/academy/aie/**/*",
      "./content/academy/videos/aie/**/*",
      "./content/academy/extras/aie/**/*",
    ],
    "/ai-ml/ai-engineering/**": [
      "./content/academy/aie/**/*",
      "./content/academy/videos/aie/**/*",
      "./content/academy/extras/aie/**/*",
      "./generated/academy-module-map.json",
      "./generated/academy-lesson-map.json",
      "./generated/academy/aie/**/*",
    ],
    "/ai-ml/backend-engineering": [
      "./content/academy/be/**/*",
      "./content/academy/videos/be/**/*",
      "./content/academy/extras/be/**/*",
    ],
    "/ai-ml/backend-engineering/**": [
      "./content/academy/be/**/*",
      "./content/academy/videos/be/**/*",
      "./content/academy/extras/be/**/*",
      "./generated/academy-module-map.json",
      "./generated/academy-lesson-map.json",
      "./generated/academy/be/**/*",
    ],
    "/ai-ml/ai-specializations": [
      "./content/academy/aisp/**/*",
      "./content/academy/videos/aisp/**/*",
      "./content/academy/extras/aisp/**/*",
    ],
    "/ai-ml/ai-specializations/**": [
      "./content/academy/aisp/**/*",
      "./content/academy/videos/aisp/**/*",
      "./content/academy/extras/aisp/**/*",
      "./generated/academy-module-map.json",
      "./generated/academy-lesson-map.json",
      "./generated/academy/aisp/**/*",
    ],
  },

  outputFileTracingExcludes: {
    "/*": ["./scripts/**/*", "./docs/**/*", "./supabase/**/*"],
  },

  async headers() {
    return [{
      source: "/academy/reader-data/:asset",
      headers: [
        { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        { key: "X-Robots-Tag", value: "noindex" },
      ],
    }];
  },

  async rewrites() {
    return [
      {
        source: "/practice/stackframe.js",
        destination: "/stackframe.js",
      },
    ];
  },

  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "theoryofintelligence.com" }],
        destination: "https://www.theoryofintelligence.com/:path*",
        statusCode: 301,
      },
      // Class 12 Exercise 1.2: the four former Q6 identity subparts
      // are now Q7 under the corrected textbook numbering. Preserve only
      // the old subpart URLs (Q6 and Q7 question URLs themselves remain valid).
      ...["i", "ii", "iii", "iv"].flatMap((roman, index) => {
        const n = index + 1;
        const base = "/academy/12th/math/graphical-representation-of-functions/exercise-1-2";
        const destination = `${base}/q7/p${n}`;
        return [
          { source: `${base}/q6/p${n}`, destination, permanent: true as const },
          { source: `${base}/q6/p${roman}`, destination, permanent: true as const },
          { source: `${base}/q/6/p/${n}`, destination, permanent: true as const },
          { source: `${base}/q/6/p/${roman}`, destination, permanent: true as const },
        ];
      }),
      // Old question routes are aliases of the canonical qN paths. Route-level
      // redirects avoid generating thousands of identical HTML pages.
      {
        source: "/academy/:grade/:subject/:module/:lesson/q/:q(\\d+)/theory",
        destination: "/academy/:grade/:subject/:module/:lesson/q:q/theory",
        permanent: true,
      },
      // Directly normalize Roman-numbered legacy parts in a single hop.
      ...["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x", "xi", "xii", "xiii", "xiv", "xv"].map((roman, index) => ({
        source: `/academy/:grade/:subject/:module/:lesson/q/:q(\\d+)/p/${roman}`,
        destination: `/academy/:grade/:subject/:module/:lesson/q:q/p${index + 1}`,
        permanent: true as const,
      })),
      {
        source: "/academy/:grade/:subject/:module/:lesson/q/:q(\\d+)/p/:part",
        destination: "/academy/:grade/:subject/:module/:lesson/q:q/p:part",
        permanent: true,
      },
      {
        source: "/academy/:grade/:subject/:module/:lesson/q/:q(\\d+)",
        destination: "/academy/:grade/:subject/:module/:lesson/q:q",
        permanent: true,
      },
      // The content catalog supplies numeric and Roman-label equivalents.
      // Preserve ambiguous letter labels (e.g. c, d) as authored.
      ...["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x", "xi", "xii", "xiii", "xiv", "xv"].map((roman, index) => ({
        source: `/academy/:grade/:subject/:module/:lesson/:qSlug(q\\d+)/p${roman}`,
        destination: `/academy/:grade/:subject/:module/:lesson/:qSlug/p${index + 1}`,
        permanent: true as const,
      })),
      {
        source: "/learn",
        destination: "/ai-ml",
        permanent: true,
      },
      {
        source: "/learn/:path*",
        destination: "/ai-ml/:path*",
        permanent: true,
      },
      // Analytic Geometry and Matrix Decompositions now live in the Linear Algebra tab.
      { source: "/ai-ml/math-for-ai/analytic-geometry", destination: "/ai-ml/math-for-ai/linear-algebra", permanent: true },
      { source: "/ai-ml/math-for-ai/matrix-decompositions", destination: "/ai-ml/math-for-ai/linear-algebra", permanent: true },
      { source: "/ai-ml/math-for-ai/analytic-geometry/norms-and-inner-products/1-1-norms", destination: "/ai-ml/math-for-ai/linear-algebra/norms-and-inner-products/6-1-norms", permanent: true },
      { source: "/ai-ml/math-for-ai/analytic-geometry/norms-and-inner-products/1-2-inner-products", destination: "/ai-ml/math-for-ai/linear-algebra/norms-and-inner-products/6-2-inner-products", permanent: true },
      { source: "/ai-ml/math-for-ai/analytic-geometry/norms-and-inner-products/1-3-lengths-and-distances", destination: "/ai-ml/math-for-ai/linear-algebra/norms-and-inner-products/6-3-lengths-and-distances", permanent: true },
      { source: "/ai-ml/math-for-ai/analytic-geometry/angles-and-orthogonality/2-1-angles", destination: "/ai-ml/math-for-ai/linear-algebra/angles-and-orthogonality/7-1-angles", permanent: true },
      { source: "/ai-ml/math-for-ai/analytic-geometry/angles-and-orthogonality/2-2-orthogonality", destination: "/ai-ml/math-for-ai/linear-algebra/angles-and-orthogonality/7-2-orthogonality", permanent: true },
      { source: "/ai-ml/math-for-ai/analytic-geometry/angles-and-orthogonality/2-3-orthogonal-complements-and-function-spaces", destination: "/ai-ml/math-for-ai/linear-algebra/angles-and-orthogonality/7-3-orthogonal-complements-and-function-spaces", permanent: true },
      { source: "/ai-ml/math-for-ai/analytic-geometry/projections-and-rotations/3-1-projection-onto-a-line", destination: "/ai-ml/math-for-ai/linear-algebra/projections-and-rotations/8-1-projection-onto-a-line", permanent: true },
      { source: "/ai-ml/math-for-ai/analytic-geometry/projections-and-rotations/3-2-projection-onto-a-subspace", destination: "/ai-ml/math-for-ai/linear-algebra/projections-and-rotations/8-2-projection-onto-a-subspace", permanent: true },
      { source: "/ai-ml/math-for-ai/analytic-geometry/projections-and-rotations/3-3-gram-schmidt", destination: "/ai-ml/math-for-ai/linear-algebra/projections-and-rotations/8-4-gram-schmidt", permanent: true },
      { source: "/ai-ml/math-for-ai/analytic-geometry/projections-and-rotations/3-4-rotations", destination: "/ai-ml/math-for-ai/linear-algebra/projections-and-rotations/8-5-rotations", permanent: true },
      { source: "/ai-ml/math-for-ai/matrix-decompositions/determinant-and-trace/1-1-determinant", destination: "/ai-ml/math-for-ai/linear-algebra/determinant-and-trace/9-1-determinant", permanent: true },
      { source: "/ai-ml/math-for-ai/matrix-decompositions/determinant-and-trace/1-2-trace", destination: "/ai-ml/math-for-ai/linear-algebra/determinant-and-trace/9-2-trace", permanent: true },
      { source: "/ai-ml/math-for-ai/matrix-decompositions/eigenvalues-and-eigendecomposition/2-1-eigenvalues-and-eigenvectors", destination: "/ai-ml/math-for-ai/linear-algebra/eigenvalues-and-eigendecomposition/10-1-eigenvalues-and-eigenvectors", permanent: true },
      { source: "/ai-ml/math-for-ai/matrix-decompositions/eigenvalues-and-eigendecomposition/2-2-cholesky-decomposition", destination: "/ai-ml/math-for-ai/linear-algebra/eigenvalues-and-eigendecomposition/10-3-cholesky-decomposition", permanent: true },
      { source: "/ai-ml/math-for-ai/matrix-decompositions/eigenvalues-and-eigendecomposition/2-3-eigendecomposition", destination: "/ai-ml/math-for-ai/linear-algebra/eigenvalues-and-eigendecomposition/10-2-eigendecomposition", permanent: true },
      { source: "/ai-ml/math-for-ai/matrix-decompositions/singular-value-decomposition/3-1-the-svd", destination: "/ai-ml/math-for-ai/linear-algebra/singular-value-decomposition/11-1-the-svd", permanent: true },
      { source: "/ai-ml/math-for-ai/matrix-decompositions/singular-value-decomposition/3-2-low-rank-approximation", destination: "/ai-ml/math-for-ai/linear-algebra/singular-value-decomposition/11-2-low-rank-approximation", permanent: true },
      { source: "/ai-ml/math-for-ai/matrix-decompositions/singular-value-decomposition/3-3-matrix-phylogeny", destination: "/ai-ml/math-for-ai/linear-algebra/singular-value-decomposition/11-3-matrix-phylogeny", permanent: true },
      // Lessons reordered inside the Linear Algebra tab.
      { source: "/ai-ml/math-for-ai/linear-algebra/matrices/2-3-matrix-inverse", destination: "/ai-ml/math-for-ai/linear-algebra/matrices/2-4-matrix-inverse", permanent: true },
      { source: "/ai-ml/math-for-ai/linear-algebra/matrices/2-4-matrices-as-transformations", destination: "/ai-ml/math-for-ai/linear-algebra/matrices/2-3-matrices-as-transformations", permanent: true },
      { source: "/ai-ml/math-for-ai/linear-algebra/systems-of-linear-equations/3-4-least-squares-and-pseudo-inverse", destination: "/ai-ml/math-for-ai/linear-algebra/projections-and-rotations/8-3-least-squares-and-pseudo-inverse", permanent: true },
      { source: "/ai-ml/math-for-ai/linear-algebra/projections-and-rotations/8-3-gram-schmidt", destination: "/ai-ml/math-for-ai/linear-algebra/projections-and-rotations/8-4-gram-schmidt", permanent: true },
      { source: "/ai-ml/math-for-ai/linear-algebra/projections-and-rotations/8-4-rotations", destination: "/ai-ml/math-for-ai/linear-algebra/projections-and-rotations/8-5-rotations", permanent: true },
      { source: "/ai-ml/math-for-ai/linear-algebra/eigenvalues-and-eigendecomposition/10-2-cholesky-decomposition", destination: "/ai-ml/math-for-ai/linear-algebra/eigenvalues-and-eigendecomposition/10-3-cholesky-decomposition", permanent: true },
      { source: "/ai-ml/math-for-ai/linear-algebra/eigenvalues-and-eigendecomposition/10-3-eigendecomposition", destination: "/ai-ml/math-for-ai/linear-algebra/eigenvalues-and-eigendecomposition/10-2-eigendecomposition", permanent: true },
      // Old Machine Learning track URLs (flat lessons) -> academy-format tabs.
      { source: "/ai-ml/machine-learning/fundamentals/ml-foundations", destination: "/ai-ml/machine-learning/foundations/the-machine-learning-landscape/1-1-what-is-machine-learning", permanent: true },
      { source: "/ai-ml/machine-learning/fundamentals/supervised-learning-mastery", destination: "/ai-ml/machine-learning/foundations/the-machine-learning-landscape/1-2-types-of-ml-systems", permanent: true },
      { source: "/ai-ml/machine-learning/fundamentals/unsupervised-learning", destination: "/ai-ml/machine-learning/unsupervised-learning", permanent: true },
      { source: "/ai-ml/machine-learning/fundamentals/model-selection-validation", destination: "/ai-ml/machine-learning/foundations/testing-and-validating/3-2-cross-validation", permanent: true },
      { source: "/ai-ml/machine-learning/fundamentals/bias-variance-tradeoff", destination: "/ai-ml/machine-learning/foundations/main-challenges-of-ml/2-3-the-bias-variance-trade-off", permanent: true },
      { source: "/ai-ml/machine-learning/fundamentals/performance-evaluation", destination: "/ai-ml/machine-learning/supervised-learning/evaluating-classifiers/2-1-accuracy-and-the-confusion-matrix", permanent: true },
      { source: "/ai-ml/machine-learning/fundamentals/feature-engineering-ml", destination: "/ai-ml/machine-learning/foundations/an-end-to-end-ml-project/4-5-feature-engineering", permanent: true },
      { source: "/ai-ml/machine-learning/algorithms/linear-models-deep-dive", destination: "/ai-ml/machine-learning/supervised-learning/linear-regression/3-1-the-linear-model", permanent: true },
      { source: "/ai-ml/machine-learning/algorithms/tree-based-algorithms", destination: "/ai-ml/machine-learning/classic-algorithms/decision-trees/2-1-training-and-visualizing-a-tree", permanent: true },
      { source: "/ai-ml/machine-learning/algorithms/ensemble-methods", destination: "/ai-ml/machine-learning/classic-algorithms/ensemble-learning/3-1-voting-classifiers", permanent: true },
      { source: "/ai-ml/machine-learning/algorithms/support-vector-machines", destination: "/ai-ml/machine-learning/classic-algorithms/support-vector-machines/1-1-linear-svm-classification", permanent: true },
      { source: "/ai-ml/machine-learning/algorithms/probabilistic-models", destination: "/ai-ml/machine-learning/classic-algorithms/instance-based-and-probabilistic-models/4-2-naive-bayes", permanent: true },
      { source: "/ai-ml/machine-learning/algorithms/instance-based-learning", destination: "/ai-ml/machine-learning/classic-algorithms/instance-based-and-probabilistic-models/4-1-k-nearest-neighbors", permanent: true },
      { source: "/ai-ml/machine-learning/algorithms/clustering-algorithms", destination: "/ai-ml/machine-learning/unsupervised-learning/clustering/2-1-k-means", permanent: true },
      { source: "/ai-ml/machine-learning/algorithms/optimization-ml", destination: "/ai-ml/machine-learning/supervised-learning/linear-regression/3-3-gradient-descent", permanent: true },
      { source: "/ai-ml/machine-learning/advanced-ml/transfer-learning", destination: "/ai-ml/machine-learning/advanced-production-ml/learning-beyond-one-task/1-1-transfer-learning", permanent: true },
      { source: "/ai-ml/machine-learning/advanced-ml/multi-task-learning", destination: "/ai-ml/machine-learning/advanced-production-ml/learning-beyond-one-task/1-2-multi-task-learning", permanent: true },
      { source: "/ai-ml/machine-learning/advanced-ml/meta-learning", destination: "/ai-ml/machine-learning/advanced-production-ml/learning-beyond-one-task/1-3-meta-learning", permanent: true },
      { source: "/ai-ml/machine-learning/advanced-ml/online-learning", destination: "/ai-ml/machine-learning/advanced-production-ml/specialized-learning-settings/2-1-online-learning", permanent: true },
      { source: "/ai-ml/machine-learning/advanced-ml/automated-machine-learning", destination: "/ai-ml/machine-learning/advanced-production-ml/specialized-learning-settings/2-2-automated-ml", permanent: true },
      { source: "/ai-ml/machine-learning/advanced-ml/bayesian-machine-learning", destination: "/ai-ml/machine-learning/advanced-production-ml/specialized-learning-settings/2-3-bayesian-machine-learning", permanent: true },
      { source: "/ai-ml/machine-learning/advanced-ml/causal-inference", destination: "/ai-ml/machine-learning/advanced-production-ml/specialized-learning-settings/2-4-causal-inference", permanent: true },
      { source: "/ai-ml/machine-learning/advanced-ml/federated-learning", destination: "/ai-ml/machine-learning/advanced-production-ml/specialized-learning-settings/2-5-federated-learning", permanent: true },
      { source: "/ai-ml/machine-learning/production-ml/mlops-fundamentals", destination: "/ai-ml/machine-learning/advanced-production-ml/ml-in-production/3-1-mlops-fundamentals", permanent: true },
      { source: "/ai-ml/machine-learning/production-ml/model-deployment-strategies", destination: "/ai-ml/machine-learning/advanced-production-ml/ml-in-production/3-2-model-deployment-strategies", permanent: true },
      { source: "/ai-ml/machine-learning/production-ml/ml-model-monitoring", destination: "/ai-ml/machine-learning/advanced-production-ml/ml-in-production/3-3-model-monitoring", permanent: true },
      { source: "/ai-ml/machine-learning/production-ml/ab-testing-ml", destination: "/ai-ml/machine-learning/advanced-production-ml/ml-in-production/3-4-ab-testing-for-ml", permanent: true },
      { source: "/ai-ml/machine-learning/production-ml/scalable-ml-systems", destination: "/ai-ml/machine-learning/advanced-production-ml/ml-in-production/3-5-scalable-ml-systems", permanent: true },
      { source: "/ai-ml/machine-learning/production-ml/edge-machine-learning", destination: "/ai-ml/machine-learning/advanced-production-ml/ml-in-production/3-6-edge-ml", permanent: true },
      { source: "/ai-ml/machine-learning/fundamentals", destination: "/ai-ml/machine-learning/foundations", permanent: true },
      { source: "/ai-ml/machine-learning/algorithms", destination: "/ai-ml/machine-learning/classic-algorithms", permanent: true },
      { source: "/ai-ml/machine-learning/advanced-ml", destination: "/ai-ml/machine-learning/advanced-production-ml", permanent: true },
      { source: "/ai-ml/machine-learning/production-ml", destination: "/ai-ml/machine-learning/advanced-production-ml", permanent: true },
      { source: "/ai-ml/machine-learning/core-concepts", destination: "/ai-ml/machine-learning/foundations", permanent: true },
      { source: "/ai-ml/machine-learning/evaluation", destination: "/ai-ml/machine-learning/supervised-learning/evaluating-classifiers/2-1-accuracy-and-the-confusion-matrix", permanent: true },
      { source: "/ai-ml/machine-learning/regularization", destination: "/ai-ml/machine-learning/supervised-learning/regularized-linear-models/4-1-ridge-regression", permanent: true },
      { source: "/ai-ml/machine-learning/loss-and-optimization", destination: "/ai-ml/machine-learning/supervised-learning/linear-regression/3-3-gradient-descent", permanent: true },
      { source: "/ai-ml/machine-learning/fundamentals/:topic*", destination: "/ai-ml/machine-learning/foundations", permanent: true },
      { source: "/ai-ml/machine-learning/algorithms/:topic*", destination: "/ai-ml/machine-learning/classic-algorithms", permanent: true },
      { source: "/ai-ml/machine-learning/advanced-ml/:topic*", destination: "/ai-ml/machine-learning/advanced-production-ml", permanent: true },
      { source: "/ai-ml/machine-learning/production-ml/:topic*", destination: "/ai-ml/machine-learning/advanced-production-ml", permanent: true },
      {
        source: "/academy/ml/:path*",
        destination: "/ai-ml/machine-learning/:path*",
        permanent: true,
      },
      ...LEGACY_TRACK_REDIRECTS,
      // Old Deep Learning placeholder URLs -> academy-format tabs.
      { source: "/ai-ml/deep-learning/transformers/attention-mechanism", destination: "/ai-ml/deep-learning/sequences-and-transformers/attention-and-transformers/4-1-attention-mechanisms", permanent: true },
      { source: "/ai-ml/deep-learning/transformers", destination: "/ai-ml/deep-learning/sequences-and-transformers/attention-and-transformers/4-4-the-transformer-architecture", permanent: true },
      { source: "/ai-ml/deep-learning/cnns", destination: "/ai-ml/deep-learning/computer-vision", permanent: true },
      { source: "/ai-ml/deep-learning/training", destination: "/ai-ml/deep-learning/training-deep-networks", permanent: true },
      { source: "/ai-ml/deep-learning/training-optimization", destination: "/ai-ml/deep-learning/training-deep-networks", permanent: true },
      { source: "/ai-ml/deep-learning/training-optimization/:topic*", destination: "/ai-ml/deep-learning/training-deep-networks", permanent: true },
      { source: "/ai-ml/deep-learning/modern-architectures", destination: "/ai-ml/deep-learning/reinforcement-and-frontier", permanent: true },
      { source: "/ai-ml/deep-learning/modern-architectures/:topic*", destination: "/ai-ml/deep-learning/reinforcement-and-frontier", permanent: true },
      { source: "/ai-ml/deep-learning/generative-models", destination: "/ai-ml/deep-learning/generative-deep-learning", permanent: true },
      { source: "/ai-ml/deep-learning/generative-ai", destination: "/ai-ml/deep-learning/generative-deep-learning", permanent: true },
      { source: "/ai-ml/deep-learning/generative-ai/:topic*", destination: "/ai-ml/deep-learning/generative-deep-learning", permanent: true },
      { source: "/ai-ml/deep-learning/neural-networks/:topic", destination: "/ai-ml/deep-learning/neural-networks", permanent: true },
      {
        source: "/academy/dl/:path*",
        destination: "/ai-ml/deep-learning/:path*",
        permanent: true,
      },
      {
        source: "/academy/ai-ml/:path*",
        destination: "/ai-ml/math-for-ai/:path*",
        permanent: true,
      },
      {
        source: "/practical-viva",
        destination: "/practicals",
        permanent: false,
      },
      {
        source: "/academy/matric",
        destination: "/academy/9th",
        permanent: true,
      },
      {
        source: "/academy/fsc",
        destination: "/academy/11th",
        permanent: true,
      },
    ];
  },
};

const withMDX = createMDX({
  extension: /\.mdx?$/,
  options: {
    remarkPlugins: [],
    rehypePlugins: [],
    // This is key - don't pass complex objects here
    providerImportSource: "next-mdx-import-source-file",
  },
});

export default withMDX(nextConfig);
