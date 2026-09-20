import { notFound } from "next/navigation";

type Params = { slug: string };

// DSA categories data
const DSA_CATEGORIES = [
  { 
    slug: "fundamentals", 
    title: "DSA Fundamentals",
    description: "Understanding algorithm efficiency, Big O notation, and complexity analysis for AI applications.",
    topics: ["Algorithm Analysis", "Big O Notation", "Time Complexity", "Space Complexity", "Asymptotic Analysis", "Best/Worst Case", "Amortized Analysis", "Master Theorem", "Recursion Analysis"],
    color: "emerald"
  },
  { 
    slug: "data-structures", 
    title: "Data Structures",
    description: "Array operations, dynamic resizing, and efficient array-based algorithms for ML data processing.",
    topics: ["Arrays & Lists", "Stacks & Queues", "Trees & Graphs", "Hash Tables", "Heaps", "Tries", "Union-Find", "Segment Trees", "Advanced Structures"],
    color: "blue"
  },
  { 
    slug: "algorithms", 
    title: "Core Algorithms",
    description: "QuickSort, MergeSort, HeapSort, and choosing the right sorting algorithm for AI data.",
    topics: ["Sorting Algorithms", "Searching Algorithms", "Graph Algorithms", "Dynamic Programming", "Greedy Algorithms", "Backtracking", "String Algorithms", "Geometric Algorithms", "Numerical Algorithms"],
    color: "purple"
  },
  { 
    slug: "ai-specific-algorithms", 
    title: "AI-Specific Algorithms",
    description: "A*, beam search, and search algorithms used in AI planning and problem solving.",
    topics: ["Search Algorithms", "Optimization Algorithms", "Parallel Algorithms", "Approximation Algorithms", "Randomized Algorithms", "Online Algorithms", "Streaming Algorithms", "Distributed Algorithms", "Quantum Algorithms"],
    color: "orange"
  }
];

export function generateStaticParams() {
  return DSA_CATEGORIES.map((category) => ({
    slug: category.slug,
  }));
}

export default async function Page(props: { params: Promise<Params> }) {
  const { slug } = await props.params;
  
  const category = DSA_CATEGORIES.find((cat) => cat.slug === slug);
  if (!category) notFound();

  return (
    <div className="p-8 text-center">
      <h1 className="text-2xl font-bold text-slate-900">{category.title}</h1>
      <p className="mt-4 text-slate-600">{category.description}</p>
      <p className="mt-2 text-sm text-slate-500">Content coming soon with comprehensive tutorials and examples.</p>
    </div>
  );
}
