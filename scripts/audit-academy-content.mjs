#!/usr/bin/env node
// Read-only chapter coverage audit. Run from the repository root.
import fs from 'node:fs';
import path from 'node:path';
import { compile } from '@mdx-js/mdx';
import remarkMath from 'remark-math';
import katex from 'katex';

const dirs = process.argv.slice(2).filter(a => !a.startsWith('--'));
const checkMath = process.argv.includes('--math');
if (dirs.length !== 1) {
  console.error('Usage: node scripts/audit-academy-content.mjs content/academy/<grade>/<subject>/<chapter> [--math]');
  process.exit(2);
}
const root = path.resolve('content/academy');
const dir = path.resolve(dirs[0]);
if (!dir.startsWith(root + path.sep) || !fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) {
  console.error('An existing chapter directory under content/academy is required.');
  process.exit(2);
}
const problems = [];
const ref = f => path.relative(process.cwd(), f);
const report = (f, reason) => problems.push({ path: ref(f), reason });
const body = s => s.replace(/^\uFEFF?---\s*\r?\n[\s\S]*?\r?\n---\s*\r?\n/, '').trim();
const placeholder = /\b(?:content coming soon|solution coming soon|to be added|placeholder solution|not yet available)\b/i;
function contentStatus(f) {
  if (!fs.existsSync(f) || !fs.statSync(f).isFile()) return 'missing';
  const s = body(fs.readFileSync(f, 'utf8'));
  if (!s) return 'empty';
  if (placeholder.test(s)) return 'placeholder';
  return 'ok';
}
function filesUnder(d) {
  return fs.readdirSync(d, { withFileTypes: true }).flatMap(e =>
    e.isSymbolicLink() ? [] : e.isDirectory() ? filesUnder(path.join(d,e.name)) :
    (e.isFile() ? [path.join(d,e.name)] : []));
}
let questions = 0, parts = 0, exercises = 0, mdx = 0, expressions = 0, simulations = 0;
const manifests = fs.readdirSync(dir).filter(n => n.endsWith('.questions.json')).sort();
if (!manifests.length) report(dir, 'no exercise manifests found');
for (const name of manifests) {
  const f = path.join(dir,name); let list;
  try {
    const doc = JSON.parse(fs.readFileSync(f,'utf8'));
    list = doc.questions;
    if (!Array.isArray(list)) throw Error('questions must be an array');
  } catch(e) { report(f, 'invalid manifest: ' + e.message); continue; }
  exercises++;
  const exercise = name.replace(/\.questions\.json$/, '');
  const seen = new Set();
  const intro=path.join(dir,exercise+'.mdx');
  if (!fs.existsSync(intro)) report(intro,'missing exercise intro');
  for (const q of list) {
    questions++;
    if (!Number.isInteger(q.number) || q.number < 1 || seen.has(q.number)) {
      report(f, 'invalid or duplicate question number: '+q.number); continue;
    }
    seen.add(q.number);
    if (typeof q.statement !== 'string' || !q.statement.trim()) report(f,'blank question statement '+q.number);
    const qdir = path.join(dir,exercise,'q'+q.number);
    for (const file of ['solution.mdx','theory.mdx']) {
      const p = path.join(qdir,file), status = contentStatus(p);
      if (status !== 'ok') report(p,status);
    }
    const labels=new Set();
    for (const p of q.parts ?? []) {
      parts++;
      const raw=String(p.label ?? '').trim().toLowerCase(), clean=raw.replace(/[^a-z0-9]/g,'');
      if (!raw || labels.has(raw) || !clean || raw.includes('/') || raw.includes('\\')) {
        report(f,'invalid or duplicate part label in q'+q.number+': '+raw); continue;
      }
      labels.add(raw);
      if (typeof p.text !== 'string' || !p.text.trim()) report(f,'blank part text q'+q.number+' '+raw);
      const candidates=[...new Set(['p-'+raw+'.mdx','p-'+clean+'.mdx',raw+'.mdx',clean+'.mdx'])].map(n=>path.join(qdir,n));
      const firstReadable=candidates.find(p=>['ok','placeholder'].includes(contentStatus(p)));
      if (!firstReadable || contentStatus(firstReadable)!=='ok') report(firstReadable??candidates[0],firstReadable?'placeholder':'missing or empty part');
    }
  }
}

