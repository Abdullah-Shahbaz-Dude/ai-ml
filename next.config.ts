import type { NextConfig } from "next";
import createMDX from "@next/mdx";

/** @type {import('@next/mdx').NextConfigWithMDX} */
const nextConfig: NextConfig = {
  pageExtensions: ["ts", "tsx", "md", "mdx"],

  experimental: {
    mdxRs: true,
  },

  outputFileTracingIncludes: {
    "/academy/**": ["./content/academy/**/*"],
    "/ai-ml/math-for-ai/**": ["./content/academy/ai-ml/**/*"],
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
      {
        source: "/academy/ai-ml/:path*",
        destination: "/ai-ml/math-for-ai/:path*",
        permanent: true,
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
