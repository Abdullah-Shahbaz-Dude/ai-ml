import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import { checkRateLimit, clientIp } from "@/lib/rateLimit";

interface CommentItem {
  id: string;
  pageSlug: string;
  pageTitle: string;
  authorName: string;
  authorEmail?: string;
  content: string;
  createdAt: string;
}

const COMMENTS_FILE = path.join(process.cwd(), ".data", "comments.json");

async function loadComments(): Promise<CommentItem[]> {
  try {
    const raw = await fs.readFile(COMMENTS_FILE, "utf8");
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

async function saveComments(comments: CommentItem[]): Promise<void> {
  try {
    await fs.mkdir(path.dirname(COMMENTS_FILE), { recursive: true });
    await fs.writeFile(COMMENTS_FILE, JSON.stringify(comments, null, 2), "utf8");
  } catch (err) {
    console.error("Failed to save comments locally:", err);
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug");

    const all = await loadComments();
    const filtered = slug ? all.filter((c) => c.pageSlug === slug) : all;

    return NextResponse.json(
      { success: true, comments: filtered },
      {
        headers: {
          "cache-control": "public, s-maxage=60, stale-while-revalidate=300",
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

    if (!pageSlug || typeof pageSlug !== "string") {
      return NextResponse.json(
        { success: false, error: "Page slug is required." },
        { status: 400 }
      );
    }

    if (!authorName || typeof authorName !== "string" || !authorName.trim()) {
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
      authorName.length > 100 ||
      (typeof authorEmail === "string" && authorEmail.length > 200) ||
      (pageTitle != null && String(pageTitle).length > 300)
    ) {
      return NextResponse.json(
        { success: false, error: "One or more fields exceed the maximum allowed length." },
        { status: 400 }
      );
    }

    const newComment: CommentItem = {
      id: "cmt_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7),
      pageSlug: pageSlug.trim().slice(0, 300),
      pageTitle: String(pageTitle || pageSlug).trim().slice(0, 300),
      authorName: authorName.trim().slice(0, 100),
      authorEmail:
        typeof authorEmail === "string"
          ? authorEmail.trim().slice(0, 200) || undefined
          : undefined,
      content: content.trim().slice(0, 5000),
      createdAt: new Date().toISOString(),
    };

    // 1. Persist comment locally
    const all = await loadComments();
    all.unshift(newComment);
    await saveComments(all);

    // 2. Dispatch email notification to Abdullah via Web3Forms
    const accessKey =
      process.env.WEB3FORMS_ACCESS_KEY || "f8164ab3-3d37-4779-a15c-a598216f159b";

    try {
      await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: accessKey,
          subject: `💬 New Student Comment on "${newComment.pageTitle}" from ${newComment.authorName}`,
          from_name: newComment.authorName,
          replyto: newComment.authorEmail || "no-reply@theoryofintelligence.com",
          message: `A new comment was posted on Theory of Intelligence:\n\nArticle/Lesson: ${newComment.pageTitle}\nURL Slug: ${newComment.pageSlug}\nAuthor: ${newComment.authorName} (${newComment.authorEmail || "No email provided"})\n\nComment:\n"${newComment.content}"\n\nTimestamp: ${newComment.createdAt}`,
        }),
      });
    } catch (mailErr) {
      console.error("Web3Forms email notification error:", mailErr);
    }

    return NextResponse.json({
      success: true,
      comment: newComment,
      message: "Comment posted and email notification sent successfully!",
    });
  } catch (error) {
    console.error("Error in POST /api/comments:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error." },
      { status: 500 }
    );
  }
}
