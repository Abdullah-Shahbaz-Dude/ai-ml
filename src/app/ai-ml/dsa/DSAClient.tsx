"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

const CATEGORIES = [
  { 
    slug: "fundamentals", 
    label: "DSA Fundamentals",
    topics: ["Algorithm Analysis", "Big O Notation", "Time Complexity", "Space Complexity", "Asymptotic Analysis", "Best/Worst Case", "Amortized Analysis", "Master Theorem", "Recursion Analysis"],
    chapters: [
      {
        title: "Algorithm Analysis Fundamentals",
        description: "Understanding algorithm efficiency, Big O notation, and complexity analysis for AI applications.",
        slug: "algorithm-analysis-fundamentals"
      },
      {
        title: "Time & Space Complexity", 
        description: "Analyzing time and space requirements of algorithms, with focus on ML algorithm complexity.",
        slug: "time-space-complexity"
      },
      {
        title: "Asymptotic Analysis",
        description: "Big O, Big Theta, Big Omega notations and their practical applications in AI systems.",
        slug: "asymptotic-analysis"
      },
      {
        title: "Recursion & Divide-and-Conquer",
        description: "Recursive algorithms, divide-and-conquer strategies, and their use in ML algorithms.",
        slug: "recursion-divide-conquer"
      },
      {
        title: "Master Theorem & Recurrences",
        description: "Solving recurrence relations and analyzing recursive algorithms.",
        slug: "master-theorem-recurrences"
      },
      {
        title: "Amortized Analysis",
        description: "Amortized complexity analysis and its applications in data structure operations.",
        slug: "amortized-analysis"
      },
      {
        title: "Algorithm Design Paradigms",
        description: "Greedy algorithms, dynamic programming, and algorithmic design strategies.",
        slug: "algorithm-design-paradigms"
      }
    ]
  },
  { 
    slug: "data-structures", 
    label: "Data Structures",
    topics: ["Arrays & Lists", "Stacks & Queues", "Trees & Graphs", "Hash Tables", "Heaps", "Tries", "Union-Find", "Segment Trees", "Advanced Structures"],
    chapters: [
      {
        title: "Arrays & Dynamic Arrays",
        description: "Array operations, dynamic resizing, and efficient array-based algorithms for ML data processing.",
        slug: "arrays-dynamic-arrays"
      },
      {
        title: "Stacks & Queues",
        description: "LIFO and FIFO data structures, applications in parsing, and breadth-first algorithms.",
        slug: "stacks-queues"
      },
      {
        title: "Linked Lists",
        description: "Singly/doubly linked lists, operations, and when to use them in AI applications.",
        slug: "linked-lists"
      },
      {
        title: "Trees & Binary Trees",
        description: "Tree traversals, binary search trees, and tree-based algorithms in machine learning.",
        slug: "trees-binary-trees"
      },
      {
        title: "Hash Tables & Hash Maps",
        description: "Hash functions, collision resolution, and efficient lookup structures for AI systems.",
        slug: "hash-tables-maps"
      },
      {
        title: "Heaps & Priority Queues",
        description: "Min/max heaps, heap operations, and priority queues in AI search algorithms.",
        slug: "heaps-priority-queues"
      },
      {
        title: "Graphs & Graph Representations",
        description: "Adjacency lists/matrices, graph algorithms, and graph-based ML applications.",
        slug: "graphs-representations"
      },
      {
        title: "Advanced Data Structures",
        description: "Tries, segment trees, union-find, and specialized structures for AI applications.",
        slug: "advanced-data-structures"
      }
    ]
  },
  { 
    slug: "algorithms", 
    label: "Core Algorithms",
    topics: ["Sorting Algorithms", "Searching Algorithms", "Graph Algorithms", "Dynamic Programming", "Greedy Algorithms", "Backtracking", "String Algorithms", "Geometric Algorithms", "Numerical Algorithms"],
    chapters: [
      {
        title: "Sorting Algorithms",
        description: "QuickSort, MergeSort, HeapSort, and choosing the right sorting algorithm for AI data.",
        slug: "sorting-algorithms"
      },
      {
        title: "Searching Algorithms",
        description: "Binary search, interpolation search, and efficient search techniques for large datasets.",
        slug: "searching-algorithms"
      },
      {
        title: "Graph Algorithms",
        description: "BFS, DFS, shortest paths, and graph algorithms essential for AI and network analysis.",
        slug: "graph-algorithms"
      },
      {
        title: "Dynamic Programming",
        description: "DP principles, memoization, and optimization problems commonly found in ML algorithms.",
        slug: "dynamic-programming"
      },
      {
        title: "Greedy Algorithms",
        description: "Greedy strategy, optimization problems, and applications in AI decision making.",
        slug: "greedy-algorithms"
      },
      {
        title: "Backtracking Algorithms",
        description: "Constraint satisfaction, search space exploration, and backtracking in AI problems.",
        slug: "backtracking-algorithms"
      },
      {
        title: "String Algorithms",
        description: "Pattern matching, string processing, and text algorithms for NLP applications.",
        slug: "string-algorithms"
      },
      {
        title: "Geometric Algorithms",
        description: "Computational geometry, convex hull, and geometric algorithms for computer vision.",
        slug: "geometric-algorithms"
      }
    ]
  },
  { 
    slug: "ai-specific-algorithms", 
    label: "AI-Specific Algorithms",
    topics: ["Search Algorithms", "Optimization Algorithms", "Parallel Algorithms", "Approximation Algorithms", "Randomized Algorithms", "Online Algorithms", "Streaming Algorithms", "Distributed Algorithms", "Quantum Algorithms"],
    chapters: [
      {
        title: "AI Search Algorithms",
        description: "A*, beam search, and search algorithms used in AI planning and problem solving.",
        slug: "ai-search-algorithms"
      },
      {
        title: "Optimization Algorithms for ML",
        description: "Gradient descent variants, evolutionary algorithms, and optimization in machine learning.",
        slug: "optimization-algorithms-ml"
      },
      {
        title: "Parallel & Distributed Algorithms",
        description: "Parallel processing, MapReduce, and distributed algorithms for large-scale AI systems.",
        slug: "parallel-distributed-algorithms"
      },
      {
        title: "Approximation Algorithms",
        description: "Approximation techniques, heuristics, and algorithms for NP-hard problems in AI.",
        slug: "approximation-algorithms"
      },
      {
        title: "Randomized Algorithms",
        description: "Monte Carlo methods, randomized algorithms, and probabilistic techniques in AI.",
        slug: "randomized-algorithms"
      },
      {
        title: "Online Algorithms",
        description: "Streaming algorithms, online learning, and algorithms for real-time AI systems.",
        slug: "online-algorithms"
      },
      {
        title: "Cache-Efficient Algorithms",
        description: "Memory hierarchy, cache-oblivious algorithms, and optimizing for modern hardware.",
        slug: "cache-efficient-algorithms"
      },
      {
        title: "Quantum Algorithms for AI",
        description: "Quantum computing basics, quantum algorithms, and their potential in AI applications.",
        slug: "quantum-algorithms-ai"
      }
    ]
  }
] as const;

export default function DSAClient() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category") ?? "fundamentals"; // Default to fundamentals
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
          Learn / Data Structures & Algorithms
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Data Structures & Algorithms
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          Master essential data structures and algorithms with a focus on AI and machine learning applications.
          Build strong problem-solving skills for AI engineering and optimize algorithms for 2026 AI systems.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 pb-4">
        <div className="flex flex-1 flex-wrap items-center justify-center gap-2">
          {CATEGORIES.map(({ slug, label }) => {
            const href = `/learn/dsa?category=${slug}`;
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
            DSA Categories
          </p>
          <nav className="space-y-2 overflow-y-auto flex-1">
            {CATEGORIES.map((category) => (
              <div key={category.slug} className="space-y-1">
                <Link
                  href={`/learn/dsa?category=${category.slug}`}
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
                          href={`/learn/dsa?category=${category.slug}&topic=${encodeURIComponent(topic)}`}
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
                href={`/learn/dsa/${currentCategory.slug}?topic=${encodeURIComponent(chapter.title)}`}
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
