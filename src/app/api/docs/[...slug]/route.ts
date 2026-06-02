import { readFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string[] }> },
) {
  const params = await context.params;
  const filePath = path.join(
    process.cwd(),
    "app/docs",
    ...params.slug,
    "page.mdx",
  );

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
