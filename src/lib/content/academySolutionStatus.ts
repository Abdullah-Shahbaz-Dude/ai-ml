/** True when an authored answer exists, not a generated placeholder. */
export function hasAuthoredQuestionSolution(markdown: string | null | undefined): boolean {
  const body = markdown?.replace(/^---[\s\S]*?---\s*/m, "").trim();
  if (!body || /content coming soon|write the full solution here|solution coming soon|solution not available yet/i.test(body)) return false;
  return body.replace(/^#{1,6}\s+.*$/gm, "").trim().length > 0;
}
