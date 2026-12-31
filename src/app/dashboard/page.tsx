import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/session";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import DashboardClient from "./DashboardClient";
import { isDashboardRole } from "@/lib/dashboard/roles";
import { isStudentSection, readStudyScope } from "@/lib/dashboard/toolRoutes";
import DashboardRolePreview from "./DashboardRolePreview";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Student, Parent, and Teacher Dashboard",
  description:
    "Three-role board hub for Punjab BISE and FBISE: student launchpad, read-only parent weekly card, and teacher class roster with whole-class assignments.",
  path: "/dashboard",
  noIndex: true,
  follow: false,
  keywords: [
    "student dashboard",
    "parent weekly report",
    "teacher class hub",
    "BISE study streak",
    "FBISE weak topics",
    "Matric FSc progress",
  ],
});

export default async function DashboardPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const {section,preview,grade,board} = params;
  const devPreview = process.env.NODE_ENV === "development" && process.env.TOI_DEV_ROLE_PREVIEW === "1";
  if (!devPreview && !(await getAuthenticatedUser())) {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (typeof value === "string") query.append(key, value);
      else if (Array.isArray(value)) value.forEach(v => query.append(key, v));
    }
    redirect("/login?redirect=" + encodeURIComponent("/dashboard" + (query.size ? "?" + query.toString() : "")));
  }
  const previewValue = typeof preview === "string" ? preview : undefined;
  const gradeValue = typeof grade === "string" ? grade : undefined;
  const boardValue = typeof board === "string" ? board : undefined;
  if(section==="settings") redirect("/dashboard/account?" + new URLSearchParams({...(previewValue ? {preview: previewValue} : {}),...(gradeValue ? {grade: gradeValue} : {}),...(boardValue ? {board: boardValue} : {})}));
  const initialSection = isStudentSection(section) ? section : "overview";
  if (devPreview) {
    return <DashboardRolePreview key={previewValue ?? "student"} role={previewValue === "account" ? null : isDashboardRole(previewValue) ? previewValue : "student"} initialSection={initialSection} initialScope={readStudyScope(gradeValue,boardValue)} showControls={params.previewControls === "1"} />;
  }
  return <DashboardClient initialSection={initialSection} />;
}
