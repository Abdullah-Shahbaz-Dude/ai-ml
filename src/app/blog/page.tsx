import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import BlogHubClient from "./BlogHubClient";

export const metadata: Metadata = buildPageMetadata({
  title: "Research Blog & Mathematical Deep Dives",
  description:
    "Rigorous mathematical derivations, research paper breakdowns, and first-principles intuition bridging physics, neural networks, and scalable AI systems.",
  path: "/blog",
  keywords: [
    "AI Research Blog",
    "Physics of Machine Learning",
    "Transformer Attention Math",
    "Autograd Engine PyTorch",
    "KV Cache VRAM Analysis",
  ],
});

export default function BlogIndexPage() {
  return <BlogHubClient />;
}
