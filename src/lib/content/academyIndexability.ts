// One conservative source-of-truth for sitemap inclusion and route metadata.
// Never remove content/routes: unfinished material can still be read by students.
import { academyTryReadUtf8, resolveAcademyLessonSlug, resolveAcademyModuleDir } from "./academyPaths";

export type AcademySourceKind = "lesson" | "solution" | "theory" | "part";
export function sourceBody(raw: string | null | undefined) {
  return (raw ?? "").replace(/^---[\s\S]*?---\s*/, "").trim();
}
export function isPublishedAcademySource(raw: string | null | undefined, kind: AcademySourceKind) {
  if (!raw || /^hidden:\s*true\s*$/mi.test(raw.match(/^---[\s\S]*?---/)?.[0] ?? "")) return false;
  const body = sourceBody(raw);
  if (!body) return false;
  if (/\b(?:write the full solution here|replace this with the worked solution|add (?:the )?detailed solution here|create this file:)\b/i.test(body)) return false;
  // In a question/part route, an explicit unfinished marker means it is not yet a published answer.
  if (kind !== "lesson" && /\b(?:content|solution|theory|part solution) coming soon\b/i.test(body)) return false;
  const meaningful = body.replace(/^#{1,6}\s+.*$/gm, "").replace(/^\s*:::(?:[^\n]*)$/gm, "").replace(/[_*\s]/g,"").toLowerCase();
  return !!meaningful && !/^(?:content|solution|theory|partsolution)?comingsoon\.?$/.test(meaningful);
}

type QuestionRecord = { number?: number; statement?: string; parts?: Array<{ label?: string; text?: string }> };
export type QuestionManifest = { questions?: QuestionRecord[] };
export async function readAcademyQuestionManifest(grade:string, subject:string, moduleDir:string, lesson:string): Promise<QuestionManifest | null> {
  try {
    const raw=await academyTryReadUtf8(grade,subject,moduleDir,lesson+".questions.json");
    return raw ? JSON.parse(raw) as QuestionManifest : null;
  } catch { return null; }
}

export async function isPublishedAcademyLesson(grade:string, subject:string, moduleDir:string, lesson:string, raw?:string|null) {
  const source = raw === undefined ? await academyTryReadUtf8(grade,subject,moduleDir,lesson+".mdx") : raw;
  if (!source || /^hidden:\s*true\s*$/mi.test(source.match(/^---[\s\S]*?---/)?.[0] ?? "")) return false;
  if (isPublishedAcademySource(source,"lesson")) return true;
  // A real question list is useful practice material even if its answer pages are unfinished.
  if (/^(exercise-|review-exercise|questions-)/.test(lesson)) {
    const manifest=await readAcademyQuestionManifest(grade,subject,moduleDir,lesson);
    return !!manifest?.questions?.some(q=>q.statement?.trim() && !/^content coming soon\.?$/i.test(q.statement.trim()));
  }
  return false;
}

function intToRoman(n:number):string {
  if (!Number.isInteger(n) || n<=0 || n>=4000) return String(n);
  const numerals: Array<[number,string]>=[[1000,"M"],[900,"CM"],[500,"D"],[400,"CD"],[100,"C"],[90,"XC"],[50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]];
  let result="";
  for (const [value, symbol] of numerals) while (n>=value) { result+=symbol; n-=value; }
  return result.toLowerCase();
}
export function canonicalAcademyPartSlug(label:string):string {
  const clean=label.trim();
  const number=Number(clean);
  if (Number.isFinite(number) && number>0) return "p"+number;
  const roman=clean.toUpperCase(), values:Record<string,number>={I:1,V:5,X:10,L:50,C:100,D:500,M:1000};
  if (/^[IVXLCDM]+$/.test(roman)) {
    let total=0;
    for (let i=0;i<roman.length;i++) total+=(values[roman[i+1]]??0)>values[roman[i]] ? -values[roman[i]] : values[roman[i]];
    if (total>0) return "p"+total;
  }
  return "p"+encodeURIComponent(clean.toLowerCase());
}

export async function readAcademyQuestionSource(grade:string, subject:string, moduleDir:string, lesson:string, qNum:number, kind:Exclude<AcademySourceKind,"lesson">, partSlug?:string) {
  const args=[grade,subject,moduleDir,lesson,"q"+qNum];
  if (kind!=="part") return academyTryReadUtf8(...args,kind+".mdx");
  const match=partSlug?.match(/^p(.+)$/i);
  if (!match) return null;
  let label:string;
  try {label=decodeURIComponent(match[1]).trim();} catch {return null;}
  const number=Number(label);
  if (Number.isFinite(number) && number>0) label=intToRoman(number);
  label=label.replace(/[^a-z0-9_-]/gi,"");
  if (!label) return null;
  // Same file resolution as the actual canonical /qN/pN page.
  return (await academyTryReadUtf8(...args,"p-"+label+".mdx")) ?? (await academyTryReadUtf8(...args,label+".mdx"));
}

export async function resolveAcademySeoSource(grade:string, subject:string, module:string, lesson:string) {
  const moduleDir=await resolveAcademyModuleDir(grade,subject,module);
  const lessonSlug=await resolveAcademyLessonSlug(grade,subject,moduleDir,lesson);
  const raw=await academyTryReadUtf8(grade,subject,moduleDir,lessonSlug+".mdx");
  return { moduleDir, lessonSlug, raw };
}

export function lessonFrontmatterText(raw:string|null, key:"title"|"description") {
  const front=raw?.match(/^---[\s\S]*?---/)?.[0];
  const value = front?.match(new RegExp("^"+key+":\\s*(.+)$","m"))?.[1]?.trim().replace(/^["']|["']$/g,"") ?? "";
  return /^(?:[|>][-+]?|(?:content )?coming soon\.?)$/i.test(value) ? "" : value;
}
