import type { ReactNode } from "react";
import katex from "katex";

/**
 * Parses labels/headings containing inline LaTeX ($...$, $$...$$, or raw \command)
 * into rich React nodes with KaTeX rendered math formulas.
 */
export function renderMathLabel(label: string | ReactNode): ReactNode {
  if (typeof label !== "string") return label;
  const raw = label.trim();
  if (!raw) return raw;

  // If text contains double-escaped LaTeX (\\dfrac, \\sqrt), collapse to single backslash
  let content = raw.replace(/\\\\([a-zA-Z]+)/g, "\\$1");

  // Regex for inline math $...$ or $$...$$
  const regex = /\$\$([\s\S]+?)\$\$|\$([^$\n]+)\$/g;
  if (!regex.test(content)) {
    // If text contains unbracketed raw LaTeX command like \sqrt{...} or \log_ or \lim
    if (/\\[a-zA-Z]+/.test(content)) {
      content = `$${content}$`;
      regex.lastIndex = 0;
    } else {
      return raw;
    }
  }
  regex.lastIndex = 0;

  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      parts.push(
        <span key={`txt-${lastIndex}`}>
          {content.slice(lastIndex, match.index)}
        </span>,
      );
    }

    const expr = (match[1] ?? match[2] ?? "").trim();
    try {
      const html = katex.renderToString(expr, {
        throwOnError: false,
        displayMode: false,
        strict: "ignore",
      });
      parts.push(
        <span
          key={`math-${match.index}`}
          className="inline-block max-w-full align-middle mx-0.5 [&_.katex]:text-inherit [&_.katex]:text-[1.05em]"
          dangerouslySetInnerHTML={{ __html: html }}
        />,
      );
    } catch {
      parts.push(<span key={`err-${match.index}`}>{expr}</span>);
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < content.length) {
    parts.push(
      <span key={`txt-${lastIndex}`}>{content.slice(lastIndex)}</span>,
    );
  }

  return parts.length > 0 ? <>{parts}</> : raw;
}
