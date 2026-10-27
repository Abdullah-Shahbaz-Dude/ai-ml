export type TrackKey = "aiml" | "stem" | "crosswalk";
export type ViewMode = "cards" | "flowchart";
export type DifficultyLevel = "all" | "beginner" | "intermediate" | "advanced";

export interface VisualRoadmapNode {
  id: string;
  step: string;
  title: string;
  level: "beginner" | "intermediate" | "advanced";
  levelLabel: string;
  description: string;
  keySkills: string[];
  lessonHref: string;
  labSlug?: string;
  labTitle?: string;
  hasVideo?: boolean;
  videoSlug?: string;
}

export interface AimlPhase {
  id: string;
  num: string;
  horizon: "bedrock" | "intelligence" | "frontier";
  horizonLabel: string;
  title: string;
  badge: string;
  scope: string;
  duration: string;
  description: string;
  href: string;
  labSlug?: string;
  labTitle?: string;
  highlights: string[];
  mermaidSnippet: string;
  tierMermaidSnippets?: {
    beginner?: string;
    intermediate?: string;
    advanced?: string;
  };
  visualRoadmapNodes: VisualRoadmapNode[];
}

export interface StemGradeStage {
  id: string;
  grade: "9th" | "10th" | "11th" | "12th";
  levelName: string;
  examBoard: string;
  subtitle: string;
  scope: string;
  description: string;
  href: string;
  labSlug: string;
  labTitle: string;
  mermaidSnippet: string;
  tierMermaidSnippets?: {
    beginner?: string;
    intermediate?: string;
    advanced?: string;
  };
  visualRoadmapNodes: VisualRoadmapNode[];
  subjects: {
    name: string;
    topicsCount: string;
    coreHighlights: string;
    icon: string;
  }[];
}

export interface StemAiBridge {
  schoolTopic: string;
  schoolGrade: string;
  bridgeMechanism: string;
  aiApplication: string;
  aiFramework: string;
  labSlug: string;
}

export const TIER_DEFINITIONS: Record<
  DifficultyLevel,
  { label: string; badge: string; description: string }
> = {
  all: {
    label: "All Learning Stages",
    badge: "Full Architecture",
    description:
      "End-to-end panoramic architecture connecting foundational bedrock to scalable production systems.",
  },
  beginner: {
    label: "Basic / Beginner Bedrock",
    badge: "🌱 Basic Tier",
    description:
      "Foundational syntax, mathematical spaces, SI units, and first-principles definitions.",
  },
  intermediate: {
    label: "Intermediate Architecture",
    badge: "⚡ Intermediate Tier",
    description:
      "Algorithmic workflows, computational autograd DAGs, loss optimization, and derivations.",
  },
  advanced: {
    label: "Advanced / Production Systems",
    badge: "🚀 Advanced Tier",
    description:
      "High-throughput inference, low-precision quantization, distributed clusters, and quantum physics.",
  },
};

/* =========================================================================
   1. DATA REGISTRIES: AI/ML CAREER ROADMAP (10 PHASES)
   ========================================================================= */
