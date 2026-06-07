import fs from "node:fs";
import path from "node:path";

export type AcademyTopicFrontmatter = {
  title: string;
  description: string;
  date?: string;
  readingTime?: string;
  tags?: string[];
  category?: string;
  order?: number;
  categoryOrder?: number;
};

export type AcademyTopicMeta = {
  slug: string;
  frontmatter: AcademyTopicFrontmatter;
};

export type AcademyCourseIndexLesson = {
  label: string;
  title: string;
  href: string;
  status?: "complete" | "play" | "locked";
  required?: boolean;
};

export type AcademyCourseIndexModule = {
  numberLabel: string;
  title: string;
  open?: boolean;
  lessons: AcademyCourseIndexLesson[];
};

function parseFrontmatter(raw: string): AcademyTopicFrontmatter {
  const match = raw.match(/^---[\s\S]*?---/);
  const frontmatter: AcademyTopicFrontmatter = {
    title: "",
    description: "",
  };

  if (match) {
    const fmBlock = match[0].replace(/^---/, "").replace(/---$/, "").trim();
    const lines = fmBlock.split("\n");
    for (const line of lines) {
      const [key, ...rest] = line.split(":");
      if (!key || rest.length === 0) continue;
      const value = rest.join(":").trim().replace(/^"|"$/g, "");
      if (key.trim() === "title") frontmatter.title = value;
      if (key.trim() === "description") frontmatter.description = value;
      if (key.trim() === "date") frontmatter.date = value;
      if (key.trim() === "readingTime") frontmatter.readingTime = value;
      if (key.trim() === "tags") {
        try {
          frontmatter.tags = JSON.parse(value) as string[];
        } catch {
          frontmatter.tags = [];
        }
      }
      if (key.trim() === "category") frontmatter.category = value;
      if (key.trim() === "order") {
        const n = Number(value);
        if (!Number.isNaN(n)) frontmatter.order = n;
      }
      if (key.trim() === "categoryOrder") {
        const n = Number(value);
        if (!Number.isNaN(n)) frontmatter.categoryOrder = n;
      }
    }
  }

  return frontmatter;
}

export function getAcademySubjectTopics(
  grade: string,
  subject: string,
): AcademyTopicMeta[] {
  const baseDir = path.join(
    process.cwd(),
    "content",
    "academy",
    grade,
    subject,
  );
  if (!fs.existsSync(baseDir)) return [];

  const entries = fs.readdirSync(baseDir, { withFileTypes: true });
  const topics: AcademyTopicMeta[] = [];

  for (const entry of entries) {
    if (!entry.isFile()) continue;
    if (!entry.name.endsWith(".mdx")) continue;

    const slug = entry.name.replace(/\.mdx?$/, "");
    const fullPath = path.join(baseDir, entry.name);
    const raw = fs.readFileSync(fullPath, "utf8");
    const frontmatter = parseFrontmatter(raw);
    if (!frontmatter.title) frontmatter.title = slug;
    topics.push({ slug, frontmatter });
  }

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    if (entry.name.startsWith(".")) continue;

    const categoryDir = path.join(baseDir, entry.name);
    const files = fs
      .readdirSync(categoryDir, { withFileTypes: true })
      .filter((f) => f.isFile() && f.name.endsWith(".mdx"));

    for (const file of files) {
      const slug = file.name.replace(/\.mdx?$/, "");
      const fullPath = path.join(categoryDir, file.name);
      const raw = fs.readFileSync(fullPath, "utf8");
      const frontmatter = parseFrontmatter(raw);
      if (!frontmatter.category) frontmatter.category = entry.name;
      if (!frontmatter.title) frontmatter.title = slug;
      topics.push({ slug, frontmatter });
    }
  }

  return topics;
}

function parseNumericPrefix(input: string): { num?: number; rest: string } {
  const m = input.match(/^\s*(\d+)\s*[-_.\s]+(.*)$/);
  if (!m) return { rest: input };
  const num = Number(m[1]);
  return { num: Number.isNaN(num) ? undefined : num, rest: m[2] ?? "" };
}

function titleFromSlug(slug: string) {
  const stop = new Set(["and", "of", "the", "in", "to"]);
  const words = slug
    .replace(/\d+[-_.\s]+/, "")
    .split(/[-_]/g)
    .filter(Boolean);

  return words
    .map((raw, idx) => {
      const w = raw.toLowerCase();
      if (idx !== 0 && stop.has(w)) return w;
      return w.charAt(0).toUpperCase() + w.slice(1);
    })
    .join(" ");
}

