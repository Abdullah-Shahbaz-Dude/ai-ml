/** Offline regression and payload audit for build-generated chapter assets.
 * Run after npm run build:reader-assets, without traffic to production.
 */
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { collectAcademicCatalog, getInlineChapterQuestions, type PublicReaderChapterData } from "../src/lib/content/academyChapterCatalog";
import { splitAcademicQuestionMarkers } from "../src/lib/content/academicQuestionMarker";

const manifest: Record<string, string> = JSON.parse(fs.readFileSync("generated/academy/reader-assets.json", "utf8"));
const bytes = (x: unknown) => Buffer.byteLength(JSON.stringify(x));
const samples = new Set([
  "11th/math/02-functions-and-graphs/2-1-functions-and-notation",
  "11th/math/03-theory-of-quadratic-functions/3-1-quadratic-function-basics",
  "9th/physics/02-kinematics/2-13-free-fall-acceleration",
  "11th/computer/03-algorithms-and-problem-solving/3-6-commonly-used-algorithms",
]);
let checked = 0, refs = 0, unavailable = 0, beforeTotal = 0, afterTotal = 0;
const sampleResults: Array<Record<string, number | string>> = [];
for (const [chapter, url] of Object.entries(manifest)) {
  assert.match(url, /^\/academy\/reader-data\/[a-f0-9]{64}\.json$/);
  const dataFile = path.join("public", url);
  const raw = fs.readFileSync(dataFile, "utf8");
  const data: PublicReaderChapterData = JSON.parse(raw);
  assert.equal(path.basename(url), createHash("sha256").update(raw).digest("hex") + ".json");
  assert.equal(data.version, 1);
  assert.ok(data.topics.length);
  assert.equal(new Set(data.topics.map(t => t.slug)).size, data.topics.length);
  const catalog = collectAcademicCatalog(data.topics, data.exercises);
  for (const topic of data.topics) {
    const inline = getInlineChapterQuestions(topic.markdown, catalog);
    // Every real authored question that was resolvable before must render with
    // identical statement, solution, parts, visuals and theory before fetching.
    for (const marker of splitAcademicQuestionMarkers(topic.markdown)) {
      if (marker.kind !== "question") continue;
      const original = catalog.exercises.find(group => group.slug === marker.group)?.questions.find(q => q.number === marker.number);
      const initial = inline.find(group => group.slug === marker.group)?.questions.find(q => q.number === marker.number);
      assert.deepEqual(initial, original, chapter + "/" + topic.slug);
      if (original) refs++;
      else unavailable++;
    }
    const metadata = data.topics.map(t => ({
      slug: t.slug, title: t.title, description: t.description,
      printableNotesPublished: t.printableNotesPublished, markdown: "", subtopics: [], examples: [],
    }));
    // Same selected topic fields are serialized in both versions. These
    // measurements deliberately exclude unrelated page shell, HTML and RSC.
    const selected = {
      markdown: topic.markdown, subtopics: topic.subtopics, examples: topic.examples,
      exerciseQuestions: topic.exerciseQuestions, exerciseMarkdown: topic.exerciseMarkdown,
      exerciseSlug: topic.exerciseSlug, explanationMarkdown: topic.explanationMarkdown, video: topic.video,
    };
    const before = bytes({ ...selected, chapterTopics: data.topics, chapterExercises: data.exercises });
    const after = bytes({ ...selected, chapterTopics: metadata, chapterExercises: inline, publicChapterAsset: url, chapterPracticeCount: catalog.count });
    const key = chapter + "/" + topic.slug;
    assert.ok(after > 0);
    if (samples.has(key)) sampleResults.push({ route: key, before, after, reductionPct: Math.round(100 * (1 - after / before)) });
    beforeTotal += before;
    afterTotal += after;
    checked++;
  }
}
assert.equal(sampleResults.length, samples.size);
console.log(JSON.stringify({ chapters: Object.keys(manifest).length, topicBundles: checked, unchangedInlineQuestionRefs: refs, preExistingUnavailableRefs: unavailable, beforeBytes: beforeTotal, afterBytes: afterTotal, reductionPct: Math.round(100 * (1 - afterTotal / beforeTotal)), samples: sampleResults }, null, 2));
