import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import ToolPreviewPage from "@/components/dashboard/ToolPreviewPage";

export const metadata: Metadata = buildPageMetadata({
  title: "Mistake Bank Preview",
  description: "Preview the Mistake Bank tile from the unified student dashboard.",
  path: "/mistakes",
});

export default function MistakesPreviewPage() {
  return (
    <ToolPreviewPage
      eyebrow="Mistake Bank · preview"
      title="Unfixed MCQs will collect here"
      description="The dashboard already folds Mistake Bank items into the weak-topics summary when they are saved on this device. Until the full bank lands, retry weak chapters in a board test session."
      primaryHref="/test-session"
      primaryLabel="Retry in test session"
    />
  );
}
