"use client";

import { renderMathLabel } from "@/lib/renderMathLabel";
import { renderLatexToHtml } from "@/lib/katexHelper";

function looksLikeProse(text: string): boolean {
  if (/\$[^$]+\$/.test(text)) return true;
  return /\b(the|and|for|with|from|into|write|state|which|after|using)\b/i.test(text);
}

export function MathText({
  text,
  display = false,
  className = "",
}: {
  text: string;
  display?: boolean;
  className?: string;
}) {
  if (!display && looksLikeProse(text)) {
    const withUnits = text.includes("$")
      ? text
      : text
          .replace(/([A-Za-z])_\{?([A-Za-z0-9]+)\}?/g, "$$$1_{$2}$")
          .replace(/\^\{([^}]+)\}/g, "$^{$1}$");
    return <span className={className}>{renderMathLabel(withUnits)}</span>;
  }

  const html = renderLatexToHtml(text, display);
  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html || text }}
    />
  );
}
