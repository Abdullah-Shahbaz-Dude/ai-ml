import { renderMathLabel } from "@/lib/renderMathLabel";

/** Accept both the academy's dollar delimiters and explicit LaTeX delimiters. */
export function normalizeMockMath(value: string) {
  return value
    .replace(/\\\[([\s\S]*?)\\\]/g, (_match, expression: string) => "$$" + expression + "$$")
    .replace(/\\\(([\s\S]*?)\\\)/g, (_match, expression: string) => "$" + expression + "$");
}
export function renderMockMath(value: string) {
  return renderMathLabel(normalizeMockMath(value));
}
