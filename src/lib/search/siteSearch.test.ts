import assert from "node:assert/strict";
import test from "node:test";
import { searchSite, type SearchEntry } from "./siteSearch";

const entries = [
  ["/academy/11th/physics/01-measurements/1-1-physical-quantities", "1.1 Physical Quantities", "lesson", "Class 11 Physics · Chapter 1 Measurements", "Physical quantities and measurement"],
  ["/academy/11th/physics/01-measurements/1-2-measurement", "1.2 Measurement", "lesson", "Class 11 Physics · Chapter 1 Measurements", "Units and measurement"],
  ["/academy/11th/physics/01-measurements/questions-short-answer/q1", "Short Answer Question 1", "question", "Class 11 Physics · Chapter 1 Measurements", "Measurement basics"],
  ["/academy/9th/physics/01-physical-quantities-and-measurement/1-1-physical-quantities", "1.1 Physical Quantities", "lesson", "Grade 9 Physics · Chapter 1 Physical Quantities and Measurement"],
  ["/academy/11th/math/05-partial-fractions/5-2-cases", "5.2 Partial Fractions", "lesson", "Class 11 Mathematics · Chapter 5 Partial Fractions"],
  ["/academy/11th/math/05-partial-fractions/exercise-5-2", "Exercise 5.2", "practice", "Class 11 Mathematics · Chapter 5 Partial Fractions"],
  ["/academy/11th/math/05-partial-fractions/exercise-5-2/q1", "Exercise 5.2 — Question 1 (Solution)", "question", "Class 11 Mathematics · Chapter 5 Partial Fractions"],
  ["/academy/11th/math/05-partial-fractions/exercise-5-2/q1/p-ii", "Exercise 5.2 — Q1 Part II", "part", "Class 11 Mathematics · Chapter 5"],
  ["/academy/11th/math/05-partial-fractions/exercise-5-2/q1/theory", "Exercise 5.2 — Q1 Theory", "theory", "Class 11 Mathematics · Chapter 5"],
  ["/academy/11th/math/05-partial-fractions/exercise-5-2/q10", "Exercise 5.2 — Question 10", "question", "Class 11 Mathematics · Chapter 5 Partial Fractions"],
  ["/academy/11th/math/05-partial-fractions/exercise-5-1/q1", "Exercise 5.1 — Question 1", "question", "Class 11 Mathematics · Chapter 5 Partial Fractions"],
  ["/ai-ml/machine-learning/supervised-learning/02-linear-models/2-1-linear-regression", "Linear Regression", "lesson", "Machine Learning · Supervised Learning"],
  ["/ai-ml/machine-learning/supervised-learning/02-linear-models/2-2-ridge", "Ridge Regression", "lesson", "Machine Learning · Supervised Learning", "Regularized linear regression"],
  ["/academy/exam-prep/mock-papers/10th-computer-science-2027", "Class 10 Computer Science Mock Paper 2027", "paper", "Punjab Board · Matric"],
  ["/academy/exam-prep/mock-papers/11th-computer-science-2027", "Class 11 Computer Science Mock Paper 2027", "paper", "Punjab Board · FSc Part 1"],
  ["/academy/10th/computer/02-algorithms/questions", "Computer Questions", "question", "Class 10 Computer Science", "Mock exam paper preparation"],
  ["/focus-rooms", "Focus Rooms", "page", "Study tools", "Personal focus timer and group study"],
  ["/blog/focus-tips", "How to use a focus room for study", "blog", "Study tips"],
  ["/academy/11th/math", "Class 11 Mathematics", "subject", "Punjab Board"],
  ["/academy/exam-prep/mock-papers", "Mock Papers", "page", "Exam preparation", "Matric computer science"],
  ["/academy/12th/math/04-differential-equations", "Chapter 4 Differential Equations", "chapter", "Class 12 Math"],
] as const satisfies readonly SearchEntry[];

test("class aliases, subject and measurement match the correct grade, lessons ahead of questions", () => {
  for (const query of ["class 11 physics measurement", "class11 Physics Measurements", "11th physics measurement", "FSc part 1 physics measurement", "FSc part1 physics measurement", "F.Sc. Part I Physics Measurement"]) {
    const {results,total} = searchSite(entries,query);
    assert.equal(total,3,query);
    assert.equal(results[0][0],entries[0][0],query);
    assert.ok(results.every(r=>r[0].includes("/11th/physics/")),query);
    assert.equal(results.at(-1)?.[2],"question",query);
  }
});

