import { redirect } from "next/navigation";
import AcademySubjectIndexClient from "../../components/AcademySubjectIndexClient";
import { getAcademySubjectModules } from "@/lib/content/academy";
import { getAcademyVideos } from "@/lib/content/academyVideos";
import { getAcademyExtrasAll } from "@/lib/content/courseExtras";
import {
  getAcademySubjectMeta,
  normalizeAcademySubjectSlug,
} from "@/lib/content/academyMetadata";
import { getSubjectConcepts } from "@/lib/content/concepts";

export const revalidate = 86400;
export const dynamicParams = true;

export function generateStaticParams() {
  return [];
}

type Props = {
  params: Promise<{ grade: string; subject: string }>;
};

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
