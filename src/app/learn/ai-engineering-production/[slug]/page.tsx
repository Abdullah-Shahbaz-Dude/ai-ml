import { notFound } from "next/navigation";

type Params = { slug: string };

// Define categories data - same as main page
const CATEGORIES = [
  { 
    slug: "mlops-production", 
    title: "MLOps & Production",
    description: "End-to-end MLOps workflows, CI/CD for ML, and production-ready systems.",
    topics: ["CI/CD Pipelines", "Model Versioning", "Container Orchestration", "Cloud Deployment", "Model Registry", "Automated Testing", "Infrastructure as Code", "Monitoring Setup", "Production Pipelines"],
    color: "emerald"
  },
  { 
    slug: "software-engineering-ai", 
    title: "Software Engineering for AI",
    description: "Clean code, design patterns, testing, and software engineering best practices for AI.",
    topics: ["Clean Code", "Design Patterns", "Testing Strategies", "Code Quality", "Architecture Patterns", "API Design", "Performance Optimization", "Security", "Documentation"],
    color: "blue"
  },
  { 
    slug: "dsa-for-ai", 
    title: "DSA for AI",
    description: "Data structures, algorithms, and optimization techniques for AI applications.",
    topics: ["Algorithm Complexity", "Data Structures", "Graph Algorithms", "Dynamic Programming", "Optimization Algorithms", "Parallel Algorithms", "Memory Management", "Cache Optimization", "Distributed Algorithms"],
    color: "purple"
  },
  { 
    slug: "production-systems", 
    title: "Production Systems",
    description: "Scalability, reliability, and enterprise-grade AI system architecture.",
    topics: ["Scalability", "Reliability", "Load Balancing", "Database Design", "Caching", "Message Queues", "Distributed Systems", "Fault Tolerance", "Performance Tuning"],
    color: "orange"
  }
];

export function generateStaticParams() {
  return CATEGORIES.map((category) => ({
    slug: category.slug,
  }));
}

export default async function Page(props: { params: Promise<Params> }) {
  const { slug } = await props.params;
  
  const category = CATEGORIES.find((cat) => cat.slug === slug);
  if (!category) notFound();

  return (
    <div className="p-8 text-center">
      <h1 className="text-2xl font-bold text-slate-900">{category.title}</h1>
      <p className="mt-4 text-slate-600">{category.description}</p>
      <p className="mt-2 text-sm text-slate-500">Content coming soon with comprehensive tutorials and examples.</p>
    </div>
  );
}
