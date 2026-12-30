import fs from "node:fs/promises";
import { NextResponse } from "next/server";
import { draftMockPreviewEnabled, getReviewableMockPaper } from "@/lib/mock-papers/catalog";

export const runtime = "nodejs";
export async function GET(_request: Request, context: { params: Promise<{ slug: string; kind: string }> }) {
  // Private review file endpoint is always 404 in production.
  if (!draftMockPreviewEnabled()) return new NextResponse(null, { status: 404 });
  const { slug, kind } = await context.params;
  if (kind !== "paper" && kind !== "key") return new NextResponse(null, { status: 404 });
  const record = getReviewableMockPaper(slug);
  if (!record?.draftPdfPaths) return new NextResponse(null, { status: 404 });
  const bytes = await fs.readFile(record.draftPdfPaths[kind]);
  return new NextResponse(new Uint8Array(bytes), {
    headers: {
      "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${slug}-${kind}.pdf"`,
      "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
