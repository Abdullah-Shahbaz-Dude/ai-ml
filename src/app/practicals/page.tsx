import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { PracticalsCatalogClient } from "./PracticalsCatalogClient";

export const metadata: Metadata = buildPageMetadata({
  title: "AI Board Practical & Viva Examiner (Matric & FSc)",
  description:
    "Prepare for Punjab BISE and Federal FBISE practicals with apparatus checklists, observation tables, viva traps, STEM labs, and a 5-minute AI mock viva scored out of 30.",
  path: "/practicals",
  keywords: [
    "BISE Practical",
    "FBISE Viva",
    "Vernier Calipers Practical",
    "Ohm's Law Practical",
    "Matric Physics Practical",
    "FSc Mock Viva",
  ],
});

export default function PracticalsPage() {
  return <PracticalsCatalogClient />;
}
