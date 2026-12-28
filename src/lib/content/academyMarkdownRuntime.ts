/** True when content needs client LessonMarkdown (simulations, tabs, media directives). */
export function academyMarkdownNeedsClientRuntime(markdown: string): boolean {
  return /:::sim\{|:::tabs\{|:::media\{/i.test(markdown || "");
}