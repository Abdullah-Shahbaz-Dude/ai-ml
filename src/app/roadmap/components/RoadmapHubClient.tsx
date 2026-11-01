"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Sparkles,
  ArrowRight,
  Workflow,
  BookOpen,
  GraduationCap,
  Beaker,
  ChevronDown,
  Layers,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  CheckCircle2,
  Cpu,
  Brain,
  Compass,
  Zap,
  Terminal,
  Calculator,
  Flame,
  Search,
  Check,
} from "lucide-react";
import { renderMermaidSvg } from "@/lib/mermaidHelper";

type TrackKey = "aiml" | "stem" | "crosswalk";
type ViewMode = "cards" | "flowchart";
type DifficultyLevel = "all" | "beginner" | "intermediate" | "advanced";

export interface VisualRoadmapNode {
  step: string;
  title: string;
  level: "beginner" | "intermediate" | "advanced";
  levelLabel: string;
  description: string;
  keySkills: string[];
  lessonHref: string;
  labSlug?: string;
  labTitle?: string;
}

/* =========================================================================
   1. DATA REGISTRIES: AI/ML CAREER ROADMAP (10 PHASES)
   ========================================================================= */
interface AimlPhase {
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
  visualRoadmapNodes: VisualRoadmapNode[];
}

const AIML_PHASES: AimlPhase[] = [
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
    mermaidSnippet: `flowchart LR
      N1[1. Python 3.12 Core Syntax] --> N2[2. OOP & Dunder Protocols]
      N2 --> N3[3. CPython Heap & PyObject]
      N3 --> N4[4. Asyncio & Event Loops]
      style N1 fill:#f0fdf4,stroke:#16a34a,stroke-width:2px
      style N2 fill:#fefce8,stroke:#ca8a04,stroke-width:2px
      style N3 fill:#eff6ff,stroke:#2563eb,stroke-width:2px
      style N4 fill:#faf5ff,stroke:#9333ea,stroke-width:2px`,
    visualRoadmapNodes: [
      {
        step: "01.1",
        title: "Python 3.12 Core Syntax, Primitives & Control Flow",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Write clean, vectorized Python syntax, dynamic typing rules, loop mechanics, and functional scopes.",
        keySkills: ["Dynamic Typing", "Control Loops", "f-strings", "Function Scopes"],
        lessonHref: "/ai-ml/python",
        labSlug: "sorting-algorithms",
        labTitle: "Sorting Algorithms Benchmark",
      },
      {
        step: "01.2",
        title: "Object-Oriented Architecture & Dunder Protocols",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Build modular class hierarchies and implement the dunder protocols (__iter__, __next__, __call__) that PyTorch models rely on.",
        keySkills: ["Custom Classes", "__iter__ & __next__", "__call__ Prototypes", "Context Managers"],
        lessonHref: "/ai-ml/python",
      },
      {
        step: "01.3",
        title: "CPython Memory Internals, PyObject & Asyncio",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Inspect memory heap layouts, reference counting garbage collection, and non-blocking asynchronous event loops.",
        keySkills: ["PyObject Memory Layout", "Garbage Collection", "Asyncio Coroutines", "In-Browser Pyodide"],
        lessonHref: "/ai-ml/python",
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
    mermaidSnippet: `flowchart LR
      M1[1. Vector Spaces & Dot Product] --> M2[2. Matrix Operators & Rank]
      M2 --> M3[3. Eigenvectors & SVD]
      M3 --> M4[4. Multivariate Jacobians]
      style M1 fill:#f0fdf4,stroke:#16a34a,stroke-width:2px
      style M2 fill:#fefce8,stroke:#ca8a04,stroke-width:2px
      style M3 fill:#eff6ff,stroke:#2563eb,stroke-width:2px
      style M4 fill:#faf5ff,stroke:#9333ea,stroke-width:2px`,
    visualRoadmapNodes: [
      {
        step: "02.1",
        title: "Vector Spaces, Basis Spans & Dot Products",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Master vector arithmetic, basis spans, linear independence, and geometric dot products in n-dimensional space.",
        keySkills: ["Vector Projections", "Dot Product Formula", "Linear Independence", "L1 / L2 Norms"],
        lessonHref: "/ai-ml/math-for-ai",
        labSlug: "vector-projection",
        labTitle: "Vector Projections & Dot Products",
      },
      {
        step: "02.2",
        title: "Matrix Transformations, Determinants & Rank",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Understand how matrices act as linear spatial operators that stretch, shear, and rotate multidimensional coordinates.",
        keySkills: ["Matrix Multiplication GEMM", "Determinant Volumes", "Rank-Nullity", "Matrix Inverses"],
        lessonHref: "/ai-ml/math-for-ai",
        labSlug: "matrix-transform",
        labTitle: "2D Linear Transformations & Eigenvectors",
      },
      {
        step: "02.3",
        title: "Eigenvalues, Singular Value Decomposition (SVD) & Jacobians",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Unpack invariant transformation axes, PCA dimensional compression, and multivariate chain rule gradient optimizations.",
        keySkills: ["Eigenvalues Av=λv", "SVD Dimensional Compression", "Principal Component Analysis", "Jacobian Gradients"],
        lessonHref: "/ai-ml/math-for-ai",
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
    mermaidSnippet: `flowchart LR
      D1[1. Ingestion & Missing Data] --> D2[2. Feature Scaling & Encoding]
      D2 --> D3[3. Parquet & Arrow Pipelines]
      style D1 fill:#f0fdf4,stroke:#16a34a,stroke-width:2px
      style D2 fill:#fefce8,stroke:#ca8a04,stroke-width:2px
      style D3 fill:#faf5ff,stroke:#9333ea,stroke-width:2px`,
    visualRoadmapNodes: [
      {
        step: "03.1",
        title: "Data Ingestion, Cleaning & Missing Value Imputation",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Load tabular datasets, handle corrupt records, and preserve distribution statistics across missing attributes.",
        keySkills: ["Pandas / Polars DataFrames", "Missing Value Imputation", "Outlier Truncation", "Schema Validation"],
        lessonHref: "/ai-ml/data-handling",
      },
      {
        step: "03.2",
        title: "Feature Normalization, Scaling & Categorical Encodings",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Transform raw non-linear data into zero-centered, normalized Gaussian distributions suitable for deep neural networks.",
        keySkills: ["StandardScaler (Z-Score)", "MinMax Normalization", "One-Hot & Target Encoding", "Feature Crosses"],
        lessonHref: "/ai-ml/data-handling",
        labSlug: "normal-dist",
        labTitle: "Gaussian Distribution & Variance",
      },
      {
        step: "03.3",
        title: "High-Throughput ETL Pipelines, Streaming & Arrow Memory",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Construct zero-copy columnar data loading pipelines capable of saturating multi-GPU deep learning training clusters.",
        keySkills: ["Parquet Columnar Format", "Apache Arrow In-Memory", "Batched Streaming DataLoaders", "Data Sharding"],
        lessonHref: "/ai-ml/data-handling",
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
    mermaidSnippet: `flowchart LR
      ML1[1. Linear & Logistic OLS] --> ML2[2. Trees & Regularization L1/L2]
      ML2 --> ML3[3. Gradient Boosting XGBoost]
      ML3 --> ML4[4. Loss Landscapes & Convergence]
      style ML1 fill:#f0fdf4,stroke:#16a34a,stroke-width:2px
      style ML2 fill:#fefce8,stroke:#ca8a04,stroke-width:2px
      style ML3 fill:#eff6ff,stroke:#2563eb,stroke-width:2px
      style ML4 fill:#faf5ff,stroke:#9333ea,stroke-width:2px`,
    visualRoadmapNodes: [
      {
        step: "04.1",
        title: "Linear & Logistic Regression with Closed-Form OLS",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Derive linear models from first principles with convex Mean Squared Error loss and logistic decision boundaries.",
        keySkills: ["Ordinary Least Squares Proof", "Sigmoid Activation", "Binary Cross-Entropy", "Residual Analysis"],
        lessonHref: "/ai-ml/machine-learning",
      },
      {
        step: "04.2",
        title: "Decision Trees, Random Forests & Regularization (L1 / L2)",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Construct recursive tree partitions, bagging ensembles, and control overfitting using L1 Lasso and L2 Ridge bounds.",
        keySkills: ["Gini Impurity & Entropy", "Bagging & Bootstrapping", "L1 Lasso Sparsity", "L2 Ridge Weight Decay"],
        lessonHref: "/ai-ml/machine-learning",
      },
      {
        step: "04.3",
        title: "Gradient Boosting (XGBoost) & Loss Landscape Geometry",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Harness sequential boosting residuals, second-order Taylor approximations, and navigate non-convex saddle points.",
        keySkills: ["Residual Gradient Fitting", "Taylor Expansions", "Non-Convex Surfaces", "ROC-AUC & F1 Evaluation"],
        lessonHref: "/ai-ml/machine-learning",
        labSlug: "optimizer-arena",
        labTitle: "Optimizer Arena: Loss Landscapes",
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
    mermaidSnippet: `flowchart LR
      DL1[1. Perceptrons & Activations] --> DL2[2. Autograd DAG Backprop]
      DL2 --> DL3[3. 2D CNNs & Convolutions]
      DL3 --> DL4[4. Multi-Head Self-Attention]
      style DL1 fill:#f0fdf4,stroke:#16a34a,stroke-width:2px
      style DL2 fill:#fefce8,stroke:#ca8a04,stroke-width:2px
      style DL3 fill:#eff6ff,stroke:#2563eb,stroke-width:2px
      style DL4 fill:#faf5ff,stroke:#9333ea,stroke-width:2px`,
    visualRoadmapNodes: [
      {
        step: "05.1",
        title: "Perceptrons, Activations (ReLU/GELU) & Forward Propagation",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Construct dense neural layers, understand universal function approximation, and compute forward tensor passes.",
        keySkills: ["Artificial Neurons", "ReLU, GELU & Softmax", "Linear Projections", "PyTorch Tensors"],
        lessonHref: "/ai-ml/deep-learning",
        labSlug: "neural-playground",
        labTitle: "Neural Playground: Live Backpropagation",
      },
      {
        step: "05.2",
        title: "Reverse-Mode Autograd DAGs, CNNs & Backpropagation",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Implement automatic differentiation engines and build spatial 2D convolutional networks with residual skips.",
        keySkills: ["Computational Tape DAG", "Vector-Jacobian Products", "2D Convolutions", "Batch Normalization"],
        lessonHref: "/ai-ml/deep-learning",
        labSlug: "convolution-studio",
        labTitle: "2D Convolution Kernel Filtering",
      },
      {
        step: "05.3",
        title: "Scaled Dot-Product Attention, Multi-Head Matrices & Transformers",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Build the complete Transformer decoder block powering ChatGPT, Claude, and modern frontier models from scratch.",
        keySkills: ["Q, K, V Projections", "Scaled Dot-Product Formula", "Causal Attention Masking", "Transformer Decoders"],
        lessonHref: "/ai-ml/deep-learning",
        labSlug: "attention-studio",
        labTitle: "Self-Attention QKV & Heatmaps",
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
    mermaidSnippet: `flowchart LR
      DS1[1. Big-O & Hash Tables] --> DS2[2. Trees & Priority Queues]
      DS2 --> DS3[3. Graph Pathfinding Dijkstra]
      DS3 --> DS4[4. Dynamic Programming]
      style DS1 fill:#f0fdf4,stroke:#16a34a,stroke-width:2px
      style DS2 fill:#fefce8,stroke:#ca8a04,stroke-width:2px
      style DS3 fill:#eff6ff,stroke:#2563eb,stroke-width:2px
      style DS4 fill:#faf5ff,stroke:#9333ea,stroke-width:2px`,
    visualRoadmapNodes: [
      {
        step: "06.1",
        title: "Array Contiguity, Hash Tables & Asymptotic Big-O Analysis",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Analyze RAM contiguity, CPU cache hits, and quantify algorithmic time and space complexity with Big-O.",
        keySkills: ["Time & Space Complexity", "Hash Collisions", "Amortized Bounds", "Two Pointers"],
        lessonHref: "/ai-ml/dsa",
      },
      {
        step: "06.2",
        title: "Binary Search Trees, Heaps & Priority Queues",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Construct dynamic hierarchical data trees and extract Top-K candidate token probabilities in logarithmic time.",
        keySkills: ["BST In-Order Traversals", "Min/Max Binary Heaps", "Top-K Selection", "Recursive Call Stacks"],
        lessonHref: "/ai-ml/dsa",
        labSlug: "data-structures-tree",
        labTitle: "Binary Search Trees & Traversals",
      },
      {
        step: "06.3",
        title: "Graph Traversal (BFS / DFS / Dijkstra) & Dynamic Programming",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Traverse non-linear computational graphs and apply dynamic programming to beam search and reasoning models.",
        keySkills: ["Adjacency Matrix & Lists", "Dijkstra Shortest Path", "Memoization & Tabulation", "Tree Search MCTS"],
        lessonHref: "/ai-ml/dsa",
        labSlug: "graph-pathfinding",
        labTitle: "Graph Pathfinding (Dijkstra / A*)",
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
    mermaidSnippet: `flowchart LR
      G1[1. Tokenization & BPE] --> G2[2. Vector Embeddings & HNSW]
      G2 --> G3[3. Hybrid Retrieval RAG]
      G3 --> G4[4. Agentic Function Calling]
      style G1 fill:#f0fdf4,stroke:#16a34a,stroke-width:2px
      style G2 fill:#fefce8,stroke:#ca8a04,stroke-width:2px
      style G3 fill:#eff6ff,stroke:#2563eb,stroke-width:2px
      style G4 fill:#faf5ff,stroke:#9333ea,stroke-width:2px`,
    visualRoadmapNodes: [
      {
        step: "07.1",
        title: "Tokenization Mechanics, BPE & Probability Sampling",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Inspect how text strings are converted into integer token sequences and controlled via temperature, Top-P, and Top-K sampling.",
        keySkills: ["Byte-Pair Encoding (BPE)", "Subword Tokens", "Temperature Sampling", "Top-P / Top-K Filters"],
        lessonHref: "/ai-ml/generative-ai-llms",
        labSlug: "token-sampler",
        labTitle: "Token Sampler (Temp, Top-K, Top-P)",
      },
      {
        step: "07.2",
        title: "Dense Vector Embeddings & Vector Stores (Qdrant / Pinecone)",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Generate mathematical embeddings, chunk document corpora semantically, and index vectors for sub-millisecond similarity search.",
        keySkills: ["Embedding Models", "Cosine Similarity", "HNSW Graph Indexing", "Semantic Chunking"],
        lessonHref: "/ai-ml/generative-ai-llms",
        labSlug: "vector-rag",
        labTitle: "Vector RAG & Semantic Chunk Search",
      },
      {
        step: "07.3",
        title: "Production RAG Architectures, Re-ranking & Agentic Tool Calling",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Design enterprise RAG pipelines with cross-encoders, multi-turn reasoning loops, and autonomous tool-calling agents.",
        keySkills: ["Cross-Encoder Re-rankers", "Hybrid Retrieval (Dense + BM25)", "JSON Tool Function Specs", "Hallucination Guardrails"],
        lessonHref: "/ai-ml/generative-ai-llms",
        labSlug: "agentic-tools",
        labTitle: "Agentic Tool Calling Studio",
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
    mermaidSnippet: `flowchart LR
      E1[1. Model Export & ONNX] --> E2[2. INT8/INT4 Quantization]
      E2 --> E3[3. PagedAttention vLLM]
      E3 --> E4[4. Telemetry & Drift Monitoring]
      style E1 fill:#f0fdf4,stroke:#16a34a,stroke-width:2px
      style E2 fill:#fefce8,stroke:#ca8a04,stroke-width:2px
      style E3 fill:#eff6ff,stroke:#2563eb,stroke-width:2px
      style E4 fill:#faf5ff,stroke:#9333ea,stroke-width:2px`,
    visualRoadmapNodes: [
      {
        step: "08.1",
        title: "Model Serialization, ONNX Runtime & Baseline Profiling",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Export PyTorch checkpoints into platform-agnostic ONNX representations and benchmark baseline latency and throughput.",
        keySkills: ["TorchScript / ONNX Export", "Latency Profiling", "Throughput Benchmarking", "Batch Optimization"],
        lessonHref: "/ai-ml/ai-engineering",
      },
      {
        step: "08.2",
        title: "Post-Training Quantization (FP16 / INT8 / INT4) & TensorRT",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Compress neural weights into low-precision integers, reducing GPU VRAM requirements by 75% while maintaining accuracy.",
        keySkills: ["Scale & Zero-Point Mapping", "Symmetric vs Asymmetric INT8", "AWQ / GPTQ Algorithms", "VRAM Minimization"],
        lessonHref: "/ai-ml/ai-engineering",
        labSlug: "quantization-studio",
        labTitle: "Weight Quantization (FP32 → INT8/INT4)",
      },
      {
        step: "08.3",
        title: "High-Throughput vLLM Serving, KV-Caching & Drift Monitoring",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Deploy generative models at scale using PagedAttention, continuous batching, and automated real-time telemetry.",
        keySkills: ["PagedAttention KV-Cache", "Continuous Batching", "Triton Server", "Embedding Drift Telemetry"],
        lessonHref: "/ai-ml/ai-engineering",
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
    mermaidSnippet: `flowchart LR
      B1[1. Linux Shell & POSIX] --> B2[2. FastAPI Async REST]
      B2 --> B3[3. Systemd & Cron Jobs]
      B3 --> B4[4. Docker & Production Nginx]
      style B1 fill:#f0fdf4,stroke:#16a34a,stroke-width:2px
      style B2 fill:#fefce8,stroke:#ca8a04,stroke-width:2px
      style B3 fill:#eff6ff,stroke:#2563eb,stroke-width:2px
      style B4 fill:#faf5ff,stroke:#9333ea,stroke-width:2px`,
    visualRoadmapNodes: [
      {
        step: "09.1",
        title: "Linux Shell Pipelines, POSIX Permissions & Process Management",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Command the server terminal with confidence: pipe outputs, manage file permissions, and monitor process trees.",
        keySkills: ["Bash Shell Pipelines", "POSIX Permissions", "Process Trees (ps, top)", "SSH Authentication"],
        lessonHref: "/ai-ml/backend-engineering",
        labSlug: "logic-circuits",
        labTitle: "Logic Gates & Boolean Algebra",
      },
      {
        step: "09.2",
        title: "FastAPI Microservices, Asynchronous Endpoints & Pydantic",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Build high-performance REST APIs capable of streaming token streams (SSE) directly to web clients.",
        keySkills: ["RESTful Endpoints", "Pydantic Validation", "Dependency Injection", "Asynchronous Handlers (async/await)"],
        lessonHref: "/ai-ml/backend-engineering",
      },
      {
        step: "09.3",
        title: "Systemd Daemons, Cron Scheduling & Containerized Deployment",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Deploy daemons with automatic restart loops, recurring cron execution, and isolated Docker container runtimes.",
        keySkills: ["Systemd Services", "Cron Job Automation", "Docker Containerization", "Nginx Reverse Proxy"],
        lessonHref: "/ai-ml/backend-engineering",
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
    mermaidSnippet: `flowchart LR
      S1[1. Image Filters & Tokens] --> S2[2. YOLO Object Detection]
      S2 --> S3[3. Vision Transformers ViT]
      S3 --> S4[4. Multi-Modal CLIP & Diffusion]
      style S1 fill:#f0fdf4,stroke:#16a34a,stroke-width:2px
      style S2 fill:#fefce8,stroke:#ca8a04,stroke-width:2px
      style S3 fill:#eff6ff,stroke:#2563eb,stroke-width:2px
      style S4 fill:#faf5ff,stroke:#9333ea,stroke-width:2px`,
    visualRoadmapNodes: [
      {
        step: "10.1",
        title: "Spatial Image Kernels, Color Spaces & Sequence Tokenization",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description:
          "Manipulate raw pixel arrays, apply Sobel edge kernels, and analyze natural language token distributions.",
        keySkills: ["Pixel Tensor Slicing", "Sobel Edge Filters", "Morphological Kernels", "Subword Sequence Tokenizers"],
        lessonHref: "/ai-ml/ai-specializations",
        labSlug: "convolution-studio",
        labTitle: "2D Convolution Kernel Filtering",
      },
      {
        step: "10.2",
        title: "Object Detection (YOLO), Anchor Boxes & Seq2Seq Models",
        level: "intermediate",
        levelLabel: "Intermediate",
        description:
          "Locate multiple bounding-box targets in real-time video frames and translate sequences across modalities.",
        keySkills: ["Bounding Boxes & IoU", "Non-Max Suppression", "Encoder-Decoder Attention", "Sequence Classification"],
        lessonHref: "/ai-ml/ai-specializations",
      },
      {
        step: "10.3",
        title: "Vision Transformers (ViT), Multi-Modal Alignment & Causal Tuning",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description:
          "Harmonize visual and text embeddings into unified multi-modal representations powering CLIP and diffusion models.",
        keySkills: ["Patch Embeddings", "CLIP Joint Embedding", "Diffusion Denoising", "LoRA Parameter-Efficient Fine-Tuning"],
        lessonHref: "/ai-ml/ai-specializations",
        labSlug: "diffusion-noise",
        labTitle: "Diffusion Forward & Reverse Denoising",
      },
    ],
  },
];

/* =========================================================================
   2. DATA REGISTRIES: STEM ACADEMIC ROADMAP (CLASS 9TH–12TH)
   ========================================================================= */
interface StemGradeStage {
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
  visualRoadmapNodes: VisualRoadmapNode[];
  subjects: {
    name: string;
    topicsCount: string;
    coreHighlights: string;
    icon: string;
  }[];
}

const STEM_STAGES: StemGradeStage[] = [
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
    mermaidSnippet: `flowchart LR
      ST9_1[1. Basic Units & Kinematics] --> ST9_2[2. Dynamics & Factoring]
      ST9_2 --> ST9_3[3. Matrices & Binary Architecture]
      style ST9_1 fill:#f0fdf4,stroke:#16a34a,stroke-width:2px
      style ST9_2 fill:#fefce8,stroke:#ca8a04,stroke-width:2px
      style ST9_3 fill:#faf5ff,stroke:#9333ea,stroke-width:2px`,
    visualRoadmapNodes: [
      {
        step: "09.1",
        title: "Physical Measurements & Equations of Motion",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description: "Master physical SI units, scalar vs vector quantities, and 1D/2D kinematics equations of motion.",
        keySkills: ["SI Derived Units", "Velocity & Acceleration", "Newtonian Equations of Motion", "Scalars vs Vectors"],
        lessonHref: "/academy/9th",
        labSlug: "kinematics",
        labTitle: "Kinematics & Trajectories Lab",
      },
      {
        step: "09.2",
        title: "Dynamics, Gravitation & Algebraic Factorization",
        level: "intermediate",
        levelLabel: "Intermediate",
        description: "Newton's laws of motion, momentum p=mv, universal gravitation, and algebraic polynomial factorization.",
        keySkills: ["Newton's Laws", "Linear Momentum", "Gravitational Fields", "Polynomial Factorization"],
        lessonHref: "/academy/9th",
      },
      {
        step: "09.3",
        title: "Matrices, Determinants & Computer Architecture",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description: "Solve linear systems AX=B using matrix inversion and Cramer's Rule, and master binary hardware components.",
        keySkills: ["Matrix Multiplication", "Determinants & Inverses", "Cramer's Rule", "Computer Memory Units"],
        lessonHref: "/academy/9th",
        labSlug: "matrix-transform",
        labTitle: "2D Linear Transformations & Eigenvectors",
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
    mermaidSnippet: `flowchart LR
      ST10_1[1. SHM & Wave Acoustics] --> ST10_2[2. Optics & Quadratic Equations]
      ST10_2 --> ST10_3[3. Electrostatics & C Programming]
      style ST10_1 fill:#f0fdf4,stroke:#16a34a,stroke-width:2px
      style ST10_2 fill:#fefce8,stroke:#ca8a04,stroke-width:2px
      style ST10_3 fill:#faf5ff,stroke:#9333ea,stroke-width:2px`,
    visualRoadmapNodes: [
      {
        step: "10.1",
        title: "Simple Harmonic Motion & Wave Acoustics",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description: "Analyze restoring forces, pendulum oscillations, wave superposition, and acoustic sound velocity.",
        keySkills: ["Hooke's Law Restoring Force", "Wave Frequency & Wavelength", "Sound Pitch & Loudness", "Resonance"],
        lessonHref: "/academy/10th",
        labSlug: "wave-optics",
        labTitle: "Wave Optics & Interference Lab",
      },
      {
        step: "10.2",
        title: "Geometrical Optics & Quadratic Equation Theory",
        level: "intermediate",
        levelLabel: "Intermediate",
        description: "Spherical mirror reflections, Snell's law of refraction, and quadratic discriminant analysis (b² - 4ac).",
        keySkills: ["Lens Formula", "Total Internal Reflection", "Quadratic Discriminant", "Trigonometric Ratios"],
        lessonHref: "/academy/10th",
      },
      {
        step: "10.3",
        title: "Electrostatics, Electromagnetism & Structured C Coding",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description: "Coulomb's electrostatic law, capacitors in series/parallel, and structured procedural C algorithms.",
        keySkills: ["Coulomb's Law", "Capacitor Energy Storage", "Magnetic Induction", "C Control Loops & Arrays"],
        lessonHref: "/academy/10th",
        labSlug: "electric-circuits",
        labTitle: "RC Circuits & Exponential Decay",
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
    mermaidSnippet: `flowchart LR
      ST11_1[1. Vectors & Torque Equilibrium] --> ST11_2[2. Circular Motion & Complex Numbers]
      ST11_2 --> ST11_3[3. Probability & Logic Gate Circuits]
      style ST11_1 fill:#f0fdf4,stroke:#16a34a,stroke-width:2px
      style ST11_2 fill:#fefce8,stroke:#ca8a04,stroke-width:2px
      style ST11_3 fill:#faf5ff,stroke:#9333ea,stroke-width:2px`,
    visualRoadmapNodes: [
      {
        step: "11.1",
        title: "2D Vector Algebra, Resolution & Static Equilibrium",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description: "Resolve vectors into rectangular components, calculate scalar dot products, and evaluate static torques.",
        keySkills: ["Rectangular Vector Components", "Scalar Dot Product", "First Condition of Equilibrium", "Torque Moments"],
        lessonHref: "/academy/11th",
        labSlug: "vector-projection",
        labTitle: "Vector Projections & Dot Products Lab",
      },
      {
        step: "11.2",
        title: "Circular Dynamics, Work-Energy & Complex Number Fields",
        level: "intermediate",
        levelLabel: "Intermediate",
        description: "Centripetal acceleration, rotational inertia, De Moivre's theorem, and higher quadratic equations.",
        keySkills: ["Centripetal Acceleration", "Work-Energy Theorem", "Complex Numbers Argand Plane", "De Moivre's Theorem"],
        lessonHref: "/academy/11th",
      },
      {
        step: "11.3",
        title: "Permutations, Probability & Boolean Digital Circuits",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description: "Binomial distributions, combinatorics, and silicon logic gates powering hardware adders.",
        keySkills: ["Permutations & Combinations", "Binomial Theorem", "Boolean Truth Tables", "Full Adder Synthesis"],
        lessonHref: "/academy/11th",
        labSlug: "logic-circuits",
        labTitle: "Logic Gates & Boolean Algebra",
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
    mermaidSnippet: `flowchart LR
      ST12_1[1. Limits & Derivative Tangents] --> ST12_2[2. Anti-Derivatives & Riemann Integrals]
      ST12_2 --> ST12_3[3. Electromagnetism & Modern Physics]
      style ST12_1 fill:#f0fdf4,stroke:#16a34a,stroke-width:2px
      style ST12_2 fill:#fefce8,stroke:#ca8a04,stroke-width:2px
      style ST12_3 fill:#faf5ff,stroke:#9333ea,stroke-width:2px`,
    visualRoadmapNodes: [
      {
        step: "12.1",
        title: "Functions, Limits & Differential Calculus (Chain Rule)",
        level: "beginner",
        levelLabel: "Basic / Beginner",
        description: "Evaluate continuity limits, secant slopes, and chain rule derivatives dy/dx = (dy/du)*(du/dx).",
        keySkills: ["Function Domain & Range", "Limits & Continuity", "Power, Product & Chain Rules", "Local Extrema Max/Min"],
        lessonHref: "/academy/12th",
        labSlug: "calculus-tangent",
        labTitle: "Differential Calculus & Tangent Slopes",
      },
      {
        step: "12.2",
        title: "Definite & Indefinite Integration (Anti-Derivatives)",
        level: "intermediate",
        levelLabel: "Intermediate",
        description: "Master integration by parts, substitution, partial fractions, and area under non-linear curves.",
        keySkills: ["Fundamental Theorem of Calculus", "Integration by Parts", "Definite Area Under Curve", "Differential Equations"],
        lessonHref: "/academy/12th",
        labSlug: "riemann-integral",
        labTitle: "Riemann Integration & Slice Sums",
      },
      {
        step: "12.3",
        title: "Electromagnetic Induction, Ampere's Law & Quantum Physics",
        level: "advanced",
        levelLabel: "Advanced / Production",
        description: "Faraday's law, Lorentz force cross products, photoelectric emissions, and de Broglie wavelengths.",
        keySkills: ["Faraday's & Lenz's Laws", "Lorentz Force F=q(v×B)", "Photoelectric Effect", "Atomic Spectra"],
        lessonHref: "/academy/12th",
        labSlug: "lorentz-force",
        labTitle: "Lorentz Force & Cyclotron Radius",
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
interface StemAiBridge {
  schoolTopic: string;
  schoolGrade: string;
  bridgeMechanism: string;
  aiApplication: string;
  aiFramework: string;
  labSlug: string;
}

const STEM_AI_BRIDGES: StemAiBridge[] = [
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
const MERMAID_PRESETS: Record<TrackKey, string> = {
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
   5. ROADMAP CLIENT HUB COMPONENT
   ========================================================================= */
export default function RoadmapHubClient() {
  const [selectedTrack, setSelectedTrack] = useState<TrackKey>("aiml");
  const [viewMode, setViewMode] = useState<ViewMode>("cards");
  const [aimlFilter, setAimlFilter] = useState<
    "all" | "bedrock" | "intelligence" | "frontier"
  >("all");
  const [stemFilter, setStemFilter] = useState<
    "all" | "9th" | "10th" | "11th" | "12th"
  >("all");

  // In-Card Visual Roadmap Expansion & Level Filters
  const [expandedVisualCardId, setExpandedVisualCardId] = useState<string | null>(null);
  const [cardLevelFilter, setCardLevelFilter] = useState<Record<string, DifficultyLevel>>({});
  const [cardFlowMode, setCardFlowMode] = useState<Record<string, "nodes" | "mermaid">>({});
  const [cardMermaidSvg, setCardMermaidSvg] = useState<Record<string, string>>({});
  const [renderingCardSvg, setRenderingCardSvg] = useState<Record<string, boolean>>({});

  // Path recommendation state
  const [quizRole, setQuizRole] = useState<
    "student" | "career" | "developer" | "researcher"
  >("career");
  const [quizLevel, setQuizLevel] = useState<
    "beginner" | "intermediate" | "advanced"
  >("beginner");

  // FAQ Accordion
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Mermaid SVG render state for full-page DAG
  const [mermaidSvg, setMermaidSvg] = useState<string>("");
  const [isRenderingSvg, setIsRenderingSvg] = useState(false);
  const [zoomScale, setZoomScale] = useState(1);

  // Toggle card visual roadmap
  const toggleCardVisual = (cardId: string, mermaidCode?: string) => {
    if (expandedVisualCardId === cardId) {
      setExpandedVisualCardId(null);
    } else {
      setExpandedVisualCardId(cardId);
      // Initialize mode if missing
      if (!cardLevelFilter[cardId]) {
        setCardLevelFilter((prev) => ({ ...prev, [cardId]: "all" }));
      }
      if (!cardFlowMode[cardId]) {
        setCardFlowMode((prev) => ({ ...prev, [cardId]: "nodes" }));
      }
      // Render card mermaid if available and not yet cached
      if (mermaidCode && !cardMermaidSvg[cardId]) {
        setRenderingCardSvg((prev) => ({ ...prev, [cardId]: true }));
        renderMermaidSvg(mermaidCode, "neutral")
          .then((res) => {
            setCardMermaidSvg((prev) => ({ ...prev, [cardId]: res.svg || "" }));
            setRenderingCardSvg((prev) => ({ ...prev, [cardId]: false }));
          })
          .catch(() => {
            setRenderingCardSvg((prev) => ({ ...prev, [cardId]: false }));
          });
      }
    }
  };

  // Render full-page Mermaid diagram whenever track or view mode changes
  useEffect(() => {
    if (viewMode === "flowchart") {
      let isMounted = true;
      setIsRenderingSvg(true);
      const code = MERMAID_PRESETS[selectedTrack];
      renderMermaidSvg(code, "neutral")
        .then((res) => {
          if (isMounted) {
            setMermaidSvg(res.svg || "");
            setIsRenderingSvg(false);
          }
        })
        .catch(() => {
          if (isMounted) setIsRenderingSvg(false);
        });
      return () => {
        isMounted = false;
      };
    }
  }, [selectedTrack, viewMode]);

  // Filtered lists
  const visibleAimlPhases =
    aimlFilter === "all"
      ? AIML_PHASES
      : AIML_PHASES.filter((p) => p.horizon === aimlFilter);

  const visibleStemStages =
    stemFilter === "all"
      ? STEM_STAGES
      : STEM_STAGES.filter((s) => s.grade === stemFilter);

  // Recommendation mapping
  const getRecommendation = () => {
    if (quizRole === "student") {
      return {
        title: "STEM Secondary & Higher Secondary Board Track",
        href: "/academy/9th",
        phaseBadge: "RECOMMENDED STARTING POINT",
        desc: "Build rock-solid foundational fluency in Physics, Mathematics, and Computer Science matching national curriculum SLOs.",
      };
    }
    if (quizRole === "career" && quizLevel === "beginner") {
      return {
        title: "Phase 01: Python Architecture & Computational Bedrock",
        href: "/ai-ml/python",
        phaseBadge: "PHASE 01 BEDROCK",
        desc: "Master Python from the inside out: heap allocations, PyObject pointers, and dunder protocols.",
      };
    }
    if (quizLevel === "intermediate") {
      return {
        title: "Phase 02 & Phase 04: Linear Algebra & Classical ML",
        href: "/ai-ml/math-for-ai",
        phaseBadge: "PHASE 02 & 04 CORE",
        desc: "Develop geometric vector intuition, matrix calculus, and loss landscape optimization.",
      };
    }
    return {
      title: "Phase 07 & 08: Frontier LLMs, RAG & Production MLOps",
      href: "/ai-ml/generative-ai-llms",
      phaseBadge: "PHASE 07 & 08 FRONTIER",
      desc: "Implement vector databases, semantic RAG, quantization, and high-throughput vLLM serving.",
    };
  };

  const currentRec = getRecommendation();

  // Helper for rendering the expanded in-card visual roadmap drawer
  const renderInCardVisualRoadmap = (
    cardId: string,
    title: string,
    nodes: VisualRoadmapNode[],
    mermaidCode: string
  ) => {
    const activeLevel = cardLevelFilter[cardId] || "all";
    const activeMode = cardFlowMode[cardId] || "nodes";
    const filteredNodes =
      activeLevel === "all"
        ? nodes
        : nodes.filter((n) => n.level === activeLevel);

    return (
      <div className="mt-6 pt-6 border-t border-slate-200/80 dark:border-[#1F1F1F] space-y-5 animate-in fade-in slide-in-from-top-2 duration-200">
        {/* Drawer Header Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-100 dark:border-[#1F1F1F]">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px] text-[#00A890]">
              schema
            </span>
            <div>
              <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-800 dark:text-white">
                Visual Flowchart Pathway: {title}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 font-sans">
                Progressive learning trajectory from bedrock fundamentals to production
              </div>
            </div>
          </div>

          {/* Flow Mode Switcher (Node Cards vs Mermaid Diagram) */}
          <div className="flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-[#121212] dark:border dark:border-[#1F1F1F] rounded-xl text-xs font-bold self-start sm:self-auto">
            <button
              type="button"
              onClick={() =>
                setCardFlowMode((prev) => ({ ...prev, [cardId]: "nodes" }))
              }
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                activeMode === "nodes"
                  ? "bg-white dark:bg-[#1C1C1C] text-[#0F172A] dark:text-[#00D2B4] shadow-2xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <span>Connected Flow</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setCardFlowMode((prev) => ({ ...prev, [cardId]: "mermaid" }));
                if (!cardMermaidSvg[cardId]) {
                  setRenderingCardSvg((prev) => ({ ...prev, [cardId]: true }));
                  renderMermaidSvg(mermaidCode, "neutral")
                    .then((res) => {
                      setCardMermaidSvg((prev) => ({
                        ...prev,
                        [cardId]: res.svg || "",
                      }));
                      setRenderingCardSvg((prev) => ({
                        ...prev,
                        [cardId]: false,
                      }));
                    })
                    .catch(() => {
                      setRenderingCardSvg((prev) => ({
                        ...prev,
                        [cardId]: false,
                      }));
                    });
                }
              }}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                activeMode === "mermaid"
                  ? "bg-white dark:bg-[#1C1C1C] text-[#0F172A] dark:text-[#00D2B4] shadow-2xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <span>Mermaid Diagram</span>
            </button>
          </div>
        </div>

        {/* Level Filters Bar: Basic / Beginner, Intermediate, Advanced */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
          {[
            { id: "all", label: `All Milestones (${nodes.length})` },
            {
              id: "beginner",
              label: "🌱 Basic / Beginner",
              badgeColor: "text-emerald-700 bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800/50",
            },
            {
              id: "intermediate",
              label: "⚡ Intermediate",
              badgeColor: "text-amber-700 bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800/50",
            },
            {
              id: "advanced",
              label: "🚀 Advanced / Production",
              badgeColor: "text-purple-700 bg-purple-50 border-purple-200 dark:bg-purple-950/40 dark:text-purple-400 dark:border-purple-800/50",
            },
          ].map((lvl) => (
            <button
              key={lvl.id}
              type="button"
              onClick={() =>
                setCardLevelFilter((prev) => ({
                  ...prev,
                  [cardId]: lvl.id as DifficultyLevel,
                }))
              }
              className={`px-3 py-1.5 rounded-xl border transition cursor-pointer ${
                activeLevel === lvl.id
                  ? "bg-[#0F172A] dark:bg-[#161616] text-white dark:text-[#00D2B4] border-[#0F172A] dark:border-[#00D2B4]/60 shadow-xs"
                  : "bg-white dark:bg-[#0D0D0D] border-slate-200/80 dark:border-[#1F1F1F] text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-[#141414] hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {lvl.label}
            </button>
          ))}
        </div>

        {/* Connected Node Flow Mode */}
        {activeMode === "nodes" && (
          <div className="space-y-3 pt-2">
            {filteredNodes.map((node, idx) => {
              const isBeginner = node.level === "beginner";
              const isIntermediate = node.level === "intermediate";
              const isAdvanced = node.level === "advanced";

              return (
                <div key={idx} className="relative">
                  {/* Directional Downward Connector to next node */}
                  {idx > 0 && (
                    <div className="flex items-center justify-center -my-1 py-1">
                      <span className="material-symbols-outlined text-[16px] text-slate-300 dark:text-slate-600">
                        arrow_downward
                      </span>
                    </div>
                  )}

                  <div className="rounded-2xl border border-slate-200/90 dark:border-[#1F1F1F] bg-[#f8fafc] dark:bg-[#0D0D0D] p-4 hover:border-slate-300 dark:hover:border-[#2A2A2A] transition-all">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                      {/* Left: Step Info */}
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-white dark:bg-[#141414] border border-slate-200 dark:border-[#222222] text-slate-700 dark:text-slate-300 shadow-2xs">
                            Step {node.step}
                          </span>
                          <span
                            className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border ${
                              isBeginner
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800/50"
                                : isIntermediate
                                ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800/50"
                                : "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-400 dark:border-purple-800/50"
                            }`}
                          >
                            {node.levelLabel}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-[#0F172A] dark:text-white">
                          {node.title}
                        </h4>
                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                          {node.description}
                        </p>

                        {/* Skills Chips */}
                        <div className="flex flex-wrap items-center gap-1 pt-1.5">
                          {node.keySkills.map((sk, sIdx) => (
                            <span
                              key={sIdx}
                              className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white dark:bg-[#141414] border border-slate-200/80 dark:border-[#222222] text-slate-600 dark:text-slate-400"
                            >
                              {sk}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Right: Quick Action Buttons */}
                      <div className="flex items-center gap-2 shrink-0 pt-2 md:pt-0">
                        {node.labSlug && (
                          <Link
                            href={`/ai-lab?lab=${node.labSlug}`}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-teal-50 dark:bg-[#00D2B4]/15 border border-teal-200 dark:border-[#00D2B4]/30 text-[#00A890] dark:text-[#00D2B4] text-xs font-bold hover:bg-teal-100/70 dark:hover:bg-[#00D2B4]/25 transition shadow-2xs cursor-pointer"
                          >
                            <Beaker className="h-3.5 w-3.5" />
                            <span>Launch Simulation</span>
                          </Link>
                        )}
                        <Link
                          href={node.lessonHref}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F172A] dark:bg-[#141414] dark:border dark:border-[#1F1F1F] dark:hover:bg-[#1E1E1E] text-white text-xs font-bold hover:bg-slate-800 transition shadow-2xs cursor-pointer"
                        >
                          <span>Read Lesson</span>
                          <ArrowRight className="h-3.5 w-3.5 text-[#00D2B4]" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Mermaid SVG Diagram Mode */}
        {activeMode === "mermaid" && (
          <div className="min-h-[160px] p-4 bg-[#f8fafc] dark:bg-[#070707] rounded-2xl border border-slate-100 dark:border-[#1F1F1F] flex items-center justify-center overflow-auto">
            {renderingCardSvg[cardId] ? (
              <div className="flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500 font-mono">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#00D2B4] border-t-transparent" />
                <span>Rendering flowchart...</span>
              </div>
            ) : cardMermaidSvg[cardId] ? (
              <div
                dangerouslySetInnerHTML={{ __html: cardMermaidSvg[cardId] }}
                className="w-full flex justify-center [&>svg]:max-w-full [&>svg]:h-auto"
              />
            ) : (
              <div className="text-xs text-slate-400 dark:text-slate-500 font-mono">
                Diagram not rendered
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="w-full bg-[#f7f9fb] dark:bg-[#000000] text-[#0F172A] dark:text-[#E5E5E5] selection:bg-[#CCFBF1] selection:text-[#0F766E] pb-24 transition-colors">
      <div className="relative">
        {/* =========================================================================
            1. MONUMENTAL HERO SECTION (EDITORIAL 3-LINE SIGNATURE)
           ========================================================================= */}
        <section className="relative border-b border-slate-200/60 dark:border-[#1F1F1F] bg-[#f7f9fb] dark:bg-[#000000] px-6 pt-12 pb-20 sm:pt-20 sm:pb-28">
          <div className="mx-auto max-w-7xl">
            {/* Massive Bold Headlines (3 Lines) */}
            <div className="space-y-1 sm:space-y-2 max-w-6xl">
              <h1 className="text-5xl sm:text-7xl md:text-8xl xl:text-9xl font-black tracking-tighter text-[#0F172A] dark:text-white uppercase leading-[0.9]">
                Architect
              </h1>
              <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-[5.5rem] xl:text-[6.75rem] font-black tracking-tighter text-[#0F172A] dark:text-white uppercase leading-[0.9] flex items-baseline gap-3 sm:gap-4 flex-nowrap whitespace-nowrap">
                <span>Your Learning</span>
                <span className="font-serif italic font-normal text-[#00D2B4] lowercase tracking-normal">
                  pathway.
                </span>
              </h1>
              <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-7xl xl:text-8xl font-black tracking-tighter text-slate-400 dark:text-slate-600 uppercase leading-[0.9]">
                From Bedrock to Frontier.
              </h1>
            </div>

            {/* Asymmetric Subtitle & Dual Action CTA */}
            <div className="mt-10 sm:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-t border-slate-200/60 dark:border-[#1F1F1F] pt-8 sm:pt-10">
              <div className="lg:col-span-7">
                <p className="text-xl sm:text-2xl font-medium text-slate-700 dark:text-slate-300 leading-snug max-w-2xl font-sans">
                  The unified pedagogical architecture bridging secondary STEM
                  bedrock, university-grade vector spaces, deep neural compute
                  graphs, generative LLMs, and scalable production systems.
                </p>
              </div>

              {/* Action Buttons: Obsidian Pill + White Pill */}
              <div className="lg:col-span-5 flex flex-wrap items-center lg:justify-end gap-3.5">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTrack("aiml");
                    const el = document.getElementById("roadmap-deck");
                    el?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="inline-flex items-center gap-2.5 rounded-xl bg-[#0F172A] dark:bg-[#121212] dark:border dark:border-[#1F1F1F] dark:hover:bg-[#1A1A1A] dark:hover:border-[#00D2B4]/40 px-7 py-4 text-sm font-bold text-white transition-all hover:bg-[#1E293B] hover:shadow-lg hover:shadow-slate-900/15 active:scale-95 group border-0 cursor-pointer"
                >
                  <span>Explore AI/ML Roadmap</span>
                  <span className="text-[#00D2B4] font-mono text-sm group-hover:translate-x-1 transition-transform">
                    →
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTrack("stem");
                    const el = document.getElementById("roadmap-deck");
                    el?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-white dark:bg-[#0D0D0D] px-6 py-3.5 text-sm font-bold text-[#0F172A] dark:text-white transition-all hover:bg-slate-50 dark:hover:bg-[#161616] shadow-sm active:scale-95 border border-slate-200/80 dark:border-[#1F1F1F] cursor-pointer"
                >
                  <span>STEM Academic Track</span>
                  <span className="text-[#00D2B4] font-mono text-xs">↓</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            2. HIGH-TRUST METRICS BAR (CRISP WHITE WITH 4-DISCIPLINE ACCENTS)
           ========================================================================= */}
        <section className="border-b border-slate-200/60 dark:border-[#1F1F1F] bg-white dark:bg-[#0A0A0A] py-10 px-6 font-mono shadow-2xs">
          <div className="mx-auto max-w-7xl grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            <div className="border-l-[3px] border-[#00D2B4] pl-4">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-white font-sans">
                10
              </div>
              <div className="text-xs uppercase text-slate-500 dark:text-slate-400 mt-1">
                AI / ML Career Phases
              </div>
            </div>
            <div className="border-l-[3px] border-[#8B5CF6] pl-4">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-white font-sans">
                4
              </div>
              <div className="text-xs uppercase text-slate-500 dark:text-slate-400 mt-1">
                STEM Board Levels (9–12)
              </div>
            </div>
            <div className="border-l-[3px] border-[#FBB05B] pl-4">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-white font-sans">
                37+
              </div>
              <div className="text-xs uppercase text-slate-500 dark:text-slate-400 mt-1">
                Interactive Lab Simulations
              </div>
            </div>
            <div className="border-l-[3px] border-[#047857] pl-4">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#047857] dark:text-emerald-400 font-sans">
                0.0s
              </div>
              <div className="text-xs uppercase text-slate-500 dark:text-slate-400 mt-1">
                Setup Friction (Client WASM)
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            3. INTERACTIVE PATH ADVISOR: "WHERE SHOULD I START?"
           ========================================================================= */}
        <section className="border-b border-slate-200/60 dark:border-[#1F1F1F] bg-[#f7f9fb] dark:bg-[#000000] py-14 sm:py-20 px-6">
          <div className="mx-auto max-w-7xl">
            <div className="rounded-3xl border border-slate-200/80 dark:border-[#1F1F1F] bg-white dark:bg-[#0A0A0A] p-6 sm:p-10 shadow-2xs">
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 pb-8 border-b border-slate-100 dark:border-[#1F1F1F]">
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#00A890] dark:text-[#00D2B4]">
                    <Sparkles className="h-4 w-4 text-[#00D2B4]" />
                    <span>Personalized Curriculum Advisor</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A] dark:text-white">
                    Not sure where to begin? Answer two quick questions.
                  </h2>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                {/* Question 1: What is your primary objective? */}
                <div className="space-y-3">
                  <label className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    1. What is your current goal or role?
                  </label>
                  <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                    {[
                      { id: "career", label: "AI Career Track" },
                      { id: "student", label: "High School STEM" },
                      { id: "developer", label: "Software Developer" },
                      { id: "researcher", label: "Academic / ML Researcher" },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setQuizRole(opt.id as any)}
                        className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                          quizRole === opt.id
                            ? "bg-[#0F172A] dark:bg-[#161616] text-white dark:text-[#00D2B4] border-[#0F172A] dark:border-[#00D2B4]/60 shadow-xs"
                            : "bg-slate-50 dark:bg-[#0D0D0D] border-slate-200 dark:border-[#1F1F1F] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#141414]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Question 2: What is your current experience level? */}
                <div className="space-y-3">
                  <label className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    2. What is your prior background in Math & Code?
                  </label>
                  <div className="grid grid-cols-3 gap-2 text-xs font-bold">
                    {[
                      { id: "beginner", label: "Complete Beginner" },
                      { id: "intermediate", label: "Know Some Python" },
                      { id: "advanced", label: "Solid Math & Code" },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setQuizLevel(opt.id as any)}
                        className={`p-3 rounded-xl border text-center transition cursor-pointer ${
                          quizLevel === opt.id
                            ? "bg-[#0F172A] dark:bg-[#161616] text-white dark:text-[#00D2B4] border-[#0F172A] dark:border-[#00D2B4]/60 shadow-xs"
                            : "bg-slate-50 dark:bg-[#0D0D0D] border-slate-200 dark:border-[#1F1F1F] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#141414]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Dynamic Recommendation Card */}
              <div className="mt-8 rounded-2xl bg-teal-50/70 dark:bg-[#0D0D0D] border border-teal-200/80 dark:border-[#1F1F1F] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="rounded-md bg-white dark:bg-[#161616] border border-teal-200 dark:border-[#00D2B4]/30 px-2.5 py-0.5 text-[11px] font-mono font-bold text-[#00A890] dark:text-[#00D2B4]">
                    {currentRec.phaseBadge}
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-[#0F172A] dark:text-white">
                    {currentRec.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
                    {currentRec.desc}
                  </p>
                </div>
                <Link
                  href={currentRec.href}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] dark:bg-[#121212] dark:border dark:border-[#1F1F1F] dark:hover:bg-[#1A1A1A] px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition shadow-xs cursor-pointer shrink-0"
                >
                  <span>Start Recommended Unit</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#00D2B4]" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            4. DUAL-TRACK MASTER SELECTION DECK ("CLEAR SPLIT FOR ALL")
           ========================================================================= */}
        <section id="roadmap-deck" className="py-12 sm:py-16 px-6">
          <div className="mx-auto max-w-7xl space-y-8">
            {/* Header & Section Title */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200/70 dark:border-[#1F1F1F]">
              <div className="space-y-1">
                <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Select Educational Track
                </div>
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A] dark:text-white">
                  Curriculum Roadmaps
                </h2>
              </div>

              {/* View Mode Toggle: Cards vs Visual Flowchart */}
              <div className="flex items-center gap-1.5 p-1 bg-white dark:bg-[#0D0D0D] rounded-2xl border border-slate-200/80 dark:border-[#1F1F1F] shadow-2xs">
                <button
                  type="button"
                  onClick={() => setViewMode("cards")}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    viewMode === "cards"
                      ? "bg-[#0F172A] dark:bg-[#161616] text-white dark:text-[#00D2B4] shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-[#141414]"
                  }`}
                >
                  <Layers className="h-3.5 w-3.5 text-[#00D2B4]" />
                  <span>Milestone Cards</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("flowchart")}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    viewMode === "flowchart"
                      ? "bg-[#0F172A] dark:bg-[#161616] text-white dark:text-[#00D2B4] shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-[#141414]"
                  }`}
                >
                  <Workflow className="h-3.5 w-3.5 text-[#00D2B4]" />
                  <span>Visual Architecture DAG</span>
                </button>
              </div>
            </div>

            {/* 3-Track Master Switcher Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Card 1: AI & ML Career Engineering */}
              <button
                type="button"
                onClick={() => setSelectedTrack("aiml")}
                className={`text-left p-6 rounded-3xl border transition-all cursor-pointer relative overflow-hidden group ${
                  selectedTrack === "aiml"
                    ? "bg-white dark:bg-[#0D0D0D] border-[#0F172A] dark:border-[#00D2B4]/60 shadow-md ring-2 ring-[#0F172A]/10 dark:ring-[#00D2B4]/20"
                    : "bg-white/80 dark:bg-[#0A0A0A] border-slate-200/80 dark:border-[#1F1F1F] hover:bg-white dark:hover:bg-[#121212] hover:border-slate-300 dark:hover:border-[#2A2A2A]"
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div
                    className={`h-10 w-10 rounded-2xl flex items-center justify-center font-mono font-bold transition ${
                      selectedTrack === "aiml"
                        ? "bg-[#0F172A] dark:bg-[#161616] text-[#00D2B4]"
                        : "bg-slate-100 dark:bg-[#141414] text-slate-700 dark:text-slate-300 group-hover:bg-[#0F172A] dark:group-hover:bg-[#161616] group-hover:text-[#00D2B4]"
                    }`}
                  >
                    <Brain className="h-5 w-5" />
                  </div>
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-teal-50 dark:bg-[#00D2B4]/15 text-[#00A890] dark:text-[#00D2B4]">
                    10 Phases · 250+ Units
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[#0F172A] dark:text-white mb-1">
                  AI & ML Engineering Career
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  From Python memory & vector geometry to Transformers, RAG, and
                  production vLLM serving.
                </p>
                {selectedTrack === "aiml" && (
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-[#1F1F1F] flex items-center gap-1.5 text-xs font-bold text-[#00A890] dark:text-[#00D2B4]">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Active Track</span>
                  </div>
                )}
              </button>

              {/* Card 2: STEM Curriculum & Board Prep */}
              <button
                type="button"
                onClick={() => setSelectedTrack("stem")}
                className={`text-left p-6 rounded-3xl border transition-all cursor-pointer relative overflow-hidden group ${
                  selectedTrack === "stem"
                    ? "bg-white dark:bg-[#0D0D0D] border-[#0F172A] dark:border-[#00D2B4]/60 shadow-md ring-2 ring-[#0F172A]/10 dark:ring-[#00D2B4]/20"
                    : "bg-white/80 dark:bg-[#0A0A0A] border-slate-200/80 dark:border-[#1F1F1F] hover:bg-white dark:hover:bg-[#121212] hover:border-slate-300 dark:hover:border-[#2A2A2A]"
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div
                    className={`h-10 w-10 rounded-2xl flex items-center justify-center font-mono font-bold transition ${
                      selectedTrack === "stem"
                        ? "bg-[#0F172A] dark:bg-[#161616] text-[#00D2B4]"
                        : "bg-slate-100 dark:bg-[#141414] text-slate-700 dark:text-slate-300 group-hover:bg-[#0F172A] dark:group-hover:bg-[#161616] group-hover:text-[#00D2B4]"
                    }`}
                  >
                    <GraduationCap className="h-5 w-5" />
                  </div>
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-400">
                    Class 9–12 · Matric & FSc
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[#0F172A] dark:text-white mb-1">
                  STEM Curriculum & Board Prep
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Secondary & intermediate board mastery covering Physics,
                  Mathematics, CS, and Chemistry.
                </p>
                {selectedTrack === "stem" && (
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-[#1F1F1F] flex items-center gap-1.5 text-xs font-bold text-[#00A890] dark:text-[#00D2B4]">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Active Track</span>
                  </div>
                )}
              </button>

              {/* Card 3: STEM ⇄ AI Crosswalk Bridge */}
              <button
                type="button"
                onClick={() => setSelectedTrack("crosswalk")}
                className={`text-left p-6 rounded-3xl border transition-all cursor-pointer relative overflow-hidden group ${
                  selectedTrack === "crosswalk"
                    ? "bg-white dark:bg-[#0D0D0D] border-[#0F172A] dark:border-[#00D2B4]/60 shadow-md ring-2 ring-[#0F172A]/10 dark:ring-[#00D2B4]/20"
                    : "bg-white/80 dark:bg-[#0A0A0A] border-slate-200/80 dark:border-[#1F1F1F] hover:bg-white dark:hover:bg-[#121212] hover:border-slate-300 dark:hover:border-[#2A2A2A]"
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div
                    className={`h-10 w-10 rounded-2xl flex items-center justify-center font-mono font-bold transition ${
                      selectedTrack === "crosswalk"
                        ? "bg-[#0F172A] dark:bg-[#161616] text-[#00D2B4]"
                        : "bg-slate-100 dark:bg-[#141414] text-slate-700 dark:text-slate-300 group-hover:bg-[#0F172A] dark:group-hover:bg-[#161616] group-hover:text-[#00D2B4]"
                    }`}
                  >
                    <Zap className="h-5 w-5" />
                  </div>
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400">
                    Curriculum Crosswalk
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[#0F172A] dark:text-white mb-1">
                  Pakistani STEM ⇄ Modern AI
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Direct bridges showing how matric and intermediate textbooks
                  power modern frontier AI algorithms.
                </p>
                {selectedTrack === "crosswalk" && (
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-[#1F1F1F] flex items-center gap-1.5 text-xs font-bold text-[#00A890] dark:text-[#00D2B4]">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Active Track</span>
                  </div>
                )}
              </button>
            </div>

            {/* =====================================================================
                5. CONTENT PRESENTATION: FLOWCHART DAG VIEW
               ===================================================================== */}
            {viewMode === "flowchart" && (
              <div className="rounded-3xl border border-slate-200/80 dark:border-[#1F1F1F] bg-white dark:bg-[#0A0A0A] p-6 shadow-2xs space-y-4">
                {/* Visual Flowchart Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-[#1F1F1F]">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-lg text-[#00A890] dark:text-[#00D2B4]">
                      schema
                    </span>
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      Visual Architecture Graph: {selectedTrack.toUpperCase()}
                    </span>
                  </div>

                  {/* Zoom Controls */}
                  <div className="flex items-center gap-1 bg-slate-100 dark:bg-[#121212] dark:border dark:border-[#1F1F1F] rounded-xl p-1 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setZoomScale((z) => Math.max(0.6, z - 0.15))}
                      className="p-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-[#1C1C1C] transition cursor-pointer"
                      title="Zoom Out"
                    >
                      <ZoomOut className="h-4 w-4" />
                    </button>
                    <span className="px-2 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {Math.round(zoomScale * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={() => setZoomScale((z) => Math.min(1.8, z + 0.15))}
                      className="p-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-[#1C1C1C] transition cursor-pointer"
                      title="Zoom In"
                    >
                      <ZoomIn className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setZoomScale(1)}
                      className="p-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-[#1C1C1C] transition cursor-pointer"
                      title="Reset Zoom"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Individual Milestone Jump Bar */}
                <div className="flex flex-wrap items-center gap-1.5 pb-2 text-xs">
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 font-semibold mr-1">
                    Open Individual Visual Architecture:
                  </span>
                  {selectedTrack === "aiml" &&
                    AIML_PHASES.map((p) => (
                      <Link
                        key={p.id}
                        href={`/roadmap/visual/${p.id}`}
                        className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-[#0D0D0D] border border-slate-200/80 dark:border-[#1F1F1F] text-slate-700 dark:text-slate-300 hover:bg-teal-50 dark:hover:bg-[#00D2B4]/15 hover:border-teal-300 dark:hover:border-[#00D2B4]/40 hover:text-[#00A890] dark:hover:text-[#00D2B4] transition font-bold"
                      >
                        Phase {p.num}
                      </Link>
                    ))}
                  {selectedTrack === "stem" &&
                    STEM_STAGES.map((s) => (
                      <Link
                        key={s.id}
                        href={`/roadmap/visual/${s.id}`}
                        className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-[#0D0D0D] border border-slate-200/80 dark:border-[#1F1F1F] text-slate-700 dark:text-slate-300 hover:bg-teal-50 dark:hover:bg-[#00D2B4]/15 hover:border-teal-300 dark:hover:border-[#00D2B4]/40 hover:text-[#00A890] dark:hover:text-[#00D2B4] transition font-bold"
                      >
                        {s.grade}
                      </Link>
                    ))}
                </div>

                {/* SVG Render Canvas */}
                <div className="min-h-[420px] overflow-auto flex items-center justify-center p-4 bg-[#f8fafc] dark:bg-[#050505] rounded-2xl border border-slate-100 dark:border-[#1F1F1F]">
                  {isRenderingSvg ? (
                    <div className="flex items-center gap-2 text-sm text-slate-400 dark:text-slate-500 font-mono">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#00D2B4] border-t-transparent" />
                      <span>Synthesizing vector graph...</span>
                    </div>
                  ) : mermaidSvg ? (
                    <div
                      style={{
                        transform: `scale(${zoomScale})`,
                        transformOrigin: "center center",
                        transition: "transform 0.15s ease-out",
                      }}
                      dangerouslySetInnerHTML={{ __html: mermaidSvg }}
                      className="w-full flex justify-center [&>svg]:max-w-full [&>svg]:h-auto"
                    />
                  ) : (
                    <div className="text-xs text-slate-400 dark:text-slate-500 font-mono">
                      Generating diagram layout...
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* =====================================================================
                6. CONTENT PRESENTATION: MILESTONE CARDS (DEFAULT)
               ===================================================================== */}
            {viewMode === "cards" && selectedTrack === "aiml" && (
              <div className="space-y-6">
                {/* Secondary Horizon Filter Tabs */}
                <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white dark:bg-[#0D0D0D] rounded-2xl border border-slate-200/80 dark:border-[#1F1F1F] shadow-2xs text-xs font-bold">
                  {[
                    { id: "all", label: "All 10 Phases" },
                    { id: "bedrock", label: "01. Bedrock Foundations" },
                    { id: "intelligence", label: "02. Core Machine Learning" },
                    { id: "frontier", label: "03. Frontier & Production" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setAimlFilter(tab.id as any)}
                      className={`px-3.5 py-2 rounded-xl transition cursor-pointer ${
                        aimlFilter === tab.id
                          ? "bg-[#0F172A] dark:bg-[#161616] text-white dark:text-[#00D2B4] shadow-xs"
                          : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-[#141414]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Vertical Milestone Flow */}
                <div className="space-y-4">
                  {visibleAimlPhases.map((phase) => (
                    <div
                      key={phase.id}
                      className="rounded-3xl border border-slate-200/80 dark:border-[#1F1F1F] bg-white dark:bg-[#0A0A0A] p-6 sm:p-8 shadow-2xs hover:shadow-sm transition-all"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                        {/* Left Info Column */}
                        <div className="space-y-3 flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-md bg-teal-50 dark:bg-[#00D2B4]/15 text-[#00A890] dark:text-[#00D2B4]">
                              {phase.badge}
                            </span>
                            <span className="text-slate-300 dark:text-slate-700 font-mono text-xs">
                              /
                            </span>
                            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                              {phase.scope}
                            </span>
                          </div>

                          <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A] dark:text-white">
                            {phase.title}
                          </h3>

                          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-3xl">
                            {phase.description}
                          </p>

                          {/* Highlights List */}
                          <div className="pt-2 space-y-1.5">
                            {phase.highlights.map((h, i) => (
                              <div
                                key={i}
                                className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300"
                              >
                                <span className="h-1.5 w-1.5 rounded-full bg-[#00D2B4] shrink-0" />
                                <span>{h}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Right Action & Lab Bridge Column (3 Action Buttons) */}
                        <div className="lg:w-72 lg:shrink-0 flex flex-col justify-between gap-4 border-t lg:border-t-0 lg:border-l border-slate-100 dark:border-[#1F1F1F] pt-4 lg:pt-0 lg:pl-6">
                          <div className="space-y-1">
                            <span className="text-[11px] font-mono uppercase text-slate-400 dark:text-slate-500 font-medium">
                              Estimated Study Pace
                            </span>
                            <div className="text-sm font-bold text-[#0F172A] dark:text-white">
                              {phase.duration}
                            </div>
                          </div>

                          {/* Button 1: Interactive Lab Bridge Link */}
                          {phase.labSlug && (
                            <Link
                              href={`/ai-lab?lab=${phase.labSlug}`}
                              className="rounded-2xl bg-slate-50 dark:bg-[#0D0D0D] hover:bg-slate-100 dark:hover:bg-[#141414] border border-slate-200/70 dark:border-[#1F1F1F] p-3 transition text-left group"
                            >
                              <div className="flex items-center gap-2 text-[11px] font-mono font-bold text-[#00A890] dark:text-[#00D2B4] mb-0.5">
                                <Beaker className="h-3.5 w-3.5" />
                                <span>INTERACTIVE LAB</span>
                              </div>
                              <div className="text-xs font-bold text-[#0F172A] dark:text-white group-hover:text-[#00A890] dark:group-hover:text-[#00D2B4] transition truncate">
                                {phase.labTitle}
                              </div>
                            </Link>
                          )}

                          {/* Action Button Group */}
                          <div className="flex flex-col gap-2">
                            {/* Button: Dedicated Visual Architecture Roadmap */}
                            <Link
                              href={`/roadmap/visual/${phase.id}`}
                              className="inline-flex items-center justify-between gap-2 rounded-xl bg-[#0F172A] dark:bg-[#121212] dark:border dark:border-[#1F1F1F] dark:hover:bg-[#1A1A1A] px-4 py-3 text-xs font-bold text-white hover:bg-slate-800 transition shadow-2xs group"
                            >
                              <div className="flex items-center gap-2">
                                <Workflow className="h-4 w-4 text-[#00D2B4]" />
                                <span>Visual Roadmap</span>
                              </div>
                              <ArrowRight className="h-3.5 w-3.5 text-[#00D2B4] group-hover:translate-x-0.5 transition-transform" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* =====================================================================
                7. CONTENT PRESENTATION: STEM ACADEMIC ROADMAP (CLASS 9–12)
               ===================================================================== */}
            {viewMode === "cards" && selectedTrack === "stem" && (
              <div className="space-y-6">
                {/* Secondary Grade Filter Tabs */}
                <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white dark:bg-[#0D0D0D] rounded-2xl border border-slate-200/80 dark:border-[#1F1F1F] shadow-2xs text-xs font-bold">
                  {[
                    { id: "all", label: "All Classes (9th–12th)" },
                    { id: "9th", label: "Class 9th (Matric I)" },
                    { id: "10th", label: "Class 10th (Matric II)" },
                    { id: "11th", label: "Class 11th (FSc I)" },
                    { id: "12th", label: "Class 12th (FSc II)" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setStemFilter(tab.id as any)}
                      className={`px-3.5 py-2 rounded-xl transition cursor-pointer ${
                        stemFilter === tab.id
                          ? "bg-[#0F172A] dark:bg-[#161616] text-white dark:text-[#00D2B4] shadow-xs"
                          : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-[#141414]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Grade Cards */}
                <div className="space-y-4">
                  {visibleStemStages.map((stage) => (
                    <div
                      key={stage.id}
                      className="rounded-3xl border border-slate-200/80 dark:border-[#1F1F1F] bg-white dark:bg-[#0A0A0A] p-6 sm:p-8 shadow-2xs hover:shadow-sm transition-all"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 pb-6 border-b border-slate-100 dark:border-[#1F1F1F]">
                        <div className="space-y-2 flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-md bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-400">
                              {stage.examBoard}
                            </span>
                            <span className="text-slate-300 dark:text-slate-700 font-mono text-xs">
                              /
                            </span>
                            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                              {stage.scope}
                            </span>
                          </div>

                          <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A] dark:text-white">
                            {stage.levelName}
                          </h3>

                          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-3xl">
                            {stage.description}
                          </p>
                        </div>

                        {/* Right Actions */}
                        <div className="lg:w-72 lg:shrink-0 flex flex-col gap-3">
                          {/* Button 1: Lab Link */}
                          <Link
                            href={`/ai-lab?lab=${stage.labSlug}`}
                            className="rounded-2xl bg-teal-50/60 dark:bg-[#0D0D0D] hover:bg-teal-50 dark:hover:bg-[#141414] border border-teal-200/80 dark:border-[#1F1F1F] p-3 transition text-left group"
                          >
                            <div className="flex items-center gap-2 text-[11px] font-mono font-bold text-[#00A890] dark:text-[#00D2B4] mb-0.5">
                              <Beaker className="h-3.5 w-3.5" />
                              <span>LINKED EXPERIMENT</span>
                            </div>
                            <div className="text-xs font-bold text-[#0F172A] dark:text-white group-hover:text-[#00A890] dark:group-hover:text-[#00D2B4] transition truncate">
                              {stage.labTitle}
                            </div>
                          </Link>

                          {/* Button: Dedicated Visual Architecture Roadmap */}
                          <Link
                            href={`/roadmap/visual/${stage.id}`}
                            className="inline-flex items-center justify-between gap-2 rounded-xl bg-[#0F172A] dark:bg-[#121212] dark:border dark:border-[#1F1F1F] dark:hover:bg-[#1A1A1A] px-4 py-3 text-xs font-bold text-white hover:bg-slate-800 transition shadow-2xs group"
                          >
                            <div className="flex items-center gap-2">
                              <Workflow className="h-4 w-4 text-[#00D2B4]" />
                              <span>Visual Roadmap</span>
                            </div>
                            <ArrowRight className="h-3.5 w-3.5 text-[#00D2B4] group-hover:translate-x-0.5 transition-transform" />
                          </Link>
                        </div>
                      </div>

                      {/* Subject Grid within Grade */}
                      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        {stage.subjects.map((sub, i) => (
                          <div
                            key={i}
                            className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#0D0D0D] border border-slate-200/70 dark:border-[#1F1F1F] space-y-1"
                          >
                            <div className="flex items-center gap-2">
                              <span className="material-symbols-outlined text-[18px] text-[#00A890] dark:text-[#00D2B4]">
                                {sub.icon}
                              </span>
                              <span className="text-xs font-bold text-[#0F172A] dark:text-white">
                                {sub.name}
                              </span>
                            </div>
                            <div className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                              {sub.topicsCount}
                            </div>
                            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug pt-1">
                              {sub.coreHighlights}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* =====================================================================
                8. CONTENT PRESENTATION: STEM ⇄ AI CROSSWALK TABLE & BRIDGES
               ===================================================================== */}
            {viewMode === "cards" && selectedTrack === "crosswalk" && (
              <div className="rounded-3xl border border-slate-200/80 dark:border-[#1F1F1F] bg-white dark:bg-[#0A0A0A] p-6 sm:p-8 shadow-2xs space-y-6">
                <div className="space-y-1">
                  <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#00A890] dark:text-[#00D2B4]">
                    Direct Conceptual Mappings
                  </div>
                  <h3 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-white">
                    How Pakistani STEM Textbooks Connect to Frontier AI
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
                    Every secondary science concept directly unlocks modern
                    artificial intelligence mechanisms. Here is the explicit
                    crosswalk matrix:
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-[#1F1F1F] text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        <th className="py-3 px-4">Board Curriculum Level</th>
                        <th className="py-3 px-4">Foundational STEM Topic</th>
                        <th className="py-3 px-4">Computational Bridge</th>
                        <th className="py-3 px-4">Modern AI Application</th>
                        <th className="py-3 px-4 text-right">Interactive Lab</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-[#1F1F1F] text-xs">
                      {STEM_AI_BRIDGES.map((b, i) => (
                        <tr key={i} className="hover:bg-slate-50/70 dark:hover:bg-[#121212] transition">
                          <td className="py-4 px-4 font-mono font-semibold text-slate-600 dark:text-slate-400">
                            {b.schoolGrade}
                          </td>
                          <td className="py-4 px-4 font-bold text-[#0F172A] dark:text-white">
                            {b.schoolTopic}
                          </td>
                          <td className="py-4 px-4 font-medium text-[#00A890] dark:text-[#00D2B4]">
                            {b.bridgeMechanism}
                          </td>
                          <td className="py-4 px-4 text-slate-700 dark:text-slate-300">
                            <div className="font-bold">{b.aiApplication}</div>
                            <div className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                              {b.aiFramework}
                            </div>
                          </td>
                          <td className="py-4 px-4 text-right">
                            <Link
                              href={`/ai-lab?lab=${b.labSlug}`}
                              className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-[#0F172A] dark:text-white hover:text-[#00A890] dark:hover:text-[#00D2B4] transition"
                            >
                              <span>Launch</span>
                              <span>→</span>
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* =========================================================================
            9. FREQUENTLY ASKED QUESTIONS (FAQ ACCORDION)
           ========================================================================= */}
        <section className="border-t border-slate-200/60 dark:border-[#1F1F1F] bg-white dark:bg-[#000000] py-16 sm:py-24 px-6">
          <div className="mx-auto max-w-4xl space-y-8">
            <div className="text-center space-y-2">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#00A890] dark:text-[#00D2B4]">
                Curriculum Inquiries
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A] dark:text-white">
                Frequently Asked Questions
              </h2>
            </div>

            <div className="space-y-3">
              {[
                {
                  q: "How long does it take to complete the complete AI/ML Engineering roadmap?",
                  a: "Working consistently at 8–10 hours per week, students complete the foundational phases (01–04) in approximately 3–4 months. Reaching production-level competency through Phase 10 typically requires 8–10 months of hands-on interactive study.",
                },
                {
                  q: "Do I need advanced calculus before starting Phase 01?",
                  a: "No. Phase 01 focuses strictly on Python language architecture and computational execution. We teach vectors, matrices, and differential calculus from intuitive first principles in Phase 02 and Phase 05 before introducing backpropagation.",
                },
                {
                  q: "How do Pakistani Matric & FSc textbooks connect to modern AI?",
                  a: "The national science curriculum directly covers the mathematical and physical mechanisms powering machine learning: Class 9 matrices correspond to GPU GEMM kernels, Class 11 vectors power cosine similarity and attention, and Class 12 calculus powers reverse-mode autograd.",
                },
                {
                  q: "Are the interactive lab simulations completely free?",
                  a: "Yes. All 37+ interactive laboratory simulations execute 100% client-side in your browser via WebAssembly (Pyodide & canvas) with zero setup, zero subscription fees, and no remote server delays.",
                },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200/80 dark:border-[#1F1F1F] bg-[#f7f9fb] dark:bg-[#0D0D0D] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    className="w-full flex items-center justify-between p-5 text-left text-sm font-bold text-[#0F172A] dark:text-white hover:bg-slate-100/60 dark:hover:bg-[#141414] transition cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-slate-400 dark:text-slate-500 transition-transform ${
                        openFaq === idx ? "rotate-180 text-[#00D2B4]" : ""
                      }`}
                    />
                  </button>
                  {openFaq === idx && (
                    <div className="px-5 pb-5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-200/60 dark:border-[#1F1F1F] pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
