import type { Metadata } from "next";
import { getCanonicalSiteUrl } from "@/lib/seo";
import HomeClient from "./HomeClient";

const siteUrl = getCanonicalSiteUrl();

export const metadata: Metadata = {
  title: {
    absolute: "Theory of Intelligence | Class 9–12 STEM Notes & AI Education",
  },
  description:
    "Explore Class 9–12 Mathematics and Physics notes, textbook practice, Punjab Board and FBISE exam prep, plus first-principles AI, ML and programming lessons.",
  keywords: [
    "Machine Learning from first principles",
    "Deep Learning derivations",
    "Physics of AI",
    "PyTorch autograd tutorial",
    "Self-attention mathematics",
    "Backpropagation proof",
    "FBISE physics solved numericals",
    "Matric and FSc textbooks",
    "Interactive AI Lab",
    "TOI AI",
  ],
  alternates: {
    canonical: `${siteUrl}/`,
  },
  openGraph: {
    title: "Theory of Intelligence | Class 9–12 STEM Notes & AI Education",
    description:
      "Explore Class 9–12 Mathematics and Physics notes, textbook practice, Punjab Board and FBISE exam prep, plus first-principles AI, ML and programming lessons.",
    type: "website",
    url: `${siteUrl}/`,
    images: [
      {
        url: `${siteUrl}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: "Theory of Intelligence Platform",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Theory of Intelligence | Class 9–12 STEM Notes & AI Education",
    description:
      "Explore Class 9–12 Mathematics and Physics notes, textbook practice, Punjab Board and FBISE exam prep, plus first-principles AI, ML and programming lessons.",
    images: [`${siteUrl}/opengraph-image`],
  },
};

export default function HomePage() {
  return <HomeClient />;
}
