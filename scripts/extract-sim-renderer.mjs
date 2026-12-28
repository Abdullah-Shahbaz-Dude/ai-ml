import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const root = process.cwd();
const srcFromGit = path.join(root, ".cache-lesson-markdown-for-sim-extract.tsx");
try {
  execSync(
    `git show HEAD:src/app/ai-ml/components/LessonMarkdown.tsx > "${srcFromGit}"`,
    { cwd: root, stdio: "ignore" },
  );
} catch {
  console.error(
    "Run from repo root with git HEAD containing full LessonMarkdown.tsx",
  );
  process.exit(1);
}

const lines = fs.readFileSync(srcFromGit, "utf8").split("\n");
const simImports = lines.slice(9, 53).join("\n");

let bodyLines = lines.slice(655, 1154);
if (bodyLines[0]?.includes("renderSimElement")) {
  bodyLines = bodyLines.slice(1);
}
bodyLines = bodyLines.map((line) => {
  if (line.startsWith("            ")) return `    ${line.slice(12)}`;
  if (line.startsWith("          ")) return `  ${line.slice(10)}`;
  return line;
});

const fixed = `"use client";

${simImports}

import type { LessonSimAttrs } from "./lessonSimTypes";

type Props = {
  attrs: LessonSimAttrs;
  idx: number;
};

export default function LessonMarkdownSimRenderer({ attrs, idx }: Props) {
  const block = { attrs };
  const renderSimElement = () => {
${bodyLines.join("\n")}
  };
  return renderSimElement();
}
`;

const outPath = path.join(
  root,
  "src/app/ai-ml/components/LessonMarkdownSimRenderer.tsx",
);
fs.writeFileSync(outPath, fixed, "utf8");
fs.unlinkSync(srcFromGit);
console.log("Wrote", outPath);