export const AIML_PHASES: AimlPhase[] = [
  {
    id: "phase-python",
    num: "01",
    horizon: "bedrock",
    horizonLabel: "Bedrock Foundations",
    title: "Python Architecture & Computational Bedrock",
    badge: "PHASE 01 • COMPUTATIONAL BEDROCK",
    scope: "32 Units · 18 Hours · In-Browser Pyodide",
    duration: "4–6 Weeks",
    description:
      "Master Python from first principles. Deep-dive into CPython memory layouts, PyObject pointer arrays, reference counting garbage collection, generators, and asynchronous event loops.",
    href: "/ai-ml/python",
    labSlug: "sorting-algorithms",
    labTitle: "Sorting Algorithms Benchmark",
    highlights: [
      "PyObject memory allocation & heap pointer structures",
      "Dunder protocol implementations (__iter__, __next__, __call__)",
      "Asyncio event loops, coroutine mechanics, and thread pools",
    ],
    mermaidSnippet: `flowchart TD
      subgraph P1 ["Phase 1: Computational & Python Bedrock"]
        subgraph B1 ["🌱 Basic / Beginner Bedrock"]
          P1_1["1.1 Python 3.12 Core Syntax & Control Loops"]
          P1_2["1.2 Functional Primitives & Dynamic Typing Rules"]
        end
        subgraph B2 ["⚡ Intermediate Architecture"]
          P1_3["1.3 OOP Class Hierarchies & Prototypes"]
          P1_4["1.4 Dunder Protocols (__iter__, __next__, __call__)"]
        end
        subgraph B3 ["🚀 Advanced Systems"]
          P1_5["1.5 CPython Memory Internals & Heap Pointers"]
          P1_6["1.6 Asyncio Event Loops & Pyodide WASM Runtime"]
        end
      end
      P1_1 --> P1_2
      P1_2 --> P1_3
      P1_3 --> P1_4
      P1_4 --> P1_5
      P1_5 --> P1_6

      style P1 fill:#f0fdf4,stroke:#16a34a,stroke-width:3px
      style B1 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
      style B2 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
      style B3 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
      style P1_1 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P1_2 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P1_3 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P1_4 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P1_5 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P1_6 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      linkStyle default stroke:#7c3aed,stroke-width:2.5px`,
    tierMermaidSnippets: {
      beginner: `flowchart TD
        subgraph B1 ["🌱 Basic / Beginner Bedrock — Python Syntax & Primitives"]
          P1_1["1.1 Python 3.12 Core Syntax & Control Loops"]
          P1_2["1.2 Functional Primitives & Dynamic Typing Rules"]
        end
        P1_1 --> P1_2
        style B1 fill:#f0fdf4,stroke:#16a34a,stroke-width:3px
        style P1_1 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
        style P1_2 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
        linkStyle default stroke:#16a34a,stroke-width:2.5px`,
      intermediate: `flowchart TD
        subgraph B2 ["⚡ Intermediate Architecture — OOP & Protocols"]
          P1_3["1.3 OOP Class Hierarchies & Prototypes"]
          P1_4["1.4 Dunder Protocols (__iter__, __next__, __call__)"]
        end
        P1_3 --> P1_4
        style B2 fill:#eff6ff,stroke:#2563eb,stroke-width:3px
        style P1_3 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
        style P1_4 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
        linkStyle default stroke:#2563eb,stroke-width:2.5px`,
      advanced: `flowchart TD
        subgraph B3 ["🚀 Advanced Systems — CPython Heap & Asyncio"]
          P1_5["1.5 CPython Memory Internals & Heap Pointers"]
          P1_6["1.6 Asyncio Event Loops & Pyodide WASM Runtime"]
        end
        P1_5 --> P1_6
        style B3 fill:#faf5ff,stroke:#9333ea,stroke-width:3px
        style P1_5 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
        style P1_6 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
        linkStyle default stroke:#9333ea,stroke-width:2.5px`,
    },
    visualRoadmapNodes: [
      {
        id: "P1_1",
        step: "01.1",
        title: "Python 3.12 Core Syntax, Primitives & Control Flow",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Write clean, vectorized Python syntax, dynamic typing rules, loop mechanics, and functional scopes.",
        keySkills: ["Dynamic Typing", "Control Loops", "f-strings", "Function Scopes"],
        lessonHref: "/ai-ml/python/foundations/syntax-basics/2-1-statements-indentation-and-comments",
        labSlug: "sorting-algorithms",
        labTitle: "Sorting Algorithms Benchmark",
        hasVideo: false,
      },
      {
        id: "P1_2",
        step: "01.2",
        title: "Functional Primitives & Dynamic Typing Rules",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Understand immutability, first-class functions, closures, list comprehensions, and lambda expressions.",
        keySkills: ["Closures", "Higher-Order Functions", "Lambdas", "Comprehensions"],
        lessonHref: "/ai-ml/python/data-types-and-operators",
        hasVideo: false,
      },
      {
        id: "P1_3",
        step: "01.3",
        title: "Object-Oriented Architecture & Inheritance Trees",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Build modular class hierarchies, encapsulation, and composition patterns used in PyTorch nn.Module.",
        keySkills: ["Custom Classes", "Inheritance", "MRO (Method Resolution Order)", "Mixins"],
        lessonHref: "/ai-ml/python/object-oriented-python",
        hasVideo: false,
      },
      {
        id: "P1_4",
        step: "01.4",
        title: "Dunder Magic Protocols (__iter__, __next__, __call__)",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Implement custom container protocols, iterators, generators, and callable instances.",
        keySkills: ["__iter__ & __next__", "__call__ Prototypes", "Context Managers", "__getitem__"],
        lessonHref: "/ai-ml/python/object-oriented-python",
        hasVideo: false,
      },
      {
        id: "P1_5",
        step: "01.5",
        title: "CPython Memory Layouts, PyObject Pointers & GC",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Unpack C-level pointer structs, reference counting, cycle detection garbage collection, and memory profiling.",
        keySkills: ["PyObject Memory Layout", "Reference Counting", "Cyclic GC", "Pointer Arrays"],
        lessonHref: "/ai-ml/python",
        hasVideo: false,
      },
      {
        id: "P1_6",
        step: "01.6",
        title: "Asyncio Event Loops, Non-Blocking Coroutines & Pyodide",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Architect cooperative multitasking event loops, asynchronous task pools, and WebAssembly in-browser execution.",
        keySkills: ["Asyncio Event Loop", "Coroutines (async/await)", "Task Pools", "In-Browser Pyodide WASM"],
        lessonHref: "/ai-ml/python",
        hasVideo: false,
      },
    ],
  },
  {
    id: "phase-math",
    num: "02",
    horizon: "bedrock",
    horizonLabel: "Bedrock Foundations",
    title: "Linear Algebra & Geometric Spaces for AI",
    badge: "PHASE 02 • MATHEMATICAL FOUNDATIONS",
    scope: "28 Units · 22 Hours · Matrix Calculus",
    duration: "4–6 Weeks",
    description:
      "Develop intuitive geometric mastery over vector spaces, dot products, projections, matrix transformations, eigenvalues, Singular Value Decomposition (SVD), and multivariate gradients.",
    href: "/ai-ml/math-for-ai",
    labSlug: "matrix-transform",
    labTitle: "2D Linear Transformations & Eigenvectors",
    highlights: [
      "Vector spaces, basis spans, and geometric orthogonal projections",
      "Eigenvector decompositions and SVD dimensional compression",
      "Multivariate chain rule, Jacobians, and gradient descent optimization",
    ],
    mermaidSnippet: `flowchart TD
      subgraph P2 ["Phase 2: Mathematical Bedrock & Vector Spaces"]
        subgraph B1 ["🌱 Basic / Beginner Bedrock"]
          P2_1["2.1 Vector Spaces, Basis Spans & Dot Products"]
          P2_2["2.2 Orthogonal Projections & Vector Norms L1/L2"]
        end
        subgraph B2 ["⚡ Intermediate Architecture"]
          P2_3["2.3 2D & 3D Matrix Transformations & Determinants"]
          P2_4["2.4 Matrix Inverses, Rank-Nullity & GEMM Operations"]
        end
        subgraph B3 ["🚀 Advanced Systems"]
          P2_5["2.5 Eigenvalues, Eigenvectors & SVD Compression"]
          P2_6["2.6 Multivariate Jacobians, Hessians & Gradient Descent"]
        end
      end
      P2_1 --> P2_2
      P2_2 --> P2_3
      P2_3 --> P2_4
      P2_4 --> P2_5
      P2_5 --> P2_6

      style P2 fill:#f0fdf4,stroke:#16a34a,stroke-width:3px
      style B1 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
      style B2 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
      style B3 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
      style P2_1 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P2_2 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P2_3 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P2_4 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P2_5 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P2_6 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      linkStyle default stroke:#7c3aed,stroke-width:2.5px`,
    tierMermaidSnippets: {
      beginner: `flowchart TD
        subgraph B1 ["🌱 Basic / Beginner Bedrock — Vectors & Spaces"]
          P2_1["2.1 Vector Spaces, Basis Spans & Dot Products"]
          P2_2["2.2 Orthogonal Projections & Vector Norms L1/L2"]
        end
        P2_1 --> P2_2
        style B1 fill:#f0fdf4,stroke:#16a34a,stroke-width:3px
        style P2_1 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
        style P2_2 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
        linkStyle default stroke:#16a34a,stroke-width:2.5px`,
      intermediate: `flowchart TD
        subgraph B2 ["⚡ Intermediate Architecture — Matrices & GEMM"]
          P2_3["2.3 2D & 3D Matrix Transformations & Determinants"]
          P2_4["2.4 Matrix Inverses, Rank-Nullity & GEMM Operations"]
        end
        P2_3 --> P2_4
        style B2 fill:#eff6ff,stroke:#2563eb,stroke-width:3px
        style P2_3 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
        style P2_4 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
        linkStyle default stroke:#2563eb,stroke-width:2.5px`,
      advanced: `flowchart TD
        subgraph B3 ["🚀 Advanced Systems — Eigenvectors & Jacobians"]
          P2_5["2.5 Eigenvalues, Eigenvectors & SVD Compression"]
          P2_6["2.6 Multivariate Jacobians, Hessians & Gradient Descent"]
        end
        P2_5 --> P2_6
        style B3 fill:#faf5ff,stroke:#9333ea,stroke-width:3px
        style P2_5 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
        style P2_6 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
        linkStyle default stroke:#9333ea,stroke-width:2.5px`,
    },
    visualRoadmapNodes: [
      {
        id: "P2_1",
        step: "02.1",
        title: "Vector Spaces, Basis Spans & Dot Products",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Master vector arithmetic, basis spans, linear independence, and geometric dot products in n-dimensional space.",
        keySkills: ["Vector Projections", "Dot Product Formula", "Linear Independence", "L1 / L2 Norms"],
        lessonHref: "/ai-ml/math-for-ai/linear-algebra/vectors/1-3-dot-product",
        labSlug: "vector-projection",
        labTitle: "Vector Projections & Dot Products",
        hasVideo: false,
      },
      {
        id: "P2_2",
        step: "02.2",
        title: "Orthogonal Projections & Vector Norms (L1 / L2 / Linf)",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Derive orthogonal shadow projections, Cauchy-Schwarz inequality, and unit norm geometries.",
        keySkills: ["Orthogonal Decomposition", "Cauchy-Schwarz", "Unit Spheres", "Distance Metrics"],
        lessonHref: "/ai-ml/math-for-ai/linear-algebra",
        hasVideo: false,
      },
      {
        id: "P2_3",
        step: "02.3",
        title: "Matrix Transformations, Determinants & Spatial Shears",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Understand how matrices act as linear spatial operators that stretch, shear, and rotate multidimensional coordinates.",
        keySkills: ["Matrix Multiplication GEMM", "Determinant Volumes", "Rank-Nullity", "Spatial Rotations"],
        lessonHref: "/ai-ml/math-for-ai/matrix-mixing-eigenvectors",
        labSlug: "matrix-transform",
        labTitle: "2D Linear Transformations & Eigenvectors",
        hasVideo: false,
      },
      {
        id: "P2_4",
        step: "02.4",
        title: "Matrix Inverses, Rank-Nullity & Tensor Contractions",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Evaluate matrix rank, Gaussian elimination, matrix inverses, and tensor contractions used in GPUs.",
        keySkills: ["Gaussian Elimination", "Matrix Inverse", "Rank-Nullity Theorem", "Tensor Dot"],
        lessonHref: "/ai-ml/math-for-ai/linear-algebra",
        hasVideo: false,
      },
      {
        id: "P2_5",
        step: "02.5",
        title: "Eigenvalues, Eigenvectors & SVD Dimensional Compression",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Unpack invariant transformation axes, PCA dimensional compression, and singular value decomposition matrices.",
        keySkills: ["Eigenvalues Av=λv", "SVD Compression", "Principal Component Analysis", "Spectral Theorem"],
        lessonHref: "/ai-ml/math-for-ai/linear-algebra/eigenvalues-and-eigendecomposition/10-1-eigenvalues-and-eigenvectors",
        labSlug: "matrix-transform",
        labTitle: "2D Linear Transformations & Eigenvectors",
        hasVideo: true,
        videoSlug: "eigenvectors-intuition",
      },
      {
        id: "P2_6",
        step: "02.6",
        title: "Multivariate Jacobians, Hessians & Gradient Optimization",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Derive multivariable chain rules, partial derivatives, Jacobian matrices, and Hessian curvature bounds.",
        keySkills: ["Jacobian Matrix", "Hessian Curvature", "Convexity Bounds", "Gradient Descent"],
        lessonHref: "/ai-ml/math-for-ai/calculus",
        hasVideo: false,
      },
    ],
  },
  {
    id: "phase-data",
    num: "03",
    horizon: "bedrock",
    horizonLabel: "Bedrock Foundations",
    title: "Data Handling, Ingestion & Preprocessing",
    badge: "PHASE 03 • DATA SYSTEMS",
    scope: "16 Units · 12 Hours · ETL & Pipelines",
    duration: "2–3 Weeks",
    description:
      "Build resilient data preprocessing pipelines: feature normalization, categorical encoding, missing value imputation, schema validation, and high-throughput data loading.",
    href: "/ai-ml/data-handling",
    labSlug: "normal-dist",
    labTitle: "Gaussian Distribution & Variance",
    highlights: [
      "Missing data strategies: imputation, masking, and variance preservation",
      "Feature scaling, target encoding, and outlier sensitivity bounds",
      "High-throughput batching and data streaming pipelines",
    ],
    mermaidSnippet: `flowchart TD
      subgraph P3 ["Phase 3: Data Systems & Preprocessing"]
        subgraph B1 ["🌱 Basic / Beginner Bedrock"]
          P3_1["3.1 Data Ingestion, CSV/Parquet & Cleaning"]
          P3_2["3.2 Missing Values & Variance Preservation"]
        end
        subgraph B2 ["⚡ Intermediate Architecture"]
          P3_3["3.3 Feature Normalization (Z-Score & MinMax)"]
          P3_4["3.4 Categorical One-Hot & Target Encodings"]
        end
        subgraph B3 ["🚀 Advanced Systems"]
          P3_5["3.5 High-Throughput Streaming & Arrow Memory"]
          P3_6["3.6 Distributed Sharding & Zero-Copy Loading"]
        end
      end
      P3_1 --> P3_2
      P3_2 --> P3_3
      P3_3 --> P3_4
      P3_4 --> P3_5
      P3_5 --> P3_6

      style P3 fill:#f0fdf4,stroke:#16a34a,stroke-width:3px
      style B1 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
      style B2 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
      style B3 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
      style P3_1 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P3_2 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P3_3 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P3_4 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P3_5 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P3_6 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      linkStyle default stroke:#7c3aed,stroke-width:2.5px`,
    tierMermaidSnippets: {
      beginner: `flowchart TD
        subgraph B1 ["🌱 Basic / Beginner Bedrock — Cleaning & Missing Values"]
          P3_1["3.1 Data Ingestion, CSV/Parquet & Cleaning"]
          P3_2["3.2 Missing Values & Variance Preservation"]
        end
        P3_1 --> P3_2
        style B1 fill:#f0fdf4,stroke:#16a34a,stroke-width:3px
        style P3_1 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
        style P3_2 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
        linkStyle default stroke:#16a34a,stroke-width:2.5px`,
      intermediate: `flowchart TD
        subgraph B2 ["⚡ Intermediate Architecture — Scaling & Encodings"]
          P3_3["3.3 Feature Normalization (Z-Score & MinMax)"]
          P3_4["3.4 Categorical One-Hot & Target Encodings"]
        end
        P3_3 --> P3_4
        style B2 fill:#eff6ff,stroke:#2563eb,stroke-width:3px
        style P3_3 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
        style P3_4 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
        linkStyle default stroke:#2563eb,stroke-width:2.5px`,
      advanced: `flowchart TD
        subgraph B3 ["🚀 Advanced Systems — Arrow & Zero-Copy ETL"]
          P3_5["3.5 High-Throughput Streaming & Arrow Memory"]
          P3_6["3.6 Distributed Sharding & Zero-Copy Loading"]
        end
        P3_5 --> P3_6
        style B3 fill:#faf5ff,stroke:#9333ea,stroke-width:3px
        style P3_5 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
        style P3_6 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
        linkStyle default stroke:#9333ea,stroke-width:2.5px`,
    },
    visualRoadmapNodes: [
      {
        id: "P3_1",
        step: "03.1",
        title: "Data Ingestion, CSV/Parquet & Schema Validation",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Load tabular datasets, handle corrupt records, and preserve distribution statistics across missing attributes.",
        keySkills: ["Pandas / Polars DataFrames", "Missing Value Imputation", "Outlier Truncation", "Schema Validation"],
        lessonHref: "/ai-ml/data-handling/cleaning-and-wrangling",
        hasVideo: false,
      },
      {
        id: "P3_2",
        step: "03.2",
        title: "Missing Value Imputation & Variance Preservation",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Apply median, KNN, and iterative MICE imputation without collapsing feature variance.",
        keySkills: ["Mean/Median Imputation", "KNN Imputation", "MICE Algorithms", "Missing Indicator Masks"],
        lessonHref: "/ai-ml/data-handling/cleaning-and-wrangling",
        hasVideo: false,
      },
      {
        id: "P3_3",
        step: "03.3",
        title: "Feature Normalization, Scaling & Gaussian Distributions",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Transform raw non-linear data into zero-centered, normalized Gaussian distributions suitable for deep neural networks.",
        keySkills: ["StandardScaler (Z-Score)", "MinMax Normalization", "RobustScaler (IQR)", "Box-Cox Transform"],
        lessonHref: "/ai-ml/data-handling/visualization-and-pipelines/pipelines/2-1-preparing-features-for-ml",
        labSlug: "normal-dist",
        labTitle: "Gaussian Distribution & Variance",
        hasVideo: false,
      },
      {
        id: "P3_4",
        step: "03.4",
        title: "Categorical Encodings, One-Hot & Target Smoothing",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Encode high-cardinality nominal variables into dense representations while avoiding target leakage.",
        keySkills: ["One-Hot Encoding", "Target Encoding", "Weight of Evidence (WoE)", "Feature Crosses"],
        lessonHref: "/ai-ml/data-handling/visualization-and-pipelines/pipelines/2-1-preparing-features-for-ml",
        hasVideo: false,
      },
      {
        id: "P3_5",
        step: "03.5",
        title: "High-Throughput ETL Pipelines & Apache Arrow Memory",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Construct zero-copy columnar data loading pipelines capable of saturating multi-GPU deep learning training clusters.",
        keySkills: ["Parquet Columnar Format", "Apache Arrow In-Memory", "Batched Streaming DataLoaders", "Zero-Copy IPC"],
        lessonHref: "/ai-ml/data-handling/visualization-and-pipelines/pipelines/2-3-scaling-up-polars-dask-and-spark",
        hasVideo: false,
      },
      {
        id: "P3_6",
        step: "03.6",
        title: "Distributed Data Sharding & Prefetch Streaming",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Implement deterministic sharding, buffer shuffling, and multi-threaded background workers for PyTorch pipelines.",
        keySkills: ["DataLoader Workers", "Prefetch Buffering", "Deterministic Sharding", "RAM Memory Pinning"],
        lessonHref: "/ai-ml/data-handling/visualization-and-pipelines/pipelines/2-3-scaling-up-polars-dask-and-spark",
        hasVideo: false,
      },
    ],
  },
  {
    id: "phase-ml",
    num: "04",
    horizon: "intelligence",
    horizonLabel: "Core Machine Learning",
    title: "Classical Machine Learning & Loss Surfaces",
    badge: "PHASE 04 • STATISTICAL LEARNING",
    scope: "36 Units · 26 Hours · Classical & Modern",
    duration: "5–7 Weeks",
    description:
      "Study machine learning from statistical bedrock: linear and logistic regression, decision trees, random forests, boosting ensembles, loss landscapes, and regularization bounds.",
    href: "/ai-ml/machine-learning",
    labSlug: "optimizer-arena",
    labTitle: "Optimizer Arena: Loss Landscapes & Descent",
    highlights: [
      "Ordinary least squares derivation and convex loss formulations",
      "L1 Lasso vs. L2 Ridge sparsity proofs and bias-variance tradeoff",
      "Ensemble mechanics: bagging, random forests, and gradient boosting",
    ],
    mermaidSnippet: `flowchart TD
      subgraph P4 ["Phase 4: Statistical Learning & Convex Losses"]
        subgraph B1 ["🌱 Basic / Beginner Bedrock"]
          P4_1["4.1 Ordinary Least Squares (OLS) Closed-Form Proof"]
          P4_2["4.2 Logistic Regression & Sigmoid Decision Bounds"]
        end
        subgraph B2 ["⚡ Intermediate Architecture"]
          P4_3["4.3 Decision Trees & Information Gain (Entropy / Gini)"]
          P4_4["4.4 L1 Lasso vs L2 Ridge Regularization Bounds"]
        end
        subgraph B3 ["🚀 Advanced Systems"]
          P4_5["4.5 Gradient Boosting: XGBoost & LightGBM Ensembles"]
          P4_6["4.6 Loss Landscapes, Saddle Points & Optimizers"]
        end
      end
      P4_1 --> P4_2
      P4_2 --> P4_3
      P4_3 --> P4_4
      P4_4 --> P4_5
      P4_5 --> P4_6

      style P4 fill:#eff6ff,stroke:#2563eb,stroke-width:3px
      style B1 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
      style B2 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
      style B3 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
      style P4_1 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P4_2 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P4_3 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P4_4 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P4_5 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P4_6 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      linkStyle default stroke:#7c3aed,stroke-width:2.5px`,
    tierMermaidSnippets: {
      beginner: `flowchart TD
        subgraph B1 ["🌱 Basic / Beginner Bedrock — Linear & Logistic OLS"]
          P4_1["4.1 Ordinary Least Squares (OLS) Closed-Form Proof"]
          P4_2["4.2 Logistic Regression & Sigmoid Decision Bounds"]
        end
        P4_1 --> P4_2
        style B1 fill:#f0fdf4,stroke:#16a34a,stroke-width:3px
        style P4_1 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
        style P4_2 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
        linkStyle default stroke:#16a34a,stroke-width:2.5px`,
      intermediate: `flowchart TD
        subgraph B2 ["⚡ Intermediate Architecture — Trees & Regularization"]
          P4_3["4.3 Decision Trees & Information Gain (Entropy / Gini)"]
          P4_4["4.4 L1 Lasso vs L2 Ridge Regularization Bounds"]
        end
        P4_3 --> P4_4
        style B2 fill:#eff6ff,stroke:#2563eb,stroke-width:3px
        style P4_3 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
        style P4_4 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
        linkStyle default stroke:#2563eb,stroke-width:2.5px`,
      advanced: `flowchart TD
        subgraph B3 ["🚀 Advanced Systems — Boosting & Loss Landscapes"]
          P4_5["4.5 Gradient Boosting: XGBoost & LightGBM Ensembles"]
          P4_6["4.6 Loss Landscapes, Saddle Points & Optimizers"]
        end
        P4_5 --> P4_6
        style B3 fill:#faf5ff,stroke:#9333ea,stroke-width:3px
        style P4_5 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
        style P4_6 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
        linkStyle default stroke:#9333ea,stroke-width:2.5px`,
    },
    visualRoadmapNodes: [
      {
        id: "P4_1",
        step: "04.1",
        title: "Linear Regression with Closed-Form OLS Derivation",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Derive linear models from first principles with normal equations (X^T X)^-1 X^T y and residual sum of squares.",
        keySkills: ["Ordinary Least Squares Proof", "MSE Loss Convexity", "Residual Diagnostics", "Normal Equations"],
        lessonHref: "/ai-ml/machine-learning/foundations",
        hasVideo: false,
      },
      {
        id: "P4_2",
        step: "04.2",
        title: "Logistic Regression & Sigmoid Decision Boundaries",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Map unbounded logits to [0,1] probabilities using the logistic sigmoid and derive binary cross-entropy loss.",
        keySkills: ["Sigmoid Activation", "Log-Odds Logits", "Binary Cross-Entropy", "Decision Thresholds"],
        lessonHref: "/ai-ml/machine-learning/foundations",
        hasVideo: false,
      },
      {
        id: "P4_3",
        step: "04.3",
        title: "Decision Trees, Entropy & Random Forest Bagging",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Construct recursive feature space partitions using Shannon entropy, Gini impurity, and bootstrap bagging.",
        keySkills: ["Information Gain", "Gini Impurity", "Bootstrap Aggregation", "Out-Of-Bag Error"],
        lessonHref: "/ai-ml/machine-learning/classic-algorithms",
        hasVideo: false,
      },
      {
        id: "P4_4",
        step: "04.4",
        title: "L1 Lasso vs. L2 Ridge Regularization Proofs",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Control model capacity and variance: prove L1 diamond sparsity vs. L2 weight decay shrinkage geometrically.",
        keySkills: ["L1 Lasso Sparsity Proof", "L2 Ridge Weight Shrinkage", "Bias-Variance Tradeoff", "ElasticNet"],
        lessonHref: "/ai-ml/machine-learning/supervised-learning/regularized-linear-models/4-1-ridge-regression",
        hasVideo: false,
      },
      {
        id: "P4_5",
        step: "04.5",
        title: "Gradient Boosting Mechanics (XGBoost / LightGBM)",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Fit sequential decision trees to negative gradient residuals with second-order Taylor approximations.",
        keySkills: ["Residual Boosting", "Second-Order Hessian Fits", "Histogram Binning", "Tree Pruning"],
        lessonHref: "/ai-ml/machine-learning/classic-algorithms",
        hasVideo: false,
      },
      {
        id: "P4_6",
        step: "04.6",
        title: "Loss Surfaces, Non-Convex Saddle Points & SGD Dynamics",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Navigate high-dimensional non-convex loss surfaces, escaping saddle points using Momentum, Adam, and AdamW.",
        keySkills: ["Saddle Point Escapes", "SGD with Momentum", "AdamW Weight Decay", "Learning Rate Schedulers"],
        lessonHref: "/ai-ml/machine-learning/supervised-learning/linear-regression/3-3-gradient-descent",
        labSlug: "optimizer-arena",
        labTitle: "Optimizer Arena: Loss Landscapes & Descent",
        hasVideo: false,
      },
    ],
  },
  {
    id: "phase-dl",
    num: "05",
    horizon: "intelligence",
    horizonLabel: "Core Machine Learning",
    title: "Deep Learning, Backpropagation & Transformers",
    badge: "PHASE 05 • NEURAL ARCHITECTURES",
    scope: "42 Units · 32 Hours · PyTorch & Compute",
    duration: "6–8 Weeks",
    description:
      "Construct reverse-mode automatic differentiation from scratch, implement convolutional networks, and master self-attention matrices and Transformer decoder blocks.",
    href: "/ai-ml/deep-learning",
    labSlug: "neural-playground",
    labTitle: "Neural Playground: Live Backpropagation",
    highlights: [
      "Reverse-mode autograd: computational DAGs and tape backpropagation",
      "2D Convolution kernels, receptive fields, and residual connections",
      "Scaled dot-product attention, multi-head projections, and causal masking",
    ],
    mermaidSnippet: `flowchart TD
      subgraph P5 ["Phase 5: Neural Architectures & Autograd"]
        subgraph B1 ["🌱 Basic / Beginner Bedrock"]
          P5_1["5.1 Perceptrons, Activations (ReLU/GELU) & Forward Tensor Passes"]
          P5_2["5.2 Softmax Loss & Universal Function Approximation"]
        end
        subgraph B2 ["⚡ Intermediate Architecture"]
          P5_3["5.3 Reverse-Mode Autograd Tape & Computational DAGs"]
          P5_4["5.4 2D Convolutions, Kernel Filtering & Residual Skips"]
        end
        subgraph B3 ["🚀 Advanced Systems"]
          P5_5["5.5 Scaled Dot-Product Self-Attention (Q, K, V Matrices)"]
          P5_6["5.6 Full Transformer Decoder Block with Causal Masking"]
        end
      end
      P5_1 --> P5_2
      P5_2 --> P5_3
      P5_3 --> P5_4
      P5_4 --> P5_5
      P5_5 --> P5_6

      style P5 fill:#eff6ff,stroke:#2563eb,stroke-width:3px
      style B1 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
      style B2 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
      style B3 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
      style P5_1 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P5_2 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P5_3 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P5_4 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P5_5 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P5_6 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      linkStyle default stroke:#7c3aed,stroke-width:2.5px`,
    tierMermaidSnippets: {
      beginner: `flowchart TD
        subgraph B1 ["🌱 Basic / Beginner Bedrock — Perceptrons & Activations"]
          P5_1["5.1 Perceptrons, Activations (ReLU/GELU) & Forward Tensor Passes"]
          P5_2["5.2 Softmax Loss & Universal Function Approximation"]
        end
        P5_1 --> P5_2
        style B1 fill:#f0fdf4,stroke:#16a34a,stroke-width:3px
        style P5_1 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
        style P5_2 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
        linkStyle default stroke:#16a34a,stroke-width:2.5px`,
      intermediate: `flowchart TD
        subgraph B2 ["⚡ Intermediate Architecture — Autograd Tape & CNNs"]
          P5_3["5.3 Reverse-Mode Autograd Tape & Computational DAGs"]
          P5_4["5.4 2D Convolutions, Kernel Filtering & Residual Skips"]
        end
        P5_3 --> P5_4
        style B2 fill:#eff6ff,stroke:#2563eb,stroke-width:3px
        style P5_3 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
        style P5_4 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
        linkStyle default stroke:#2563eb,stroke-width:2.5px`,
      advanced: `flowchart TD
        subgraph B3 ["🚀 Advanced Systems — Self-Attention & Transformers"]
          P5_5["5.5 Scaled Dot-Product Self-Attention (Q, K, V Matrices)"]
          P5_6["5.6 Full Transformer Decoder Block with Causal Masking"]
        end
        P5_5 --> P5_6
        style B3 fill:#faf5ff,stroke:#9333ea,stroke-width:3px
        style P5_5 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
        style P5_6 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
        linkStyle default stroke:#9333ea,stroke-width:2.5px`,
    },
    visualRoadmapNodes: [
      {
        id: "P5_1",
        step: "05.1",
        title: "Perceptrons, Activations (ReLU/GELU) & Forward Tensors",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Construct dense neural layers, understand universal function approximation, and compute forward tensor passes.",
        keySkills: ["Artificial Neurons", "ReLU, GELU & Softmax", "Linear Projections", "PyTorch Tensors"],
        lessonHref: "/ai-ml/deep-learning/neural-networks",
        labSlug: "neural-playground",
        labTitle: "Neural Playground: Live Backpropagation",
        hasVideo: false,
      },
      {
        id: "P5_2",
        step: "05.2",
        title: "Softmax Classification & Cross-Entropy Gradients",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Derive analytical gradients of categorical cross-entropy paired with softmax probabilities.",
        keySkills: ["Softmax Jacobian", "Categorical Cross-Entropy", "Loss Backprop", "LogSumExp Stability"],
        lessonHref: "/ai-ml/deep-learning/neural-networks",
        hasVideo: false,
      },
      {
        id: "P5_3",
        step: "05.3",
        title: "Reverse-Mode Autograd Tape & Computational Graph DAGs",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Build an automatic differentiation engine from scratch: record forward execution tapes and backpropagate adjoints.",
        keySkills: ["Computational Tape DAG", "Vector-Jacobian Products", "Adjoint Gradients", "Topological Sort"],
        lessonHref: "/ai-ml/deep-learning/training-deep-networks",
        hasVideo: false,
      },
      {
        id: "P5_4",
        step: "05.4",
        title: "2D Convolution Kernels, Receptive Fields & ResNet Skips",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Implement spatial sliding filters, stride/dilation mathematics, batch normalization, and residual identity skips.",
        keySkills: ["2D Convolutions", "Effective Receptive Field", "Batch Normalization", "Residual Connections"],
        lessonHref: "/ai-ml/deep-learning/reinforcement-and-frontier",
        labSlug: "convolution-studio",
        labTitle: "2D Convolution Kernel Filtering",
        hasVideo: false,
      },
      {
        id: "P5_5",
        step: "05.5",
        title: "Scaled Dot-Product Self-Attention (Q, K, V Projections)",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Deconstruct Query, Key, and Value linear projections, sqrt(d_k) scaling factors, and multi-head parallel heads.",
        keySkills: ["Q, K, V Projections", "Scaled Dot-Product Formula", "Multi-Head Attention", "Attention Heatmaps"],
        lessonHref: "/ai-ml/deep-learning/sequences-and-transformers/attention-and-transformers/4-1-attention-mechanisms",
        labSlug: "attention-studio",
        labTitle: "Self-Attention QKV & Heatmaps",
        hasVideo: false,
      },
      {
        id: "P5_6",
        step: "05.6",
        title: "Full Transformer Decoder Block with Causal Masking",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Assemble the complete modern Transformer block: causal triangular masking, LayerNorm/RMSNorm, SwiGLU feed-forward networks, and RoPE positional embeddings.",
        keySkills: ["Causal Attention Masking", "RMSNorm / LayerNorm", "SwiGLU MLP", "Rotary Position Embeddings (RoPE)"],
        lessonHref: "/ai-ml/deep-learning/sequences-and-transformers/attention-and-transformers/4-4-the-transformer-architecture",
        hasVideo: false,
      },
    ],
  },
  {
    id: "phase-dsa",
    num: "06",
    horizon: "intelligence",
    horizonLabel: "Core Machine Learning",
    title: "Data Structures & Algorithmic Complexity",
    badge: "PHASE 06 • COMPUTATIONAL THINKING",
    scope: "24 Units · 16 Hours · Asymptotic Bounds",
    duration: "3–4 Weeks",
    description:
      "Master algorithmic efficiency in production AI systems: asymptotic Big-O analysis, priority queues, binary search trees, graph traversal, and dynamic programming.",
    href: "/ai-ml/dsa",
    labSlug: "graph-pathfinding",
    labTitle: "Graph Pathfinding (Dijkstra / A*)",
    highlights: [
      "Asymptotic time and spatial complexity bounds (Big-O, Big-Omega)",
      "Priority queues, binary heaps, and Top-K similarity retrievers",
      "Graph traversals (BFS, DFS, Dijkstra) and shortest-path formulations",
    ],
    mermaidSnippet: `flowchart TD
      subgraph P6 ["Phase 6: Algorithmic Efficiency & Graphs"]
        subgraph B1 ["🌱 Basic / Beginner Bedrock"]
          P6_1["6.1 Array Memory Contiguity & Hash Table Buckets"]
          P6_2["6.2 Asymptotic Big-O Time & Spatial Complexity Bounds"]
        end
        subgraph B2 ["⚡ Intermediate Architecture"]
          P6_3["6.3 Binary Search Trees & Priority Queues (Binary Heaps)"]
          P6_4["6.4 Top-K Candidate Selection in Logarithmic Time"]
        end
        subgraph B3 ["🚀 Advanced Systems"]
          P6_5["6.5 Graph Pathfinding: Dijkstra, BFS & A* Heuristics"]
          P6_6["6.6 Dynamic Programming & Monte Carlo Tree Search (MCTS)"]
        end
      end
      P6_1 --> P6_2
      P6_2 --> P6_3
      P6_3 --> P6_4
      P6_4 --> P6_5
      P6_5 --> P6_6

      style P6 fill:#eff6ff,stroke:#2563eb,stroke-width:3px
      style B1 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
      style B2 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
      style B3 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
      style P6_1 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P6_2 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P6_3 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P6_4 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P6_5 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P6_6 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      linkStyle default stroke:#7c3aed,stroke-width:2.5px`,
    tierMermaidSnippets: {
      beginner: `flowchart TD
        subgraph B1 ["🌱 Basic / Beginner Bedrock — Arrays & Big-O"]
          P6_1["6.1 Array Memory Contiguity & Hash Table Buckets"]
          P6_2["6.2 Asymptotic Big-O Time & Spatial Complexity Bounds"]
        end
        P6_1 --> P6_2
        style B1 fill:#f0fdf4,stroke:#16a34a,stroke-width:3px
        style P6_1 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
        style P6_2 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
        linkStyle default stroke:#16a34a,stroke-width:2.5px`,
      intermediate: `flowchart TD
        subgraph B2 ["⚡ Intermediate Architecture — Trees & Priority Queues"]
          P6_3["6.3 Binary Search Trees & Priority Queues (Binary Heaps)"]
          P6_4["6.4 Top-K Candidate Selection in Logarithmic Time"]
        end
        P6_3 --> P6_4
        style B2 fill:#eff6ff,stroke:#2563eb,stroke-width:3px
        style P6_3 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
        style P6_4 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
        linkStyle default stroke:#2563eb,stroke-width:2.5px`,
      advanced: `flowchart TD
        subgraph B3 ["🚀 Advanced Systems — Dijkstra & Tree Search MCTS"]
          P6_5["6.5 Graph Pathfinding: Dijkstra, BFS & A* Heuristics"]
          P6_6["6.6 Dynamic Programming & Monte Carlo Tree Search (MCTS)"]
        end
        P6_5 --> P6_6
        style B3 fill:#faf5ff,stroke:#9333ea,stroke-width:3px
        style P6_5 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
        style P6_6 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
        linkStyle default stroke:#9333ea,stroke-width:2.5px`,
    },
    visualRoadmapNodes: [
      {
        id: "P6_1",
        step: "06.1",
        title: "Array RAM Contiguity & Hash Table Bucket Collisions",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Analyze cache lines, linear indexing, hash functions, and collision resolution techniques.",
        keySkills: ["CPU L1/L2 Cache Lines", "Hash Functions", "Separate Chaining", "Open Addressing"],
        lessonHref: "/ai-ml/dsa/foundations",
        hasVideo: false,
      },
      {
        id: "P6_2",
        step: "06.2",
        title: "Asymptotic Complexity Bounds (Big-O, Big-Omega, Theta)",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Quantify algorithmic scaling limits and prove time and memory space upper bounds rigorously.",
        keySkills: ["Big-O Worst Case", "Amortized Complexity", "Spatial Complexity", "Master Theorem"],
        lessonHref: "/ai-ml/dsa/foundations",
        hasVideo: false,
      },
      {
        id: "P6_3",
        step: "06.3",
        title: "Binary Search Trees, Balanced Trees & Binary Heaps",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Construct hierarchical search trees and min/max heap arrays with logarithmic insertion.",
        keySkills: ["BST In-Order Traversal", "Tree Rebalancing", "Min/Max Binary Heaps", "Heapify Algorithm"],
        lessonHref: "/ai-ml/dsa/linear-structures",
        hasVideo: false,
      },
      {
        id: "P6_4",
        step: "06.4",
        title: "Top-K Selection Algorithms for Candidate Filtering",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Extract Top-K candidate embeddings and logits in O(N log K) time using priority queues.",
        keySkills: ["Priority Queues", "QuickSelect O(N)", "Top-K Filtering", "Heap Pruning"],
        lessonHref: "/ai-ml/dsa/sorting-and-searching",
        hasVideo: false,
      },
      {
        id: "P6_5",
        step: "06.5",
        title: "Graph Traversals (BFS / DFS) & Dijkstra Shortest Path",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Represent graphs using adjacency matrices/lists and evaluate shortest paths via edge relaxation.",
        keySkills: ["Breadth-First Search", "Depth-First Search", "Dijkstra Priority Relaxation", "A* Heuristics"],
        lessonHref: "/ai-ml/dsa/advanced-and-ai-algorithms",
        labSlug: "graph-pathfinding",
        labTitle: "Graph Pathfinding (Dijkstra / A*)",
        hasVideo: false,
      },
      {
        id: "P6_6",
        step: "06.6",
        title: "Dynamic Programming, Beam Search & MCTS Reasoning",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Apply optimal substructure memoization to token decoding beam search and Monte Carlo Tree Search.",
        keySkills: ["Memoization & Tabulation", "Beam Search Decoding", "MCTS Tree Search", "Value Networks"],
        lessonHref: "/ai-ml/dsa/advanced-and-ai-algorithms",
        hasVideo: false,
      },
    ],
  },
  {
    id: "phase-genai",
    num: "07",
    horizon: "frontier",
    horizonLabel: "Frontier & Production",
    title: "Generative AI, Large Language Models & RAG",
    badge: "PHASE 07 • FRONTIER LLM STACK",
    scope: "25 Units · 20 Hours · Production RAG",
    duration: "4–6 Weeks",
    description:
      "Implement modern LLM systems: tokenization mechanics, dense vector embeddings, semantic chunking, Retrieval-Augmented Generation (RAG), and agentic tool invocation.",
    href: "/ai-ml/generative-ai-llms",
    labSlug: "attention-studio",
    labTitle: "Self-Attention QKV & Heatmaps",
    highlights: [
      "Byte-Pair Encoding (BPE), vocabulary distributions, and temperature sampling",
      "Vector embedding databases and cosine similarity search algorithms",
      "RAG architectures: hybrid retrieval, re-ranking, and context synthesis",
    ],
    mermaidSnippet: `flowchart TD
      subgraph P7 ["Phase 7: Frontier LLMs, RAG & Agents"]
        subgraph B1 ["🌱 Basic / Beginner Bedrock"]
          P7_1["7.1 BPE Tokenization, Vocabulary Projections & Logits"]
          P7_2["7.2 Temperature, Top-P & Top-K Sampling Mechanics"]
        end
        subgraph B2 ["⚡ Intermediate Architecture"]
          P7_3["7.3 Dense Vector Embeddings & Cosine Metrics"]
          P7_4["7.4 Vector Stores & HNSW Approximate Indexing"]
        end
        subgraph B3 ["🚀 Advanced Systems"]
          P7_5["7.5 Production Hybrid RAG & Cross-Encoder Re-ranking"]
          P7_6["7.6 Agentic Tool Calling & Multi-Step Reasoning Loops"]
        end
      end
      P7_1 --> P7_2
      P7_2 --> P7_3
      P7_3 --> P7_4
      P7_4 --> P7_5
      P7_5 --> P7_6

      style P7 fill:#faf5ff,stroke:#9333ea,stroke-width:3px
      style B1 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
      style B2 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
      style B3 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
      style P7_1 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P7_2 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P7_3 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P7_4 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P7_5 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P7_6 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      linkStyle default stroke:#7c3aed,stroke-width:2.5px`,
    tierMermaidSnippets: {
      beginner: `flowchart TD
        subgraph B1 ["🌱 Basic / Beginner Bedrock — Tokens & Sampling"]
          P7_1["7.1 BPE Tokenization, Vocabulary Projections & Logits"]
          P7_2["7.2 Temperature, Top-P & Top-K Sampling Mechanics"]
        end
        P7_1 --> P7_2
        style B1 fill:#f0fdf4,stroke:#16a34a,stroke-width:3px
        style P7_1 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
        style P7_2 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
        linkStyle default stroke:#16a34a,stroke-width:2.5px`,
      intermediate: `flowchart TD
        subgraph B2 ["⚡ Intermediate Architecture — Embeddings & HNSW"]
          P7_3["7.3 Dense Vector Embeddings & Cosine Metrics"]
          P7_4["7.4 Vector Stores & HNSW Approximate Indexing"]
        end
        P7_3 --> P7_4
        style B2 fill:#eff6ff,stroke:#2563eb,stroke-width:3px
        style P7_3 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
        style P7_4 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
        linkStyle default stroke:#2563eb,stroke-width:2.5px`,
      advanced: `flowchart TD
        subgraph B3 ["🚀 Advanced Systems — Hybrid RAG & Tool Calling"]
          P7_5["7.5 Production Hybrid RAG & Cross-Encoder Re-ranking"]
          P7_6["7.6 Agentic Tool Calling & Multi-Step Reasoning Loops"]
        end
        P7_5 --> P7_6
        style B3 fill:#faf5ff,stroke:#9333ea,stroke-width:3px
        style P7_5 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
        style P7_6 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
        linkStyle default stroke:#9333ea,stroke-width:2.5px`,
    },
    visualRoadmapNodes: [
      {
        id: "P7_1",
        step: "07.1",
        title: "Byte-Pair Encoding (BPE) & Vocabulary Logit Distributions",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Unpack subword tokenization merges, token ID mapping, and linear projection heads.",
        keySkills: ["BPE Merge Trees", "Subword Tokenizers", "Vocabulary Size Bounds", "Logit Normalization"],
        lessonHref: "/ai-ml/generative-ai-llms/llm-foundations",
        hasVideo: false,
      },
      {
        id: "P7_2",
        step: "07.2",
        title: "Temperature, Top-P Nucleus & Top-K Probability Sampling",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Control deterministic vs creative language generation using temperature scaling and cumulative distribution truncations.",
        keySkills: ["Temperature Logit Scaling", "Top-K Truncation", "Top-P (Nucleus) Cutoffs", "Repetition Penalties"],
        lessonHref: "/ai-ml/generative-ai-llms/llm-foundations",
        labSlug: "token-sampler",
        labTitle: "Token Sampler (Temp, Top-K, Top-P)",
        hasVideo: false,
      },
      {
        id: "P7_3",
        step: "07.3",
        title: "Dense Vector Embeddings & Cosine Geometric Distance",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Convert document chunks into dense semantic embedding spaces and compute cosine similarity.",
        keySkills: ["Transformer Embeddings", "Cosine Similarity", "Euclidean L2 Metric", "Dot Product Scoring"],
        lessonHref: "/ai-ml/generative-ai-llms/retrieval-augmented-generation/embeddings-and-search/1-1-semantic-embeddings",
        hasVideo: false,
      },
      {
        id: "P7_4",
        step: "07.4",
        title: "Vector Stores, Semantic Chunking & HNSW Indexing",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Construct hierarchical navigable small world (HNSW) vector indices in Qdrant and Pinecone.",
        keySkills: ["HNSW Graph Index", "Semantic Chunking", "Qdrant / Pinecone", "Sub-Millisecond Search"],
        lessonHref: "/ai-ml/generative-ai-llms/retrieval-augmented-generation/embeddings-and-search/1-3-chunking",
        labSlug: "vector-rag",
        labTitle: "Vector RAG & Semantic Chunk Search",
        hasVideo: false,
      },
      {
        id: "P7_5",
        step: "07.5",
        title: "Production Hybrid RAG (Dense + BM25) & Cross-Encoders",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Fuse keyword lexical match with dense semantic vector retrieval and score with cross-encoder re-rankers.",
        keySkills: ["Hybrid Search (Dense + BM25)", "Reciprocal Rank Fusion (RRF)", "Cross-Encoder Re-ranking", "Hallucination Guards"],
        lessonHref: "/ai-ml/generative-ai-llms/retrieval-augmented-generation",
        hasVideo: false,
      },
      {
        id: "P7_6",
        step: "07.6",
        title: "Agentic Tool Calling, Function Schemas & Reasoning Loops",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Implement autonomous agents: bind JSON tool definitions, inspect tool responses, and iterate multi-turn reasoning loops.",
        keySkills: ["JSON Function Schemas", "Tool Invocation Protocols", "ReAct Prompting", "Multi-Agent Coordination"],
        lessonHref: "/ai-ml/generative-ai-llms",
        labSlug: "agentic-tools",
        labTitle: "Agentic Tool Calling Studio",
        hasVideo: false,
      },
    ],
  },
  {
    id: "phase-aie",
    num: "08",
    horizon: "frontier",
    horizonLabel: "Frontier & Production",
    title: "AI Engineering, Model Serving & MLOps",
    badge: "PHASE 08 • PRODUCTION SYSTEMS",
    scope: "20 Units · 18 Hours · Quantization & Scale",
    duration: "3–5 Weeks",
    description:
      "Bridge research prototypes to reliable production scale: model quantization (FP16/INT8), containerized inference serving, GPU resource management, and drift observability.",
    href: "/ai-ml/ai-engineering",
    labSlug: "quantization-studio",
    labTitle: "Weight Quantization (FP32 → INT8/INT4)",
    highlights: [
      "Post-training quantization: scale factors, zero points, and INT8 inference",
      "Low-latency serving architectures and GPU memory utilization",
      "Data drift detection, model evaluation loops, and system observability",
    ],
    mermaidSnippet: `flowchart TD
      subgraph P8 ["Phase 8: AI Engineering & MLOps"]
        subgraph B1 ["🌱 Basic / Beginner Bedrock"]
          P8_1["8.1 Model Serialization, TorchScript & ONNX Runtime"]
          P8_2["8.2 Baseline Latency & GPU Throughput Profiling"]
        end
        subgraph B2 ["⚡ Intermediate Architecture"]
          P8_3["8.3 Post-Training Quantization (INT8 / INT4 Formats)"]
          P8_4["8.4 Scale Factors & Zero-Point Affine Calibration"]
        end
        subgraph B3 ["🚀 Advanced Systems"]
          P8_5["8.5 PagedAttention, KV-Cache & High-Throughput vLLM"]
          P8_6["8.6 Continuous Batching & Embedding Drift Telemetry"]
        end
      end
      P8_1 --> P8_2
      P8_2 --> P8_3
      P8_3 --> P8_4
      P8_4 --> P8_5
      P8_5 --> P8_6

      style P8 fill:#faf5ff,stroke:#9333ea,stroke-width:3px
      style B1 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
      style B2 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
      style B3 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
      style P8_1 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P8_2 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P8_3 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P8_4 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P8_5 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P8_6 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      linkStyle default stroke:#7c3aed,stroke-width:2.5px`,
    tierMermaidSnippets: {
      beginner: `flowchart TD
        subgraph B1 ["🌱 Basic / Beginner Bedrock — Model Export & Profiling"]
          P8_1["8.1 Model Serialization, TorchScript & ONNX Runtime"]
          P8_2["8.2 Baseline Latency & GPU Throughput Profiling"]
        end
        P8_1 --> P8_2
        style B1 fill:#f0fdf4,stroke:#16a34a,stroke-width:3px
        style P8_1 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
        style P8_2 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
        linkStyle default stroke:#16a34a,stroke-width:2.5px`,
      intermediate: `flowchart TD
        subgraph B2 ["⚡ Intermediate Architecture — Quantization & Calibration"]
          P8_3["8.3 Post-Training Quantization (INT8 / INT4 Formats)"]
          P8_4["8.4 Scale Factors & Zero-Point Affine Calibration"]
        end
        P8_3 --> P8_4
        style B2 fill:#eff6ff,stroke:#2563eb,stroke-width:3px
        style P8_3 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
        style P8_4 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
        linkStyle default stroke:#2563eb,stroke-width:2.5px`,
      advanced: `flowchart TD
        subgraph B3 ["🚀 Advanced Systems — PagedAttention & vLLM Serving"]
          P8_5["8.5 PagedAttention, KV-Cache & High-Throughput vLLM"]
          P8_6["8.6 Continuous Batching & Embedding Drift Telemetry"]
        end
        P8_5 --> P8_6
        style B3 fill:#faf5ff,stroke:#9333ea,stroke-width:3px
        style P8_5 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
        style P8_6 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
        linkStyle default stroke:#9333ea,stroke-width:2.5px`,
    },
    visualRoadmapNodes: [
      {
        id: "P8_1",
        step: "08.1",
        title: "Model Serialization, TorchScript & ONNX Graph Export",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Export PyTorch checkpoints into platform-agnostic ONNX representations for cross-hardware execution.",
        keySkills: ["TorchScript / ONNX Export", "Static Computation Graph", "Operator Fusion", "Hardware Agnostic"],
        lessonHref: "/ai-ml/ai-engineering/deployment-and-serving",
        hasVideo: false,
      },
      {
        id: "P8_2",
        step: "08.2",
        title: "Baseline Latency, Throughput & GPU Memory Profiling",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Benchmark tokens-per-second, time-to-first-token (TTFT), and VRAM utilization across batch sizes.",
        keySkills: ["Time-To-First-Token (TTFT)", "Inter-Token Latency", "VRAM Footprint", "Batch Sizing"],
        lessonHref: "/ai-ml/ai-engineering/deployment-and-serving",
        hasVideo: false,
      },
      {
        id: "P8_3",
        step: "08.3",
        title: "Post-Training Quantization (FP16 / INT8 / INT4 Formats)",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Compress neural weights into low-precision integers, reducing GPU VRAM requirements by up to 75%.",
        keySkills: ["INT8 Quantization", "Weight Compression", "AWQ / GPTQ Algorithms", "TensorRT Precision"],
        lessonHref: "/ai-ml/ai-engineering/mlops-pipelines",
        labSlug: "quantization-studio",
        labTitle: "Weight Quantization (FP32 → INT8/INT4)",
        hasVideo: false,
      },
      {
        id: "P8_4",
        step: "08.4",
        title: "Affine Scale Factors & Zero-Point Calibration",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Map dynamic float ranges to discrete integer bins: symmetric vs asymmetric zero-point offsets.",
        keySkills: ["Scale Factors", "Zero-Point Mapping", "Clipping Thresholds", "Calibration Datasets"],
        lessonHref: "/ai-ml/ai-engineering/mlops-pipelines",
        hasVideo: false,
      },
      {
        id: "P8_5",
        step: "08.5",
        title: "PagedAttention KV-Cache & High-Throughput vLLM Serving",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Manage non-contiguous virtual memory for attention key-value caches with PagedAttention and continuous batching.",
        keySkills: ["PagedAttention KV-Cache", "Virtual Memory Tables", "vLLM Serving", "CUDA Memory Fragmentation"],
        lessonHref: "/ai-ml/ai-engineering/ml-systems-design",
        hasVideo: false,
      },
      {
        id: "P8_6",
        step: "08.6",
        title: "Continuous Batching, Data Drift & Prometheus Observability",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Deploy streaming inference engines with real-time embedding drift detection, Prometheus metrics, and automated alerts.",
        keySkills: ["Continuous Batching", "Embedding Drift (KS-Test)", "Prometheus & Grafana", "Model Fallbacks"],
        lessonHref: "/ai-ml/ai-engineering/monitoring-and-maintenance",
        hasVideo: false,
      },
    ],
  },
  {
    id: "phase-backend",
    num: "09",
    horizon: "frontier",
    horizonLabel: "Frontier & Production",
    title: "Backend Engineering, Linux & Microservices",
    badge: "PHASE 09 • INFRASTRUCTURE",
    scope: "18 Units · 14 Hours · Linux & Services",
    duration: "3–4 Weeks",
    description:
      "The systems engineering behind AI: Linux kernel daemons, process permissions, cron automation, asynchronous networking, and high-performance FastAPI microservices.",
    href: "/ai-ml/backend-engineering",
    labSlug: "logic-circuits",
    labTitle: "Logic Gates & Boolean Algebra",
    highlights: [
      "Linux shell pipelines, file permissions, and daemon management",
      "Cron job automation, systemd services, and background scheduling",
      "High-throughput REST and streaming endpoints with FastAPI",
    ],
    mermaidSnippet: `flowchart TD
      subgraph P9 ["Phase 9: Systems, Linux & Microservices"]
        subgraph B1 ["🌱 Basic / Beginner Bedrock"]
          P9_1["9.1 Linux Shell Pipelines, Redirection & POSIX Permissions"]
          P9_2["9.2 Process Trees, Signals & Background Jobs"]
        end
        subgraph B2 ["⚡ Intermediate Architecture"]
          P9_3["9.3 FastAPI Asynchronous REST Microservices"]
          P9_4["9.4 Pydantic Schemas & Streaming SSE Token Endpoints"]
        end
        subgraph B3 ["🚀 Advanced Systems"]
          P9_5["9.5 Systemd Daemons, Auto-Restart & Crontab Automation"]
          P9_6["9.6 Containerized Docker Runtimes & Production Nginx"]
        end
      end
      P9_1 --> P9_2
      P9_2 --> P9_3
      P9_3 --> P9_4
      P9_4 --> P9_5
      P9_5 --> P9_6

      style P9 fill:#faf5ff,stroke:#9333ea,stroke-width:3px
      style B1 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
      style B2 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
      style B3 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
      style P9_1 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P9_2 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P9_3 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P9_4 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P9_5 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P9_6 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      linkStyle default stroke:#7c3aed,stroke-width:2.5px`,
    tierMermaidSnippets: {
      beginner: `flowchart TD
        subgraph B1 ["🌱 Basic / Beginner Bedrock — Linux Terminal & POSIX"]
          P9_1["9.1 Linux Shell Pipelines, Redirection & POSIX Permissions"]
          P9_2["9.2 Process Trees, Signals & Background Jobs"]
        end
        P9_1 --> P9_2
        style B1 fill:#f0fdf4,stroke:#16a34a,stroke-width:3px
        style P9_1 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
        style P9_2 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
        linkStyle default stroke:#16a34a,stroke-width:2.5px`,
      intermediate: `flowchart TD
        subgraph B2 ["⚡ Intermediate Architecture — FastAPI & SSE"]
          P9_3["9.3 FastAPI Asynchronous REST Microservices"]
          P9_4["9.4 Pydantic Schemas & Streaming SSE Token Endpoints"]
        end
        P9_3 --> P9_4
        style B2 fill:#eff6ff,stroke:#2563eb,stroke-width:3px
        style P9_3 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
        style P9_4 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
        linkStyle default stroke:#2563eb,stroke-width:2.5px`,
      advanced: `flowchart TD
        subgraph B3 ["🚀 Advanced Systems — Systemd, Docker & Nginx"]
          P9_5["9.5 Systemd Daemons, Auto-Restart & Crontab Automation"]
          P9_6["9.6 Containerized Docker Runtimes & Production Nginx"]
        end
        P9_5 --> P9_6
        style B3 fill:#faf5ff,stroke:#9333ea,stroke-width:3px
        style P9_5 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
        style P9_6 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
        linkStyle default stroke:#9333ea,stroke-width:2.5px`,
    },
    visualRoadmapNodes: [
      {
        id: "P9_1",
        step: "09.1",
        title: "Linux Shell Pipelines, Redirection & POSIX Permissions",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Command the server terminal: pipe stdout/stderr, manage chmod octal permissions, and inspect filesystem inodes.",
        keySkills: ["Bash Shell Pipelines", "POSIX Permissions (chmod)", "File Redirection (>, >>, 2>&1)", "SSH Keys"],
        lessonHref: "/ai-ml/backend-engineering/linux-and-networking/linux-and-os/1-1-commands-and-shell-scripting",
        labSlug: "logic-circuits",
        labTitle: "Logic Gates & Boolean Algebra",
        hasVideo: false,
      },
      {
        id: "P9_2",
        step: "09.2",
        title: "Process Trees, Signals (SIGTERM / SIGKILL) & Daemons",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Inspect process hierarchies (ps, htop), handle kernel kill signals gracefully, and run background jobs.",
        keySkills: ["Process Trees (fork/exec)", "Signals (SIGINT, SIGTERM)", "Background Jobs (&, nohup)", "Exit Codes"],
        lessonHref: "/ai-ml/backend-engineering/linux-and-networking/linux-and-os/1-3-permissions-and-services",
        hasVideo: false,
      },
      {
        id: "P9_3",
        step: "09.3",
        title: "FastAPI Asynchronous Microservices & Dependency Injection",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Construct high-throughput non-blocking REST endpoints using async/await and dependency injection.",
        keySkills: ["FastAPI Framework", "Asynchronous Handlers", "Dependency Injection", "Uvicorn ASGI Server"],
        lessonHref: "/ai-ml/backend-engineering",
        hasVideo: false,
      },
      {
        id: "P9_4",
        step: "09.4",
        title: "Pydantic Schema Validation & Server-Sent Events (SSE)",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Enforce JSON request/response type safety with Pydantic and stream generation tokens real-time via SSE.",
        keySkills: ["Pydantic v2 Models", "Server-Sent Events (SSE)", "StreamChunking", "CORS Headers"],
        lessonHref: "/ai-ml/backend-engineering",
        hasVideo: false,
      },
      {
        id: "P9_5",
        step: "09.5",
        title: "Systemd Service Daemons & Crontab Task Automation",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Deploy background daemons with automatic restart on crash, systemd journal logging, and recurring cron schedules.",
        keySkills: ["Systemd Unit Files", "Restart Loops", "Crontab Syntax", "Journalctl Log Streaming"],
        lessonHref: "/ai-ml/backend-engineering/linux-and-networking/linux-and-os/1-3-permissions-and-services",
        hasVideo: false,
      },
      {
        id: "P9_6",
        step: "09.6",
        title: "Containerized Docker Deployments & Production Nginx Reverse Proxy",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Package AI microservices into minimal multi-stage Docker images and configure Nginx reverse proxies with SSL/TLS.",
        keySkills: ["Multi-Stage Dockerfiles", "Container Networking", "Nginx Reverse Proxy", "TLS / SSL Termination"],
        lessonHref: "/ai-ml/backend-engineering",
        hasVideo: false,
      },
    ],
  },
  {
    id: "phase-specializations",
    num: "10",
    horizon: "frontier",
    horizonLabel: "Frontier & Production",
    title: "AI Specializations: Computer Vision & NLP",
    badge: "PHASE 10 • DOMAIN SPECIALIZATIONS",
    scope: "16 Units · 14 Hours · Perception Systems",
    duration: "3–4 Weeks",
    description:
      "Apply deep neural models to specialized perception tasks: bounding-box object detection, semantic segmentation, sequence classification, and language transformers.",
    href: "/ai-ml/ai-specializations",
    labSlug: "convolution-studio",
    labTitle: "2D Convolution Kernel Filtering",
    highlights: [
      "Object detection pipelines: anchor boxes, IoU, and non-max suppression",
      "Semantic segmentation and spatial feature preservation",
      "Sequence-to-sequence tokenizers and transformer fine-tuning",
    ],
    mermaidSnippet: `flowchart TD
      subgraph P10 ["Phase 10: Computer Vision & Language Perception"]
        subgraph B1 ["🌱 Basic / Beginner Bedrock"]
          P10_1["10.1 Spatial 2D Kernels, Sobel Filters & Pixel Tensors"]
          P10_2["10.2 Color Spaces & Subword Text Token Distributions"]
        end
        subgraph B2 ["⚡ Intermediate Architecture"]
          P10_3["10.3 Real-Time Object Detection (YOLO) & Anchor Boxes"]
          P10_4["10.4 Sequence-to-Sequence NLP & Cross-Attention Decoders"]
        end
        subgraph B3 ["🚀 Advanced Systems"]
          P10_5["10.5 Vision Transformers (ViT) & Patch Embeddings"]
          P10_6["10.6 Multi-Modal CLIP & Diffusion Denoising Networks"]
        end
      end
      P10_1 --> P10_2
      P10_2 --> P10_3
      P10_3 --> P10_4
      P10_4 --> P10_5
      P10_5 --> P10_6

      style P10 fill:#faf5ff,stroke:#9333ea,stroke-width:3px
      style B1 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
      style B2 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
      style B3 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
      style P10_1 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P10_2 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P10_3 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P10_4 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P10_5 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style P10_6 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      linkStyle default stroke:#7c3aed,stroke-width:2.5px`,
    tierMermaidSnippets: {
      beginner: `flowchart TD
        subgraph B1 ["🌱 Basic / Beginner Bedrock — Spatial Filters & Colors"]
          P10_1["10.1 Spatial 2D Kernels, Sobel Filters & Pixel Tensors"]
          P10_2["10.2 Color Spaces & Subword Text Token Distributions"]
        end
        P10_1 --> P10_2
        style B1 fill:#f0fdf4,stroke:#16a34a,stroke-width:3px
        style P10_1 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
        style P10_2 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
        linkStyle default stroke:#16a34a,stroke-width:2.5px`,
      intermediate: `flowchart TD
        subgraph B2 ["⚡ Intermediate Architecture — YOLO & Seq2Seq"]
          P10_3["10.3 Real-Time Object Detection (YOLO) & Anchor Boxes"]
          P10_4["10.4 Sequence-to-Sequence NLP & Cross-Attention Decoders"]
        end
        P10_3 --> P10_4
        style B2 fill:#eff6ff,stroke:#2563eb,stroke-width:3px
        style P10_3 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
        style P10_4 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
        linkStyle default stroke:#2563eb,stroke-width:2.5px`,
      advanced: `flowchart TD
        subgraph B3 ["🚀 Advanced Systems — ViT, CLIP & Diffusion"]
          P10_5["10.5 Vision Transformers (ViT) & Patch Embeddings"]
          P10_6["10.6 Multi-Modal CLIP & Diffusion Denoising Networks"]
        end
        P10_5 --> P10_6
        style B3 fill:#faf5ff,stroke:#9333ea,stroke-width:3px
        style P10_5 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
        style P10_6 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
        linkStyle default stroke:#9333ea,stroke-width:2.5px`,
    },
    visualRoadmapNodes: [
      {
        id: "P10_1",
        step: "10.1",
        title: "Spatial Image Kernels, Color Spaces & Pixel Tensors",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Manipulate raw RGB pixel arrays, perform Sobel edge detection, and calculate gradient orientations.",
        keySkills: ["Pixel Tensor Slicing", "Sobel Gradient Kernels", "Color Space Conversions", "Gaussian Blur"],
        lessonHref: "/ai-ml/ai-specializations/computer-vision-applications",
        labSlug: "convolution-studio",
        labTitle: "2D Convolution Kernel Filtering",
        hasVideo: false,
      },
      {
        id: "P10_2",
        step: "10.2",
        title: "Color Spaces & Subword Natural Language Token Distributions",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Tokenize text corpora, inspect Zipfian frequency distributions, and map categorical vocabulary tensors.",
        keySkills: ["Subword Tokenizers", "Zipfian Distributions", "Word Frequencies", "Sequence Padding"],
        lessonHref: "/ai-ml/ai-specializations/nlp-applications",
        hasVideo: false,
      },
      {
        id: "P10_3",
        step: "10.3",
        title: "Real-Time Object Detection (YOLO), Anchors & Non-Max Suppression",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Predict multiple bounding boxes per cell, calculate Intersection over Union (IoU), and prune overlapping candidates.",
        keySkills: ["Bounding Box Coordinates", "IoU Metric", "Non-Max Suppression (NMS)", "Anchor Box Priors"],
        lessonHref: "/ai-ml/ai-specializations/computer-vision-applications",
        hasVideo: false,
      },
      {
        id: "P10_4",
        step: "10.4",
        title: "Sequence-to-Sequence NLP & Cross-Attention Decoders",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Implement encoder-decoder translation networks with cross-attention projections and sequence masking.",
        keySkills: ["Encoder-Decoder Architecture", "Cross-Attention Projections", "BLEU / ROUGE Metrics", "Beam Decoding"],
        lessonHref: "/ai-ml/ai-specializations/nlp-applications",
        hasVideo: false,
      },
      {
        id: "P10_5",
        step: "10.5",
        title: "Vision Transformers (ViT), Patch Embeddings & Attention",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Divide images into 16x16 flattened patches, project to linear embedding vectors, and compute global self-attention.",
        keySkills: ["Patch Embeddings", "Class [CLS] Token", "Positional Patch Encoding", "ViT Self-Attention"],
        lessonHref: "/ai-ml/ai-specializations/computer-vision-applications",
        hasVideo: false,
      },
      {
        id: "P10_6",
        step: "10.6",
        title: "Multi-Modal CLIP Alignment & Latent Diffusion Denoising",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Align vision and text embeddings into a joint embedding space using contrastive loss, and generate images with diffusion U-Nets.",
        keySkills: ["Contrastive CLIP Loss", "Latent Diffusion Models", "Forward Gaussian Noise", "Reverse U-Net Denoising"],
        lessonHref: "/ai-ml/ai-specializations",
        labSlug: "diffusion-noise",
        labTitle: "Diffusion Forward & Reverse Denoising",
        hasVideo: false,
      },
    ],
  },
];

