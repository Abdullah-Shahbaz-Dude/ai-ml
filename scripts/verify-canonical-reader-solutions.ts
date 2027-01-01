/** Run after the production build. Every deferred duplicate must still be
 * present on a statically prerendered canonical question or part route. */
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { canonicalAcademyPartSlug } from "../src/lib/content/academyIndexability";
import { academyModuleUrlSlug } from "../src/lib/content/academyVideos";
import type { PublicReaderChapterData } from "../src/lib/content/academyChapterCatalog";
import type { ExerciseQuestion } from "../src/app/academy/components/exerciseQuestions";

const assets: Record<string, string> = JSON.parse(fs.readFileSync("generated/academy/reader-assets.json", "utf8"));
const prerenders = JSON.parse(fs.readFileSync(".next/prerender-manifest.json", "utf8")).routes as Record<string, unknown>;
const checked = new Set<string>();
let flags = 0;
function verify(route: string, markdown?: string) {
  flags++;
  assert.ok(markdown, route);
  const solution = markdown.trim();
  const identity = route + ":" + createHash("sha256").update(solution).digest("hex");
  if (checked.has(identity)) return;
  assert.ok(prerenders[route], "missing prerender: " + route);
  const file = path.join(".next/server/app", route + ".rsc");
  const html = path.join(".next/server/app", route + ".html");
  assert.ok(fs.existsSync(html), "missing SSR HTML: " + route);
  const payload = fs.readFileSync(file, "utf8");
  assert.ok(payload.includes(solution) || payload.includes(JSON.stringify(solution).slice(1, -1)),
    "canonical prerender does not contain exact solution: " + route);
  checked.add(identity);
}
for (const [chapter, asset] of Object.entries(assets)) {
  const [grade, subject, folder] = chapter.split("/");
  const prefix = `/academy/${grade}/${subject}/${academyModuleUrlSlug(folder)}`;
  const data: PublicReaderChapterData = JSON.parse(fs.readFileSync(path.join("public", asset), "utf8"));
  function verifyGroup(group: string, questions: ExerciseQuestion[] | null | undefined) {
    for (const question of questions ?? []) {
      const route = `${prefix}/${group}/q${question.number}`;
      if (question.canonicalSolutionSsr) verify(route, question.solutionMarkdown);
      for (const part of question.parts ?? []) {
        if (!part.canonicalSolutionSsr) continue;
        const sameAsQuestion = question.canonicalSolutionSsr && part.solutionMarkdown?.trim() === question.solutionMarkdown?.trim();
        verify(sameAsQuestion ? route : route + "/" + canonicalAcademyPartSlug(part.label), part.solutionMarkdown);
      }
    }
  }
  for (const topic of data.topics) if (topic.exerciseSlug) verifyGroup(topic.exerciseSlug, topic.exerciseQuestions);
  for (const exercise of data.exercises) verifyGroup(exercise.slug, exercise.questions);
}
assert.ok(checked.size > 0, "no canonical solutions checked");
console.log(JSON.stringify({ duplicateSolutionFlags: flags, exactCanonicalPrerendersVerified: checked.size }, null, 2));
