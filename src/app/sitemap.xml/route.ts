import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { academyAbs, academyJoin } from "@/lib/content/academyPaths";
import { getAllBlogSlugs } from "@/lib/content/blogData";
import { getQuestions } from "@/lib/content/practice";
import { getAiMlSectionTopics } from "@/lib/content/ai-ml";
import { ACADEMY_TRACKS, trackForGrade, trackSubjectHref } from "@/lib/content/academyTracks";

function normalizeSiteUrl(input: string) {
  const trimmed = input.trim().replace(/\/+$/, "");
  if (!trimmed) return trimmed;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export const dynamic = "force-dynamic";

function getSiteUrl(request?: Request) {
  if (request) {
    const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
    const proto = request.headers.get("x-forwarded-proto") || "https";
    if (host && !host.includes("localhost") && !host.startsWith("127.0.0.1")) {
      return `${proto}://${host}`.replace(/\/+$/, "");
    }
  }

  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit && !explicit.includes("abdullahshahbaz.com")) {
    return normalizeSiteUrl(explicit);
  }

  const vercelUrl = process.env.VERCEL_URL;
  if (vercelUrl && !vercelUrl.includes("abdullahshahbaz.com")) {
    return `https://${vercelUrl}`.replace(/\/$/, "");
  }

  return "https://www.theoryofintelligence.com";
}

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
    parts?: Array<{ label: string; text: string }>;
  }>;
};

function romanToInt(raw: string): number | null {
  const s = String(raw ?? "")
    .trim()
    .toUpperCase();
  if (!s || !/^[IVXLCDM]+$/.test(s)) return null;

  const map: Record<string, number> = {
    I: 1,
    V: 5,
    X: 10,
    L: 50,
    C: 100,
    D: 500,
    M: 1000,
  };

  let total = 0;
  for (let i = 0; i < s.length; i += 1) {
    const cur = map[s[i]];
    const next = i + 1 < s.length ? map[s[i + 1]] : 0;
    if (!cur) return null;
    if (next > cur) total -= cur;
    else total += cur;
  }
  return total > 0 ? total : null;
}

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