/* =========================================================================
   2. DATA REGISTRIES: STEM ACADEMIC ROADMAP (CLASS 9TH–12TH)
   ========================================================================= */
export const STEM_STAGES: StemGradeStage[] = [
  {
    id: "stem-class-9",
    grade: "9th",
    levelName: "Class 9th (Matriculation Part I)",
    examBoard: "FBISE, Punjab, Sindh & KPK Boards",
    subtitle: "Foundational Secondary STEM & National Curriculum",
    scope: "5 Core Subjects · Solved Exercises · Concept Theory",
    description:
      "Establish primary analytical foundations: physical measurements, kinematics equations, dynamics laws, algebraic factorization, matrices & determinants, and computer architecture.",
    href: "/academy/9th",
    labSlug: "kinematics",
    labTitle: "Kinematics & Trajectories Lab",
    mermaidSnippet: `flowchart TD
      subgraph ST9 ["Class 9th: Secondary Analytical Foundations"]
        subgraph B1 ["🌱 Basic / Beginner Bedrock"]
          ST9_1["9.1 Physical Measurements, Standard SI Units & Vectors"]
          ST9_2["9.2 Kinematics Equations of 1D/2D Motion"]
        end
        subgraph B2 ["⚡ Intermediate Architecture"]
          ST9_3["9.3 Newtonian Dynamics & Momentum (p = mv)"]
          ST9_4["9.4 Algebraic Polynomial Factorization & Real Numbers"]
        end
        subgraph B3 ["🚀 Advanced Systems"]
          ST9_5["9.5 Matrices, Determinants & Cramer's Rule Linear Systems"]
          ST9_6["9.6 Computer Architecture & Binary Memory Units"]
        end
      end
      ST9_1 --> ST9_2
      ST9_2 --> ST9_3
      ST9_3 --> ST9_4
      ST9_4 --> ST9_5
      ST9_5 --> ST9_6

      style ST9 fill:#f0fdf4,stroke:#16a34a,stroke-width:3px
      style B1 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
      style B2 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
      style B3 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
      style ST9_1 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style ST9_2 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style ST9_3 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style ST9_4 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style ST9_5 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style ST9_6 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      linkStyle default stroke:#7c3aed,stroke-width:2.5px`,
    tierMermaidSnippets: {
      beginner: `flowchart TD
        subgraph B1 ["🌱 Basic / Beginner Bedrock — Measurements & Kinematics"]
          ST9_1["9.1 Physical Measurements, Standard SI Units & Vectors"]
          ST9_2["9.2 Kinematics Equations of 1D/2D Motion"]
        end
        ST9_1 --> ST9_2
        style B1 fill:#f0fdf4,stroke:#16a34a,stroke-width:3px
        style ST9_1 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
        style ST9_2 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
        linkStyle default stroke:#16a34a,stroke-width:2.5px`,
      intermediate: `flowchart TD
        subgraph B2 ["⚡ Intermediate Architecture — Dynamics & Polynomials"]
          ST9_3["9.3 Newtonian Dynamics & Momentum (p = mv)"]
          ST9_4["9.4 Algebraic Polynomial Factorization & Real Numbers"]
        end
        ST9_3 --> ST9_4
        style B2 fill:#eff6ff,stroke:#2563eb,stroke-width:3px
        style ST9_3 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
        style ST9_4 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
        linkStyle default stroke:#2563eb,stroke-width:2.5px`,
      advanced: `flowchart TD
        subgraph B3 ["🚀 Advanced Systems — Matrices & Computer Memory"]
          ST9_5["9.5 Matrices, Determinants & Cramer's Rule Linear Systems"]
          ST9_6["9.6 Computer Architecture & Binary Memory Units"]
        end
        ST9_5 --> ST9_6
        style B3 fill:#faf5ff,stroke:#9333ea,stroke-width:3px
        style ST9_5 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
        style ST9_6 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
        linkStyle default stroke:#9333ea,stroke-width:2.5px`,
    },
    visualRoadmapNodes: [
      {
        id: "ST9_1",
        step: "09.1",
        title: "Physical SI Units, Measurements & Vectors vs Scalars",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Master SI base and derived units, vernier calipers, screw gauge precision, and scalar vs vector quantities.",
        keySkills: ["SI Units", "Zero Error", "Scalars vs Vectors", "Significant Figures"],
        lessonHref: "/academy/9th/physics",
        hasVideo: false,
      },
      {
        id: "ST9_2",
        step: "09.2",
        title: "Kinematics Equations of 1D/2D Uniform Motion",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Derive the 3 fundamental equations of motion (v = u + at, s = ut + 0.5at², 2as = v² - u²) graphically.",
        keySkills: ["Speed vs Velocity", "Acceleration Graphs", "Equations of Motion", "Free Fall Gravity"],
        lessonHref: "/academy/9th/physics",
        labSlug: "kinematics",
        labTitle: "Kinematics & Trajectories Lab",
        hasVideo: false,
      },
      {
        id: "ST9_3",
        step: "09.3",
        title: "Newton's Laws of Motion & Momentum Conservation",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Evaluate inertial frames, second law F=ma, action-reaction pairs, and the law of conservation of momentum.",
        keySkills: ["Inertial Frames", "Newton's Second Law", "Momentum p=mv", "Centripetal Force"],
        lessonHref: "/academy/9th/physics",
        hasVideo: false,
      },
      {
        id: "ST9_4",
        step: "09.4",
        title: "Algebraic Polynomial Formulas & Factorization",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Master algebraic expansions (a±b)², a³±b³, remainder theorem, factor theorem, and highest common factors.",
        keySkills: ["Polynomial Identities", "Factor Theorem", "HCF & LCM", "Remainder Proof"],
        lessonHref: "/academy/9th/math",
        hasVideo: false,
      },
      {
        id: "ST9_5",
        step: "09.5",
        title: "Matrices, Determinants & Cramer's Rule Linear Systems",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Solve 2x2 simultaneous linear systems AX=B using matrix adjoint inversion and Cramer's determinant rule.",
        keySkills: ["Matrix Multiplication", "Determinants", "Adjoint Inverses", "Cramer's Rule"],
        lessonHref: "/academy/9th/math",
        labSlug: "matrix-transform",
        labTitle: "2D Linear Transformations & Eigenvectors",
        hasVideo: false,
      },
      {
        id: "ST9_6",
        step: "09.6",
        title: "Computer Hardware Architecture & Binary Storage Units",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Inspect CPU execution cycles, cache hierarchy, RAM addressing, binary arithmetic, and operating systems.",
        keySkills: ["Von Neumann Architecture", "ALU & Registers", "Binary Number Systems", "RAM vs ROM"],
        lessonHref: "/academy/9th/computer",
        hasVideo: false,
      },
    ],
    subjects: [
      {
        name: "Mathematics",
        topicsCount: "17 Chapters",
        coreHighlights: "Matrices, Real & Complex Numbers, Logarithms, Algebraic Formulas",
        icon: "calculate",
      },
      {
        name: "Physics",
        topicsCount: "9 Chapters",
        coreHighlights: "Physical Quantities, Kinematics, Dynamics, Gravitation, Work & Energy",
        icon: "science",
      },
      {
        name: "Computer Science",
        topicsCount: "5 Chapters",
        coreHighlights: "Computer Hardware, Memory Units, Number Systems, Operating Systems",
        icon: "computer",
      },
      {
        name: "Chemistry",
        topicsCount: "8 Chapters",
        coreHighlights: "Atomic Structure, Periodic Table, Chemical Bonding, States of Matter",
        icon: "experiment",
      },
      {
        name: "Biology",
        topicsCount: "9 Chapters",
        coreHighlights: "Cellular Biology, Biodiversity, Enzymes, Bioenergetics, Nutrition",
        icon: "biotech",
      },
    ],
  },
  {
    id: "stem-class-10",
    grade: "10th",
    levelName: "Class 10th (Matriculation Part II)",
    examBoard: "Secondary School Certificate (SSC) Completion",
    subtitle: "Advanced Secondary Sciences & Board Examination Prep",
    scope: "SSC Certification · Past Papers · Board SLOs",
    description:
      "Complete secondary certification with exam-grade mastery: simple harmonic motion, sound wave acoustics, geometrical optics, electrostatics, quadratic equations, and trigonometry.",
    href: "/academy/10th",
    labSlug: "wave-optics",
    labTitle: "Wave Optics & Interference Lab",
    mermaidSnippet: `flowchart TD
      subgraph ST10 ["Class 10th: Secondary Board Certification"]
        subgraph B1 ["🌱 Basic / Beginner Bedrock"]
          ST10_1["10.1 Simple Harmonic Motion (SHM) & Hooke's Law"]
          ST10_2["10.2 Wave Superposition, Pitch & Sound Acoustics"]
        end
        subgraph B2 ["⚡ Intermediate Architecture"]
          ST10_3["10.3 Geometrical Optics, Lenses & Snell's Law"]
          ST10_4["10.4 Quadratic Equations & Discriminant Analysis (b²-4ac)"]
        end
        subgraph B3 ["🚀 Advanced Systems"]
          ST10_5["10.5 Electrostatic Coulomb Law & Capacitor Energy"]
          ST10_6["10.6 Structured Procedural C Programming & Algorithms"]
        end
      end
      ST10_1 --> ST10_2
      ST10_2 --> ST10_3
      ST10_3 --> ST10_4
      ST10_4 --> ST10_5
      ST10_5 --> ST10_6

      style ST10 fill:#fefce8,stroke:#ca8a04,stroke-width:3px
      style B1 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
      style B2 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
      style B3 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
      style ST10_1 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style ST10_2 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style ST10_3 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style ST10_4 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style ST10_5 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style ST10_6 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      linkStyle default stroke:#7c3aed,stroke-width:2.5px`,
    tierMermaidSnippets: {
      beginner: `flowchart TD
        subgraph B1 ["🌱 Basic / Beginner Bedrock — SHM & Acoustics"]
          ST10_1["10.1 Simple Harmonic Motion (SHM) & Hooke's Law"]
          ST10_2["10.2 Wave Superposition, Pitch & Sound Acoustics"]
        end
        ST10_1 --> ST10_2
        style B1 fill:#f0fdf4,stroke:#16a34a,stroke-width:3px
        style ST10_1 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
        style ST10_2 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
        linkStyle default stroke:#16a34a,stroke-width:2.5px`,
      intermediate: `flowchart TD
        subgraph B2 ["⚡ Intermediate Architecture — Optics & Quadratics"]
          ST10_3["10.3 Geometrical Optics, Lenses & Snell's Law"]
          ST10_4["10.4 Quadratic Equations & Discriminant Analysis (b²-4ac)"]
        end
        ST10_3 --> ST10_4
        style B2 fill:#eff6ff,stroke:#2563eb,stroke-width:3px
        style ST10_3 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
        style ST10_4 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
        linkStyle default stroke:#2563eb,stroke-width:2.5px`,
      advanced: `flowchart TD
        subgraph B3 ["🚀 Advanced Systems — Electrostatics & C Programming"]
          ST10_5["10.5 Electrostatic Coulomb Law & Capacitor Energy"]
          ST10_6["10.6 Structured Procedural C Programming & Algorithms"]
        end
        ST10_5 --> ST10_6
        style B3 fill:#faf5ff,stroke:#9333ea,stroke-width:3px
        style ST10_5 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
        style ST10_6 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
        linkStyle default stroke:#9333ea,stroke-width:2.5px`,
    },
    visualRoadmapNodes: [
      {
        id: "ST10_1",
        step: "10.1",
        title: "Simple Harmonic Motion (SHM) & Restoring Forces",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Analyze mass-spring systems, simple pendulums, Hooke's law F = -kx, and sinusoidal energy exchanges.",
        keySkills: ["Hooke's Law", "Restoring Force", "SHM Time Period", "Mechanical Resonance"],
        lessonHref: "/academy/10th/physics",
        hasVideo: false,
      },
      {
        id: "ST10_2",
        step: "10.2",
        title: "Wave Superposition, Sound Velocity & Acoustic Pitch",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Evaluate transverse vs longitudinal waves, v = fλ wave equation, sound loudness, and acoustic echo reflections.",
        keySkills: ["Wave Equation v=fλ", "Longitudinal Sound", "Doppler Intro", "Acoustic Reflection"],
        lessonHref: "/academy/10th/physics",
        hasVideo: false,
      },
      {
        id: "ST10_3",
        step: "10.3",
        title: "Geometrical Optics, Spherical Lenses & Snell's Law",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Derive the thin lens formula 1/f = 1/p + 1/q, Snell's index of refraction, and total internal reflection.",
        keySkills: ["Snell's Law", "Thin Lens Formula", "Critical Angle", "Total Internal Reflection"],
        lessonHref: "/academy/10th/physics",
        labSlug: "wave-optics",
        labTitle: "Wave Optics & Interference Lab",
        hasVideo: false,
      },
      {
        id: "ST10_4",
        step: "10.4",
        title: "Quadratic Equations, Discriminants & Trigonometry",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Solve quadratic polynomials via factoring and quadratic formula, evaluate discriminant b²-4ac roots, and prove trigonometric identities.",
        keySkills: ["Quadratic Formula", "Discriminant Roots", "Synthetic Division", "Trigonometric Ratios"],
        lessonHref: "/academy/10th/math",
        hasVideo: false,
      },
      {
        id: "ST10_5",
        step: "10.5",
        title: "Electrostatic Coulomb Law & Capacitor Energy Storage",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Calculate electrostatic force F = k(q1 q2)/r², electric potential V, and capacitance C = Q/V in series/parallel circuits.",
        keySkills: ["Coulomb's Law", "Electric Field Lines", "Capacitor Networks", "Dielectric Constants"],
        lessonHref: "/academy/10th/physics",
        labSlug: "electric-circuits",
        labTitle: "RC Circuits & Exponential Decay",
        hasVideo: false,
      },
      {
        id: "ST10_6",
        step: "10.6",
        title: "Structured Procedural C Programming & Control Loops",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Write structured C language algorithms: variables, if-else logic, for/while control loops, arrays, and functions.",
        keySkills: ["C Syntax", "Control Flow Loops", "1D/2D Arrays", "Modular Functions"],
        lessonHref: "/academy/10th/computer",
        hasVideo: false,
      },
    ],
    subjects: [
      {
        name: "Mathematics",
        topicsCount: "13 Chapters",
        coreHighlights: "Quadratic Equations, Variations, Sets & Functions, Basic Statistics, Trigonometry",
        icon: "calculate",
      },
      {
        name: "Physics",
        topicsCount: "9 Chapters",
        coreHighlights: "SHM & Waves, Sound Acoustics, Geometrical Optics, Electrostatics, Electromagnetism",
        icon: "science",
      },
      {
        name: "Computer Science",
        topicsCount: "7 Chapters",
        coreHighlights: "C Programming Basics, Variables, Control Structures, Arrays, Sub-programs",
        icon: "computer",
      },
      {
        name: "Chemistry",
        topicsCount: "8 Chapters",
        coreHighlights: "Chemical Equilibrium, Acids & Bases, Organic Chemistry, Hydrocarbons, Biochemistry",
        icon: "experiment",
      },
    ],
  },
  {
    id: "stem-class-11",
    grade: "11th",
    levelName: "Class 11th (Intermediate / FSc Part I)",
    examBoard: "Higher Secondary Pre-Engineering & ICS",
    subtitle: "Higher Secondary Mathematical Rigor & College Physics",
    scope: "Intermediate Part I · Analytical Proofs & Vector Systems",
    description:
      "Transition into higher analytical thinking: 2D vector algebra, dot and cross products, rotational dynamics, matrices & determinants rank, probability, and digital logic circuits.",
    href: "/academy/11th",
    labSlug: "vector-projection",
    labTitle: "Vector Projections & Dot Products Lab",
    mermaidSnippet: `flowchart TD
      subgraph ST11 ["Class 11th: Intermediate Analytical Mastery"]
        subgraph B1 ["🌱 Basic / Beginner Bedrock"]
          ST11_1["11.1 2D Vector Algebra, Resolution & Static Torques"]
          ST11_2["11.2 Scalar Dot Product & Vector Cross Product"]
        end
        subgraph B2 ["⚡ Intermediate Architecture"]
          ST11_3["11.3 Circular Dynamics, Centripetal & Work-Energy"]
          ST11_4["11.4 Complex Number Fields, Argand Planes & De Moivre"]
        end
        subgraph B3 ["🚀 Advanced Systems"]
          ST11_5["11.5 Combinatorics, Binomial Expansions & Probability"]
          ST11_6["11.6 Boolean Digital Logic Gates & Full Adder Circuits"]
        end
      end
      ST11_1 --> ST11_2
      ST11_2 --> ST11_3
      ST11_3 --> ST11_4
      ST11_4 --> ST11_5
      ST11_5 --> ST11_6

      style ST11 fill:#eff6ff,stroke:#2563eb,stroke-width:3px
      style B1 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
      style B2 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
      style B3 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
      style ST11_1 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style ST11_2 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style ST11_3 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style ST11_4 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style ST11_5 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style ST11_6 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      linkStyle default stroke:#7c3aed,stroke-width:2.5px`,
    tierMermaidSnippets: {
      beginner: `flowchart TD
        subgraph B1 ["🌱 Basic / Beginner Bedrock — Vector Algebra & Equilibrium"]
          ST11_1["11.1 2D Vector Algebra, Resolution & Static Torques"]
          ST11_2["11.2 Scalar Dot Product & Vector Cross Product"]
        end
        ST11_1 --> ST11_2
        style B1 fill:#f0fdf4,stroke:#16a34a,stroke-width:3px
        style ST11_1 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
        style ST11_2 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
        linkStyle default stroke:#16a34a,stroke-width:2.5px`,
      intermediate: `flowchart TD
        subgraph B2 ["⚡ Intermediate Architecture — Dynamics & Complex Fields"]
          ST11_3["11.3 Circular Dynamics, Centripetal & Work-Energy"]
          ST11_4["11.4 Complex Number Fields, Argand Planes & De Moivre"]
        end
        ST11_3 --> ST11_4
        style B2 fill:#eff6ff,stroke:#2563eb,stroke-width:3px
        style ST11_3 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
        style ST11_4 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
        linkStyle default stroke:#2563eb,stroke-width:2.5px`,
      advanced: `flowchart TD
        subgraph B3 ["🚀 Advanced Systems — Probability & Logic Circuits"]
          ST11_5["11.5 Combinatorics, Binomial Expansions & Probability"]
          ST11_6["11.6 Boolean Digital Logic Gates & Full Adder Circuits"]
        end
        ST11_5 --> ST11_6
        style B3 fill:#faf5ff,stroke:#9333ea,stroke-width:3px
        style ST11_5 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
        style ST11_6 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
        linkStyle default stroke:#9333ea,stroke-width:2.5px`,
    },
    visualRoadmapNodes: [
      {
        id: "ST11_1",
        step: "11.1",
        title: "2D Vector Algebra, Resolution & Static Equilibrium",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Resolve vectors into rectangular components, calculate scalar dot products, and evaluate static equilibrium torques.",
        keySkills: ["Rectangular Vector Components", "Scalar Dot Product", "First Condition of Equilibrium", "Torque Moments"],
        lessonHref: "/academy/11th/physics",
        labSlug: "vector-projection",
        labTitle: "Vector Projections & Dot Products Lab",
        hasVideo: false,
      },
      {
        id: "ST11_2",
        step: "11.2",
        title: "Scalar Dot Product & Vector Cross Product (A × B)",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Calculate parallel projections A·B = |A||B|cosθ and perpendicular area cross products A×B = |A||B|sinθ n̂.",
        keySkills: ["Dot Product Formula", "Cross Product Right Hand Rule", "Direction Cosines", "Work Done W=F·d"],
        lessonHref: "/academy/11th/physics",
        hasVideo: false,
      },
      {
        id: "ST11_3",
        step: "11.3",
        title: "Circular Dynamics, Centripetal & Work-Energy Theorem",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Calculate angular velocity, centripetal acceleration a = v²/r, rotational moment of inertia, and work-energy equivalence.",
        keySkills: ["Centripetal Acceleration", "Work-Energy Theorem", "Moment of Inertia", "Orbital Velocity"],
        lessonHref: "/academy/11th/physics",
        hasVideo: false,
      },
      {
        id: "ST11_4",
        step: "11.4",
        title: "Complex Number Fields, Argand Planes & De Moivre's Theorem",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Perform complex arithmetic z = a + ib, polar modulus-argument conversions, and apply De Moivre's theorem (cosθ + i sinθ)^n.",
        keySkills: ["Complex Number Polar Form", "Argand Plane", "De Moivre's Theorem", "Roots of Unity"],
        lessonHref: "/academy/11th/math",
        hasVideo: false,
      },
      {
        id: "ST11_5",
        step: "11.5",
        title: "Combinatorics, Binomial Expansions & Probability Theory",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Evaluate permutations nPr, combinations nCr, binomial theorem expansions, and discrete probability distributions.",
        keySkills: ["Permutations & Combinations", "Binomial Theorem", "Sample Spaces", "Independent Events"],
        lessonHref: "/academy/11th/math",
        hasVideo: false,
      },
      {
        id: "ST11_6",
        step: "11.6",
        title: "Boolean Digital Logic Gates & Silicon Full Adder Circuits",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Synthesize silicon logic circuits: truth tables for AND, OR, NOT, NAND, NOR, XOR, and 1-bit full adders.",
        keySkills: ["Boolean Truth Tables", "Karnaugh Maps", "XOR Gates", "Full Adder Synthesis"],
        lessonHref: "/academy/11th/computer",
        labSlug: "logic-circuits",
        labTitle: "Logic Gates & Boolean Algebra",
        hasVideo: false,
      },
    ],
    subjects: [
      {
        name: "Mathematics",
        topicsCount: "14 Chapters",
        coreHighlights: "Number Systems, Sets, Matrices & Determinants, Quadratic Eq, Trigonometric Identities",
        icon: "calculate",
      },
      {
        name: "Physics",
        topicsCount: "11 Chapters",
        coreHighlights: "Measurements, Vectors & Equilibrium, Motion & Force, Work & Energy, Circular Motion",
        icon: "science",
      },
      {
        name: "Computer Science",
        topicsCount: "10 Chapters",
        coreHighlights: "Information Tech, Architecture, Boolean Algebra, Logic Gates, Data Communications",
        icon: "computer",
      },
      {
        name: "Chemistry",
        topicsCount: "11 Chapters",
        coreHighlights: "Stoichiometry, Atomic Structure, Gas Laws, Liquids & Solids, Thermochemistry",
        icon: "experiment",
      },
    ],
  },
  {
    id: "stem-class-12",
    grade: "12th",
    levelName: "Class 12th (Intermediate / FSc Part II)",
    examBoard: "HSSC Final Credentials & University Entry Tests",
    subtitle: "Advanced Differential Calculus & Electromagnetism",
    scope: "HSSC Certification · College Calculus · Modern Physics",
    description:
      "The pinnacle of pre-university STEM education: differential calculus, integration as anti-derivatives, analytic geometry, electrostatic fields, magnetic induction, and quantum physics.",
    href: "/academy/12th",
    labSlug: "calculus-tangent",
    labTitle: "Differential Calculus & Tangents Lab",
    mermaidSnippet: `flowchart TD
      subgraph ST12 ["Class 12th: Pre-University Calculus & Electromagnetism"]
        subgraph B1 ["🌱 Basic / Beginner Bedrock"]
          ST12_1["12.1 Functions, Limits & Derivative Slope Tangents"]
          ST12_2["12.2 Calculus Chain Rule dy/dx = (dy/du)*(du/dx)"]
        end
        subgraph B2 ["⚡ Intermediate Architecture"]
          ST12_3["12.3 Definite Integrals & Riemann Sum Slices"]
          ST12_4["12.4 Analytic Geometry, Conic Sections & Tangents"]
        end
        subgraph B3 ["🚀 Advanced Systems"]
          ST12_5["12.5 Electromagnetic Induction & Faraday's Law"]
          ST12_6["12.6 Lorentz Force F=q(v×B) & Quantum Photoelectric Physics"]
        end
      end
      ST12_1 --> ST12_2
      ST12_2 --> ST12_3
      ST12_3 --> ST12_4
      ST12_4 --> ST12_5
      ST12_5 --> ST12_6

      style ST12 fill:#faf5ff,stroke:#9333ea,stroke-width:3px
      style B1 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
      style B2 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
      style B3 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
      style ST12_1 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style ST12_2 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style ST12_3 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style ST12_4 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style ST12_5 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      style ST12_6 fill:#f1f5f9,stroke:#cbd5e1,stroke-width:1.5px
      linkStyle default stroke:#7c3aed,stroke-width:2.5px`,
    tierMermaidSnippets: {
      beginner: `flowchart TD
        subgraph B1 ["🌱 Basic / Beginner Bedrock — Limits & Derivatives"]
          ST12_1["12.1 Functions, Limits & Derivative Slope Tangents"]
          ST12_2["12.2 Calculus Chain Rule dy/dx = (dy/du)*(du/dx)"]
        end
        ST12_1 --> ST12_2
        style B1 fill:#f0fdf4,stroke:#16a34a,stroke-width:3px
        style ST12_1 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
        style ST12_2 fill:#ffffff,stroke:#86efac,stroke-width:1.5px
        linkStyle default stroke:#16a34a,stroke-width:2.5px`,
      intermediate: `flowchart TD
        subgraph B2 ["⚡ Intermediate Architecture — Integration & Conics"]
          ST12_3["12.3 Definite Integrals & Riemann Sum Slices"]
          ST12_4["12.4 Analytic Geometry, Conic Sections & Tangents"]
        end
        ST12_3 --> ST12_4
        style B2 fill:#eff6ff,stroke:#2563eb,stroke-width:3px
        style ST12_3 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
        style ST12_4 fill:#ffffff,stroke:#93c5fd,stroke-width:1.5px
        linkStyle default stroke:#2563eb,stroke-width:2.5px`,
      advanced: `flowchart TD
        subgraph B3 ["🚀 Advanced Systems — Induction & Quantum Physics"]
          ST12_5["12.5 Electromagnetic Induction & Faraday's Law"]
          ST12_6["12.6 Lorentz Force F=q(v×B) & Quantum Photoelectric Physics"]
        end
        ST12_5 --> ST12_6
        style B3 fill:#faf5ff,stroke:#9333ea,stroke-width:3px
        style ST12_5 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
        style ST12_6 fill:#ffffff,stroke:#d8b4fe,stroke-width:1.5px
        linkStyle default stroke:#9333ea,stroke-width:2.5px`,
    },
    visualRoadmapNodes: [
      {
        id: "ST12_1",
        step: "12.1",
        title: "Functions, Limits & Derivative Slope Tangents",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Evaluate continuity limits, secant slopes, and first derivative tangent slopes f'(x) = lim Δx->0 Δy/Δx.",
        keySkills: ["Limits & Continuity", "First Principle Derivative", "Secant Slopes", "L'Hopital's Rule"],
        lessonHref: "/academy/12th/math",
        labSlug: "calculus-tangent",
        labTitle: "Differential Calculus & Tangent Slopes",
        hasVideo: false,
      },
      {
        id: "ST12_2",
        step: "12.2",
        title: "Calculus Chain Rule dy/dx = (dy/du) * (du/dx)",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Master multivariable function compositions: power rule, product rule, quotient rule, and the chain rule used by PyTorch autograd.",
        keySkills: ["Calculus Chain Rule", "Product & Quotient Rules", "Trigonometric Derivatives", "Critical Points"],
        lessonHref: "/academy/12th/math",
        hasVideo: false,
      },
      {
        id: "ST12_3",
        step: "12.3",
        title: "Definite Integrals & Riemann Sum Slices (Anti-Derivatives)",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Compute anti-derivatives using substitution, integration by parts, partial fractions, and Riemann area sums.",
        keySkills: ["Fundamental Theorem of Calculus", "Integration by Parts", "Partial Fractions", "Riemann Slice Sums"],
        lessonHref: "/academy/12th/math",
        labSlug: "riemann-integral",
        labTitle: "Riemann Integration & Slice Sums",
        hasVideo: false,
      },
      {
        id: "ST12_4",
        step: "12.4",
        title: "Analytic Geometry, Conic Sections & Polar Coordinates",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Derive equations for circles, parabolas, ellipses, hyperbolas, and tangent normals in 2D Cartesian planes.",
        keySkills: ["Conic Sections", "Parabolas & Ellipses", "Tangent Lines", "Eccentricity"],
        lessonHref: "/academy/12th/math",
        hasVideo: false,
      },
      {
        id: "ST12_5",
        step: "12.5",
        title: "Electromagnetic Induction & Faraday's Law",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Calculate magnetic flux Φ = B·A, induced EMF ε = -N(dΦ/dt), Lenz's opposing law, and mutual inductance.",
        keySkills: ["Faraday's Law", "Lenz's Law", "Motional EMF", "Alternating Current (AC)"],
        lessonHref: "/academy/12th/physics",
        hasVideo: false,
      },
      {
        id: "ST12_6",
        step: "12.6",
        title: "Lorentz Force F=q(v×B) & Quantum Photoelectric Physics",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Analyze magnetic deflection of charged particles F=q(v×B), cyclotron radius, Einstein's photoelectric effect, and de Broglie matter waves.",
        keySkills: ["Lorentz Force", "Cyclotron Radius", "Photoelectric Equation", "de Broglie Wavelength"],
        lessonHref: "/academy/12th/physics",
        labSlug: "lorentz-force",
        labTitle: "Lorentz Force & Cyclotron Radius",
        hasVideo: false,
      },
    ],
    subjects: [
      {
        name: "Mathematics",
        topicsCount: "7 Master Units",
        coreHighlights: "Functions & Limits, Differentiation, Integration, Analytic Geometry, Linear Inequalities",
        icon: "calculate",
      },
      {
        name: "Physics",
        topicsCount: "10 Units",
        coreHighlights: "Electrostatics, Current Electricity, Electromagnetism, Electromagnetic Induction, Nuclear Physics",
        icon: "science",
      },
      {
        name: "Computer Science",
        topicsCount: "7 Units",
        coreHighlights: "Database Systems, SQL Data Manipulation, Advanced C Programming, File Handling",
        icon: "computer",
      },
    ],
  },
];

