import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import {
  academyExists,
  academyReadUtf8,
  academyReaddir,
} from "@/lib/content/academyPaths";
import { isPublishedAcademyLesson, isPublishedAcademySource, readAcademyQuestionSource, canonicalAcademyPartSlug } from "@/lib/content/academyIndexability";
import { isAcademyAuxiliaryMdx } from "@/lib/content/academy";
import { isNationalBoardReader } from "@/lib/content/academicReader";
import { hasAuthoredQuestionSolution } from "@/lib/content/academySolutionStatus";
import { getAcademyGradeMeta } from "@/lib/content/academyMetadata";
import {
  ACADEMY_TRACKS,
  trackForGrade,
  trackSubjectHref,
} from "@/lib/content/academyTracks";
import { getAllBlogSlugs } from "@/lib/content/blogData";
import { getQuestions } from "@/lib/content/practice";
import { PRACTICALS } from "@/lib/content/practicals";
import {
  getCategoryStaticParams,
  getDemoStaticParams,
  getTopicStaticParams,
} from "@/lib/ai-lab/catalog";
import { getAllMilestoneIds } from "@/app/roadmap/data/roadmapData";
import { getCanonicalSiteUrl } from "@/lib/seo";
import { listPublishedMockPapers, MOCK_PAPERS_PATH } from "@/lib/mock-papers/catalog";

export const dynamic = "force-static";

