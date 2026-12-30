// Shared lesson directive and display-math syntax; renderer-independent.
type SimAttrs = {
  simType?: string;
  part?: string;
  mode?: string;
  preset?: string;
  expression?: string;
  expr?: string;
  labels?: string;
  points?: string;
  xmin?: number;
  xmax?: number;
  ymin?: number;
  ymax?: number;
  xsym?: number;
  color?: string;
  title?: string;
  vi?: number;
  a?: number;
  b?: number;
  t?: number;
  vf?: number;
  s?: number;
};

type ParsedBlock =
  | { type: "markdown"; content: string }
  | {
      type: "tabs";
      defaultValue?: string;
      tabs: Array<{ value?: string; label?: string; content: string }>;
    }
  | {
      type: "details";
      title: string;
      kind?: "solution" | "proof" | "tip" | "note" | "warning" | "important" | "caution" | "intuition" | "default";
      collapsible?: boolean;
      defaultOpen?: boolean;
      content: string;
    }
  | {
      type: "media";
      src: string;
      alt?: string;
      side?: "left" | "right";
      content: string;
    }
  | {
      type: "sim";
      attrs: SimAttrs;
    };

function parseAttrNumber(attrs: string, name: string): number | undefined {
  const match = attrs.match(
    new RegExp(`${name}\\s*=\\s*"([^"]+)"|${name}\\s*=\\s*'([^']+)'`),
  );
  const raw = match?.[1] ?? match?.[2];
  if (raw == null || raw === "") return undefined;
  const n = Number(raw);
  return Number.isFinite(n) ? n : undefined;
}

function parseAttrString(attrs: string, name: string): string | undefined {
  const match = attrs.match(
    new RegExp(`${name}\\s*=\\s*"([^"]+)"|${name}\\s*=\\s*'([^']+)'`),
  );
  return match?.[1] ?? match?.[2];
}

function parseSimAttrs(attrs: string): SimAttrs {
  const typeMatch = attrs.match(/type\s*=\s*"([^"]+)"|type\s*=\s*'([^']+)'/);
  const part = parseAttrString(attrs, "part")?.toLowerCase();
  const mode = parseAttrString(attrs, "mode")?.toLowerCase();
  const preset = parseAttrString(attrs, "preset");

  return {
    simType: typeMatch?.[1] ?? typeMatch?.[2],
    part,
    mode,
    preset,
    expression: parseAttrString(attrs, "expression")?.replace(/\\\*/g, "*"),
    expr: parseAttrString(attrs, "expr")?.replace(/\\\*/g, "*"),
    labels: parseAttrString(attrs, "labels")?.replace(/\\\*/g, "*"),
    points: parseAttrString(attrs, "points"),
    xmin: parseAttrNumber(attrs, "xmin"),
    xmax: parseAttrNumber(attrs, "xmax"),
    ymin: parseAttrNumber(attrs, "ymin"),
    ymax: parseAttrNumber(attrs, "ymax"),
    xsym: parseAttrNumber(attrs, "xsym"),
    color: parseAttrString(attrs, "color"),
    title: parseAttrString(attrs, "title"),
    vi: parseAttrNumber(attrs, "vi"),
    a: parseAttrNumber(attrs, "a"),
    b: parseAttrNumber(attrs, "b"),
    t: parseAttrNumber(attrs, "t"),
    vf: parseAttrNumber(attrs, "vf"),
    s: parseAttrNumber(attrs, "s"),
  };
}