/* =========================================================================
   3. DATA REGISTRIES: STEM ⇄ AI CROSSWALK (CURRICULUM BRIDGES)
   ========================================================================= */
export const STEM_AI_BRIDGES: StemAiBridge[] = [
  {
    schoolGrade: "Class 9 & 11 Math",
    schoolTopic: "Matrices, Multiplications & Determinants",
    bridgeMechanism: "General Matrix Multiply (GEMM) & Systolic Arrays",
    aiApplication: "Nvidia GPU Tensor Core Acceleration for LLMs",
    aiFramework: "PyTorch Dynamic Tensors & CUDA",
    labSlug: "matrix-transform",
  },
  {
    schoolGrade: "Class 11 Physics",
    schoolTopic: "Vectors, Direction Cosines & Dot Product",
    bridgeMechanism: "Cosine Vector Similarity (A·B / ||A|| ||B||)",
    aiApplication: "Transformer Attention Weights & Vector RAG Databases",
    aiFramework: "OpenAI Embeddings & Qdrant / Pinecone",
    labSlug: "vector-projection",
  },
  {
    schoolGrade: "Class 12 Math",
    schoolTopic: "Differential Calculus & Chain Rule dy/dx = (dy/du)*(du/dx)",
    bridgeMechanism: "Reverse-Mode Automatic Differentiation DAG",
    aiApplication: "Loss Function Optimization & Weight Backpropagation",
    aiFramework: "PyTorch Autograd Engine",
    labSlug: "calculus-tangent",
  },
  {
    schoolGrade: "Class 11 Math",
    schoolTopic: "Permutations, Combinations & Normal Probability",
    bridgeMechanism: "Softmax Distribution & Gaussian Likelihood",
    aiApplication: "LLM Temperature Token Sampling & Diffusion Denoising",
    aiFramework: "Hugging Face Transformers & Stable Diffusion",
    labSlug: "normal-dist",
  },
  {
    schoolGrade: "Class 11 Computer Science",
    schoolTopic: "Boolean Logic Gates (AND, OR, NOT, XOR) & Full Adders",
    bridgeMechanism: "Low-Precision Bitwise Operations & Fused Multiply-Add",
    aiApplication: "INT8 / FP8 / INT4 Quantized Model Inference",
    aiFramework: "TensorRT-LLM & vLLM Execution",
    labSlug: "logic-circuits",
  },
  {
    schoolGrade: "Class 9 & 11 Physics",
    schoolTopic: "Newtonian Momentum (p = mv) & Phase Space",
    bridgeMechanism: "First & Second Velocity Momentum Accumulation",
    aiApplication: "SGD with Momentum, Adam & AdamW Optimizers",
    aiFramework: "torch.optim.AdamW with Weight Decay",
    labSlug: "optimizer-arena",
  },
];

