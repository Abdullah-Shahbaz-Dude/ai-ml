import { NextResponse } from "next/server";
import { getRevisionCatalog } from "@/lib/revision/catalog";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json(getRevisionCatalog());
}
