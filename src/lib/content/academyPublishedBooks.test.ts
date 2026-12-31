import assert from "node:assert/strict";
import test from "node:test";
import { selectPublishedAcademyBooks } from "./academyPublishedBooks";

test("published same-class canonical subjects automatically include newly available books and exclude unavailable ones", async () => {
  const route = (grade:string, subject:string) => ({grade,subject});
  const lesson = (grade:string, subject:string, name:string) => ({grade,subject,module:"unit",lesson:name});
  const subjects = [route("11th","math"),route("11th","future-book"),route("11th","draft"),route("11th","empty"),route("11th","maths"),route("12th","biology")];
  const lessons = [lesson("11th","math","published"),lesson("11th","future-book","placeholder"),lesson("11th","future-book","published"),lesson("11th","draft","placeholder"),lesson("11th","maths","published"),lesson("12th","biology","published"),lesson("11th","not-routable","published")];
  const result = await selectPublishedAcademyBooks("11th", subjects, lessons, async l => l.lesson === "published", s => s);
  assert.deepEqual(result, [
    {slug:"future-book", label:"future-book", href:"/academy/11th/future-book#chapters-curriculum"},
    {slug:"math", label:"math", href:"/academy/11th/math#chapters-curriculum"},
  ]);
});
