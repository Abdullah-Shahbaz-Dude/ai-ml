import { NextResponse } from "next/server";
import { checkRateLimit, clientIp } from "@/lib/rateLimit";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { insertComment, listComments } from "@/lib/comments/store";
import { hasSupabaseAdminConfig } from "@/lib/supabase/env";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    if (!hasSupabaseAdminConfig()) {
      return NextResponse.json(
        { success: false, error: "Comments database is not configured." },
        { status: 503 },
      );
    }

    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug");
    const comments = await listComments(slug);

    return NextResponse.json(
      { success: true, comments },
      {
        headers: {
          "cache-control": "private, max-age=15",
        },
      }
    );
  } catch (error) {
    console.error("Error in GET /api/comments:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load comments." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    if (!hasSupabaseAdminConfig()) {
      return NextResponse.json(
        { success: false, error: "Comments database is not configured." },
        { status: 503 },
      );
    }

    if (!checkRateLimit(`comments:${clientIp(request)}`, 10, 60_000)) {
      return NextResponse.json(
        { success: false, error: "Too many requests. Please wait a moment and try again." },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);

    if (!body) {
      return NextResponse.json(
        { success: false, error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const { pageSlug, pageTitle, authorName, authorEmail, content } = body;
    const user = await getAuthenticatedUser();

    if (!pageSlug || typeof pageSlug !== "string") {
      return NextResponse.json(
        { success: false, error: "Page slug is required." },
        { status: 400 }
      );
    }

    const resolvedName =
      (typeof authorName === "string" && authorName.trim()) || user?.name || "";

    if (!resolvedName) {
      return NextResponse.json(
        { success: false, error: "Author name is required." },
        { status: 400 }
      );
    }

    if (
      !content ||
      typeof content !== "string" ||
      content.trim().length < 3 ||
      content.length > 5000
    ) {
      return NextResponse.json(
        { success: false, error: "Comment must be between 3 and 5000 characters." },
        { status: 400 }
      );
    }

    if (
      pageSlug.length > 300 ||
      resolvedName.length > 100 ||
      (typeof authorEmail === "string" && authorEmail.length > 200) ||
      (pageTitle != null && String(pageTitle).length > 300)
    ) {
      return NextResponse.json(
        { success: false, error: "One or more fields exceed the maximum allowed length." },
        { status: 400 }
      );
    }

    const newComment = await insertComment({
      pageSlug: pageSlug.trim().slice(0, 300),
      pageTitle: String(pageTitle || pageSlug).trim().slice(0, 300),
      authorName: resolvedName.slice(0, 100),
      authorEmail:
        typeof authorEmail === "string"
          ? authorEmail.trim().slice(0, 200) || undefined
          : user?.email ?? undefined,
      userId: user?.id ?? null,
      content: content.trim().slice(0, 5000),
    });

    const accessKey = process.env.WEB3FORMS_ACCESS_KEY?.trim();
    if (accessKey) {
      try {
        await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            access_key: accessKey,
            subject: `New comment on "${newComment.pageTitle}" from ${newComment.authorName}`,
            from_name: newComment.authorName,
            replyto: user?.email || "no-reply@theoryofintelligence.com",
            message: `A new comment was posted on Theory of Intelligence:\n\nArticle/Lesson: ${newComment.pageTitle}\nURL Slug: ${newComment.pageSlug}\nAuthor: ${newComment.authorName}\n\nComment:\n"${newComment.content}"\n\nTimestamp: ${newComment.createdAt}`,
          }),
        });
      } catch (mailErr) {
        console.error("Web3Forms email notification error:", mailErr);
      }
    }

    return NextResponse.json({
      success: true,
      comment: newComment,
      message: "Comment posted successfully.",
    });
  } catch (error) {
    console.error("Error in POST /api/comments:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error." },
      { status: 500 }
    );
  }
}
