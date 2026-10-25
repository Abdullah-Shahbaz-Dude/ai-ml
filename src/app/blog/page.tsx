import type { Metadata } from "next";
import BlogHubClient from "./BlogHubClient";

export const metadata: Metadata = {
  title: "Blog & Research Essays • Theory of Intelligence",
  description:
    "Rigorous mathematical derivations, research paper breakdowns, and first-principles intuition bridging physics, neural networks, and scalable AI systems.",
};

export default function BlogIndexPage() {
  return <BlogHubClient />;
}
