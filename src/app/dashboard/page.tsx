import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import DashboardClient from "./DashboardClient";

export const metadata: Metadata = buildPageMetadata({
  title: "Student, Parent, and Teacher Dashboard",
  description:
    "Three-role board hub for Punjab BISE and FBISE: student launchpad, read-only parent weekly card, and teacher class roster with whole-class assignments.",
  path: "/dashboard",
  keywords: [
    "student dashboard",
    "parent weekly report",
    "teacher class hub",
    "BISE study streak",
    "FBISE weak topics",
    "Matric FSc progress",
  ],
});

export default function DashboardPage() {
  return <DashboardClient />;
}