function escapeXml(s: string) {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function parseNumericPrefix(input: string): { num?: number; rest: string } {
  const m = input.match(/^\s*(\d+)\s*[-_.\s]+(.*)$/);
  if (!m) return { rest: input };
  const num = Number(m[1]);
  return { num: Number.isNaN(num) ? undefined : num, rest: m[2] ?? "" };
}

type QuestionsManifest = {
  questions?: Array<{
    number: number;
    statement?: string;
    parts?: Array<{ label: string; text: string }>;
  }>;
};

async function fileExists(absPath: string) {
  try {
    await fs.stat(absPath);
    return true;
  } catch {
    return false;
  }
}

interface SitemapEntry {
  url: string;
  changefreq: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority: number;
}

export async function GET() {
  const siteUrl = getCanonicalSiteUrl();
  const entriesMap = new Map<string, SitemapEntry>();

  const add = (
    routePath: string,
    priority: number = 0.7,
    changefreq: SitemapEntry["changefreq"] = "weekly",
  ) => {
    const cleanPath =
      routePath === "/"
        ? ""
        : routePath.startsWith("/")
          ? routePath.replace(/\/+$/, "")
          : `/${routePath.replace(/\/+$/, "")}`;
    const fullUrl = routePath.startsWith("http")
      ? routePath
      : `${siteUrl}${cleanPath}`;
    if (!entriesMap.has(fullUrl)) {
      entriesMap.set(fullUrl, { url: fullUrl, priority, changefreq });
    }
  };

  // 1. Core Primary & Product Destinations (only HTTP 200 canonical routes)
  add("/", 1.0, "daily");
  add("/academy", 0.95, "daily");
  add("/academy/exam-prep", 0.9, "weekly");
  const originalMocks = listPublishedMockPapers();
  if (originalMocks.length) {
    add(MOCK_PAPERS_PATH, 0.85, "weekly");
    for (const paper of originalMocks) add(`${MOCK_PAPERS_PATH}/${paper.slug}`, 0.75, "monthly");
  }
  add("/ai-ml", 0.95, "daily");
  add("/ai-lab", 0.9, "weekly");
  add("/ai-tutor", 0.9, "weekly");
  add("/test-session", 0.9, "weekly");
  add("/paper-grader", 0.85, "weekly");
  add("/practicals", 0.85, "weekly");
  add("/practice", 0.9, "weekly");
  add("/concepts", 0.9, "weekly");
  add("/blog", 0.9, "weekly");
  add("/roadmap", 0.85, "monthly");
  add("/roadmap/visual", 0.85, "monthly");
  add("/focus-rooms", 0.85, "weekly");
  add("/pricing", 0.85, "weekly");
  add("/study-packs", 0.8, "weekly");
  add("/live-classes", 0.8, "weekly");
  add("/papers", 0.85, "monthly");
  add("/videos", 0.7, "monthly");
  add("/projects", 0.7, "monthly");
  add("/about", 0.8, "monthly");
  add("/now", 0.6, "monthly");
  add("/uses", 0.6, "monthly");
  add("/newsletter", 0.7, "monthly");
  add("/contact", 0.7, "monthly");
  add("/privacy", 0.5, "monthly");
  add("/terms", 0.5, "monthly");

  add("/derivations", 0.85, "weekly");

  // 2. Board Practicals & Viva Pages
  for (const practical of PRACTICALS) {
    add(`/practicals/${practical.slug}`, 0.8, "weekly");
  }

  // 3. Visual Learning Roadmap Phases
  for (const phaseId of getAllMilestoneIds()) {
    add(`/roadmap/visual/${encodeURIComponent(phaseId)}`, 0.75, "monthly");
  }

  // 4. AI Lab Interactive Categories, Topics & Simulations (catalog-driven)
  for (const { category } of getCategoryStaticParams()) {
    add(`/ai-lab/${encodeURIComponent(category)}`, 0.85, "monthly");
  }
  for (const { category, topic } of getTopicStaticParams()) {
    add(
      `/ai-lab/${encodeURIComponent(category)}/${encodeURIComponent(topic)}`,
      0.8,
      "monthly",
    );
  }
  for (const { category, topic, demo } of getDemoStaticParams()) {
    add(
      `/ai-lab/${encodeURIComponent(category)}/${encodeURIComponent(topic)}/${encodeURIComponent(demo)}`,
      0.8,
      "monthly",
    );
  }

  // 5. Research Blog Essays
  try {
    for (const slug of getAllBlogSlugs()) {
      add(`/blog/${encodeURIComponent(slug)}`, 0.85, "monthly");
    }
  } catch (e) {
    console.error("Error generating blog sitemap entries:", e);
  }

  // 6. Interactive Practice Challenges
  try {
    for (const q of getQuestions()) {
      add(`/practice/${encodeURIComponent(q.id)}`, 0.8, "monthly");
    }
  } catch (e) {
    console.error("Error generating practice sitemap entries:", e);
  }

  // 7. AI & ML Curriculum Track Hubs & Subject Pages
  for (const track of Object.values(ACADEMY_TRACKS)) {
    add(track.base, 0.9, "weekly");
    for (const subj of track.subjects) {
      add(trackSubjectHref(track, encodeURIComponent(subj.slug)), 0.85, "weekly");
    }
  }

  // 8. STEM Academy & AI-ML Academy-Format MDX Lessons, Questions & Parts
  try {
    const gradeDirs = await academyReaddir();

    for (const gradeDir of gradeDirs) {
      if (!gradeDir.isDirectory() || gradeDir.name.startsWith(".")) continue;

      const grade = gradeDir.name;
      const track = trackForGrade(grade);
      const gradeMeta = getAcademyGradeMeta(grade);

      // Skip auxiliary trees like content/academy/videos and content/academy/extras
      if (!track && !gradeMeta) continue;

      const subjectDirs = await academyReaddir(grade);

      for (const subjectDir of subjectDirs) {
        if (!subjectDir.isDirectory() || subjectDir.name.startsWith(".")) continue;

        const subject = subjectDir.name;
        const subjectUrl = track
          ? trackSubjectHref(track, encodeURIComponent(subject))
          : `/academy/${encodeURIComponent(grade)}/${encodeURIComponent(subject)}`;
        add(subjectUrl, 0.85, "weekly");

        const moduleDirs = (await academyReaddir(grade, subject)).filter(
          (e) => e.isDirectory() && !e.name.startsWith("."),
        );
        const hasNumberedUnits = moduleDirs.some(
          (e) => typeof parseNumericPrefix(e.name).num === "number",
        );

        for (const moduleDir of moduleDirs) {
          const moduleOnDisk = moduleDir.name;
          const { num: moduleNum, rest } = parseNumericPrefix(moduleOnDisk);
          if (hasNumberedUnits && typeof moduleNum !== "number") continue;

          const moduleParam = (rest || moduleOnDisk).trim();

          const lessonFiles = (
            await academyReaddir(grade, subject, moduleOnDisk)
          )
            .filter(
              (f) =>
                f.isFile() &&
                f.name.endsWith(".mdx") &&
                (!isAcademyAuxiliaryMdx(f.name) ||
                  (!track && (subject === "physics" || subject === "computer") &&
                    isNationalBoardReader(grade, subject, moduleOnDisk) && f.name.startsWith("questions-"))),
            )
            .map((f) => f.name);

          for (const lessonFile of lessonFiles) {
            const lessonSlug = lessonFile.replace(/\.mdx?$/, "");
            const lessonPath = `${subjectUrl}/${encodeURIComponent(moduleParam)}/${encodeURIComponent(lessonSlug)}`;
            const auxiliaryRootOnly = lessonSlug.startsWith("questions-");
            const publishedLesson = await isPublishedAcademyLesson(grade, subject, moduleOnDisk, lessonSlug);
            // Published chapter-end groups are internal containers; only
            // canonical authored qN roots are discovery URLs.
            if (auxiliaryRootOnly && !publishedLesson) continue;
            if (publishedLesson && !auxiliaryRootOnly) add(lessonPath, 0.75, "monthly");

            // Only /academy/[grade]/... routes expose question and part pages.
            if (track) continue;

            if (
              !academyExists(
                grade,
                subject,
                moduleOnDisk,
                `${lessonSlug}.questions.json`,
              )
            ) {
              continue;
            }

            let manifest: QuestionsManifest | null = null;
            try {
              const raw = await academyReadUtf8(
                grade,
                subject,
                moduleOnDisk,
                `${lessonSlug}.questions.json`,
              );
              manifest = JSON.parse(raw) as QuestionsManifest;
            } catch {
              manifest = null;
            }

            const questions = manifest?.questions ?? [];
            for (const q of questions) {
              if (typeof q?.number !== "number" || q.number <= 0) continue;
              if (auxiliaryRootOnly && (!Number.isInteger(q.number) ||
                !q.statement?.trim() ||
                /\b(?:content|solution|theory|part solution) coming soon\b|write (?:the )?full solution here|replace this with (?:the )?worked solution|create this file:/i.test(q.statement))) continue;

              const qPath = `${lessonPath}/q${q.number}`;
              const solution = await readAcademyQuestionSource(grade, subject, moduleOnDisk, lessonSlug, q.number, "solution");
              if (auxiliaryRootOnly) {
                if (hasAuthoredQuestionSolution(solution) && isPublishedAcademySource(solution, "solution")) add(qPath, 0.7, "monthly");
                continue;
              }
              if (isPublishedAcademySource(solution, "solution")) add(qPath, 0.7, "monthly");
              const theory = await readAcademyQuestionSource(grade, subject, moduleOnDisk, lessonSlug, q.number, "theory");
              if (isPublishedAcademySource(theory, "theory")) add(`${qPath}/theory`, 0.7, "monthly");

              const parts = [...(q.parts ?? [])];
              // The earlier site published this supplemental practice part;
              // retain its canonical discovery URL without altering the
              // supplied textbook's seven-part question manifest.
              if (grade === "11th" && subject === "math" && moduleParam === "complex-numbers" &&
                lessonSlug === "exercise-1-5" && q.number === 2 && !parts.some(p => p.label.toLowerCase() === "viii")) {
                parts.push({ label: "viii", text: "" });
              }
              for (const p of parts) {
                const label = String(p?.label ?? "").trim();
                if (!label) continue;

                const partSeg = canonicalAcademyPartSlug(label);
                const source = await readAcademyQuestionSource(grade, subject, moduleOnDisk, lessonSlug, q.number, "part", partSeg);
                if (isPublishedAcademySource(source, "part")) add(`${qPath}/${partSeg}`, 0.65, "monthly");
              }
            }
          }
        }
      }
    }
  } catch {
    // ignore
  }

  // 9. Visual Concepts Library (only /concepts + /concepts/<subject>/<slug>; skip redirecting /concepts/<subject>)
  try {
    const conceptsBase = path.join(process.cwd(), "content", "concepts");
    if (await fileExists(conceptsBase)) {
      const subjDirs = await fs.readdir(conceptsBase, { withFileTypes: true });
      for (const sd of subjDirs) {
        if (!sd.isDirectory() || sd.name.startsWith(".")) continue;
        const conceptFiles = await fs.readdir(
          path.join(conceptsBase, sd.name),
          { withFileTypes: true },
        );
        for (const cf of conceptFiles) {
          if (
            !cf.isFile() ||
            (!cf.name.endsWith(".mdx") && !cf.name.endsWith(".md"))
          ) {
            continue;
          }
          const cSlug = cf.name.replace(/\.mdx?$/, "");
          add(
            `/concepts/${encodeURIComponent(sd.name)}/${encodeURIComponent(cSlug)}`,
            0.8,
            "monthly",
          );
        }
      }
    }
  } catch {
    // ignore
  }

  const sortedEntries = Array.from(entriesMap.values()).sort((a, b) => {
    if (b.priority !== a.priority) return b.priority - a.priority;
    return a.url.localeCompare(b.url);
  });

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    sortedEntries
      .map(
        (e) =>
          `  <url>\n` +
          `    <loc>${escapeXml(e.url)}</loc>\n` +
          `    <changefreq>${e.changefreq}</changefreq>\n` +
          `    <priority>${e.priority.toFixed(2)}</priority>\n` +
          `  </url>`,
      )
      .join("\n") +
    `\n</urlset>\n`;

  return new NextResponse(xml, {
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
