import { NextRequest, NextResponse } from "next/server";
import { consumeRevisionQuota, getRevisionAccess } from "@/lib/revision/access";
import { findCatalogChapter } from "@/lib/revision/catalog";
import { loadChapterRevisionSource } from "@/lib/revision/chapterContent";
import { generateRevisionPack, parseImagePayload } from "@/lib/revision/generate";
import { isPreviewChapter, type RevisionDeck } from "@/lib/revision/types";
import {
  normalizeAcademyGrade,
  normalizeAcademySubjectSlug,
} from "@/lib/content/academyMetadata";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const access = await getRevisionAccess();
    const body = await req.json();
    const mode = body?.mode === "photo" ? "photo" : "chapter";
    const now = new Date().toISOString();

    if (mode === "photo" && !access.isPro) {
      return NextResponse.json(
        {
          error:
            "Photo-to-flashcard decks are part of AI Tutor Pro. Free students can generate the preview chapter deck.",
          upgradeUrl: "/pricing",
          code: "PRO_REQUIRED",
        },
        { status: 402 },
      );
    }

    if (mode === "chapter") {
      const grade = normalizeAcademyGrade(String(body?.grade || ""));
      const subject = normalizeAcademySubjectSlug(String(body?.subject || ""));
      const chapterId = String(body?.chapterId || "").trim();
      if (grade && subject && chapterId) {
        const chapter = findCatalogChapter(grade, subject, chapterId);
        if (chapter && !isPreviewChapter(grade, subject, chapter.id) && !access.isPro) {
          return NextResponse.json(
            {
              error:
                "Free revision includes the Class 11 Physics Measurements preview deck and recap. Upgrade to AI Tutor Pro for every chapter.",
              upgradeUrl: "/pricing",
              code: "PRO_REQUIRED",
            },
            { status: 402 },
          );
        }
      }
    }

    const quota = await consumeRevisionQuota(req);
    if (!quota.ok) {
      return NextResponse.json({ error: quota.error }, { status: quota.status });
    }

    if (mode === "photo") {
      if (typeof body?.imageDataUrl !== "string") {
        return NextResponse.json({ error: "Upload a photo of your notes." }, { status: 400 });
      }

      const image = parseImagePayload(body.imageDataUrl);
      const title =
        typeof body?.title === "string" && body.title.trim()
          ? body.title.trim().slice(0, 120)
          : "Class notes photo";

      const pack = await generateRevisionPack({ title, image });
      const deck: RevisionDeck = {
        id: `photo-${Date.now().toString(36)}`,
        title,
        sourceKind: "photo",
        preview: false,
        cards: pack.cards,
        recap: pack.recap,
        createdAt: now,
        updatedAt: now,
      };

      return NextResponse.json({ deck, model: pack.model, source: pack.source, tier: quota.access.tier });
    }

    const grade = normalizeAcademyGrade(String(body?.grade || ""));
    const subject = normalizeAcademySubjectSlug(String(body?.subject || ""));
    const chapterId = String(body?.chapterId || "").trim();
    if (!grade || !subject || !chapterId) {
      return NextResponse.json(
        { error: "Choose a grade, subject, and chapter." },
        { status: 400 },
      );
    }

    const chapter = findCatalogChapter(grade, subject, chapterId);
    if (!chapter) {
      return NextResponse.json({ error: "That academy chapter was not found." }, { status: 404 });
    }

    const preview = isPreviewChapter(grade, subject, chapter.id);
    const source = loadChapterRevisionSource(grade, subject, chapter.id);
    if (!source) {
      return NextResponse.json(
        { error: "Could not load notes for that chapter." },
        { status: 404 },
      );
    }

    const pack = await generateRevisionPack({
      title: `${grade} ${subject} · ${chapter.title}`,
      grade,
      subject,
      markdown: source.markdown,
    });

    const deck: RevisionDeck = {
      id: `chapter-${grade}-${subject}-${chapter.id}`,
      title: `${chapter.title} · ${subject} ${grade}`,
      sourceKind: "chapter",
      grade,
      subject,
      chapterId: chapter.id,
      chapterTitle: chapter.title,
      preview,
      cards: pack.cards,
      recap: pack.recap,
      createdAt: now,
      updatedAt: now,
    };

    return NextResponse.json({ deck, model: pack.model, source: pack.source, tier: quota.access.tier });
  } catch (error) {
    console.error("Error in /api/revision/generate:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to generate revision deck." },
      { status: 500 },
    );
  }
}