/* =========================================================================
   4. MERMAID MASTER DIAGRAM PRESETS
   ========================================================================= */
export const MERMAID_PRESETS: Record<TrackKey, string> = {
  aiml: `flowchart TD
    subgraph P1 ["Phase 1: Computational & Math Bedrock"]
        A[Python 3.12, Memory & Pyodide] --> B[Linear Algebra: Matrix Transformations & SVD]
        B --> C[Data Pipelines: Ingestion & Feature Engineering]
    end

    subgraph P2 ["Phase 2: Core Machine Learning & Compute"]
        C --> D[Classical ML: Loss Surfaces & Regularization]
        D --> E[Deep Learning: Autograd & Transformers]
        E --> F[Algorithmic Efficiency: DSA & Big-O]
    end

    subgraph P3 ["Phase 3: Frontier Systems & Scale"]
        F --> G[Generative AI, LLMs & Vector RAG]
        G --> H[AI Engineering, Quantization & MLOps]
        H --> I[Backend Infrastructure: Linux & FastAPI]
        I --> J[Domain Specializations: Vision & NLP]
        J --> K([Hired: Production AI Systems Engineer])
    end

    style P1 fill:#f0fdf4,stroke:#16a34a,stroke-width:2px
    style P2 fill:#eff6ff,stroke:#2563eb,stroke-width:2px
    style P3 fill:#faf5ff,stroke:#9333ea,stroke-width:2px
    style K fill:#ecfdf5,stroke:#059669,stroke-width:3px`,

  stem: `flowchart TD
    subgraph C9 ["Class 9th: Secondary Foundations"]
        M9[Class 9 Math: Matrices & Real Numbers]
        P9[Class 9 Physics: Kinematics & Dynamics]
        CS9[Class 9 CS: Computer Architecture]
    end

    subgraph C10 ["Class 10th: SSC Board Certification"]
        M10[Class 10 Math: Quadratic Equations & Trigonometry]
        P10[Class 10 Physics: SHM, Acoustics & Optics]
        CS10[Class 10 CS: Structured C Programming]
    end

    subgraph C11 ["Class 11th: Intermediate Part I"]
        M11[Class 11 Math: Vectors, Probability & Complex Numbers]
        P11[Class 11 Physics: Equilibrium & Circular Motion]
        CS11[Class 11 CS: Logic Gates & Information Tech]
    end

    subgraph C12 ["Class 12th: Pre-University Rigor"]
        M12[Class 12 Math: Differential Calculus & Integration]
        P12[Class 12 Physics: Electromagnetism & Modern Physics]
        CS12[Class 12 CS: Databases & SQL Engineering]
        U([University STEM & Computing Degree])
    end

    C9 --> C10
    C10 --> C11
    C11 --> C12
    C12 --> U

    style C9 fill:#f0fdf4,stroke:#16a34a,stroke-width:2px
    style C10 fill:#fefce8,stroke:#ca8a04,stroke-width:2px
    style C11 fill:#eff6ff,stroke:#2563eb,stroke-width:2px
    style C12 fill:#faf5ff,stroke:#9333ea,stroke-width:2px
    style U fill:#ecfdf5,stroke:#059669,stroke-width:3px`,

  crosswalk: `flowchart LR
    subgraph SchoolSTEM ["Pakistani Secondary & FSc Syllabus"]
        S1[Class 9 Math: Matrices & Determinants]
        S2[Class 11 Physics: Vectors & Dot Product]
        S3[Class 12 Math: Calculus Chain Rule dy/dx]
        S4[Class 11 Math: Probability Distributions]
        S5[Class 11 CS: Boolean Logic Gates]
        S6[Class 9/11 Physics: Momentum p=mv]
    end

    subgraph ComputationalMechanism ["Computational Bridge"]
        B1{Matrix Multiply GEMM C = AB}
        B2{Cosine Vector Similarity}
        B3{PyTorch Autograd Tape DAG}
        B4{Softmax Temperature Sampling}
        B5{Quantized Bitwise ALU Units}
        B6{SGD with Momentum & AdamW}
    end

    subgraph FrontierAI ["Production Frontier AI Framework"]
        AI1[Nvidia Tensor Cores & GEMM Engine]
        AI2[Transformer Attention & Semantic RAG]
        AI3[Deep Neural Loss Optimization]
        AI4[Token Probability & Diffusion]
        AI5[Quantized INT8 / FP8 Inference]
        AI6[Non-Convex Saddle Point Convergence]
    end

    S1 --> B1 --> AI1
    S2 --> B2 --> AI2
    S3 --> B3 --> AI3
    S4 --> B4 --> AI4
    S5 --> B5 --> AI5
    S6 --> B6 --> AI6

    style SchoolSTEM fill:#f0fdf4,stroke:#16a34a,stroke-width:2px
    style ComputationalMechanism fill:#fefce8,stroke:#ca8a04,stroke-width:2px
    style FrontierAI fill:#eff6ff,stroke:#2563eb,stroke-width:2px`,
};

