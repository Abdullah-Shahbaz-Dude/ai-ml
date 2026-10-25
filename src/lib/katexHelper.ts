import katex from 'katex';

/**
 * Normalizes mathematical strings (both ASCII math, Unicode notations, and LaTeX)
 * into standard LaTeX that KaTeX can render beautifully.
 */
export function normalizeToLatex(raw: string): string {
  if (!raw) return '';
  let str = raw.trim();

  // Strip prefixes and wrappers in a loop until clean
  let prev = '';
  while (prev !== str) {
    prev = str;
    str = str.replace(/^(?:[-*•]\s*)?(?:\*\*|__)?(?:Formula|Equation):?(?:\*\*|__)?\s*/i, '').trim();
    if (str.startsWith('$$') && str.endsWith('$$') && str.length >= 4) {
      str = str.slice(2, -2).trim();
    }
    if (str.startsWith('$') && str.endsWith('$') && str.length >= 2) {
      str = str.slice(1, -1).trim();
    }
    if (str.startsWith('`') && str.endsWith('`') && str.length >= 2) {
      str = str.slice(1, -1).trim();
    }
  }

  // Replace double backslashes if escaped: \\frac -> \frac
  str = str.replace(/\\\\([a-zA-Z]+)/g, '\\$1');

  // 1. Unicode superscripts to LaTeX ^{...}
  str = str
    .replace(/⁻¹/g, '^{-1}')
    .replace(/⁻²/g, '^{-2}')
    .replace(/⁻³/g, '^{-3}')
    .replace(/⁰/g, '^{0}')
    .replace(/¹/g, '^{1}')
    .replace(/²/g, '^{2}')
    .replace(/³/g, '^{3}')
    .replace(/⁴/g, '^{4}')
    .replace(/⁵/g, '^{5}')
    .replace(/⁶/g, '^{6}')
    .replace(/⁷/g, '^{7}')
    .replace(/⁸/g, '^{8}')
    .replace(/⁹/g, '^{9}')
    .replace(/⁺/g, '^{+}')
    .replace(/⁻/g, '^{-}');

  // 2. Unicode subscripts to LaTeX _{...}
  str = str
    .replace(/₀/g, '_{0}')
    .replace(/₁/g, '_{1}')
    .replace(/₂/g, '_{2}')
    .replace(/₃/g, '_{3}')
    .replace(/₄/g, '_{4}')
    .replace(/₅/g, '_{5}')
    .replace(/₆/g, '_{6}')
    .replace(/₇/g, '_{7}')
    .replace(/₈/g, '_{8}')
    .replace(/₉/g, '_{9}')
    .replace(/ᵢ/g, '_{i}')
    .replace(/ⱼ/g, '_{j}')
    .replace(/ᵣ/g, '_{r}')
    .replace(/ₙ/g, '_{n}');

  // 3. Greek letters (Unicode to LaTeX)
  str = str
    .replace(/α/g, '\\alpha ')
    .replace(/β/g, '\\beta ')
    .replace(/γ/g, '\\gamma ')
    .replace(/θ/g, '\\theta ')
    .replace(/λ/g, '\\lambda ')
    .replace(/π/g, '\\pi ')
    .replace(/μ/g, '\\mu ')
    .replace(/σ/g, '\\sigma ')
    .replace(/ω/g, '\\omega ')
    .replace(/Δ/g, '\\Delta ')
    .replace(/Ω/g, '\\Omega ')
    .replace(/ε/g, '\\varepsilon ')
    .replace(/ρ/g, '\\rho ')
    .replace(/η/g, '\\eta ')
    .replace(/τ/g, '\\tau ')
    .replace(/φ/g, '\\phi ');

  // 4. Common mathematical and set symbols
  str = str
    .replace(/·/g, ' \\cdot ')
    .replace(/•/g, ' \\cdot ')
    .replace(/×/g, ' \\times ')
    .replace(/±/g, ' \\pm ')
    .replace(/≈/g, ' \\approx ')
    .replace(/≠/g, ' \\ne ')
    .replace(/≤/g, ' \\le ')
    .replace(/≥/g, ' \\ge ')
    .replace(/∈/g, ' \\in ')
    .replace(/∉/g, ' \\notin ')
    .replace(/⊂/g, ' \\subset ')
    .replace(/∪/g, ' \\cup ')
    .replace(/∩/g, ' \\cap ')
    .replace(/∅/g, ' \\emptyset ')
    .replace(/∞/g, ' \\infty ')
    .replace(/-->/g, ' \\longrightarrow ')
    .replace(/->/g, ' \\to ')
    .replace(/<=>/g, ' \\iff ')
    .replace(/=>/g, ' \\implies ')
    .replace(/°C/g, '^\\circ\\text{C}')
    .replace(/°/g, '^\\circ ')
    .replace(/z̄|z[\u0304\u0305]/g, '\\bar{z}')
    .replace(/x̄|x[\u0304\u0305]/g, '\\bar{x}')
    .replace(/ȳ|y[\u0304\u0305]/g, '\\bar{y}');

  // 5. Square root symbols: √[...] or √(..) or √x or √2
  str = str
    .replace(/√\[([^\]]+)\]/g, '\\sqrt{$1}')
    .replace(/√\(([^)]+)\)/g, '\\sqrt{$1}')
    .replace(/√([a-zA-Z0-9]+)/g, '\\sqrt{$1}')
    .replace(/√/g, '\\sqrt{}');

  // 6. Matrix notation like [1 2 3; 2 1 0; -1 4 -2] or [a b; c d]
  str = str.replace(/\[\s*([a-zA-Z0-9_\-\+\s]+?)\s*;\s*([a-zA-Z0-9_\-\+\s]+?)(?:\s*;\s*([a-zA-Z0-9_\-\+\s]+?))?\s*\]/g, (_match, r1, r2, r3) => {
    const fmt = (row: string) => row.trim().split(/\s+/).join(' & ');
    if (r3) {
      return `\\begin{bmatrix} ${fmt(r1)} \\\\ ${fmt(r2)} \\\\ ${fmt(r3)} \\end{bmatrix}`;
    }
    return `\\begin{bmatrix} ${fmt(r1)} \\\\ ${fmt(r2)} \\end{bmatrix}`;
  });
  str = str.replace(/\|\s*([a-zA-Z0-9_\-\+\s]+?)\s*;\s*([a-zA-Z0-9_\-\+\s]+?)(?:\s*;\s*([a-zA-Z0-9_\-\+\s]+?))?\s*\|/g, (_match, r1, r2, r3) => {
    const fmt = (row: string) => row.trim().split(/\s+/).join(' & ');
    if (r3) {
      return `\\begin{vmatrix} ${fmt(r1)} \\\\ ${fmt(r2)} \\\\ ${fmt(r3)} \\end{vmatrix}`;
    }
    return `\\begin{vmatrix} ${fmt(r1)} \\\\ ${fmt(r2)} \\end{vmatrix}`;
  });

  // 7. Common operations and functions
  str = str
    .replace(/\bAdj\(/gi, '\\operatorname{Adj}(')
    .replace(/\bdet\(/gi, '\\det(');

  // Prepend \ to math functions if not already prefixed
  str = str.replace(/(?<!\\)\b(sin|cos|tan|sec|csc|cot|log|ln|lim|exp|arctan|arcsin|arccos)\b/g, '\\$1 ');

  // 8. Fractions like 1/2, 1/3, 1/4, 3/4, (1 / |A|), |Ax| / |A|
  str = str
    .replace(/\b1\/2\b/g, '\\frac{1}{2}')
    .replace(/\b1\/3\b/g, '\\frac{1}{3}')
    .replace(/\b1\/4\b/g, '\\frac{1}{4}')
    .replace(/\b3\/4\b/g, '\\frac{3}{4}')
    .replace(/\(1\s*\/\s*\|A\|\)/g, '\\frac{1}{|A|}')
    .replace(/\|Ax\|\s*\/\s*\|A\|/g, '\\frac{|A_x|}{|A|}')
    .replace(/\|Ay\|\s*\/\s*\|A\|/g, '\\frac{|A_y|}{|A|}')
    .replace(/\bp\/q\b/g, '\\frac{p}{q}');

  // 9. Subscripts and superscripts like v_i, v_f, A_x, A_y, A^t, A⁻¹
  str = str.replace(/\b([a-zA-Z])_([a-zA-Z0-9]+)\b(?![}])/g, '$1_{$2}');
  str = str.replace(/\b([a-zA-Z])\^[tT]\b/g, '$1^T');

  // 10. Parenthetical notes within formulas: "(since ...)" or "(where ...)"
  str = str.replace(/\((since\s+[^)]+)\)/gi, '\\quad\\text{($1)}');
  str = str.replace(/\((where\s+[^)]+)\)/gi, '\\quad\\text{($1)}');

  // 11. Word connectors in math mode: " and " or " or "
  str = str.replace(/\s+and\s+/gi, '\\quad\\text{and}\\quad ');
  str = str.replace(/\s+or\s+/gi, '\\quad\\text{or}\\quad ');

  // 12. Fix cases where \text{governing equation for } Title has raw text after it
  str = str.replace(/\\text\{governing equation for \}\s*([a-zA-Z0-9\s—–\-_&]+)/g, (_, match) => {
    return `\\text{governing equation for ${match.trim()}}`;
  });

  return str;
}

