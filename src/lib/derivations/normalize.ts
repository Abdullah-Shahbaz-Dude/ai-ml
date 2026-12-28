export function normalizeAnswer(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/\\left|\\right|\\,|\\;|\\!|\\quad|\\qquad/g, "")
    .replace(/\$/g, "")
    .replace(/\\mathrm\{([^}]+)\}/g, "$1")
    .replace(/\\text\{([^}]+)\}/g, "$1")
    .replace(/\\dfrac/g, "\\frac")
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, "($1)/($2)")
    .replace(/[{}\\\s_^]/g, "")
    .replace(/[^a-z0-9+\-./=()]/g, "");
}

export function answersMatch(student: string, expected: string, accept: string[]): boolean {
  const got = normalizeAnswer(student);
  if (!got) return false;
  const targets = [expected, ...accept].map(normalizeAnswer).filter(Boolean);
  if (targets.some((target) => got === target || got.includes(target) || target.includes(got))) {
    return true;
  }
  const tokens = accept.map((token) => normalizeAnswer(token)).filter((token) => token.length >= 2);
  if (tokens.length === 0) return false;
  const hits = tokens.filter((token) => got.includes(token)).length;
  return hits >= Math.min(2, tokens.length);
}

export function hasVectorNotation(text: string): boolean {
  return /\\vec|\\hat|⃗|vector|\bF_c\b|\bE\b|\bB\b|v_0|Δv|delta v/i.test(text);
}

export function hasSiUnit(text: string): boolean {
  return /\b(m|s|n|t|j|f|pa|hz|ev|kg|c)\b|mathrm\{|newton|tesla|joule|farad|pascal|metre|meter|second/i.test(
    text,
  );
}

export function hasAssumptionLanguage(text: string): boolean {
  return /assum|neglect|constant|uniform|free|rest|small|incompress|non-viscous|steady|a\\neq|a≠|r\\neq|induction/i.test(
    text,
  );
}
