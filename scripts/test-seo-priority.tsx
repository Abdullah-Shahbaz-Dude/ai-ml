// Run: node --import tsx -e "require.extensions['.css']=m=>{m.exports={}}; require('./scripts/test-seo-priority.tsx')"
import assert from "node:assert/strict";
import { buildAcademyQuestionMetadata, academyQuestionGroupLabel, academyQuestionHeading } from "../src/lib/content/academyQuestionSeo";
import { buildAcademySubjectMetadata, getAcademySubjectMeta } from "../src/lib/content/academyMetadata";
import { getAcademySubjectModules } from "../src/lib/content/academy";
import { renderToStaticMarkup } from "react-dom/server";
import AcademySubjectIndexClient from "../src/app/academy/components/AcademySubjectIndexClient";
import HomeClient from "../src/app/HomeClient";

const base = "https://www.theoryofintelligence.com";
async function main() {
  const modules = ["thermal-physics","atomic-and-nuclear-physics","electricity","electromagnetic-induction-and-em-waves","electromagnetism"];
  const results = await Promise.all(modules.map(module => buildAcademyQuestionMetadata({
    grade: "10th", subject: "physics", module, lesson: "questions-multiple-choice", qNum: 1, kind: "solution",
  })));
  assert.equal(new Set(results.map(m => m.title)).size, modules.length);
  for (let i = 0; i < modules.length; i++) {
    const m = results[i];
    assert.match(String(m.title), /^Class 10 Physics · Ch\. \d+ MCQ 1 Solution – /);
    assert.equal(m.alternates?.canonical, base + "/academy/10th/physics/" + modules[i] + "/questions-multiple-choice/q1");
    assert.equal(m.robots, undefined);
    assert.ok(m.description && m.description.length <= 155 && !m.description.endsWith("..."));
    console.log("Question title:", m.title);
  }
  const math = { grade:"11th", subject:"math", module:"complex-numbers", lesson:"exercise-1-2", qNum:1 } as const;
  const solution = await buildAcademyQuestionMetadata({...math, kind:"solution"});
  const part = await buildAcademyQuestionMetadata({...math, kind:"part",partLabel:"p1"});
  const theory = await buildAcademyQuestionMetadata({...math, kind:"theory"});
  assert.match(String(solution.title), /Exercise 1\.2 Q1 Solution/);
  assert.match(String(part.title), /Exercise 1\.2 Q1 Part \(i\) Solution/);
  assert.match(String(theory.title), /Exercise 1\.2 Q1 Theory/);
  assert.equal(part.alternates?.canonical,base+"/academy/11th/math/complex-numbers/exercise-1-2/q1/p1");
  assert.equal(theory.alternates?.canonical,base+"/academy/11th/math/complex-numbers/exercise-1-2/q1/theory");
  const legacy=await buildAcademyQuestionMetadata({...math,kind:"solution",legacyRoute:true});
  assert.equal((legacy.robots as {index:boolean}).index,false);
  const nonexistent=await buildAcademyQuestionMetadata({...math,kind:"solution",qNum:0});
  assert.equal((nonexistent.robots as {index:boolean}).index,false);
  assert.equal(academyQuestionGroupLabel("exercise-6-10"), "Exercise 6.10");
  assert.equal(academyQuestionGroupLabel("exercise-1-2","Exercise 1 2"), "Exercise 1.2");
  assert.equal(academyQuestionGroupLabel("review-exercise-6","Review Exercise 6"), "Review Exercise 6");
  assert.equal(academyQuestionHeading("18-electromagnetic-induction-and-em-waves","questions-multiple-choice",1),"Ch. 18 · MCQ 1");
  console.log("Math title:", solution.title, "| part:", part.title);
  const allModules = getAcademySubjectModules("10th","physics");
  const { title,kicker,heroLine } = getAcademySubjectMeta("10th","physics");
  const link = {href:"/academy/exam-prep/mock-papers/punjab-2027-class-10-physics-mock-01",label:"2027 Punjab mock · PDF + timed"};
  const html = renderToStaticMarkup(<AcademySubjectIndexClient grade="10th" subjectSlug="physics" subjectTitle={title} subjectKicker={kicker} heroLine={heroLine} allModules={allModules} moduleFilter="physics" mockPaperLink={link}/>);
  assert.match(html, /<h1[^>]*>[\s\S]*?Class 10 Physics/);
  const chapterAnchors = [...html.matchAll(/<a[^>]*aria-label="Open Chapter [^"]+"[^>]*>/g)];
  assert.equal(chapterAnchors.length,12);
  for (const anchor of chapterAnchors) {
    assert.match(anchor[0], /w-10/);
    const content = html.slice((anchor.index || 0) + anchor[0].length).split("</a>")[0];
    assert.ok(content.includes("→") && !content.includes("arrow_forward"), "font-independent compact chapter anchor");
  }
  assert.ok(html.includes(link.href) && html.includes(link.label));
  for (const chapter of allModules) {
    const first = chapter.lessons.find(l=>!l.href.split("/").pop()?.startsWith("questions-"));
    if (first) assert.ok(html.includes(first.href), chapter.title);
  }
  assert.match(html, /<button[^>]*>[\s\S]*?Electromagnetic Induction/);
  const home = renderToStaticMarkup(<HomeClient mockPaperLink={{href:"/academy/exam-prep/mock-papers",label:"Browse 2027 Punjab mocks"}}/>);
  assert.match(home, /2027 Punjab Board Mock Papers/);
  assert.ok(home.includes("href=\"/academy/exam-prep/mock-papers\""));
  const subjectMeta = buildAcademySubjectMetadata("12th","computer");
  assert.equal(subjectMeta.title,"Class 12 Computer Science – Notes & Solved Exercises");
  assert.equal(subjectMeta.alternates?.canonical,base+"/academy/12th/computer");
  console.log("PASS actual Class 10 Physics SSR:",chapterAnchors.length,"chapter href links, preserved selectors, subject H1 and verified mock CTA; home CTA rendered.");
  let chapterTotal = 0, anchorTotal = 0;
  for (const grade of ["9th","10th","11th","12th"]) {
    for (const subject of ["math","physics","computer"] as const) {
      const modules = getAcademySubjectModules(grade, subject);
      const meta = getAcademySubjectMeta(grade, subject);
      const markup = renderToStaticMarkup(<AcademySubjectIndexClient grade={grade} subjectSlug={subject} subjectTitle={meta.title}
        subjectKicker={meta.kicker} heroLine={meta.heroLine} allModules={modules} moduleFilter={subject} />);
      const anchors = [...markup.matchAll(/<a[^>]*aria-label="Open Chapter [^"]+"[^>]*>/g)];
      const appendix = grade === "10th" && subject === "math" ? modules.filter(m => m.lessons.some(l => l.href === "/academy/10th/math/answers/answers")).length : 0;
      assert.equal(anchors.length, modules.length - appendix, grade + " " + subject + " chapter links");
      if (appendix) assert.ok(markup.includes("Open Answers appendix") && markup.includes("/academy/10th/math/answers/answers"));
      chapterTotal += modules.length - appendix; anchorTotal += anchors.length;
      console.log(grade, subject, modules.length - appendix, "chapter start links", appendix ? "+ existing Answers appendix" : "");
    }
  }
  assert.equal(chapterTotal, 130);
  assert.equal(anchorTotal, 130);
  console.log("PASS all 12 active board books:",chapterTotal,"chapters and",anchorTotal,"real chapter links.");

}
main().catch(error => { console.error(error); process.exitCode=1; });
