// Build a small static hero catalog from original chapter-specific SVG assets.
// Run after adding artwork: node scripts/build-dashboard-chapter-heroes.mjs
// --partial validates existing files only while an artwork batch is being prepared.
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const grades = ["9th","10th","11th","12th"];
const subjects = ["physics","math","computer"];
const root = "content/academy";
const directory = "public/images/dashboard-chapters";
const partial = process.argv.includes("--partial");
const manifest = {};
const missing = [];
const expected = new Set();
function xmlText(value) {
  return value.replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/\s+/g," ").trim();
}

for (const grade of grades) {
  for (const subject of subjects) {
    const modules = readdirSync(join(root, grade, subject), {withFileTypes:true})
      .filter(item => item.isDirectory() && /^\d+-/.test(item.name) && !/^\d+-answers$/.test(item.name))
      .map(item => item.name.replace(/^\d+-/,"")).sort();
    for (const slug of modules) {
      const filename = `${grade}-${subject}-${slug}.svg`;
      const path = join(directory, filename);
      expected.add(filename);
      if (!existsSync(path)) { missing.push(filename); continue; }
      const svg = readFileSync(path,"utf8");
      const dimensions = svg.match(/<svg\b[^>]*>/)?.[0] ?? "";
      const title = svg.match(/<title(?:\s[^>]*)?>([\s\S]*?)<\/title>/)?.[1];
      const desc = svg.match(/<desc(?:\s[^>]*)?>([\s\S]*?)<\/desc>/)?.[1];
      if (!dimensions.includes('width="1200"') || !dimensions.includes('height="340"') || !dimensions.includes('viewBox="0 0 1200 340"')) throw new Error(`Expected 1200×340 intrinsic SVG: ${filename}`);
      if (!title || !desc || /<script\b|<foreignObject\b|<linearGradient\b|<radialGradient\b|(?:href|src)=["'](?:https?:|\/\/)/i.test(svg)) throw new Error(`Invalid or external SVG content: ${filename}`);
      if (statSync(path).size >= 15000) throw new Error(`Over 15 KB: ${filename}`);
      manifest[`${grade}/${subject}/${slug}`] = {src:`/images/dashboard-chapters/${filename}`,alt:xmlText(desc)};
    }
  }
}
const orphaned = readdirSync(directory).filter(name => name.endsWith(".svg") && !expected.has(name));
if (orphaned.length) throw new Error(`Unexpected chapter assets: ${orphaned.join(", ")}`);
if (!partial && missing.length) throw new Error(`${missing.length} missing chapter heroes: ${missing.join(", ")}`);
writeFileSync("src/components/dashboard/chapter-hero-manifest.json",JSON.stringify(manifest,null,2)+"\n");
console.log(`Chapter heroes: ${Object.keys(manifest).length}/${expected.size}; missing: ${missing.length}`);
