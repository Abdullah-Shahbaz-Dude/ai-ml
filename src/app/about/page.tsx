import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import AboutClient from "./AboutClient";

export const metadata: Metadata = buildPageMetadata({
  title: "About the Platform (Mission, Pedagogy & Story)",
  description:
    "Demystifying artificial intelligence from first principles. Founded by Abdullah Shahbaz to bridge theoretical physics, continuous geometry, and large-scale AI engineering.",
  path: "/about",
  keywords: [
    "About Theory of Intelligence",
    "Abdullah Shahbaz",
    "First Principles Pedagogy",
    "Physics of AI",
    "STEM Education Mission",
  ],
});

export default function AboutPage() {
  return <AboutClient />;
}
