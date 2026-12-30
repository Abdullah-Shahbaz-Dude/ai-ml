import PageSkeleton from "@/components/ui/PageSkeleton";
import { Suspense } from "react";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { isDashboardRole } from "@/lib/dashboard/roles";
import { readStudyScope } from "@/lib/dashboard/toolRoutes";
import AccountClient from "./AccountClient";

export const metadata: Metadata = buildPageMetadata({
  title: "Account & Subscription",
  description: "View your Theory of Intelligence account, session, and AI Tutor Pro entitlement.",
  path: "/account",
  noIndex: true,
  follow: false,
});

export default async function AccountPage({searchParams}: {searchParams:Promise<{preview?:string;grade?:string;board?:string}>}) {
  const {preview,grade,board} = await searchParams;
  const role = process.env.NODE_ENV === "development" && process.env.TOI_DEV_ROLE_PREVIEW === "1" && isDashboardRole(preview) ? preview : undefined;
  return (
    <Suspense fallback={<PageSkeleton label="Loading account" />}>
      <AccountClient previewRole={role} previewScope={role ? readStudyScope(grade,board) : undefined} />
    </Suspense>
  );
}
