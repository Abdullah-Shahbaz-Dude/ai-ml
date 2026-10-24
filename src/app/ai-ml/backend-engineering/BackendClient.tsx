"use client";

import { useMemo } from "react";
import type { AcademyIndexView } from "@/lib/content/academyExercises";
import type { LearnTopicMeta } from "@/lib/content/ai-ml";
import type { LearnVideosFile } from "@/lib/content/learnVideos";
import type { CourseExtrasFile } from "@/lib/content/courseExtrasTypes";
import TrackEditorialClient, {
  type TrackCategory,
} from "../components/TrackEditorialClient";
import {
  BACKEND_CATEGORIES,
  backendLessonHref,
  topicsInCategory,
} from "@/lib/content/learnBackend";

type Props = {
  view?: AcademyIndexView;
  learnTopics: LearnTopicMeta[];
  videos?: LearnVideosFile | null;
  extras?: CourseExtrasFile | null;
};

export default function BackendClient({
  view = "theory",
  learnTopics,
  videos = null,
  extras = null,
}: Props) {
  const categories: TrackCategory[] = useMemo(() => {
    // Map existing backend categories
    return BACKEND_CATEGORIES.map((cat, i) => {
      const topicsInCat = topicsInCategory(learnTopics, cat.slug);

      // If category has actual MDX files, list them; otherwise provide structured starter units
      const lessons =
        topicsInCat.length > 0
          ? topicsInCat.map((t, j) => ({
              label: `LESSON ${i + 1}.${t.frontmatter.order ?? j + 1}`,
              title: t.frontmatter.title || t.slug,
              description: t.frontmatter.description,
              href: backendLessonHref(cat.slug, t.slug),
            }))
          : [
              {
                label: `LESSON ${i + 1}.1`,
                title: `${cat.title} Core Architecture`,
                description: `Master foundational principles, tools, and implementation patterns for ${cat.title}.`,
                href: `/ai-ml/backend-engineering/${cat.slug}/overview`,
              },
            ];

      return {
        slug: cat.slug,
        label: cat.title,
        description: `Production engineering: systems, networking, and protocols for ${cat.title}.`,
        lessons,
      };
    });
  }, [learnTopics]);

  return (
    <TrackEditorialClient
      trackNum="09"
      trackBadge="TRACK 09 • INFRASTRUCTURE"
      headlineLine1="GOVERN"
      headlineLine2Main="BACKEND"
      headlineLine2Italic="architecture."
      headlineLine3="FROM FIRST PRINCIPLES."
      subtitle="The systems engineering behind AI: Linux kernel daemons, process permissions, cron automation, asynchronous networking, and high-performance FastAPI microservices."
      metrics={{
        stat1Value: learnTopics.length > 0 ? learnTopics.length : 32,
        stat1Label: "Systems Units",
        stat2Value: `${BACKEND_CATEGORIES.length} Domains`,
        stat2Label: "Linux • APIs • DBs • Distributed",
        stat3Value: "100%",
        stat3Label: "Terminal & Network Sandboxes",
        stat4Label: "Completed Backend Units",
      }}
      baseHref="/ai-ml/backend-engineering"
      categories={categories}
      view={view}
      videos={videos}
      extras={extras}
      workstationCallout={{
        badge: "Interactive Linux & Network Terminal",
        title: "Inspect Daemons, File Permissions, and Async I/O.",
        description:
          "Practice pipeline chaining, cron scheduling, and async FastAPI endpoints with live feedback in the browser terminal emulator.",
        primaryActionLabel: "Start Linux & OS Fundamentals",
        primaryActionHref: "/ai-ml/backend-engineering/linux-and-operating-systems/linux-commands",
        secondaryActionLabel: "Explore All AI Labs",
        secondaryActionHref: "/ai-lab",
      }}
    />
  );
}
