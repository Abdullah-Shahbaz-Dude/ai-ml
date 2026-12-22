import { NextResponse } from "next/server";
import { getTestSessionAccess } from "@/lib/test-session/access";
import { GRADE_OPTIONS } from "@/lib/test-session/types";
import { listAcademySubjects } from "@/lib/test-session/subjects";

export const runtime = "nodejs";

export async function GET() {
  const access = await getTestSessionAccess();
  return NextResponse.json({
    signedIn: Boolean(access.userId),
    isPro: access.isPro,
    grades: GRADE_OPTIONS.map((grade) => ({
      ...grade,
      subjects: listAcademySubjects(grade.id),
    })),
  });
}
