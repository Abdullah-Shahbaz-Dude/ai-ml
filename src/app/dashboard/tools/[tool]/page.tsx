import { notFound, redirect } from "next/navigation";
import "../tool-surface.css";
import DashboardToolHeading from "@/components/dashboard/DashboardToolHeading";
import DashboardSubjectTiles from "@/components/dashboard/DashboardSubjectTiles";
import DashboardMockPapers from "@/components/dashboard/DashboardMockPapers";
import { listAcademySubjects } from "@/lib/test-session/subjects";
import { Suspense } from "react";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { getAccountDashboardRole } from "@/lib/auth/dashboardRole";
import { DASHBOARD_TOOL_PATHS, isDashboardTool, readStudyScope } from "@/lib/dashboard/toolRoutes";
import DashboardPreviewToolbar from "@/app/dashboard/DashboardPreviewToolbar";
import DashboardShell from "@/components/dashboard/DashboardShell";
import PageSkeleton from "@/components/ui/PageSkeleton";
import AiTutorWorkstationClient from "@/app/ai-tutor/AiTutorWorkstationClient";
import FocusRoomsClient from "@/app/focus-rooms/FocusRoomsClient";
import TestSessionExperience from "@/app/test-session/TestSessionExperience";
import ParentReportClient from "@/app/parent-report/ParentReportClient";
import { MistakeBankClient } from "@/app/mistakes/MistakeBankClient";

export const dynamic = "force-dynamic";
export const metadata = { title: "Study workspace | Theory of Intelligence", robots: {index:false,follow:false} };

export default async function DashboardToolPage({params,searchParams}: {params:Promise<{tool:string}>;searchParams:Promise<Record<string,string|string[]|undefined>>}) {
  const {tool} = await params;
  if (!isDashboardTool(tool)) notFound();
  const queryValues = await searchParams;
  const requestedScope = readStudyScope(queryValues.grade,queryValues.board);
  const preview = process.env.NODE_ENV === "development" && process.env.TOI_DEV_ROLE_PREVIEW === "1";
  const user = await getAuthenticatedUser();
  const scope = (preview ? requestedScope : user?.studyScope ?? requestedScope) ?? {grade:"9th" as const,board:"punjab" as const};
  const roleState = user ? await getAccountDashboardRole(user.id) : null;
  const studySubject = typeof queryValues.subject === "string"
    ? listAcademySubjects(scope.grade).find(item=>item.slug===queryValues.subject)
    : undefined;

  if (!preview && (!user || roleState?.role !== "student")) {
    const query = new URLSearchParams();
    for (const [key,value] of Object.entries(await searchParams)) {
      if (typeof value === "string") query.append(key,value);
      else if (Array.isArray(value)) value.forEach(v=>query.append(key,v));
    }
    if (!user) {
      redirect("/login?redirect=" + encodeURIComponent("/dashboard/tools/" + tool + (query.size ? "?" + query.toString() : "")));
    }
    if (tool === "parent-report") {
      redirect("/dashboard");
    }
    redirect(DASHBOARD_TOOL_PATHS[tool] + (query.size ? "?" + query.toString() : ""));
  }
  return <div className="flex min-h-0 flex-1 flex-col lg:overflow-hidden">
  {preview && queryValues.previewControls === "1" && <DashboardPreviewToolbar role="student" scope={scope} />}
  <DashboardShell role="student" initialSection={tool === "parent-report" ? "parent" : "overview"} guest={false} name={preview ? "Ayesha Khan" : user?.name} fullBleed={tool === "ai-tutor"} scope={scope} isPreview={preview} studySubject={tool==="ai-tutor" ? studySubject?.slug : undefined}>
    <div className={tool==="ai-tutor"?"dashboard-tool-surface h-full":tool==="academy"?undefined:"dashboard-tool-surface"}><Suspense fallback={<PageSkeleton label="Loading study tool" />}>
      {tool === "ai-tutor" && <AiTutorWorkstationClient studyScope={scope} studySubject={studySubject?.label} />}
      {tool === "focus-rooms" && <FocusRoomsClient studyGrade={scope.grade} studyBoard={scope.board} />}
      {tool === "test-session" && (queryValues.view === "mock-papers" ? <DashboardMockPapers scope={scope} paperSlug={typeof queryValues.paper === "string" ? queryValues.paper : undefined} /> : <TestSessionExperience scope={scope} practicePreview={preview} />)}
      {tool === "parent-report" && <ParentReportClient embedded scope={scope} previewMode={preview} displayNameOverride={preview ? "Ayesha Khan" : user?.name} />}
      {tool === "mistakes" && <MistakeBankClient scope={scope} />}
      {tool === "academy" && <><DashboardToolHeading title="Academy" description={"Class "+scope.grade.replace("th","")+" · "+(scope.board==="fbise"?"Federal Board":"Punjab BISE")}/><DashboardSubjectTiles grade={scope.grade} board={scope.board} available={listAcademySubjects(scope.grade).map(subject=>subject.slug)} /></>}
    </Suspense></div>
  </DashboardShell>
  </div>;
}
