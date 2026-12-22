import { NextRequest, NextResponse } from "next/server";
import { getTestSessionAccess } from "@/lib/test-session/access";
import { buildRadarCatalog } from "@/lib/test-session/catalog";
import {
  isAcademySubjectSlug,
  isGradeId,
  listAcademySubjects,
} from "@/lib/test-session/subjects";
import type { BoardId } from "@/lib/test-session/types";

export const runtime = "nodejs";

function parseBoard(value: string | null): BoardId {
  return value === "fbise" ? "fbise" : "punjab";
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const gradeParam = searchParams.get("grade") ?? "9th";
  const subjectParam = searchParams.get("subject") ?? "physics";
  const board = parseBoard(searchParams.get("board"));

  if (!isGradeId(gradeParam)) {
    return NextResponse.json({ error: "Unknown grade." }, { status: 400 });
  }

  const subjects = listAcademySubjects(gradeParam);
  const subject = isAcademySubjectSlug(subjectParam)
    ? subjectParam
    : subjects[0]?.slug;

  if (!subject || !subjects.some((item) => item.slug === subject)) {
    return NextResponse.json({ error: "Unknown subject for this grade." }, { status: 400 });
  }

  const access = await getTestSessionAccess();
  const catalog = buildRadarCatalog({
    board,
    grade: gradeParam,
    subject,
    isPro: access.isPro,
  });

  return NextResponse.json({
    catalog,
    subjects,
    isPro: access.isPro,
    signedIn: Boolean(access.userId),
  });
}