export function parseTabsBlocks(markdown: string): ParsedBlock[] {
  const lines = markdown.split("\n");
  const blocks: ParsedBlock[] = [];

  let i = 0;
  let buffer: string[] = [];

  const flushBuffer = () => {
    const content = buffer.join("\n").trimEnd();
    if (content.length) blocks.push({ type: "markdown", content });
    buffer = [];
  };

  while (i < lines.length) {
    const line = lines[i].replace(/\r$/, "");
    const simStart = line.match(/^\s*:::sim\{([^}]*)\}\s*$/);
    if (simStart) {
      flushBuffer();
      blocks.push({ type: "sim", attrs: parseSimAttrs(simStart[1] ?? "") });
      i += 1;
      if (
        i < lines.length &&
        lines[i].replace(/\r$/, "").match(/^\s*:::\s*$/)
      ) {
        i += 1;
      }
      continue;
    }

    const mediaStart = line.match(/^\s*:::media\{([^}]*)\}\s*$/i);
    if (mediaStart) {
      flushBuffer();
      const rawAttrs = mediaStart[1] ?? "";
      const src = parseAttrString(rawAttrs, "src") ?? "";
      const alt = parseAttrString(rawAttrs, "alt");
      const sideRaw = parseAttrString(rawAttrs, "side")?.toLowerCase();
      const side: "left" | "right" = sideRaw === "left" ? "left" : "right";
      i += 1;
      const bodyLines: string[] = [];
      let depth = 1;
      while (i < lines.length) {
        const curLine = lines[i].replace(/\r$/, "");
        if (
          curLine.match(/^\s*:::\s*\{\s*[^{}]*\.callout-/) ||
          curLine.match(/^\s*:::(?:callout-)?(?:note|tip|warning|caution|important|solution|proof|details|collapse|accordion|sim|tabs|tab|media)\b/)
        ) {
          depth += 1;
        } else if (curLine.match(/^\s*:::\s*$/)) {
          depth -= 1;
          if (depth === 0) {
            i += 1;
            break;
          }
        }
        bodyLines.push(curLine);
        i += 1;
      }
      blocks.push({
        type: "media",
        src,
        alt,
        side,
        content: bodyLines.join("\n").trim(),
      });
      continue;
    }

    // Match Quarto callouts: ::: {.callout-note} or ::: {.callout-tip collapse="true"}
    const quartoCalloutStart = line.match(
      /^\s*:::\s*\{\s*([^{}]*\.callout-[^{}]*)\s*\}\s*$/i,
    );
    // Match named tags: :::callout-note, :::note, :::tip, :::warning, :::important, :::caution, :::solution, :::proof, :::intuition, :::details, :::collapse, :::accordion
    const directTagStart = line.match(
      /^\s*:::(?:callout-)?(note|tip|warning|caution|important|solution|proof|intuition|details|collapse|accordion)\b(?:\{([^}]*)\})?\s*$/i,
    );

    if (quartoCalloutStart || directTagStart) {
      flushBuffer();
      let kind: "solution" | "proof" | "tip" | "note" | "warning" | "important" | "caution" | "intuition" | "default" = "default";
      let collapsible = false;
      let defaultOpen = true;
      let title = "";
      const rawAttrs = quartoCalloutStart ? quartoCalloutStart[1] : (directTagStart?.[2] ?? "");

      if (quartoCalloutStart) {
        const qKindMatch = rawAttrs.match(/\.callout-([a-zA-Z0-9_-]+)/i);
        const qKind = qKindMatch?.[1]?.toLowerCase();
        if (qKind === "tip") kind = "tip";
        else if (qKind === "note") kind = "note";
        else if (qKind === "warning") kind = "warning";
        else if (qKind === "caution") kind = "caution";
        else if (qKind === "important") kind = "important";
        else if (qKind === "solution") kind = "solution";
        else if (qKind === "proof") kind = "proof";
        else if (qKind === "intuition") kind = "intuition";

        const collapseMatch = rawAttrs.match(/\bcollapse\s*=\s*["']?([^"'\s]+)["']?/i);
        if (collapseMatch) {
          collapsible = true;
          defaultOpen = collapseMatch[1].toLowerCase() === "false";
        } else {
          collapsible = false;
          defaultOpen = true;
        }

        title = parseAttrString(rawAttrs, "title") ?? parseAttrString(rawAttrs, "label") ?? "";
      } else if (directTagStart) {
        const tag = directTagStart[1].toLowerCase();
        if (tag === "solution") kind = "solution";
        else if (tag === "proof") kind = "proof";
        else if (tag === "tip") kind = "tip";
        else if (tag === "note") kind = "note";
        else if (tag === "warning") kind = "warning";
        else if (tag === "caution") kind = "caution";
        else if (tag === "important") kind = "important";
        else if (tag === "intuition") kind = "intuition";

        const kindAttr = parseAttrString(rawAttrs, "type") || parseAttrString(rawAttrs, "kind");
        if (kindAttr) kind = kindAttr as any;

        title = parseAttrString(rawAttrs, "title") ?? parseAttrString(rawAttrs, "label") ?? "";

        const openAttr = parseAttrString(rawAttrs, "open");
        const collapseMatch = rawAttrs.match(/\bcollapse\s*=\s*["']?([^"'\s]+)["']?/i);

        if (tag === "details" || tag === "collapse" || tag === "accordion") {
          collapsible = true;
          defaultOpen = openAttr === "true" || openAttr === "1" || (collapseMatch ? collapseMatch[1].toLowerCase() === "false" : false);
        } else if (tag === "solution" || tag === "proof") {
          collapsible = true;
          defaultOpen = openAttr === "true" || openAttr === "1";
        } else if (collapseMatch) {
          collapsible = true;
          defaultOpen = collapseMatch[1].toLowerCase() === "false";
        } else {
          collapsible = false;
          defaultOpen = true;
        }
      }

      i += 1;
      const detailLines: string[] = [];
      let depth = 1;
      while (i < lines.length) {
        const curLine = lines[i].replace(/\r$/, "");
        if (
          curLine.match(/^\s*:::\s*\{\s*[^{}]*\.callout-/) ||
          curLine.match(/^\s*:::(?:callout-)?(?:note|tip|warning|caution|important|solution|proof|details|collapse|accordion|sim|tabs|tab)\b/)
        ) {
          depth += 1;
        } else if (curLine.match(/^\s*:::\s*$/)) {
          depth -= 1;
          if (depth === 0) {
            i += 1;
            break;
          }
        }
        detailLines.push(curLine);
        i += 1;
      }

      // Check first non-empty line inside detailLines for markdown heading (### Title)
      let firstNonEmptyIdx = 0;
      while (firstNonEmptyIdx < detailLines.length && detailLines[firstNonEmptyIdx].trim() === "") {
        firstNonEmptyIdx++;
      }

      if (firstNonEmptyIdx < detailLines.length) {
        const headingMatch = detailLines[firstNonEmptyIdx].match(/^#{1,4}\s+(.+)$/);
        if (headingMatch) {
          if (!title) {
            title = headingMatch[1].trim();
          }
          detailLines.splice(0, firstNonEmptyIdx + 1);
        }
      }

      if (title) {
        // Strip out noisy "(Click to expand)", "[Click to view]", etc.
        title = title.replace(/\s*[\(\[]\s*click to (?:expand|view|reveal|read)\s*[\)\]]/gi, "").trim();
      } else {
        title =
          kind === "tip"
            ? "Tip"
            : kind === "note"
              ? "Note"
              : kind === "warning"
                ? "Warning"
                : kind === "caution"
                  ? "Caution"
                  : kind === "important"
                    ? "Important"
                    : kind === "solution"
                      ? "Step-by-step Solution"
                      : kind === "proof"
                        ? "Mathematical Proof"
                        : "Details";
      }

      blocks.push({
        type: "details",
        title,
        kind,
        collapsible,
        defaultOpen,
        content: detailLines.join("\n").trim(),
      });
      continue;
    }

    const tabsStart = line.match(/^\s*:::tabs\{([^}]*)\}\s*$/);
    if (!tabsStart) {
      buffer.push(line);
      i += 1;
      continue;
    }

    flushBuffer();

    const attrs = tabsStart[1] ?? "";
    const defaultMatch = attrs.match(
      /default\s*=\s*"([^"]+)"|default\s*=\s*'([^']+)'/,
    );
    const defaultValue = defaultMatch?.[1] ?? defaultMatch?.[2];

    i += 1;
    const tabs: Array<{ value?: string; label?: string; content: string }> = [];

    while (
      i < lines.length &&
      !lines[i].replace(/\r$/, "").match(/^\s*:::\s*$/)
    ) {
      const current = lines[i].replace(/\r$/, "");
      const tabStart = current.match(/^\s*:::tab\{([^}]*)\}\s*$/);
      if (!tabStart) {
        i += 1;
        continue;
      }

      const tabAttrs = tabStart[1] ?? "";
      const valueMatch = tabAttrs.match(
        /value\s*=\s*"([^"]+)"|value\s*=\s*'([^']+)'/,
      );
      const labelMatch = tabAttrs.match(
        /label\s*=\s*"([^"]+)"|label\s*=\s*'([^']+)'/,
      );
      const value = valueMatch?.[1] ?? valueMatch?.[2];
      const label = labelMatch?.[1] ?? labelMatch?.[2];

      i += 1;
      const tabLines: string[] = [];
      while (
        i < lines.length &&
        !lines[i].replace(/\r$/, "").match(/^\s*:::\s*$/)
      ) {
        tabLines.push(lines[i].replace(/\r$/, ""));
        i += 1;
      }

      if (
        i < lines.length &&
        lines[i].replace(/\r$/, "").match(/^\s*:::\s*$/)
      ) {
        i += 1;
      }

      tabs.push({ value, label, content: tabLines.join("\n").trim() });
    }

    if (i < lines.length && lines[i].replace(/\r$/, "").match(/^\s*:::\s*$/)) {
      i += 1;
    }

    blocks.push({ type: "tabs", defaultValue, tabs });
  }

  flushBuffer();
  return blocks;
}

