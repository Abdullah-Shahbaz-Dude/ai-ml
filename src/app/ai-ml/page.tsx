import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import AiMlHubClient from "./components/AiMlHubClient";

export const metadata: Metadata = buildPageMetadata({
  title: "AI & Machine Learning Curriculum",
  description:
    "Master artificial intelligence and machine learning from first principles. Complete curriculum across Python, Math for AI, Deep Learning, Generative AI, and MLOps.",
  path: "/ai-ml",
  keywords: [
    "AI Curriculum",
    "Machine Learning Track",
    "Math for AI",
    "Deep Learning",
    "Generative AI",
  ],
});

export default function AiMlPage() {
  return <AiMlHubClient />;
}
