import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { parseAuthoredPaper, parseMarkingKey } from "../src/lib/mock-papers/schema";
import { clampRubricMark, initialPhase, phaseDurationSeconds, scoreAuthoredAttempt, writtenDeadline } from "../src/lib/mock-papers/score";

// Verify the six original HSSC drafts with exact chapter IDs, allowed groups,
// attainable scores and timing, independent of the private preview UI.
for (const grade of [11, 12] as const) {
  for (const subject of ["math", "computer", "physics"] as const) {
    const slug = `punjab-2027-class-${grade}-${subject}-mock-01`;
    const dir = path.join(process.cwd(), "content/mock-papers/punjab/2027", grade+"th", subject, slug);
    const paper = parseAuthoredPaper(JSON.parse(fs.readFileSync(path.join(dir,"paper.json"),"utf8")));
    const key = parseMarkingKey(JSON.parse(fs.readFileSync(path.join(dir,"marking-key.json"),"utf8")),paper);
    const isMath=subject==="math", isCS=subject==="computer";
    const expected = isMath ? {total:100,time:180,objective:20,ids:67,groups:[[20,20],[8,12],[8,12],[9,13],[3,5]]}
      : isCS ? {total:75,time:150,objective:15,ids:47,groups:[[15,15],[6,9],[6,9],[6,9],[3,5]]}
      : {total:85,time:180,objective:17,ids:60,groups:[[17,17],[8,12],[8,12],[6,9],[3,5]]};
    const objectiveMinutes=subject==="math" ? grade===11 ? 30 : undefined : 20;
    assert.equal(paper.slug,slug);
    assert.equal(paper.totalMarks,expected.total);
    assert.equal(paper.timeMinutes,expected.time);
    assert.equal(paper.objectiveMinutes,objectiveMinutes);
    assert.equal(key.answers.length,expected.ids);
    const groups=paper.sections.flatMap(s=>s.groups);
    assert.deepEqual(groups.map(g=>[g.attempt,g.questions.length]),expected.groups);
    assert.ok(!JSON.stringify(paper).includes("correctIndex"));
    const keys=new Map(key.answers.map(a=>[a.id,a]));
    const attempt = {selections:Object.fromEntries(groups.slice(1).map(g=>[g.id,g.questions.slice(0,g.attempt).map(q=>q.id)])),
      mcqAnswers:Object.fromEntries(groups[0].questions.map(q=>[q.id,keys.get(q.id)!.correctIndex!])),
      writtenAnswers:Object.fromEntries(groups.slice(1).flatMap(g=>g.questions).flatMap(q=>q.parts?.map(p=>p.id)??[q.id]).map(id=>[id,"Independent fixture response"]))};
    const result=scoreAuthoredAttempt(paper,key,attempt);
    assert.equal(result.objectiveAwarded,expected.objective);
    assert.equal(result.objectiveMax,expected.objective);
    assert.equal(result.writtenMax,expected.total-expected.objective);
    assert.equal(result.selectedWrittenMax,expected.total-expected.objective);
    assert.equal(result.written.reduce((n,r)=>n+r.key.rubric.reduce((m,c)=>m+clampRubricMark(c.marks+1,c.marks),0),0),expected.total-expected.objective);
    const longGroup=groups[groups.length-1];
    if(!isCS) assert.deepEqual(longGroup.questions[0].parts?.map(p=>p.marks),isMath?[5,5]:[5,3]);
    assert.equal(result.written.filter(r => r.id.startsWith(longGroup.questions[0].id)).reduce((n,r)=>n+r.marks,0),longGroup.questions[0].marks);
    const limit=groups[1];
    assert.throws(()=>scoreAuthoredAttempt(paper,key,{...attempt,selections:{...attempt.selections,[limit.id]:limit.questions.slice(0,limit.attempt+1).map(q=>q.id)}}),/excessive selections/);
    assert.throws(()=>scoreAuthoredAttempt(paper,key,{...attempt,selections:{...attempt.selections,[longGroup.id]:longGroup.questions.slice(0,4).map(q=>q.id)}}),/excessive selections/);
    const blank=scoreAuthoredAttempt(paper,key,{selections:{},mcqAnswers:{},writtenAnswers:{}});
    assert.equal(blank.objectiveAwarded,0);assert.equal(blank.selectedWrittenMax,0);
    const phase=initialPhase(paper);
    assert.equal(phase,objectiveMinutes?"objective":"all");
    assert.equal(phaseDurationSeconds(paper,phase),(objectiveMinutes??expected.time)*60);
    if(objectiveMinutes) {
      assert.equal(phaseDurationSeconds(paper,"written"),(expected.time-objectiveMinutes)*60);
      const objectiveDeadline=objectiveMinutes*60*1000;
      assert.equal(writtenDeadline(paper,objectiveDeadline,objectiveDeadline+30_000),expected.time*60*1000);
    }
    console.log(`PASS ${grade} ${subject} — ${expected.total} attainable marks, ${expected.ids} keys, exact choice counts, max score and caps, ${objectiveMinutes ? objectiveMinutes+"min objective + "+(expected.time-objectiveMinutes)+"min written" : "one "+expected.time+"min timer"}`);
  }
}
