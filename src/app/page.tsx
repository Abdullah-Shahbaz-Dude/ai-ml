import type { Metadata } from "next";
import { getCanonicalSiteUrl } from "@/lib/seo";
import HomeClient from "./HomeClient";

const siteUrl = getCanonicalSiteUrl();

export const metadata: Metadata = {
  title: {
    absolute: "Theory of Intelligence • First-Principles AI & STEM Education",
  },
  description:
    "Learn machine learning, deep learning, and STEM from continuous physics and first principles. 33+ WebGL visual labs, multivariable derivations, PyTorch autograd from scratch, and board STEM foundations.",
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
    title: "Theory of Intelligence • First-Principles AI & STEM Education",
    description:
      "Learn machine learning, deep learning, and STEM from continuous physics and first principles. 33+ WebGL visual labs, multivariable derivations, and board foundations.",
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
    title: "Theory of Intelligence • First-Principles AI & STEM Education",
    description:
      "Learn machine learning, deep learning, and STEM from continuous physics and first principles. 33+ WebGL visual labs, multivariable derivations, and board foundations.",
    images: [`${siteUrl}/opengraph-image`],
  },
};

export default function HomePage() {
  return <HomeClient />;
}
