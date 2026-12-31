import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { getAccountDashboardRole } from "@/lib/auth/dashboardRole";
import { isDashboardRole } from "@/lib/dashboard/roles";
import { readStudyScope } from "@/lib/dashboard/toolRoutes";
import DashboardShell from "@/components/dashboard/DashboardShell";
import PageSkeleton from "@/components/ui/PageSkeleton";
import DashboardPreviewToolbar from "../DashboardPreviewToolbar";
import AccountClient from "@/app/account/AccountClient";

export const dynamic = "force-dynamic";
export const metadata = {title:"Account settings | Theory of Intelligence",robots:{index:false,follow:false}};
export default async function DashboardAccountPage({searchParams}: {searchParams:Promise<{preview?:string;grade?:string;board?:string;previewControls?:string}>}) {
  const params=await searchParams;
  const preview=process.env.NODE_ENV==="development"&&process.env.TOI_DEV_ROLE_PREVIEW==="1"&&isDashboardRole(params.preview)?params.preview:undefined;
  const user=await getAuthenticatedUser();
  const realRole=user?await getAccountDashboardRole(user.id):null;
  const role=preview??realRole?.role;
  if(!role){redirect(user?"/dashboard":"/login?redirect=/dashboard/account");}
  const scope=role==="student"?(preview?readStudyScope(params.grade,params.board):user?.studyScope)??{grade:"9th" as const,board:"punjab" as const}:undefined;
  return <div className="flex min-h-0 flex-1 flex-col lg:overflow-hidden">
    {preview&&params.previewControls==="1"&&<DashboardPreviewToolbar role={preview} scope={scope}/>}
    <DashboardShell role={role} guest={false} name={preview?"Sample "+role:user?.name} scope={scope} isPreview={Boolean(preview)}>
      <Suspense fallback={<PageSkeleton label="Loading account settings"/>}><AccountClient embedded previewRole={preview} previewScope={scope}/></Suspense>
    </DashboardShell>
  </div>;
}