/* =========================================================================
   5. HELPER LOOKUPS & UTILITIES
   ========================================================================= */

const ALIAS_MAP: Record<string, string> = {
  // Phase aliases
  "phase-01": "phase-python",
  "phase-1": "phase-python",
  "phase-python": "phase-python",
  "python": "phase-python",
  "01": "phase-python",
  "1": "phase-python",

  "phase-02": "phase-math",
  "phase-2": "phase-math",
  "phase-math": "phase-math",
  "math": "phase-math",
  "math-for-ai": "phase-math",
  "02": "phase-math",
  "2": "phase-math",

  "phase-03": "phase-data",
  "phase-3": "phase-data",
  "phase-data": "phase-data",
  "data": "phase-data",
  "data-handling": "phase-data",
  "03": "phase-data",
  "3": "phase-data",

  "phase-04": "phase-ml",
  "phase-4": "phase-ml",
  "phase-ml": "phase-ml",
  "ml": "phase-ml",
  "machine-learning": "phase-ml",
  "04": "phase-ml",
  "4": "phase-ml",

  "phase-05": "phase-dl",
  "phase-5": "phase-dl",
  "phase-dl": "phase-dl",
  "dl": "phase-dl",
  "deep-learning": "phase-dl",
  "05": "phase-dl",
  "5": "phase-dl",

  "phase-06": "phase-dsa",
  "phase-6": "phase-dsa",
  "phase-dsa": "phase-dsa",
  "dsa": "phase-dsa",
  "06": "phase-dsa",
  "6": "phase-dsa",

  "phase-07": "phase-genai",
  "phase-7": "phase-genai",
  "phase-genai": "phase-genai",
  "genai": "phase-genai",
  "llms": "phase-genai",
  "07": "phase-genai",
  "7": "phase-genai",

  "phase-08": "phase-aie",
  "phase-8": "phase-aie",
  "phase-aie": "phase-aie",
  "aie": "phase-aie",
  "ai-engineering": "phase-aie",
  "08": "phase-aie",
  "8": "phase-aie",

  "phase-09": "phase-backend",
  "phase-9": "phase-backend",
  "phase-backend": "phase-backend",
  "backend": "phase-backend",
  "09": "phase-backend",
  "9": "phase-backend",

  "phase-10": "phase-specializations",
  "phase-specializations": "phase-specializations",
  "specializations": "phase-specializations",
  "vision": "phase-specializations",
  "nlp": "phase-specializations",
  "10": "phase-specializations",

  // STEM aliases
  "stem-class-9": "stem-class-9",
  "class-9": "stem-class-9",
  "class-9th": "stem-class-9",
  "9th": "stem-class-9",
  "grade-9": "stem-class-9",

  "stem-class-10": "stem-class-10",
  "class-10": "stem-class-10",
  "class-10th": "stem-class-10",
  "10th": "stem-class-10",
  "grade-10": "stem-class-10",

  "stem-class-11": "stem-class-11",
  "class-11": "stem-class-11",
  "class-11th": "stem-class-11",
  "11th": "stem-class-11",
  "grade-11": "stem-class-11",

  "stem-class-12": "stem-class-12",
  "class-12": "stem-class-12",
  "class-12th": "stem-class-12",
  "12th": "stem-class-12",
  "grade-12": "stem-class-12",
};

export function getMilestoneById(id: string): (AimlPhase | StemGradeStage) | null {
  if (!id) return null;
  const normalizedId = (ALIAS_MAP[id.toLowerCase()] || id.toLowerCase()).trim();

  const aiml = AIML_PHASES.find((p) => p.id === normalizedId);
  if (aiml) return aiml;

  const stem = STEM_STAGES.find((s) => s.id === normalizedId);
  if (stem) return stem;

  return null;
}

export function isAimlPhase(item: AimlPhase | StemGradeStage): item is AimlPhase {
  return "num" in item && "horizon" in item;
}

export function isStemGradeStage(item: AimlPhase | StemGradeStage): item is StemGradeStage {
  return "grade" in item && "examBoard" in item;
}

export function getAllMilestoneIds(): string[] {
  return [
    ...AIML_PHASES.map((p) => p.id),
    ...STEM_STAGES.map((s) => s.id),
  ];
}

export function getTierMermaid(
  milestone: AimlPhase | StemGradeStage,
  tier: DifficultyLevel
): string {
  if (tier !== "all" && milestone.tierMermaidSnippets?.[tier]) {
    return milestone.tierMermaidSnippets[tier]!;
  }
  return milestone.mermaidSnippet;
}
