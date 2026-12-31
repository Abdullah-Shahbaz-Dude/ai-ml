import assert from "node:assert/strict";
import test from "node:test";
import {addRecentSearch,parseRecentSearches,splitHighlightedText} from "./SiteSearch";

test("safe highlighting preserves original text and matches complete or prefix words",()=>{
  const text="Focus room: <script>alert(1)</script>, focusing on class 11.";
  const parts=splitHighlightedText(text,"focu");
  assert.equal(parts.map(part=>part.text).join(""),text);
  assert.deepEqual(parts.filter(part=>part.matched).map(part=>part.text),["Focus","focusing"]);
  assert.equal(splitHighlightedText("No match","mat").some(part=>part.matched),true);
  assert.equal(splitHighlightedText("regression","gress").some(part=>part.matched),false);
});

test("academic words, aliases and numerals highlight without matching Q10 as Q1",()=>{
  const text="Class 11 Mathematics Exercise 5.2 — Question 1; Question 10";
  const parts=splitHighlightedText(text,"class11 math exercise 5.2 q1");
  assert.deepEqual(parts.filter(part=>part.matched).map(part=>part.text),["Class","11","Mathematics","Exercise","5.2","Question","1","Question"]);
  assert.deepEqual(splitHighlightedText("Machine Learning","ML").filter(part=>part.matched).map(part=>part.text),["Machine","Learning"]);
  assert.deepEqual(splitHighlightedText("<img onerror=evil>","<img>").filter(part=>part.matched).map(part=>part.text),["img"]);
});

test("recent history is bounded, trimmed, case-insensitively deduplicated, and safely parsed",()=>{
  let history:string[]=[];
  for(const query of ["one","two","three","four","five","six","seven"])history=addRecentSearch(history,query);
  assert.deepEqual(history,["seven","six","five","four","three","two"]);
  history=addRecentSearch(history,"  FIVE   ");
  assert.deepEqual(history,["FIVE","seven","six","four","three","two"]);
  assert.deepEqual(addRecentSearch(history,"   "),history);
  assert.equal(addRecentSearch(history,"x".repeat(400))[0].length,120);
  assert.deepEqual(parseRecentSearches(JSON.stringify(["Focus","math","focus",null,{}])),["Focus","math"]);
  assert.deepEqual(parseRecentSearches("bad json"),[]);
  assert.deepEqual(parseRecentSearches(null),[]);
});
