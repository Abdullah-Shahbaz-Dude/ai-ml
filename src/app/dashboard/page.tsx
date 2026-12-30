import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import DashboardClient from "./DashboardClient";
import { isDashboardRole } from "@/lib/dashboard/roles";
import { isStudentSection, readStudyScope } from "@/lib/dashboard/toolRoutes";
import DashboardRolePreview from "./DashboardRolePreview";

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

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{section?:string;preview?:string;grade?:string;board?:string}> }) {
  const {section,preview,grade,board} = await searchParams;
  if(section==="settings") redirect("/dashboard/account?" + new URLSearchParams({...(preview ? {preview} : {}),...(grade ? {grade} : {}),...(board ? {board} : {})}));
  const initialSection = isStudentSection(section) ? section : "overview";
  if (process.env.NODE_ENV === "development" && process.env.TOI_DEV_ROLE_PREVIEW === "1") {
    return <DashboardRolePreview key={preview ?? "student"} role={preview === "account" ? null : isDashboardRole(preview) ? preview : "student"} initialSection={initialSection} initialScope={readStudyScope(grade,board)} />;
  }
  return <DashboardClient initialSection={initialSection} />;
}
