import type { Metadata } from "next";
import AiMlHubClient from "./components/AiMlHubClient";

export const metadata: Metadata = {
  title: "AI & Machine Learning Curriculum | Theory of Intelligence",
  description:
    "Master artificial intelligence and machine learning from first principles. Complete curriculum across Python, Math for AI, Deep Learning, Generative AI, and MLOps.",
};

export default function AiMlPage() {
  return <AiMlHubClient />;
}
