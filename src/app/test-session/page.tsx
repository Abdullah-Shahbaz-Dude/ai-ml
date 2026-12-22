import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { getTestSessionAccess } from "@/lib/test-session/access";
import { buildRadarCatalog } from "@/lib/test-session/catalog";
import { listAcademySubjects } from "@/lib/test-session/subjects";
import { TestSessionClient } from "./TestSessionClient";
import "./print.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "AI Board Test Session & Past-Paper Frequency Predictor",
  description:
    "Preview high-yield FBISE and Punjab Board chapters for free, then generate a full BISE-format mock paper with timed marking, printable PDF, and a weak-topic report.",
  path: "/test-session",
  keywords: [
    "BISE mock paper",
    "FBISE test session",
    "past paper frequency",
    "board exam predictor",
    "Class 9 Physics guess paper",
    "FSc mock exam",
  ],
});

export default async function TestSessionPage() {
  const access = await getTestSessionAccess();
  const subjects = listAcademySubjects("9th");
  const catalog = buildRadarCatalog({
    board: "punjab",
    grade: "9th",
    subject: "physics",
    isPro: access.isPro,
  });

  return (
    <TestSessionClient
      initialCatalog={catalog}
      initialSubjects={subjects}
      initialIsPro={access.isPro}
      initialSignedIn={Boolean(access.userId)}
    />
  );
}
