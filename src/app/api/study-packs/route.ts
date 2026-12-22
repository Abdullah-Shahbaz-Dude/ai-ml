import { NextResponse } from "next/server";
import { listStudyPackSummaries } from "@/lib/content/studyPacks";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({ packs: listStudyPackSummaries() });
}
