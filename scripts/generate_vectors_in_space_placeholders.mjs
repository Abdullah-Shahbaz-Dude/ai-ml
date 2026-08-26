import fs from "node:fs/promises";
import path from "node:path";

function romanToInt(raw) {
  const s = String(raw ?? "")
    .trim()
    .toUpperCase();
  if (!s) return null;
  if (!/^[IVXLCDM]+$/.test(s)) return null;

  const map = {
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

function partSegFromLabel(label) {
  const labelRaw = String(label ?? "").trim();
  if (!labelRaw) return null;

  const numeric = Number(labelRaw);
  if (Number.isFinite(numeric)) return `p${numeric}`;

  const roman = romanToInt(labelRaw);
  if (typeof roman === "number") return `p${roman}`;

  return `p${encodeURIComponent(labelRaw)}`;
}

function safePartFromPartSeg(partSeg) {
  const safe = String(partSeg ?? "").replace(/[^a-z0-9_-]/gi, "");
  return safe || null;
}

async function ensureDir(dirPath) {
  await fs.mkdir(dirPath, { recursive: true });
}

async function ensureFile(filePath) {
  try {
    const st = await fs.stat(filePath);
    if (st.isFile()) return false;
  } catch {
    // create
  }

  await ensureDir(path.dirname(filePath));
  await fs.writeFile(filePath, "", "utf8");
  return true;
}

function parseChapterArgs(argv) {
  const args = argv
    .slice(2)
    .map((s) => String(s ?? "").trim())
    .filter(Boolean);

  if (args.length === 0) return [14];

  const nums = args
    .map((x) => Number(x))
    .filter((n) => Number.isFinite(n) && n > 0)
    .map((n) => Math.trunc(n));

  return nums.length > 0 ? Array.from(new Set(nums)) : [14];
}

async function main() {
  const chapters = parseChapterArgs(process.argv);
  const mathDir = path.join(
    process.cwd(),
    "content",
    "academy",
    "11th",
    "math",
  );

  const moduleDirs = (await fs.readdir(mathDir, { withFileTypes: true }))
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .filter((name) => {
      const m = name.match(/^0*(\d+)-/);
      if (!m) return false;
      const n = Number(m[1]);
      return Number.isFinite(n) && chapters.includes(n);
    });

  if (moduleDirs.length === 0) {
    console.error(`No matching chapters found under ${mathDir}`);
    process.exitCode = 1;
    return;
  }

  let createdCount = 0;

  for (const moduleDirName of moduleDirs) {
    const moduleDirAbs = path.join(mathDir, moduleDirName);

    const entries = await fs.readdir(moduleDirAbs, { withFileTypes: true });
    const manifests = entries
      .filter((e) => e.isFile() && e.name.endsWith(".questions.json"))
      .map((e) => e.name);

    for (const manifestName of manifests) {
      const lessonSlug = manifestName.replace(/\.questions\.json$/, "");
      const manifestPath = path.join(moduleDirAbs, manifestName);

      let manifest;
      try {
        manifest = JSON.parse(await fs.readFile(manifestPath, "utf8"));
      } catch (err) {
        console.error(`Failed to parse ${manifestPath}`);
        throw err;
      }

      const questions = Array.isArray(manifest?.questions)
        ? manifest.questions
        : [];
      const lessonDir = path.join(moduleDirAbs, lessonSlug);

      for (const q of questions) {
        const qNum = Number(q?.number);
        if (!Number.isFinite(qNum) || qNum <= 0) continue;

        const qDir = path.join(lessonDir, `q${qNum}`);

        createdCount += (await ensureFile(path.join(qDir, "solution.mdx")))
          ? 1
          : 0;
        createdCount += (await ensureFile(path.join(qDir, "theory.mdx")))
          ? 1
          : 0;

        const parts = Array.isArray(q?.parts) ? q.parts : [];
        for (const p of parts) {
          const partSeg = partSegFromLabel(p?.label);
          const safePart = safePartFromPartSeg(partSeg);
          if (!safePart) continue;

          createdCount += (await ensureFile(
            path.join(qDir, `p-${safePart}.mdx`),
          ))
            ? 1
            : 0;
        }
      }
    }
  }

  console.log(`Done. Created ${createdCount} file(s).`);
}

await main();