export async function GET(request: Request) {
  const siteUrl = getSiteUrl(request);
  const entriesMap = new Map<string, SitemapEntry>();

  const add = (
    path: string,
    priority: number = 0.7,
    changefreq: SitemapEntry["changefreq"] = "weekly"
  ) => {
    const fullUrl = path.startsWith("http") ? path : `${siteUrl}${path.startsWith("/") ? "" : "/"}${path}`;
    if (!entriesMap.has(fullUrl)) {
      entriesMap.set(fullUrl, { url: fullUrl, priority, changefreq });
    }
  };

  // 1. Core Primary Destinations
  add("/", 1.0, "daily");
  add("/about", 0.9, "monthly");
  add("/ai-tutor", 0.95, "weekly");
  add("/ai-ml", 0.95, "daily");
  add("/academy", 0.95, "daily");
  add("/ai-lab", 0.9, "weekly");
  add("/practice", 0.9, "weekly");
  add("/papers", 0.85, "monthly");
  add("/blog", 0.9, "weekly");
  add("/roadmap", 0.85, "monthly");
  add("/now", 0.6, "monthly");
  add("/uses", 0.6, "monthly");
  add("/newsletter", 0.7, "monthly");
  add("/privacy", 0.5, "monthly");
  add("/terms", 0.5, "monthly");
  add("/contact", 0.7, "monthly");

  // 2. STEM Academy Grade Hubs & Exam Prep
  add("/academy/9th", 0.85, "weekly");
  add("/academy/10th", 0.85, "weekly");
  add("/academy/11th", 0.85, "weekly");
  add("/academy/12th", 0.85, "weekly");
  add("/academy/exam-prep", 0.85, "weekly");

  // 3. AI Lab Simulations & Workstations
  const labPaths = [
    "/ai-lab/linear-algebra",
    "/ai-lab/statistics",
    "/ai-lab/machine-learning",
    "/ai-lab/linear-algebra/matrix",
    "/ai-lab/linear-algebra/vectors",
    "/ai-lab/statistics/foundations",
    "/ai-lab/machine-learning/perceptron",
    "/ai-lab/linear-algebra/matrix/mixing-eigenvectors",
    "/ai-lab/machine-learning/perceptron/deep-dive",
  ];
  for (const lp of labPaths) {
    add(lp, 0.8, "monthly");
  }

  // 4. Research Blog Essays
  try {
    const blogSlugs = getAllBlogSlugs();
    for (const slug of blogSlugs) {
      add(`/blog/${slug}`, 0.85, "monthly");
    }
  } catch (e) {
    console.error("Error generating blog sitemap entries:", e);
  }

  // 5. Interactive Practice Challenges
  try {
    const practiceQuestions = getQuestions();
    for (const q of practiceQuestions) {
      add(`/practice/${q.id}`, 0.8, "monthly");
    }
  } catch (e) {
    console.error("Error generating practice sitemap entries:", e);
  }

  // 6. AI & Machine Learning Track Hubs & Lessons
  const aiMlSections = [
    "data-handling",
    "python",
    "math-for-ai",
    "machine-learning",
    "deep-learning",
    "ai-engineering",
    "backend-engineering",
    "ai-specializations",
    "mlops-deployment",
    "dsa",
    "software-engineering-for-ai",
    "generative-ai-llms",
    "rag-and-llms",
  ];

  for (const sec of aiMlSections) {
    add(`/ai-ml/${sec}`, 0.85, "weekly");
    // These tracks use the academy format; their lessons are listed in section 7.
    if (sec in ACADEMY_TRACKS) continue;
    try {
      const topics = getAiMlSectionTopics(sec);
      for (const t of topics) {
        if (t.frontmatter.category) {
          add(`/ai-ml/${sec}/${encodeURIComponent(t.frontmatter.category)}/${encodeURIComponent(t.slug)}`, 0.8, "monthly");
        } else {
          add(`/ai-ml/${sec}/${encodeURIComponent(t.slug)}`, 0.8, "monthly");
        }
      }
    } catch {
      // ignore missing track directories
    }
  }

  // 7. STEM Academy MDX Lessons, Questions, & Parts
  const academyRoot = academyAbs();
  try {
    const gradeDirs = await fs.readdir(academyRoot, { withFileTypes: true });

    for (const gradeDir of gradeDirs) {
      if (!gradeDir.isDirectory()) continue;
      if (gradeDir.name.startsWith(".")) continue;

      const grade = gradeDir.name;
      const track = trackForGrade(grade);
      if (!track) {
        add(`/academy/${encodeURIComponent(grade)}`, 0.85, "weekly");
      }

      const gradeAbs = academyAbs(grade);
      const subjectDirs = await fs.readdir(gradeAbs, { withFileTypes: true });

      for (const subjectDir of subjectDirs) {
        if (!subjectDir.isDirectory()) continue;
        if (subjectDir.name.startsWith(".")) continue;

        const subject = subjectDir.name;
        const subjectUrl = track
          ? trackSubjectHref(track, encodeURIComponent(subject))
          : `/academy/${encodeURIComponent(grade)}/${encodeURIComponent(subject)}`;
        add(subjectUrl, 0.8, "weekly");

        const subjectAbs = academyAbs(grade, subject);
        const moduleDirs = await fs.readdir(subjectAbs, { withFileTypes: true });

        for (const moduleDir of moduleDirs) {
          if (!moduleDir.isDirectory()) continue;
          if (moduleDir.name.startsWith(".")) continue;

          const moduleOnDisk = moduleDir.name;
          const { rest } = parseNumericPrefix(moduleOnDisk);
          const moduleParam = (rest || moduleOnDisk).trim();
          const moduleAbs = academyAbs(grade, subject, moduleOnDisk);

          const lessonFiles = (await fs.readdir(moduleAbs, { withFileTypes: true }))
            .filter((f) => f.isFile() && f.name.endsWith(".mdx"))
            .map((f) => f.name);

          for (const lessonFile of lessonFiles) {
            const lessonSlug = lessonFile.replace(/\.mdx?$/, "");
            const lessonPath = `${subjectUrl}/${encodeURIComponent(moduleParam)}/${encodeURIComponent(lessonSlug)}`;
            add(lessonPath, 0.75, "monthly");

            const questionsAbs = academyJoin(moduleAbs, `${lessonSlug}.questions.json`);
            if (!(await fileExists(questionsAbs))) continue;

            let manifest: QuestionsManifest | null = null;
            try {
              const raw = await fs.readFile(questionsAbs, "utf8");
              manifest = JSON.parse(raw) as QuestionsManifest;
            } catch {
              manifest = null;
            }

            const questions = manifest?.questions ?? [];
            for (const q of questions) {
              if (typeof q?.number !== "number") continue;

              const qPath = `${lessonPath}/q${q.number}`;
              add(qPath, 0.7, "monthly");
              add(`${qPath}/theory`, 0.7, "monthly");

              const parts = q.parts ?? [];
              for (const p of parts) {
                const label = String(p?.label ?? "").trim();
                if (!label) continue;

                const roman = romanToInt(label);
                const numeric = Number(label);
                const partSeg = Number.isFinite(numeric)
                  ? `p${numeric}`
                  : typeof roman === "number"
                    ? `p${roman}`
                    : `p${encodeURIComponent(label)}`;

                add(`${qPath}/${partSeg}`, 0.65, "monthly");
              }
            }
          }
        }
      }
    }
  } catch {
    // ignore
  }

  // 8. Visual Concepts & Subject Libraries
  try {
    const conceptsBase = path.join(process.cwd(), "content", "concepts");
    if (await fileExists(conceptsBase)) {
      add("/concepts", 0.9, "weekly");
      const subjDirs = await fs.readdir(conceptsBase, { withFileTypes: true });
      for (const sd of subjDirs) {
        if (!sd.isDirectory() || sd.name.startsWith(".")) continue;
        add(`/concepts/${encodeURIComponent(sd.name)}`, 0.85, "weekly");
        const conceptFiles = await fs.readdir(path.join(conceptsBase, sd.name), { withFileTypes: true });
        for (const cf of conceptFiles) {
          if (!cf.isFile() || (!cf.name.endsWith(".mdx") && !cf.name.endsWith(".md"))) continue;
          const cSlug = cf.name.replace(/\.mdx?$/, "");
          add(`/concepts/${encodeURIComponent(sd.name)}/${encodeURIComponent(cSlug)}`, 0.8, "monthly");
        }
      }
    }
  } catch {
    // ignore
  }

  const now = new Date().toISOString().split("T")[0];

  const sortedEntries = Array.from(entriesMap.values()).sort((a, b) => {
    // Sort primarily by priority descending, then URL alphabetical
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
          `    <lastmod>${now}</lastmod>\n` +
          `    <changefreq>${e.changefreq}</changefreq>\n` +
          `    <priority>${e.priority.toFixed(2)}</priority>\n` +
          `  </url>`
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
