import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import ToolPreviewPage from "@/components/dashboard/ToolPreviewPage";

export const metadata: Metadata = buildPageMetadata({
  title: "Flashcards Preview",
  description: "Preview the board flashcards tile from the unified student dashboard.",
  path: "/flashcards",
});

export default function FlashcardsPreviewPage() {
  return (
    <ToolPreviewPage
      eyebrow="Flashcards · preview"
      title="Board flashcards are on the way"
      description="The dashboard already reads any flashcard progress saved on this device. Until the full trainer lands, use academy lessons and exam-prep MCQs for recall practice."
      primaryHref="/academy/exam-prep"
      primaryLabel="Open exam prep"
    />
  );
}