test("partial fractions section 5.2 prioritizes the lesson and excludes exercise 5.1", () => {
  const results=searchSite(entries,"partial fractions 5.2").results;
  assert.equal(results[0][0],entries[4][0]);
  assert.ok(results.every(r=>!r[0].includes("exercise-5-1")));
  assert.equal(searchSite(entries,"math chapter 5 class 11").results.every(r=>r[0].includes("/11th/math/05-")),true);
  assert.equal(searchSite(entries,"class 11 math section 5.2").results[0][0],entries[4][0]);
});

test("exact topic title beats related lessons; AI/ML abbreviations remain equivalent", () => {
  assert.equal(searchSite(entries,"linear regression").results[0][0],entries[11][0]);
  assert.equal(searchSite(entries,"ML linear regression").results[0][0],entries[11][0]);
  assert.equal(searchSite(entries,"gress").total,0); // no mid-word substring match
});

test("matric computer papers rank actual Class 9/10 papers, not FSc papers or tutorial questions", () => {
  for(const query of ["matric computer paper","matric CS papers"]){
    const result=searchSite(entries,query);
    assert.equal(result.results[0][0],entries[13][0]);
    assert.ok(!result.results.some(r=>r[0]===entries[14][0]));
  }
});

test("focus room exact root wins teaching blog", () => {
  assert.equal(searchSite(entries,"focus room").results[0][0],"/focus-rooms");
  assert.equal(searchSite(entries,"Focus Rooms").results[0][0],"/focus-rooms");
});

test("explicit exercise Q1 matches numeric selector, ignoring unrelated grades and Q10/5.1", () => {
  const result=searchSite(entries,"Class 11 Mathematics Exercise 5.2 Q1");
  assert.equal(result.total,3);
  assert.equal(result.results[0][0],entries[6][0]);
  assert.equal(searchSite(entries,"11th maths exercise 5.2 q1 part ii").results[0][0],entries[7][0]);
  assert.equal(searchSite(entries,"FSc1 math exercise 5.2 question 1 theory").results[0][0],entries[8][0]);
});

test("exact chapter topic beats an incidental match in another chapter", () => {
  const real: SearchEntry[] = [
    ["/academy/11th/physics/circular-and-rotational-motion/3-1-angular-measurements","3.1 Angular Measurements","lesson","Class 11 · Physics · Chapter 3: Circular and Rotational Motion"],
    ["/academy/11th/physics/measurements/1-1-physical-quantities-and-their-units","1.1 Physical Quantities and Their Units","lesson","Class 11 · Physics · Chapter 1: Measurements"],
    ["/academy/11th/physics/measurements/1-3-uncertainty-in-measurement","1.3 Uncertainty in Measurement","lesson","Class 11 · Physics · Chapter 1: Measurements"],
  ];
  assert.ok(searchSite(real,"class 11 physics measurement").results[0][0].includes("/measurements/1-1-"));
  assert.ok(searchSite(real,"class 11 physics uncertainty measurement").results[0][0].includes("/measurements/1-3-"));
});

test("empty, nonsense and missing meaningful terms yield no generic results", () => {
  for(const q of ["","the and of","quantum banana", "class11 physics penguin","Regression Q99"]) assert.equal(searchSite(entries,q).total,0,q);
});

test("limit, total count and stable tie ordering", () => {
  const result=searchSite(entries,"class 11 physics measurement",2);
  assert.equal(result.total,3);
  assert.equal(result.results.length,2);
  assert.equal(searchSite(entries,"class 11 physics measurement",0).results.length,0);
  assert.deepEqual(searchSite(entries,"class 11 physics measurement",2),result);
});

test("last-token prefix supports autocomplete without substring or short-token flooding", () => {
  for(const q of ["focus","focu","foc","focus roo","personal focus","group study","math"]) assert.ok(searchSite(entries,q).total>0,q);
  for(const q of ["focus","focu","foc","focus roo","personal focus","group study"]) assert.equal(searchSite(entries,q).results[0][0],"/focus-rooms",q);
  assert.equal(searchSite(entries,"linear regress").results[0][0],entries[11][0]);
  assert.equal(searchSite(entries,"regress").results[0][0],entries[11][0]);
  for(const q of ["fo","ocu","gress","lin regress"]) assert.equal(searchSite(entries,q).total,0,q);
});

