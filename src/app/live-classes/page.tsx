import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import LiveClassesClient from "./LiveClassesClient";

export const metadata: Metadata = buildPageMetadata({
  title: "Join Online STEM & AI Live Classes",
  description:
    "1-on-1 live mentorship and small cohort classes in secondary STEM (Class 9th–12th Physics, Mathematics, Computer) and frontier AI/ML with founder Abdullah Shahbaz.",
  path: "/live-classes",
  keywords: [
    "Online STEM Classes",
    "Physics Online Tutor",
    "FSc Online Tuition",
    "FBISE Board Exam Prep Classes",
    "1-on-1 AI Mentorship",
    "Math for AI Online Class",
    "Abdullah Shahbaz Mentorship",
  ],
});

export default function LiveClassesPage() {
  return <LiveClassesClient />;
}
