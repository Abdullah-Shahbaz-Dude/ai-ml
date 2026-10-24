"use client";

import { useMemo } from "react";
import type { AcademyIndexView } from "@/lib/content/academyExercises";
import TrackEditorialClient, {
  type TrackCategory,
} from "../components/TrackEditorialClient";

const CATEGORIES_DATA = [
  {
    slug: "fundamentals",
    label: "DSA Fundamentals",
    description:
      "Asymptotic Big-O complexity, amortized analysis, recursion recurrences, and algorithm design paradigms.",
    chapters: [
      {
        title: "Algorithm Analysis Fundamentals",
        description:
          "Understanding algorithm efficiency, Big O notation, and complexity analysis for AI applications.",
        slug: "algorithm-analysis-fundamentals",
      },
      {
        title: "Time & Space Complexity",
        description:
          "Analyzing time and space requirements of algorithms, with focus on ML algorithm complexity.",
        slug: "time-space-complexity",
      },
      {
        title: "Asymptotic Analysis",
        description:
          "Big O, Big Theta, Big Omega notations and their practical applications in AI systems.",
        slug: "asymptotic-analysis",
      },
      {
        title: "Recursion & Divide-and-Conquer",
        description:
          "Recursive algorithms, divide-and-conquer strategies, and their use in ML algorithms.",
        slug: "recursion-divide-conquer",
      },
      {
        title: "Master Theorem & Recurrences",
        description:
          "Solving recurrence relations and analyzing recursive algorithms.",
        slug: "master-theorem-recurrences",
      },
      {
        title: "Amortized Analysis",
        description:
          "Amortized complexity analysis and its applications in data structure operations.",
        slug: "amortized-analysis",
      },
      {
        title: "Algorithm Design Paradigms",
        description:
          "Greedy algorithms, dynamic programming, and algorithmic design strategies.",
        slug: "algorithm-design-paradigms",
      },
    ],
  },
  {
    slug: "data-structures",
    label: "Data Structures",
    description:
      "Dynamic contiguous arrays, priority heaps, hash collision resolution, binary search trees, and graphs.",
    chapters: [
      {
        title: "Arrays & Dynamic Arrays",
        description:
          "Array operations, dynamic resizing, and efficient array-based algorithms for ML data processing.",
        slug: "arrays-dynamic-arrays",
      },
      {
        title: "Stacks & Queues",
        description:
          "LIFO and FIFO data structures, applications in parsing, and breadth-first algorithms.",
        slug: "stacks-queues",
      },
      {
        title: "Linked Lists",
        description:
          "Singly/doubly linked lists, operations, and when to use them in AI applications.",
        slug: "linked-lists",
      },
      {
        title: "Trees & Binary Trees",
        description:
          "Tree traversals, binary search trees, and tree-based algorithms in machine learning.",
        slug: "trees-binary-trees",
      },
      {
        title: "Hash Tables & Hash Maps",
        description:
          "Hash functions, collision resolution, and efficient lookup structures for AI systems.",
        slug: "hash-tables-maps",
      },
      {
        title: "Heaps & Priority Queues",
        description:
          "Min/max heaps, heap operations, and priority queues in AI search algorithms.",
        slug: "heaps-priority-queues",
      },
      {
        title: "Graphs & Graph Representations",
        description:
          "Adjacency lists/matrices, graph algorithms, and graph-based ML applications.",
        slug: "graphs-representations",
      },
      {
        title: "Advanced Data Structures",
        description:
          "Tries, segment trees, union-find, and specialized structures for AI applications.",
        slug: "advanced-data-structures",
      },
    ],
  },
  {
    slug: "algorithms",
    label: "Core Algorithms",
    description:
      "Optimal sorting networks, binary and interpolation searching, Dijkstra shortest paths, and memoized DP.",
    chapters: [
      {
        title: "Sorting Algorithms",
        description:
          "QuickSort, MergeSort, HeapSort, and choosing the right sorting algorithm for AI data.",
        slug: "sorting-algorithms",
      },
      {
        title: "Searching Algorithms",
        description:
          "Binary search, interpolation search, and efficient search techniques for large datasets.",
        slug: "searching-algorithms",
      },
      {
        title: "Graph Algorithms",
        description:
          "BFS, DFS, shortest paths, and graph algorithms essential for AI and network analysis.",
        slug: "graph-algorithms",
      },
      {
        title: "Dynamic Programming",
        description:
          "DP principles, memoization, and optimization problems commonly found in ML algorithms.",
        slug: "dynamic-programming",
      },
      {
        title: "Greedy Algorithms",
        description:
          "Greedy strategy, optimization problems, and applications in AI decision making.",
        slug: "greedy-algorithms",
      },
      {
        title: "Backtracking Algorithms",
        description:
          "Constraint satisfaction, search space exploration, and backtracking in AI problems.",
        slug: "backtracking-algorithms",
      },
      {
        title: "String Algorithms",
        description:
          "Pattern matching, string processing, and text algorithms for NLP applications.",
        slug: "string-algorithms",
      },
      {
        title: "Geometric Algorithms",
        description:
          "Computational geometry, convex hull, and geometric algorithms for computer vision.",
        slug: "geometric-algorithms",
      },
    ],
  },
  {
    slug: "ai-specific-algorithms",
    label: "AI-Specific Algorithms",
    description:
      "A* heuristic search, Top-K nearest neighbors, cache-oblivious memory access, and streaming quantile estimators.",
    chapters: [
      {
        title: "AI Search Algorithms",
        description:
          "A*, beam search, and search algorithms used in AI planning and problem solving.",
        slug: "ai-search-algorithms",
      },
      {
        title: "Optimization Algorithms for ML",
        description:
          "Gradient descent variants, evolutionary algorithms, and optimization in machine learning.",
        slug: "optimization-algorithms-ml",
      },
      {
        title: "Parallel & Distributed Algorithms",
        description:
          "Parallel processing, MapReduce, and distributed algorithms for large-scale AI systems.",
        slug: "parallel-distributed-algorithms",
      },
      {
        title: "Approximation Algorithms",
        description:
          "Approximation techniques, heuristics, and algorithms for NP-hard problems in AI.",
        slug: "approximation-algorithms",
      },
      {
        title: "Randomized Algorithms",
        description:
          "Monte Carlo methods, randomized algorithms, and probabilistic techniques in AI.",
        slug: "randomized-algorithms",
      },
      {
        title: "Online Algorithms",
        description:
          "Streaming algorithms, online learning, and algorithms for real-time AI systems.",
        slug: "online-algorithms",
      },
      {
        title: "Cache-Efficient Algorithms",
        description:
          "Memory hierarchy, cache-oblivious algorithms, and optimizing for modern hardware.",
        slug: "cache-efficient-algorithms",
      },
      {
        title: "Quantum Algorithms for AI",
        description:
          "Quantum computing basics, quantum algorithms, and their potential in AI applications.",
        slug: "quantum-algorithms-ai",
      },
    ],
  },
];

