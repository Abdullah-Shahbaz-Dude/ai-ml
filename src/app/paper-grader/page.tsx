import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { getPaperGraderAccess } from "@/lib/paper-grader/access";
import { PaperGraderClient } from "./PaperGraderClient";
import "./print.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "AI Handwritten Answer-Sheet & BISE Paper Presentation Grader",
  description:
    "Snap a handwritten Matric or FSc answer sheet and get a strict Punjab BISE or FBISE presentation grade, mark deductions, and a Topper Format rewrite.",
  path: "/paper-grader",
  keywords: [
    "BISE paper checker",
    "FBISE presentation marks",
    "handwritten answer sheet grader",
    "Punjab board numerical format",
    "Topper Format rewrite",
    "Matric FSc exam presentation",
  ],
});

export default async function PaperGraderPage() {
  const access = await getPaperGraderAccess();
  return (
    <PaperGraderClient
      initialIsPro={access.isPro}
      initialSignedIn={access.signedIn}
    />
  );
}