export function normalizeDisplayMath(md: string): string {
  const lines = md.split("\n");
  const out: string[] = [];
  let inCodeFence = false;
  let inDisplayMath = false;

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i].replace(/\r$/, "");
    if (/^\s*```/.test(raw)) {
      inCodeFence = !inCodeFence;
      out.push(raw);
      continue;
    }
    if (inCodeFence) {
      out.push(raw);
      continue;
    }

    // Multi-line $$ delimiter line
    const fenceOnly = raw.match(/^([ \t]*)\$\$\s*$/);
    if (fenceOnly) {
      const indent = fenceOnly[1];
      if (!inDisplayMath) {
        if (out.length > 0 && out[out.length - 1].trim() !== "") {
          out.push("");
        }
        out.push(`${indent}$$`);
        inDisplayMath = true;
      } else {
        out.push(`${indent}$$`);
        inDisplayMath = false;
        if (i + 1 < lines.length && lines[i + 1].trim() !== "") {
          out.push("");
        }
      }
      continue;
    }

    if (inDisplayMath) {
      out.push(raw);
      continue;
    }

    // Single-line display math: $$ expr $$
    const singleLine = raw.match(/^([ \t]*)\$\$((?:(?!\$\$).)+)\$\$\s*$/);
    if (singleLine) {
      const indent = singleLine[1];
      const expr = singleLine[2].trim();
      if (out.length > 0 && out[out.length - 1].trim() !== "") {
        out.push("");
      }
      out.push(`${indent}$$`);
      out.push(`${indent}${expr}`);
      out.push(`${indent}$$`);
      if (i + 1 < lines.length && lines[i + 1].trim() !== "") {
        out.push("");
      }
      continue;
    }

    out.push(raw);
  }

  return out.join("\n");
}