type Props = {
  view?: AcademyIndexView;
};

export default function DSAClient({ view = "theory" }: Props) {
  const categories: TrackCategory[] = useMemo(() => {
    return CATEGORIES_DATA.map((cat, i) => ({
      slug: cat.slug,
      label: cat.label,
      description: cat.description,
      lessons: cat.chapters.map((ch, j) => ({
        label: `LESSON ${i + 1}.${j + 1}`,
        title: ch.title,
        description: ch.description,
        href: `/ai-ml/dsa/${cat.slug}?topic=${encodeURIComponent(ch.title)}`,
      })),
    }));
  }, []);

  return (
    <TrackEditorialClient
      trackNum="06"
      trackBadge="TRACK 06 • ALGORITHMIC EFFICIENCY"
      headlineLine1="OPTIMIZE"
      headlineLine2Main="ALGORITHMIC"
      headlineLine2Italic="complexity."
      headlineLine3="FROM FIRST PRINCIPLES."
      subtitle="Understand algorithmic efficiency in production AI systems: asymptotic Big-O analysis, priority queues, binary search trees, graph traversal, and dynamic programming."
      metrics={{
        stat1Value: 31,
        stat1Label: "Complexity Units",
        stat2Value: "4 Paradigms",
        stat2Label: "Analysis • Structures • Core • AI-Specific",
        stat3Value: "O(1) / O(N)",
        stat3Label: "Memory & Time Benchmarks",
        stat4Label: "Completed Algorithm Units",
      }}
      baseHref="/ai-ml/dsa"
      categories={categories}
      view={view}
      workstationCallout={{
        badge: "Algorithmic Benchmarking Suite",
        title: "Benchmark Data Structures & Graph Traversal Speeds.",
        description:
          "Profile memory footprint and execution latency across priority heaps, hash sets, and adjacency matrices under synthetic large-scale workloads.",
        primaryActionLabel: "Start Complexity Analysis",
        primaryActionHref: "/ai-ml/dsa/fundamentals?topic=Algorithm%20Analysis%20Fundamentals",
        secondaryActionLabel: "Explore All AI Labs",
        secondaryActionHref: "/ai-lab",
      }}
    />
  );
}
