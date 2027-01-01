/** Public, content-addressed chapter bundles. Never includes private dashboard data. */
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { getAcademyRouteCatalog } from "../src/lib/content/academyRouteIndex";
import { getAcademySubjectTopics } from "../src/lib/content/academy";
import { isNationalBoardReader } from "../src/lib/content/academicReader";
import { resolveAcademyModuleDir } from "../src/lib/content/academyPaths";
import { getChapterTopicBundle, getChapterTopicMetas, getRemainingChapterExercises } from "../src/lib/content/academyChapterBundles";
import type { PublicReaderChapterData } from "../src/lib/content/academyChapterCatalog";

async function main() {
  const chapters = new Map<string, { grade: string; subject: string; module: string }>();
  for (const { grade, subject, module } of getAcademyRouteCatalog().lessons) {
    if (!isNationalBoardReader(grade, subject, module)) continue;
    chapters.set(`${grade}/${subject}/${module}`, { grade, subject, module });
  }
  const output = path.join(process.cwd(), "public", "academy", "reader-data");
  // Only this generated output directory is rebuilt; source content is untouched.
  fs.mkdirSync(output, { recursive: true });
  const manifest: Record<string, string> = {};
  const keep = new Set<string>();
  let totalBytes = 0;
  for (const { grade, subject, module } of chapters.values()) {
    const folder = await resolveAcademyModuleDir(grade, subject, module);
    const metas = getChapterTopicMetas(getAcademySubjectTopics(grade, subject).filter(t => t.frontmatter.category === folder));
    const topics = await Promise.all(metas.map(t => getChapterTopicBundle(grade, subject, folder, t, false, true)));
    if (!topics.length) continue;
    const exercises = await getRemainingChapterExercises(grade, subject, folder, topics, true);
    const data: PublicReaderChapterData = { version: 1, topics, exercises };
    const bytes = JSON.stringify(data);
    const hash = createHash("sha256").update(bytes).digest("hex");
    const filename = hash + ".json";
    keep.add(filename);
    fs.writeFileSync(path.join(output, filename), bytes);
    manifest[`${grade}/${subject}/${folder}`] = "/academy/reader-data/" + filename;
    totalBytes += Buffer.byteLength(bytes);
  }
  for (const entry of fs.readdirSync(output)) {
    if (/^[a-f0-9]{64}\.json$/.test(entry) && !keep.has(entry)) fs.unlinkSync(path.join(output, entry));
  }
  const manifestFile = path.join(process.cwd(), "generated", "academy", "reader-assets.json");
  fs.mkdirSync(path.dirname(manifestFile), { recursive: true });
  fs.writeFileSync(manifestFile, JSON.stringify(manifest));
  console.log(`Generated ${Object.keys(manifest).length} immutable reader chapter assets (${totalBytes} bytes).`);
}
main().catch(error => { console.error(error); process.exitCode = 1; });
