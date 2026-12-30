import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import ParentReportClient from "./ParentReportClient";

export const metadata: Metadata = buildPageMetadata({
  title: "Parent Weekly Progress Report",
  description:
    "Preview a weekly STEM study card and, with AI Tutor Pro, share a private read-only parent accountability link.",
  path: "/parent-report",
  noIndex: true,
  follow: false,
});

export default function ParentReportPage() {
  return <ParentReportClient />;
}