test("bounded single typo corrections, only when exact and prefix matches fail", () => {
  for(const q of ["foucs","foocus","focuss","focux","personal foucs"]) assert.equal(searchSite(entries,q).results[0][0],"/focus-rooms",q);
  assert.equal(searchSite(entries,"linear regresison").results[0][0],entries[11][0]);
  assert.equal(searchSite(entries,"fous").total,0); // too short for correction
  assert.equal(searchSite(entries,"class11 math exercise 5.2 q99").total,0);
  assert.equal(searchSite(entries,"foucs rooom").total,0); // do not compound edits
});

test("class preference is soft, preserves explicit class/group and public/AI feature intent", () => {
  const gradeEntries: SearchEntry[] = ["9th","10th","11th","12th"].flatMap(grade => [
    ["/academy/"+grade+"/physics","Physics","subject","Class "+parseInt(grade),"Physics textbook"] as SearchEntry,
    ["/academy/"+grade+"/math","Mathematics","subject","Class "+parseInt(grade),"Mathematics textbook"] as SearchEntry,
    ["/academy/"+grade+"/physics/measurement/1-1-measurement","1.1 Measurement","lesson","Class "+parseInt(grade)+" Physics Chapter 1 Measurements"] as SearchEntry,
  ]);
  gradeEntries.push(["/pricing","Pricing","page","Plans"],
    ["/academy/9th/math/pricing","9.2 Pricing","lesson","Class 9 Math"],
    ["/focus-rooms","Focus Room","page","Study Tools"],
    ["/academy/12th/math/conics","12.2 Focus and Directrix","lesson","Class 12 Math"],
    ["/ai-ml/machine-learning/linear-regression","Linear Regression","lesson","Machine Learning"],
    ["/academy/9th/computer/regression","Regression","lesson","Class 9 Computer","A form of linear regression"]);
  for (const grade of ["9th","10th","11th","12th"] as const) {
    for (const query of ["physics","math","measurements"]) {
      const result = searchSite(gradeEntries,query,12,{preferredGrade:grade});
      assert.ok(result.results[0][0].startsWith("/academy/"+grade+"/"),query+grade);
      assert.ok(result.results.some(e=>e[0].startsWith("/academy/")&&!e[0].startsWith("/academy/"+grade+"/")));
      assert.equal(result.total,searchSite(gradeEntries,query).total);
    }
  }
  const preferredGrade = "9th" as const;
  assert.ok(searchSite(gradeEntries,"class 11 physics",12,{preferredGrade}).results.every(e=>e[0].startsWith("/academy/11th/physics")));
  assert.deepEqual(searchSite(gradeEntries,"class 11 physics",12,{preferredGrade}),searchSite(gradeEntries,"class 11 physics"));
  assert.deepEqual(searchSite(gradeEntries,"fsc physics",12,{preferredGrade}),searchSite(gradeEntries,"fsc physics"));
  assert.equal(searchSite(gradeEntries,"pricing",12,{preferredGrade}).results[0][0],"/pricing");
  assert.equal(searchSite(gradeEntries,"linear regression",12,{preferredGrade}).results[0][0],"/ai-ml/machine-learning/linear-regression");
  assert.deepEqual(searchSite(gradeEntries,"math",12,{}),searchSite(gradeEntries,"math"));
});


test("explicit class and exact subject rank the subject landing above a mock paper",()=>{
  const corpus:SearchEntry[]=[
    ["/academy/12th/physics","Physics","subject","Class 12","Textbook lessons and exercises","class 12 physics"],
    ["/academy/exam-prep/mock-papers/punjab-2027-class-12-physics-mock-01","Class 12 Physics Mock Paper","paper","Class 12 Physics Punjab Board"],
    ["/academy/11th/physics","Physics","subject","Class 11","Textbook lessons","class 11 physics"],
  ];
  assert.equal(searchSite(corpus,"class 12 physics",3,{preferredGrade:"11th"}).results[0]?.[0],"/academy/12th/physics");
  assert.equal(searchSite(corpus,"class 12 physics paper",3,{preferredGrade:"11th"}).results[0]?.[2],"paper");
});