/**
 * Safely renders a LaTeX or mathematical string to HTML using KaTeX.
 * Automatically normalizes ASCII/Unicode math to LaTeX syntax.
 */
export function renderLatexToHtml(latex: string, displayMode: boolean = false): string {
  if (!latex || !latex.trim()) return '';
  const normalized = normalizeToLatex(latex);

  try {
    return katex.renderToString(normalized, {
      displayMode,
      throwOnError: false,
      strict: false,
    });
  } catch (err) {
    console.error('KaTeX rendering error:', err);
    // Graceful fallback with formatted text
    return `<span class="inline-math font-mono text-xs px-1.5 py-0.5 rounded bg-stone-100 text-stone-800">${escapeHtml(latex)}</span>`;
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Parses markdown-like text containing inline math ($...$), block math ($$...$$),
 * explicit Formula lines, and backticked math formulas into rich HTML with KaTeX rendered equations.
 */
export function parseMathMarkdown(content: string): string {
  if (!content) return '';

  // 1. Dedicated Formula/Equation lines: e.g. **Formula:** `...` or - **Formula:** ...
  let processed = content.replace(
    /(?:^|\n)([-*•]?\s*(?:\*\*|__)?(?:Formula|Equation):?(?:\*\*|__)?\s*)(`[^`\n]+`|\$\$[\s\S]+?\$\$|\$[^\$\n]+\$|[^\n]+)(?=\n|$)/gi,
    (_fullMatch, _prefix, expr) => {
      const trimmed = expr.trim();
      const html = renderLatexToHtml(trimmed, true);
      return `\n<div class="my-3 py-2.5 px-4 bg-stone-50/90 rounded-xl overflow-x-auto border border-stone-200/90 shadow-xs text-center"><span class="text-[10px] font-bold uppercase tracking-wider text-stone-500 block mb-1">Mathematical Formula:</span>${html}</div>\n`;
    }
  );

  // 2. Replace block math: $$...$$
  processed = processed.replace(/\$\$([\s\S]+?)\$\$/g, (_, math) => {
    return `<div class="my-3 py-2 px-3 bg-stone-50/80 rounded-xl overflow-x-auto text-center border border-stone-200/80 shadow-xs">${renderLatexToHtml(math.trim(), true)}</div>`;
  });

  // 3. Replace inline math: $...$
  processed = processed.replace(/\$([^\$\n]+?)\$/g, (_, math) => {
    return `<span class="inline-math px-1.5 py-0.5 rounded bg-teal-50/80 text-[#0F172A] border border-teal-200/60 font-medium">${renderLatexToHtml(math.trim(), false)}</span>`;
  });

  // 4. Replace backticked formulas that contain LaTeX math syntax: `\frac...` or `f(x) = ...` or `R = ...`
  processed = processed.replace(/`([^`\n]+?)`/g, (fullMatch, code) => {
    const trimmed = code.trim();
    // Check if it looks like a math formula
    const isMath = /\\(?:frac|sqrt|int|sum|Delta|alpha|beta|pi|text|times|cdot|to|pm|ne|le|ge)|[=^_\±\×\·\≠\≤\≥\√]|v_i|v_f|det\(|m_1|q\s*≠/.test(trimmed);
    if (isMath) {
      return `<span class="inline-math px-1.5 py-0.5 rounded bg-teal-50/80 text-[#0F172A] border border-teal-200/60 font-medium">${renderLatexToHtml(trimmed, false)}</span>`;
    }
    return fullMatch;
  });

  // 5. Detect and convert inline math expressions in prose
  // Protect already generated HTML tags so we don't disturb them
  const htmlBlocks: string[] = [];
  processed = processed.replace(/<[^>]+>/g, (tag) => {
    htmlBlocks.push(tag);
    return `___HTML_BLOCK_${htmlBlocks.length - 1}___`;
  });

  // Common inline math patterns:
  // a) Variables with equations: e.g. z = a + bi, z̄ = a - bi, |z| = √(a² + b²), |A| ≠ 0, A^t = A, A⁻¹ = ...
  processed = processed.replace(
    /\b([a-zA-Z]|z̄|x̄|ȳ|\|[a-zA-Z0-9_]+\|)\s*([=≠≤≥≈])\s*([a-zA-Z0-9√\\_+\-^/·×\(\)\{\}\s]+?)(?=[,\.;\)\!\?]|(?:\s+(?:and|where|or|in|for|if|with)\b)|\n|$)/g,
    (match, left, op, right) => {
      // Avoid matching normal sentences
      if (right.includes('the') || right.includes('is') || right.includes('to') || right.includes('of')) {
        return match;
      }
      return `<span class="inline-math px-1.5 py-0.5 rounded bg-teal-50/80 text-[#0F172A] border border-teal-200/60 font-medium">${renderLatexToHtml(`${left} ${op} ${right}`, false)}</span>`;
    }
  );

  // b) Standalone square root expressions: e.g. √2, √3, √(a² + b²)
  processed = processed.replace(
    /(?:^|\s)(√\d+|√[a-zA-Z]|√\([^)]+\)|√\[[^\]]+\])(?=[,\.;\)\!\?\s]|$)/g,
    (match, root) => {
      const rendered = `<span class="inline-math px-1.5 py-0.5 rounded bg-teal-50/80 text-[#0F172A] border border-teal-200/60 font-medium">${renderLatexToHtml(root, false)}</span>`;
      return match.startsWith(' ') ? ` ${rendered}` : rendered;
    }
  );

  // c) Markdown bold: **text** -> <strong>text</strong>
  processed = processed.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

  // Restore HTML tags
  processed = processed.replace(/___HTML_BLOCK_(\d+)___/g, (_, idx) => htmlBlocks[parseInt(idx, 10)]);

  return processed;
}

