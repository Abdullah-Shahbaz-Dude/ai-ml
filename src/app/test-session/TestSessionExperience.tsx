import { getTestSessionAccess } from "@/lib/test-session/access";
import { buildRadarCatalog } from "@/lib/test-session/catalog";
import { listAcademySubjects } from "@/lib/test-session/subjects";
import { TestSessionClient } from "./TestSessionClient";
import { listPublishedMockPapers } from "@/lib/mock-papers/catalog";
import type { StudyScope } from "@/lib/dashboard/toolRoutes";
import "./print.css";

export default async function TestSessionExperience({scope,practicePreview=false}: {scope?: StudyScope;practicePreview?:boolean}) {
  const access = await getTestSessionAccess();
  const grade = scope?.grade ?? "9th";
  const subjects = listAcademySubjects(grade);
  const catalog = buildRadarCatalog({
    board: scope?.board ?? "punjab",
    grade,
    subject: subjects.find(subject => subject.slug === "physics")?.slug ?? subjects[0]?.slug ?? "physics",
    isPro: access.isPro,
  });
  return <TestSessionClient initialCatalog={catalog} initialSubjects={subjects} initialIsPro={access.isPro} initialSignedIn={Boolean(access.userId)} originalMockScopes={listPublishedMockPapers().map(({board, grade, subject}) => ({board, grade, subject}))} scopeLocked={Boolean(scope)} practicePreview={practicePreview} />;
}
