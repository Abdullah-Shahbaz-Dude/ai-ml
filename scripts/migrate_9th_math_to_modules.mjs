import fs from "node:fs/promises";
import path from "node:path";

async function ensureDir(dirPath) {
  await fs.mkdir(dirPath, { recursive: true });
}

async function fileExists(p) {
  try {
    const st = await fs.stat(p);
    return st.isFile();
  } catch {
    return false;
  }
}

async function dirExists(p) {
  try {
    const st = await fs.stat(p);
    return st.isDirectory();
  } catch {
    return false;
  }
}

async function copyFileIfMissing(src, dest) {
  if (await fileExists(dest)) return false;
  await ensureDir(path.dirname(dest));
  await fs.copyFile(src, dest);
  return true;
}

async function copyDirRecursiveIfMissing(srcDir, destDir) {
  if (!(await dirExists(srcDir))) return 0;
  if (await dirExists(destDir)) return 0;

  await ensureDir(destDir);
  const entries = await fs.readdir(srcDir, { withFileTypes: true });
  let copied = 0;

  for (const e of entries) {
    const src = path.join(srcDir, e.name);
    const dest = path.join(destDir, e.name);

    if (e.isDirectory()) {
      copied += await copyDirRecursiveIfMissing(src, dest);
    } else if (e.isFile()) {
      await ensureDir(path.dirname(dest));
      await fs.copyFile(src, dest);
      copied += 1;
    }
  }

  return copied;
}

function getModuleForLessonSlug(slug) {
  const s = String(slug ?? "").trim();

  if (/^exercise-1-/.test(s)) return "01-number-systems";
  if (/^exercise-2-/.test(s) || /^review-exercise-2$/.test(s))
    return "02-logarithms-and-scientific-notation";
  if (/^exercise-3-/.test(s) || /^review-exercise-3$/.test(s))
    return "03-sets-and-functions";
  if (/^exercise-4-/.test(s) || /^review-exercise-4$/.test(s))
    return "04-factorization";
  if (/^exercise-5-/.test(s) || /^review-exercise-5$/.test(s))
    return "05-linear-equations-and-inequalities";
  if (/^exercise-6-/.test(s) || /^review-exercise-6$/.test(s))
    return "06-trigonometry";
  if (/^exercise-7-/.test(s) || /^review-exercise-7$/.test(s))
    return "07-coordinate-geometry";
  if (/^exercise-8$/.test(s)) return "08-mathematical-reasoning";
  if (/^exercise-9-/.test(s) || /^review-exercise-9$/.test(s))
    return "09-similarity-and-mensuration";
  if (/^exercise-10-/.test(s)) return "10-graphs-of-functions";
  if (/^exercise-11-/.test(s) || /^review-exercise-11$/.test(s))
    return "11-construction-and-loci";
  if (/^exercise-12-/.test(s) || /^review-exercise-12$/.test(s))
    return "12-statistics";
  if (/^exercise-13-/.test(s) || /^review-exercise-13$/.test(s))
    return "13-probability";

  return null;
}

function moduleIntroMeta() {
  return [
    {
      module: "01-number-systems",
      introFile: "1-1-number-systems-intro.mdx",
      title: "Number Systems (Introduction)",
    },
    {
      module: "02-logarithms-and-scientific-notation",
      introFile: "2-1-logarithms-and-scientific-notation-intro.mdx",
      title: "Logarithms & Scientific Notation (Introduction)",
    },
    {
      module: "03-sets-and-functions",
      introFile: "3-1-sets-and-functions-intro.mdx",
      title: "Sets & Functions (Introduction)",
    },
    {
      module: "04-factorization",
      introFile: "4-1-factorization-intro.mdx",
      title: "Factorization (Introduction)",
    },
    {
      module: "05-linear-equations-and-inequalities",
      introFile: "5-1-linear-equations-and-inequalities-intro.mdx",
      title: "Linear Equations & Inequalities (Introduction)",
    },
    {
      module: "06-trigonometry",
      introFile: "6-1-trigonometry-intro.mdx",
      title: "Trigonometry (Introduction)",
    },
    {
      module: "07-coordinate-geometry",
      introFile: "7-1-coordinate-geometry-intro.mdx",
      title: "Coordinate Geometry (Introduction)",
    },
    {
      module: "08-mathematical-reasoning",
      introFile: "8-1-mathematical-reasoning-intro.mdx",
      title: "Mathematical Reasoning (Introduction)",
    },
    {
      module: "09-similarity-and-mensuration",
      introFile: "9-1-similarity-and-mensuration-intro.mdx",
      title: "Similarity & Mensuration (Introduction)",
    },
    {
      module: "10-graphs-of-functions",
      introFile: "10-1-graphs-of-functions-intro.mdx",
      title: "Graphs of Functions (Introduction)",
    },
    {
      module: "11-construction-and-loci",
      introFile: "11-1-construction-and-loci-intro.mdx",
      title: "Construction & Loci (Introduction)",
    },
    {
      module: "12-statistics",
      introFile: "12-1-statistics-intro.mdx",
      title: "Statistics (Introduction)",
    },
    {
      module: "13-probability",
      introFile: "13-1-probability-intro.mdx",
      title: "Probability (Introduction)",
    },
  ];
}

async function writeIntroIfMissing(moduleDirAbs, meta) {
  const p = path.join(moduleDirAbs, meta.introFile);
  if (await fileExists(p)) return false;

  const content = `---\ntitle: "${meta.title}"\ndescription: ""\ncategoryOrder: 1\norder: 1\n---\n`;
  await ensureDir(path.dirname(p));
  await fs.writeFile(p, content, "utf8");
  return true;
}

async function main() {
  const repoRoot = process.cwd();
  const srcBase = path.join(repoRoot, "content", "academy", "9th", "math", "fundamentals");
  const destBase = path.join(repoRoot, "content", "academy", "9th", "math");

  const entries = await fs.readdir(srcBase, { withFileTypes: true });

  // Create module folders + intro pages first
  let createdIntro = 0;
  for (const meta of moduleIntroMeta()) {
    const moduleDirAbs = path.join(destBase, meta.module);
    await ensureDir(moduleDirAbs);
    createdIntro += (await writeIntroIfMissing(moduleDirAbs, meta)) ? 1 : 0;
  }

  let copiedFiles = 0;

  for (const e of entries) {
    if (!e.isFile()) continue;

    if (!e.name.endsWith(".mdx") && !e.name.endsWith(".questions.json")) continue;

    const lessonSlug = e.name
      .replace(/\.questions\.json$/, "")
      .replace(/\.mdx$/, "");

    if (
      lessonSlug === "algebra-basics" ||
      lessonSlug === "number-systems" ||
      lessonSlug === "linear-equations" ||
      lessonSlug === "geometry-basics"
    ) {
      continue;
    }

    const moduleDir = getModuleForLessonSlug(lessonSlug);
    if (!moduleDir) continue;

    const srcFile = path.join(srcBase, e.name);
    const destFile = path.join(destBase, moduleDir, e.name);

    copiedFiles += (await copyFileIfMissing(srcFile, destFile)) ? 1 : 0;

    // Copy corresponding per-question folder (e.g. fundamentals/exercise-1-1 -> 01-number-systems/exercise-1-1)
    const srcLessonDir = path.join(srcBase, lessonSlug);
    const destLessonDir = path.join(destBase, moduleDir, lessonSlug);
    copiedFiles += await copyDirRecursiveIfMissing(srcLessonDir, destLessonDir);
  }

  console.log(
    `Done. Created ${createdIntro} intro file(s). Copied ${copiedFiles} file(s) into module folders.`,
  );
}

await main();
