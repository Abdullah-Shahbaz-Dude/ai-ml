import type { Metadata } from "next";
import HomeClient from "./HomeClient";

export const metadata: Metadata = {
  title: "Theory of Intelligence • First-Principles AI & STEM Education",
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
    "TOI AI Workstation",
  ],
  openGraph: {
    title: "Theory of Intelligence • First-Principles AI & STEM Education",
    description:
      "Learn machine learning, deep learning, and STEM from continuous physics and first principles. 33+ WebGL visual labs, multivariable derivations, and board foundations.",
    type: "website",
    url: "/",
  },
};

export default function HomePage() {
  return <HomeClient />;
}