// LessonMarkdown splits these supported simulations from Markdown before rendering.
// Check their opening attributes and range, then validate the surrounding MDX/math.
function extractSimulations(source) {
  const lines = source.split(/\r?\n/), remaining=[];
  for (let i=0;i<lines.length;i++) {
    const line=lines[i];
    if (!/^\s*:::sim\{/.test(line)) { remaining.push(line); continue; }
    const m=line.match(/^\s*:::sim\{([^}]*)\}\s*$/);
    if (!m) throw Error('Malformed simulation directive at line '+(i+1));
    const attrs={};
    const src=m[1];
    const pair=/([A-Za-z][\w-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s]+))/g;
    let match, end=0;
    while((match=pair.exec(src))) {
      if(src.slice(end,match.index).trim()) throw Error('Malformed simulation attributes');
      if(Object.hasOwn(attrs,match[1])) throw Error('Duplicate simulation attribute '+match[1]);
      attrs[match[1]]=match[2]??match[3]??match[4];
      end=pair.lastIndex;
    }
    if(src.slice(end).trim() || !attrs.type) throw Error('Missing or malformed simulation type');
    if(attrs.type==='interactive-graph') {
      if(!(attrs.expr??attrs.expression)?.trim()) throw Error('Interactive graph needs an expression');
      for(const [low,high] of [['xmin','xmax'],['ymin','ymax']]) {
        if(attrs[low]!==undefined && !Number.isFinite(Number(attrs[low]))) throw Error('Invalid '+low);
        if(attrs[high]!==undefined && !Number.isFinite(Number(attrs[high]))) throw Error('Invalid '+high);
        if(attrs[low]!==undefined && attrs[high]!==undefined && Number(attrs[low])>=Number(attrs[high])) throw Error('Invalid graph range '+low+'/'+high);
      }
    }
    simulations++;
    remaining.push('');
    if(lines[i+1]?.match(/^\s*:::\s*$/)) i++;
  }
  return remaining.join('\n');
}

if (checkMath) {
  const visit = tree => {
    if (tree.type === 'math' || tree.type === 'inlineMath') {
      expressions++;
      katex.renderToString(tree.value, {displayMode:tree.type==='math',throwOnError:true,strict:'ignore'});
    }
    for (const child of tree.children ?? []) visit(child);
  };
  const validateMath = () => tree => visit(tree);
  for (const f of filesUnder(dir).filter(p=>p.endsWith('.mdx'))) {
    const s = body(fs.readFileSync(f,'utf8'));
    if (!s || placeholder.test(s)) continue;
    mdx++;
    try {await compile(extractSimulations(s),{remarkPlugins:[remarkMath,validateMath]});}
    catch(e) {report(f,'MDX/KaTeX: '+e.message);}
  }
  for (const f of manifests.map(n=>path.join(dir,n))) {
    try {
      const data = JSON.parse(fs.readFileSync(f,'utf8'));
      for(const q of data.questions??[]) {
        const texts=[q.statement, ...(q.parts??[]).map(p=>p.text)];
        for(const s of texts) if(typeof s==='string') await compile(extractSimulations(s),{remarkPlugins:[remarkMath,validateMath]});
      }
    } catch(e) {report(f,'manifest math: '+e.message);}
  }
}
console.log(JSON.stringify({chapter:ref(dir),exercises,questions,parts,mdxChecked:mdx,mathExpressionsChecked:expressions,simulationDirectivesChecked:simulations,problemCount:problems.length,problems},null,2));
if(problems.length) process.exitCode=1;
