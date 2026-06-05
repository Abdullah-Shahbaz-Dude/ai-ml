import fs from "node:fs/promises";
import path from "node:path";

import { NextResponse } from "next/server";

function normalizeSiteUrl(input: string) {
  const trimmed = input.trim().replace(/\/+$/, "");
  if (!trimmed) return trimmed;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

function getSiteUrl() {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return normalizeSiteUrl(explicit);

  const vercelUrl = process.env.VERCEL_URL;
  if (vercelUrl) return `https://${vercelUrl}`.replace(/\/$/, "");

  return "http://localhost:3000";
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
  if (!s) return null;
  if (!/^[IVXLCDM]+$/.test(s)) return null;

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

export async function GET() {
  const siteUrl = getSiteUrl();

  const urls = new Set<string>();
  urls.add(`${siteUrl}/`);
  urls.add(`${siteUrl}/academy`);

  const academyRoot = path.join(process.cwd(), "content", "academy");

  try {
    const gradeDirs = await fs.readdir(academyRoot, { withFileTypes: true });

    for (const gradeDir of gradeDirs) {
      if (!gradeDir.isDirectory()) continue;
      if (gradeDir.name.startsWith(".")) continue;

      const grade = gradeDir.name;
      urls.add(`${siteUrl}/academy/${encodeURIComponent(grade)}`);

      const gradeAbs = path.join(academyRoot, grade);
      const subjectDirs = await fs.readdir(gradeAbs, { withFileTypes: true });

      for (const subjectDir of subjectDirs) {
        if (!subjectDir.isDirectory()) continue;
        if (subjectDir.name.startsWith(".")) continue;

        const subject = subjectDir.name;
        urls.add(
          `${siteUrl}/academy/${encodeURIComponent(grade)}/${encodeURIComponent(subject)}`,
        );

        const subjectAbs = path.join(gradeAbs, subject);
        const moduleDirs = await fs.readdir(subjectAbs, {
          withFileTypes: true,
        });

        for (const moduleDir of moduleDirs) {
          if (!moduleDir.isDirectory()) continue;
          if (moduleDir.name.startsWith(".")) continue;

          const moduleOnDisk = moduleDir.name;
          const { rest } = parseNumericPrefix(moduleOnDisk);
          const moduleParam = (rest || moduleOnDisk).trim();
          const moduleAbs = path.join(subjectAbs, moduleOnDisk);

          const lessonFiles = (
            await fs.readdir(moduleAbs, { withFileTypes: true })
          )
            .filter((f) => f.isFile() && f.name.endsWith(".mdx"))
            .map((f) => f.name);

          for (const lessonFile of lessonFiles) {
            const lessonSlug = lessonFile.replace(/\.mdx?$/, "");

            const lessonUrl = `${siteUrl}/academy/${encodeURIComponent(grade)}/${encodeURIComponent(subject)}/${encodeURIComponent(moduleParam)}/${encodeURIComponent(lessonSlug)}`;
            urls.add(lessonUrl);

            const questionsAbs = path.join(
              moduleAbs,
              `${lessonSlug}.questions.json`,
            );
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

              const qUrl = `${lessonUrl}/q${q.number}`;
              urls.add(qUrl);
              urls.add(`${qUrl}/theory`);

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

                urls.add(`${qUrl}/${partSeg}`);
              }
            }
          }
        }
      }
    }
  } catch {
    // ignore
  }

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    [...urls]
      .sort((a, b) => a.localeCompare(b))
      .map((u) => `  <url><loc>${escapeXml(u)}</loc></url>`)
      .join("\n") +
    `\n</urlset>\n`;

  return new NextResponse(xml, {
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