function parseLessonCodeFromSlug(slug: string): string | undefined {
  // Expected patterns like: 1-1-foo, 1.1-foo, 1_1_foo
  // Also supports: 1-8-1-foo (=> 1.8.1)
  const m = slug.match(/^(\d+)[-_.](\d+)(?:[-_.](\d+))?(?:[-_.].*)?$/);
  if (!m) return undefined;
  return m[3] ? `${m[1]}.${m[2]}.${m[3]}` : `${m[1]}.${m[2]}`;
}

export function getAcademySubjectModules(
  grade: string,
  subject: string,
): AcademyCourseIndexModule[] {
  const baseDir = path.join(
    process.cwd(),
    "content",
    "academy",
    grade,
    subject,
  );
  if (!fs.existsSync(baseDir)) return [];

  const entries = fs
    .readdirSync(baseDir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith("."));

  const hasNumberedUnits = entries.some((e) => parseNumericPrefix(e.name).num);

  const modules: AcademyCourseIndexModule[] = [];

  for (const dir of entries) {
    const { num: moduleNum, rest } = parseNumericPrefix(dir.name);
    if (hasNumberedUnits && typeof moduleNum !== "number") continue;
    const unitSlugOnDisk = dir.name;
    const unitSlugParam = (rest || dir.name).trim();
    const unitTitle = titleFromSlug(rest || dir.name);

    const unitDir = path.join(baseDir, unitSlugOnDisk);
    const files = fs
      .readdirSync(unitDir, { withFileTypes: true })
      .filter((f) => f.isFile() && f.name.endsWith(".mdx"));

    const lessons: Array<{
      lessonOrder?: number;
      lessonCode?: string;
      lessonSlug: string;
      title: string;
    }> = [];

    for (const file of files) {
      const lessonSlug = file.name.replace(/\.mdx?$/, "");
      const raw = fs.readFileSync(path.join(unitDir, file.name), "utf8");
      const fm = parseFrontmatter(raw);
      if ((fm as any)?.hidden === true) continue;
      const code = parseLessonCodeFromSlug(lessonSlug);
      const order = typeof fm.order === "number" ? fm.order : undefined;
      lessons.push({
        lessonOrder: order,
        lessonCode: code,
        lessonSlug,
        title: fm.title || titleFromSlug(lessonSlug),
      });
    }

    lessons.sort((a, b) => {
      const ao = a.lessonOrder ?? Number.POSITIVE_INFINITY;
      const bo = b.lessonOrder ?? Number.POSITIVE_INFINITY;
      if (ao !== bo) return ao - bo;

      if (a.lessonCode && b.lessonCode) {
        const ap = a.lessonCode.split(".").map((x) => Number(x));
        const bp = b.lessonCode.split(".").map((x) => Number(x));

        const len = Math.max(ap.length, bp.length);
        for (let i = 0; i < len; i += 1) {
          const av = ap[i] ?? 0;
          const bv = bp[i] ?? 0;
          if (av !== bv) return av - bv;
        }
      }

      return a.lessonSlug.localeCompare(b.lessonSlug);
    });

    const numberLabel =
      typeof moduleNum === "number" ? String(moduleNum).padStart(2, "0") : "00";

    const moduleLessons: AcademyCourseIndexLesson[] = lessons.map((l, idx) => {
      const lessonCode =
        l.lessonCode ??
        (typeof moduleNum === "number" ? `${moduleNum}.${idx + 1}` : undefined);
      return {
        label: lessonCode ? `LESSON ${lessonCode}` : "LESSON",
        title: l.title,
        href: `/academy/${grade}/${subject}/${unitSlugParam}/${l.lessonSlug}`,
      };
    });

    modules.push({
      numberLabel,
      title: unitTitle,
      lessons: moduleLessons,
      open: moduleNum === 1,
    });
  }

  modules.sort((a, b) => {
    const an = Number(a.numberLabel);
    const bn = Number(b.numberLabel);
    if (!Number.isNaN(an) && !Number.isNaN(bn) && an !== bn) return an - bn;
    return a.title.localeCompare(b.title);
  });

  return modules;
}
