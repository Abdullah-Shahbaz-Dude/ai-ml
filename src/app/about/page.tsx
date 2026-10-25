import type { Metadata } from "next";
import AboutClient from "./AboutClient";

export const metadata: Metadata = {
  title: "About Theory of Intelligence • Continuous Physics, Math & AI",
  description:
    "Demystifying artificial intelligence from first principles. Founded by Abdullah Shahbaz to bridge theoretical physics, continuous geometry, and large-scale AI engineering.",
  openGraph: {
    title: "About Theory of Intelligence • Continuous Physics, Math & AI",
    description:
      "Demystifying artificial intelligence from first principles. Founded by Abdullah Shahbaz to bridge theoretical physics, continuous geometry, and large-scale AI engineering.",
    type: "website",
  },
};

export default function AboutPage() {
  return <AboutClient />;
}
