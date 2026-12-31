import { getPublished2027MockLink } from "@/lib/mock-papers/catalog";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { generateAcademyGradeSubjectParams } from "@/lib/content/academyRouteIndex";
import AcademySubjectIndexClient from "../../components/AcademySubjectIndexClient";
import { getPublishedAcademyBooks } from "@/lib/content/academyPublishedBooks";
import { getAcademySubjectModules } from "@/lib/content/academy";
import { getAcademyVideos } from "@/lib/content/academyVideos";
import { getAcademyExtrasAll } from "@/lib/content/courseExtras";
import {
  buildAcademySubjectMetadata,
  getAcademySubjectMeta,
  normalizeAcademySubjectSlug,
} from "@/lib/content/academyMetadata";
import { getSubjectConcepts } from "@/lib/content/concepts";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return generateAcademyGradeSubjectParams();
}

type Props = {
  params: Promise<{ grade: string; subject: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { grade, subject } = await params;
  return buildAcademySubjectMetadata(grade, subject);
}

export default async function AcademySubjectPage({ params }: Props) {
  const { grade, subject } = await params;
  const normalizedSubject = normalizeAcademySubjectSlug(subject);

  // If visiting an alias like /mathematics or /comp-sci, redirect to the canonical path
  if (normalizedSubject !== subject) {
    redirect(`/academy/${grade}/${normalizedSubject}`);
  }

  const allModules = getAcademySubjectModules(grade, subject);
  const videos = getAcademyVideos(grade, subject);
  const extrasAll = getAcademyExtrasAll(grade, subject);
  const concepts = await getSubjectConcepts(normalizedSubject);

  const { title, kicker, heroLine } = getAcademySubjectMeta(grade, subject);

  return (
    <AcademySubjectIndexClient
      grade={grade}
      publicSubjectBooks={await getPublishedAcademyBooks(grade)}
      mockPaperLink={/^(9|10|11|12)th$/.test(grade) && ["physics","math","computer"].includes(normalizedSubject) ? getPublished2027MockLink(grade, normalizedSubject) : null}
      subjectSlug={subject}
      subjectKicker={kicker}
      subjectTitle={title}
      heroLine={heroLine}
      allModules={allModules}
      moduleFilter="all"
      videos={videos}
      extrasAll={extrasAll}
      concepts={concepts}
    />
  );
}
