import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import ContactClient from "./ContactClient";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact & Editorial Office",
  description:
    "Direct contact channels for Theory of Intelligence. Inquire about mathematical derivations, research collaborations, curriculum feedback, or school integrations with founder Abdullah Shahbaz.",
  path: "/contact",
  keywords: [
    "Contact Theory of Intelligence",
    "Abdullah Shahbaz Email",
    "AI Education Collaboration",
    "Theoretical Physics Curriculum Errata",
    "FSc AI STEM Integration",
  ],
});

export default function ContactPage() {
  return <ContactClient />;
}
