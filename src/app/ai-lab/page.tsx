import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { buildPageMetadata } from "@/lib/seo";
import { LabExplorer } from "./LabExplorer";

export const metadata: Metadata = buildPageMetadata({
  title: "AI & STEM Interactive Laboratory (183 Workstations)",
  description:
    "183 interactive visual workstations bridging high school mathematics, physics, and computing directly to frontier neural networks, transformers, and LLMs.",
  path: "/ai-lab",
  keywords: [
    "AI Lab",
    "Interactive Neural Network",
    "Attention Mechanism Visualizer",
    "Backpropagation Simulator",
    "Loss Surface 3D",
    "Machine Learning Workstation",
    "Matrix Eigenvector Simulation",
  ],
});

const CRAWLER_LABS = [
  {
    category: "Start Here",
    labs: [
      { name: "Circular Motion: Speed, Radius & Inward Acceleration", path: "/ai-lab?lab=circular-motion" },
      { name: "Quadratic Functions & Inverse Explorer", path: "/ai-lab?lab=quadratic-functions" },
      { name: "How a Classifier Learns a Decision Boundary", path: "/ai-lab?lab=decision-boundary" },
    ],
  },
  {
    category: "Frontier Deep Learning & Transformers",
    labs: [
      { name: "Self-Attention Mechanism & QKV Matrix", path: "/ai-lab/deep-learning" },
      { name: "Neural Network Decision Boundary Playground", path: "/ai-lab/machine-learning/perceptron" },
      { name: "Convolution & Feature Map Studio", path: "/ai-lab/deep-learning" },
      { name: "Backpropagation & Gradient Descent Optimization", path: "/ai-lab/machine-learning" },
    ],
  },
  {
    category: "Continuous Mathematics & Linear Algebra",
    labs: [
      { name: "Matrix Transformations & Eigenvector Mixing", path: "/ai-lab/linear-algebra/matrix/mixing-eigenvectors" },
      { name: "Vector Dot Products & Hyperplanes", path: "/ai-lab/linear-algebra/vectors" },
      { name: "Probability Foundations & Gaussian Distributions", path: "/ai-lab/statistics/foundations" },
    ],
  },
];

export default function AiLabPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-7xl mx-auto px-4 py-12">
          <header className="mb-8">
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">
              AI & STEM Interactive Laboratory
            </h1>
            <p className="text-slate-600 mt-2">
              Explore interactive mathematics, physics, computer science, biology, chemistry and AI workstations
            </p>
          </header>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {CRAWLER_LABS.map((cat) => (
              <div key={cat.category} className="p-6 rounded-2xl border border-slate-200 bg-white">
                <h2 className="font-bold text-lg text-slate-900 mb-3">{cat.category}</h2>
                <ul className="space-y-2">
                  {cat.labs.map((l) => (
                    <li key={l.name}>
                      <Link href={l.path} className="text-sm text-teal-600 hover:underline">
                        {l.name} Simulation →
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      }
    >
      <LabExplorer />
    </Suspense>
  );
}
