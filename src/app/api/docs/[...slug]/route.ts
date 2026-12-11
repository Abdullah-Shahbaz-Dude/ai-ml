import { readFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const DOCS_ROOT = path.join(process.cwd(), "src", "app", "docs");

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string[] }> },
) {
  const params = await context.params;

  // Reject path traversal segments
  if (params.slug.some((seg) => !seg || seg === "." || seg === ".." || seg.includes(".."))) {
    return new NextResponse("Not found", { status: 404 });
  }

  const filePath = path.join(DOCS_ROOT, ...params.slug, "page.mdx");
  if (!filePath.startsWith(DOCS_ROOT + path.sep)) {
    return new NextResponse("Not found", { status: 404 });
  }

  try {
    const content = await readFile(filePath, "utf-8");

    // Return as plain markdown for AI agents
    return new NextResponse(content, {
      headers: {
        "Content-Type": "text/markdown",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
