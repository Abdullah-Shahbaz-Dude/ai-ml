"use client";

import { useState } from "react";
import DashboardClient from "./DashboardClient";
import type { StudentSection, StudyScope } from "@/lib/dashboard/toolRoutes";
import DashboardShell from "@/components/dashboard/DashboardShell";
import StudentDashboardView from "@/components/dashboard/StudentDashboardView";
import ParentDashboardView from "@/components/dashboard/ParentDashboardView";
import TeacherDashboardView from "@/components/dashboard/TeacherDashboardView";
import { DEMO_DASHBOARD, sampleDashboardForScope } from "@/lib/dashboard/demo";
import type { DashboardRole } from "@/lib/dashboard/roles";
import DashboardPreviewToolbar from "./DashboardPreviewToolbar";

export default function DashboardRolePreview({initialSection = "overview",role = "student",initialScope,showControls = false}: {initialSection?: StudentSection;role?: DashboardRole | null;initialScope?:StudyScope;showControls?:boolean}) {
  const grade = initialScope?.grade ?? DEMO_DASHBOARD.grade;
  const board = initialScope?.board ?? DEMO_DASHBOARD.board;
  const [pro, setPro] = useState(false);
  const snapshot = sampleDashboardForScope({grade,board});
  const noAction = () => {};
  return <div className="flex min-h-0 flex-1 flex-col lg:overflow-hidden">
    {showControls && <DashboardPreviewToolbar role={role} scope={{grade,board}} pro={pro} onProChange={setPro} />}
    {role === null ? <DashboardClient initialSection={initialSection} /> : <DashboardShell isPreview initialSection={initialSection} scope={role === "student" ? {grade,board} : undefined} key={role} role={role} guest={false} name={role === "student" ? DEMO_DASHBOARD.displayName : `Sample ${role}`}>
      {role === "student" && <StudentDashboardView snapshot={snapshot} grade={grade} board={board} sampleView signedIn isPro={pro} locked={!pro} shareUrl={null} shareBusy={false} upgrading={null} assignmentBanner={null} onUpgrade={noAction} onGenerateShare={noAction} onCopyShare={noAction} whatsappLink={null} />}
      {role === "parent" && <ParentDashboardView preview />}
      {role === "teacher" && <TeacherDashboardView userId="preview-only" preview />}
    </DashboardShell>}
  </div>;
}
