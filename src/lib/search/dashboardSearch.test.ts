import assert from "node:assert/strict";
import {test} from "node:test";
import {resolveSearchHref} from "./dashboardSearch";
import type {SearchEntry} from "./siteSearch";
const e=(url:string,kind="lesson"):SearchEntry=>[url,"Published title",kind,"Class 11 Physics"];
test("public search destination remains canonical without a selected scope",()=>assert.deepEqual(resolveSearchHref(e("/academy/11th/physics/measurements/1-1-physical-quantities-and-their-units")),{href:"/academy/11th/physics/measurements/1-1-physical-quantities-and-their-units",native:false}));
test("selected grade lessons, questions and parts use native scope only",()=>{
 const scope={grade:"11th",board:"punjab"} as const;
 for(const suffix of ["","/partial-fractions/5-2-repeated-linear-factors","/partial-fractions/exercise-5-2/q1","/partial-fractions/exercise-5-2/q1/theory","/partial-fractions/exercise-5-2/q1/p1"]){
  assert.deepEqual(resolveSearchHref(e("/academy/11th/math"+suffix),scope),{href:"/dashboard/tools/academy/punjab/11th/math"+suffix,native:true});
 }
 assert.deepEqual(resolveSearchHref(e("/academy/10th/math/complex-numbers/exercise-1-1/q1"),scope),{href:"/academy/10th/math/complex-numbers/exercise-1-1/q1",native:false});
});
test("native subject routes preserve each selected grade and board",()=>{
 for(const grade of ["9th","10th","11th","12th"] as const){
  const scope={grade,board:"fbise"} as const;
  assert.deepEqual(resolveSearchHref(e("/academy/"+grade+"/physics","subject"),scope),{href:`/dashboard/tools/academy/fbise/${grade}/physics`,native:true});
 }
});
test("native mock papers only use matching published class and Punjab selection",()=>{
 const entry=e("/academy/exam-prep/mock-papers/punjab-2027-class-11-math-mock-01","paper");
 const result=resolveSearchHref(entry,{grade:"11th",board:"punjab"});
 assert.equal(result.native,true);assert.equal(new URL(result.href,"https://internal.invalid").searchParams.get("paper"),"punjab-2027-class-11-math-mock-01");
 assert.equal(resolveSearchHref(entry,{grade:"10th",board:"punjab"}).native,false);
 assert.equal(resolveSearchHref(entry,{grade:"11th",board:"fbise"}).native,false);
});
test("existing tools map to native routes without changing AI/ML or pricing",()=>{
 const scope={grade:"11th",board:"punjab"} as const;
 assert.deepEqual(resolveSearchHref(e("/focus-rooms","page"),scope),{href:"/dashboard/tools/focus-rooms?grade=11th&board=punjab",native:true});
 assert.deepEqual(resolveSearchHref(e("/pricing","page"),scope),{href:"/pricing",native:false});
 assert.equal(resolveSearchHref(e("/ai-ml/python/foundations/getting-started/1-1-what-is-python"),scope).native,false);
});
