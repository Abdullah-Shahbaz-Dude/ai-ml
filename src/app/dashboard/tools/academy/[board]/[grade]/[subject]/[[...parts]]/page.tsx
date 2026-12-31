import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import DashboardShell from "@/components/dashboard/DashboardShell";
import DashboardAcademySubject from "@/components/dashboard/DashboardAcademySubject";
import DashboardToolHeading from "@/components/dashboard/DashboardToolHeading";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { getAccountDashboardRole } from "@/lib/auth/dashboardRole";
import { dashboardAcademySubjectHref, readStudyScope } from "@/lib/dashboard/toolRoutes";
import { listAcademySubjects } from "@/lib/test-session/subjects";
import AcademyLessonView from "@/app/academy/components/AcademyLessonView";
import { AcademyQuestionView } from "@/app/academy/components/AcademyQuestionView";
import { AcademyQuestionPartView } from "@/app/academy/components/AcademyQuestionPartView";
import { AcademyQuestionTheoryView } from "@/app/academy/components/AcademyQuestionTheoryView";
import { isPublishedAcademyLesson, resolveAcademySeoSource } from "@/lib/content/academyIndexability";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Academy study workspace | Theory of Intelligence",
  robots: { index:false, follow:false },
};

type RouteParams = { board:string; grade:string; subject:string; parts?: string[] };
const segment = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,200}$/;

export default async function DashboardAcademyReader({params,searchParams}: {
  params:Promise<RouteParams>; searchParams:Promise<Record<string,string|string[]|undefined>>;
}) {
  const {board,grade,subject,parts = []} = await params;
  const query = await searchParams;
  if ((board !== "punjab" && board !== "fbise") || !readStudyScope(grade,board) ||
      !segment.test(subject) || parts.length > 4 || parts.some(p=>!segment.test(p) || p === "." || p === "..")) notFound();
  const preview = process.env.NODE_ENV === "development" && process.env.TOI_DEV_ROLE_PREVIEW === "1";
  const user = await getAuthenticatedUser();
  const role = user ? await getAccountDashboardRole(user.id) : null;
  const requestedScope = readStudyScope(grade,board)!;

  if (!preview && (!user || role?.role !== "student")) {
    if (user) redirect("/dashboard");
    const qs = new URLSearchParams();
    for (const [key,value] of Object.entries(query)) {
      if (typeof value === "string") qs.append(key,value);
      else if (Array.isArray(value)) value.forEach(v=>qs.append(key,v));
    }
    const target = dashboardAcademySubjectHref(requestedScope,subject) + (parts.length ? "/"+parts.join("/") : "") + (qs.size ? "?"+qs.toString() : "");
    redirect("/login?redirect="+encodeURIComponent(target));
  }
  const scope = preview ? requestedScope : user?.studyScope ?? {grade:"9th" as const,board:"punjab" as const};
  const academyHref = "/dashboard/tools/academy?" + new URLSearchParams({grade:scope.grade,board:scope.board}).toString();
  if (scope.grade !== grade || scope.board !== board) redirect(academyHref);
  if (!listAcademySubjects(scope.grade).some(item=>item.slug===subject)) notFound();
  const baseHref = dashboardAcademySubjectHref(scope,subject);
  const [module,lesson,qSlug,pSlug] = parts;
  if (parts.length === 1) notFound();

  let content: React.ReactNode;
  let reader = false;
  if (!module || !lesson) {
    content = <DashboardAcademySubject grade={scope.grade} subject={subject} baseHref={baseHref} backHref={academyHref} />;
  } else {
    const source = await resolveAcademySeoSource(grade,subject,module,lesson);
    const published = await isPublishedAcademyLesson(grade,subject,source.moduleDir,source.lessonSlug,source.raw);
    if (!published) {
      content = <><DashboardToolHeading title="Lesson not yet published" description="This lesson is not available for study yet." actions={<Link href={baseHref} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold">Back to chapters</Link>} /></>;
    } else {
      reader = true;
      const common = {grade,subject,module,lesson};
      if (!qSlug) {
        content = <AcademyLessonView {...common} baseHref={baseHref} embeddedDashboard parentCrumbs={[{name:"Dashboard",path:"/dashboard"},{name:"Academy",path:academyHref}]} />;
      } else if (/^q[1-9][0-9]*$/.test(qSlug)) {
        const question = {...common,qSlug};
        if (!pSlug) content = <AcademyQuestionView params={Promise.resolve(question)} baseHref={baseHref} embeddedDashboard />;
        else if (pSlug === "theory") content = <AcademyQuestionTheoryView params={Promise.resolve(question)} baseHref={baseHref} embeddedDashboard />;
        else if (/^p[0-9a-zA-Z]+$/.test(pSlug)) content = <AcademyQuestionPartView params={Promise.resolve({...question,pSlug})} baseHref={baseHref} embeddedDashboard />;
        else notFound();
      } else notFound();
    }
  }
  return <DashboardShell role="student" guest={false} scope={scope} name={preview ? "Ayesha Khan" : user?.name} fullBleed={reader} readingWorkspace={reader} isPreview={preview}>{content}</DashboardShell>;
}
