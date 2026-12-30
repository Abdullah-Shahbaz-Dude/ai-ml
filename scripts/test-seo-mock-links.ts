// Run: node --conditions=react-server --import tsx scripts/test-seo-mock-links.ts
import assert from "node:assert/strict";
import { listPublishedMockPapers, getPublished2027MockLink, getPublishedMockPaper, MOCK_PAPERS_PATH } from "../src/lib/mock-papers/catalog";

const papers = listPublishedMockPapers().filter(p => p.board === "punjab" && p.year === 2027);
if (papers.length) {
  assert.equal(getPublished2027MockLink()?.href, MOCK_PAPERS_PATH);
  for (const p of papers) {
    const link = getPublished2027MockLink(p.grade, p.subject);
    assert.ok(link && link.href.startsWith(MOCK_PAPERS_PATH + "/"));
    const actual = getPublishedMockPaper(link.href.slice(MOCK_PAPERS_PATH.length + 1));
    assert.equal(actual?.paper.grade, p.grade);
    assert.equal(actual?.paper.subject, p.subject);
    assert.equal(actual?.paper.publicationStatus, "published");
  }
  const unlisted = getPublished2027MockLink("9th", "physically-nonexistent-subject");
  assert.equal(unlisted?.href, MOCK_PAPERS_PATH);
} else {
  assert.equal(getPublished2027MockLink(), null);
}
console.log("PASS public 2027 mock links:", papers.length, "published papers only, no draft leakage.");
