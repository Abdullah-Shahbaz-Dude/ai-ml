import type { Metadata } from "next";
import { getCanonicalSiteUrl } from "@/lib/seo";
import HomeClient from "./HomeClient";
import { getPublished2027MockLink } from "@/lib/mock-papers/catalog";

const siteUrl = getCanonicalSiteUrl();

export const metadata: Metadata = {
  title: {
    absolute: "Theory of Intelligence | Class 9–12 STEM Notes & AI Education",
  },
  description:
    "Class 9–12 Mathematics, Physics and Computer Science notes, solved exercises and Punjab Board mock papers, plus first-principles AI and ML lessons.",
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
      "Class 9–12 Mathematics, Physics and Computer Science notes, solved exercises and Punjab Board mock papers, plus first-principles AI and ML lessons.",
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
      "Class 9–12 Mathematics, Physics and Computer Science notes, solved exercises and Punjab Board mock papers, plus first-principles AI and ML lessons.",
    images: [`${siteUrl}/opengraph-image`],
  },
};

export default function HomePage() {
  return <HomeClient mockPaperLink={getPublished2027MockLink()} />;
}
