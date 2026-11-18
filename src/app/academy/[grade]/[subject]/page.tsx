import { redirect } from "next/navigation";
import AcademySubjectIndexClient from "../../components/AcademySubjectIndexClient";
import { getAcademySubjectModules } from "@/lib/content/academy";
import { resolveAcademyIndexView } from "@/lib/content/academyExercises";
import { getAcademyVideos } from "@/lib/content/academyVideos";
import { getAcademyExtras } from "@/lib/content/courseExtras";
import { isCourseExtraKind } from "@/lib/content/courseExtrasTypes";
import {
  getAcademySubjectMeta,
  normalizeAcademySubjectSlug,
} from "@/lib/content/academyMetadata";
import { getSubjectConcepts } from "@/lib/content/concepts";

type Props = {
  params: Promise<{ grade: string; subject: string }>;
  searchParams: Promise<{ view?: string; exercise?: string }>;
};

export default async function AcademySubjectPage({
  params,
  searchParams,
}: Props) {
  const { grade, subject } = await params;
  const normalizedSubject = normalizeAcademySubjectSlug(subject);

  // If visiting an alias like /mathematics or /comp-sci, redirect to the canonical path
  if (normalizedSubject !== subject) {
    const sp = await searchParams;
    const query = new URLSearchParams();
    if (sp.view) query.set("view", sp.view);
    if (sp.exercise) query.set("exercise", sp.exercise);
    const qs = query.toString() ? `?${query.toString()}` : "";
    redirect(`/academy/${grade}/${normalizedSubject}${qs}`);
  }

  const rawView = resolveAcademyIndexView(await searchParams);
  const activeView =
    rawView === "exercise" || rawView === "examples" ? "theory" : rawView;

  const modules = getAcademySubjectModules(grade, subject);
  const videos = getAcademyVideos(grade, subject);
  const extras = isCourseExtraKind(activeView)
    ? getAcademyExtras(grade, subject, activeView)
    : null;
  const concepts = await getSubjectConcepts(normalizedSubject);

  const { title, kicker, heroLine } = getAcademySubjectMeta(grade, subject);

  return (
    <AcademySubjectIndexClient
      grade={grade}
      subjectSlug={subject}
      subjectKicker={kicker}
      subjectTitle={title}
      heroLine={heroLine}
      modules={modules}
      activeView={activeView}
      videos={videos}
      extras={extras}
      concepts={concepts}
    />
  );
}
