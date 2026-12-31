/**
 * Build-time only public search index. The existing sitemap is the authoritative
 * route allowlist; explicitly listed public tool landing pages are the only
 * additions. Never crawl user data, server routes, drafts, or page bodies.
 */
import fs from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";
import { GET as sitemap } from "../src/app/sitemap.xml/route";
import { ACADEMY_TRACKS, type AcademyTrack } from "../src/lib/content/academyTracks";
import { getAcademyGradeMeta } from "../src/lib/content/academyMetadata";
import { canonicalAcademyPartSlug, lessonFrontmatterText } from "../src/lib/content/academyIndexability";
import { listPublishedMockPapers, MOCK_PAPERS_PATH } from "../src/lib/mock-papers/catalog";
import { getCategories as getLabCategories } from "../src/lib/ai-lab/catalog";
import { BLOG_POSTS } from "../src/lib/content/blogData";
import { getCategories as getPracticeCategories, getQuestions, getSections } from "../src/lib/content/practice";
import { PRACTICALS, BOARD_LABELS, GRADE_LABELS, SUBJECT_LABELS } from "../src/lib/content/practicals";
import { DERIVATIONS } from "../src/lib/content/derivationsBank";
import { getMilestoneById, isAimlPhase } from "../src/app/roadmap/data/roadmapData";

export type SearchKind = "page" | "subject" | "lesson" | "question" | "part" | "theory" | "paper" | "lab" | "practice" | "concept" | "blog" | "chapter";
export type SearchEntry = [url: string, title: string, kind: SearchKind, context: string, description?: string, keywords?: string];

const ROOT = process.cwd();
const ACADEMY = path.join(ROOT, "content", "academy");
const OUTPUT = path.join(ROOT, "public", "site-search-index.json");
const aliases: Record<string, string> = {
  "9th": "Class 9 Matric 9th Grade 9 BISE Punjab FBISE",
  "10th": "Class 10 Matric 10th Grade 10 BISE Punjab FBISE",
  "11th": "Class 11 FSc Part 1 ICS 11th Grade 11 Intermediate BISE Punjab FBISE",
  "12th": "Class 12 FSc Part 2 ICS 12th Grade 12 Intermediate BISE Punjab FBISE",
  "a-level": "A Level A-Level Cambridge AS",
  "o-level": "O Level O-Level Cambridge",
};
const subjectAliases: Record<string,string> = {
  math:"math mathematics maths", computer:"computer science CS computing IT", physics:"physics",
  chemistry:"chemistry", biology:"biology", "further-math":"further mathematics",
};
const STEM_SUBJECT_LABELS: Record<string,string> = {
  math:"Mathematics", computer:"Computer Science", physics:"Physics", chemistry:"Chemistry",
  biology:"Biology", "further-math":"Further Mathematics",
};
const tracks = new Map(Object.values(ACADEMY_TRACKS).map(track => [track.base.split("/").at(-1)!, track]));
const htmlEntities: Record<string,string> = { amp:"&", lt:"<", gt:">", quot:'"', apos:"'" };
const decodeXml = (s:string) => s.replace(/&(amp|lt|gt|quot|apos);/g, (_, x) => htmlEntities[x]);
const slugTitle = (s:string) => s.replace(/^\d+[-_. ]+/, "").replace(/[-_]+/g," ").trim().replace(/\b\w/g, c=>c.toUpperCase());
const decodeSegment = (s:string) => { try { return decodeURIComponent(s); } catch { return s; } };
function compactText(value: unknown, max = 130): string {
  if (typeof value !== "string") return "";
  const clean = value
    .replace(/!\[[^\]]*\]\([^)]*\)/g," ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g,"$1")
    .replace(/<[^>]+>/g," ")
    .replace(/\$+/g," ")
    .replace(/\\(?:mathrm|text|mathbf|mathit|left|right)\b/g,"")
    .replace(/\\(?:,|;|!|quad|qquad)/g," ")
    .replace(/[*`#{}]+/g," ")
    .replace(/\s+/g," ").trim();
  if (clean.length <= max) return clean;
  const boundary = clean.lastIndexOf(" ",max-1);
  return clean.slice(0, boundary > max*0.65 ? boundary : max-1).trimEnd()+"…";
}
function entry(url:string, title:string, kind:SearchKind, context:string, desc = "", keywords = ""): SearchEntry {
  const base: SearchEntry = [url, compactText(title,160) || slugTitle(url.split("/").at(-1) || "Home"), kind, compactText(context,230)];
  const description = compactText(desc,130);
  const searchWords = compactText(keywords,240);
  if (description || searchWords) base.push(description);
  if (searchWords) base.push(searchWords);
  return base;
}

type PageInfo = [title: string, description: string, keywords?: string];
const publicPages: Record<string,PageInfo> = {
  "/": ["Theory of Intelligence", "First-principles AI, mathematics and STEM learning.", "TOI home education notes"],
  "/academy": ["STEM Academy", "Class 9–12 and Cambridge curriculum, lesson notes and worked examples.", "Punjab Board FBISE Matric FSc physics mathematics computer science"],
  "/academy/exam-prep":["Board Exam Preparation","Board practice questions, model papers and revision materials.", "BISE PECTAA marks scheme past papers"],
  [MOCK_PAPERS_PATH]:["Punjab Board Mock Papers","Timed model papers and printable question papers with marking keys.", "2027 class 9 10 11 12 PDF mock exam"],
  "/ai-ml":["AI & ML Academy","Explore the AI/ML curriculum from foundations through production engineering.","machine learning artificial intelligence"],
  "/ai-lab":["Interactive AI Lab","Explore interactive AI and math visualizations.","simulations GPU lab"],
  "/ai-tutor":["TOI AI Tutor","Ask questions and work through concepts with the study assistant.","AI assistant chat tutor"],
  "/test-session":["Board Test Session","Practise timed board-style exams and mock papers.","tests quizzes timing"],
  "/paper-grader":["Paper Presentation Grader","Get feedback on written answers and exam presentation.","handwritten marking answer feedback"],
  "/practicals":["Practical & Viva Examiner","Explore practical experiments and viva preparation.","laboratory physics chemistry computer biology"],
  "/practice":["Coding Practice Arena","Solve interactive programming and algorithm challenges.","Python code algorithm practice"],
  "/concepts":["Visual Concepts Library","Definitions, diagrams, theorems and formulas.","concept book index mathematics"],
  "/blog":["Research Blog","Essays and explanations connecting AI, mathematics and physics.","articles research"],
  "/roadmap":["Learning Roadmap","Explore the learning path from fundamentals to frontier AI.","syllabus curriculum"],
  "/roadmap/visual":["Visual Learning Roadmap","Interactive roadmap of STEM and AI study milestones.","curriculum path"],
  "/focus-rooms":["Focus Room","Free personal focus timer and premium-hosted invitation-only group study.","study pomodoro timer streak"],
  "/pricing":["Pricing","Explore plans and premium study features.","Pro premium subscription"],
  "/study-packs":["Study Packs","Explore structured study and revision resources.","exam revision worksheets"],
  "/live-classes":["Online Classes Waitlist","Join the waitlist for online study classes.","tutoring teacher lessons"],
  "/papers":["Seminal Papers Vault","Explore research papers and reference resources.","research bibliography books"],
  "/videos":["Video Lessons","Browse available video learning resources.","lectures video"],
  "/projects":["Projects","Explore educational projects and demonstrations.","portfolio projects"],
  "/about":["About Theory of Intelligence","Learn about the educational platform and its approach.","about TOI founder"],
  "/now":["Now","Current learning, research and project focus."],
  "/uses":["Uses","Tools and technologies used for learning and building."],
  "/newsletter":["Newsletter","Study updates and first-principles research news."],
  "/contact":["Contact and Support","Get help with the website, courses and learning resources.","WhatsApp support help email"],
  "/privacy":["Privacy Policy","Read about privacy and data practices."],
  "/terms":["Terms of Service","Read the terms for using Theory of Intelligence."],
  "/derivations":["Derivation & Proof Builder","Work through mathematical proofs and physics derivations.","step-by-step proof exam"],
};
const extraPublicTools: Record<string,PageInfo> = {
  "/mistakes":["Mistake Bank","Personal mistake tracker and revision drills.","weak topics errors exam"],
  "/flashcards":["Flashcards Preview","Preview the planned board flashcard tool.","recall practice preview coming soon"],
  "/login":["Sign In & Create Account","Access the account sign-in or signup page.","login register signup account"],
  "/docs/python-basics":["Python Basics for AI/ML","Quick-start examples of variables, lists, functions and loops.","Python beginner programming reference"],
};

type Question = { number: number; statement?: string; parts?: Array<{label?: string; text?: string}> };
type SourceMeta = { title: string; description: string };
const lessonCache = new Map<string, SourceMeta>();
const manifests = new Map<string, Map<number,Question>>();
const moduleDirs = new Map<string, Map<string,string>>();
function readSourceMeta(file:string): SourceMeta {
  const cached = lessonCache.get(file);
  if (cached) return cached;
  let result = {title:"",description:""};
  try {
    const raw = fs.readFileSync(file,"utf8");
    result = {title:lessonFrontmatterText(raw,"title"),description:lessonFrontmatterText(raw,"description")};
  } catch { /* route fallback derives only from canonical path */ }
  lessonCache.set(file,result);
  return result;
}
function moduleDir(grade:string,subject:string,slug:string):string|undefined {
  const key = `${grade}/${subject}`;
  let dirs = moduleDirs.get(key);
  if (!dirs) {
    dirs = new Map();
    try {
      for (const dir of fs.readdirSync(path.join(ACADEMY,grade,subject),{withFileTypes:true})) {
        if (!dir.isDirectory() || dir.name.startsWith(".")) continue;
        const clean=dir.name.replace(/^\s*\d+\s*[-_.\s]+/,"").trim();
        dirs.set(clean,dir.name);
      }
    } catch { /* absent subject directory */ }
    moduleDirs.set(key,dirs);
  }
  return dirs.get(slug);
}
function questionManifest(file:string):Map<number,Question> {
  const cached=manifests.get(file);
  if(cached)return cached;
  const out=new Map<number,Question>();
  try {
    const data=JSON.parse(fs.readFileSync(file,"utf8")) as {questions?:Question[]};
    for(const q of data.questions ?? []) if(Number.isInteger(q.number)&&q.number>0) out.set(q.number,q);
  } catch { /* canonical route still included without statement */ }
  manifests.set(file,out);
  return out;
}
function gradeLabel(grade:string):string {
  return /^\d+th$/.test(grade)?`Class ${grade.replace("th","")}`:(getAcademyGradeMeta(grade)?.shortName??slugTitle(grade));
}
function subjectLabel(grade:string,subject:string,track?:AcademyTrack):string {
  return track?.subjects.find(item=>item.slug===subject)?.label ??
    getAcademyGradeMeta(grade)?.subjects.find(item=>item.slug===subject)?.title.replace(/\s*\(Class \d+\)$/,"") ??
    STEM_SUBJECT_LABELS[subject] ?? slugTitle(subject);
}
function lessonTitle(meta:SourceMeta,slug:string):string {
  const t=meta.title||slugTitle(slug);
  const code=slug.match(/^(\d+)-(\d+)(?:-|$)/);
  return code&&!/^\d+\.\d+\b/.test(t)?`${code[1]}.${code[2]} ${t}`:t;
}
function academyEntry(url:string, parts:string[]):SearchEntry|undefined {
  const ai=parts[0]==="ai-ml";
  const track=ai?tracks.get(parts[1]):undefined;
  if(ai&&!track)return undefined;
  const grade=track?.grade??parts[1];
  const subject=parts[2];
  const groupLabel=track?.label??gradeLabel(grade);
  const gradeSearch=track?.keywords.join(" ")??aliases[grade]??gradeLabel(grade);
  if(!subject)return entry(url,groupLabel,"subject",ai?"AI & ML curriculum":"STEM Academy",track?.lessonBlurb,gradeSearch);
  const sTitle=subjectLabel(grade,subject,track);
  const context=`${groupLabel} · ${sTitle}`;
  const subjSearch=subjectAliases[subject]??sTitle;
  const baseKeywords=`${gradeSearch} ${subjSearch}`;
  if(!parts[3])return entry(url,sTitle,"subject",groupLabel,track?.lessonBlurb??"Textbook lessons, worked examples and practice.",baseKeywords);
  const unit=parts[3];
  const disk=moduleDir(grade,subject,unit);
  const unitPath=disk?path.join(ACADEMY,grade,subject,disk):undefined;
  const chapterMeta=unitPath?readSourceMeta(path.join(unitPath,"chapter.mdx")):{title:"",description:""};
  const chapterTitle=(chapterMeta.title||slugTitle(unit)).replace(/^\s*(?:unit|chapter)\s+0*\d+\s*[:–-]\s*/i,"");
  const chapterNumber=disk?.match(/^\s*0*(\d+)[-_.\s]+/)?.[1];
  const chapterLabel=chapterNumber?`Chapter ${chapterNumber}: ${chapterTitle}`:chapterTitle;
  const chapterContext=`${context} · ${chapterLabel}`;
  const chapterKeywords=`${baseKeywords} ${chapterTitle} ${chapterNumber?`chapter ${chapterNumber} unit ${chapterNumber}`:""}`;
  const lesson=parts[4];
  if(!lesson)return entry(url,chapterTitle,"chapter",context,chapterMeta.description,chapterKeywords);
  const meta=unitPath?readSourceMeta(path.join(unitPath,lesson+".mdx")):{title:"",description:""};
  const lTitle=lessonTitle(meta,lesson);
  const queryPart=parts[5];
  if(!queryPart)return entry(url,lTitle,!ai&&/^(exercise-|review-exercise)/.test(lesson)?"practice":"lesson",chapterContext,meta.description,chapterKeywords);
  const qNumber=/^q(\d+)$/.exec(queryPart)?.[1];
  if(!qNumber)return entry(url,slugTitle(queryPart),"question",chapterContext,"",`${chapterKeywords} ${lTitle}`);
  const q=unitPath?questionManifest(path.join(unitPath,lesson+".questions.json")).get(Number(qNumber)):undefined;
  const qTitle=`${lTitle} · Question ${qNumber}`;
  const suffix=parts[6];
  const qKeywords=`${chapterKeywords} ${lTitle} Q${qNumber} question ${qNumber}`;
  if(!suffix)return entry(url,qTitle,"question",chapterContext,q?.statement,qKeywords);
  if(suffix==="theory")return entry(url,`${qTitle} · Theory`,"theory",chapterContext,q?.statement,`${qKeywords} explanation concept theory`);
  const part=q?.parts?.find(p=>p.label&&canonicalAcademyPartSlug(p.label)===suffix);
  const partLabel=part?.label??suffix.replace(/^p/,"");
  return entry(url,`${qTitle} · Part (${partLabel})`,"part",chapterContext,part?.text??q?.statement,`${qKeywords} part ${partLabel} ${suffix}`);
}

async function build() {
  const sitemapResponse=await sitemap();
  if(!sitemapResponse.ok)throw new Error("Canonical sitemap generation failed");
  const xml=await sitemapResponse.text();
  const canonicalPaths = new Set<string>();
  let origin="";
  for (const match of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const u=new URL(decodeXml(match[1]));
    if(!origin)origin=u.origin;
    if(u.origin!==origin||u.search||u.hash)throw new Error("Unexpected non-canonical sitemap location: "+u.pathname);
    canonicalPaths.add(u.pathname||"/");
  }
  if(canonicalPaths.size<1000)throw new Error("Unexpectedly incomplete canonical sitemap");
  const metadata = new Map<string,SearchEntry>();
  for(const [url,[title,description,keywords]] of Object.entries(publicPages))
    metadata.set(url,entry(url,title,url===MOCK_PAPERS_PATH?"paper":"page","Theory of Intelligence",description,keywords));
  const publishedMocks=listPublishedMockPapers();
  for(const p of publishedMocks) {
    const url=MOCK_PAPERS_PATH+"/"+p.slug;
    metadata.set(url,entry(url,p.title,"paper",`${gradeLabel(p.grade)} · ${subjectLabel(p.grade,p.subject)} · Punjab Board`,
      `${p.year} model paper · ${p.totalMarks} marks · ${p.timeMinutes} minutes · printable PDF and marking key`,
      `${aliases[p.grade]} ${subjectAliases[p.subject]} mock paper past paper model paper PECTAA ${p.year}`));
  }
  for(const c of getLabCategories()) {
    const base="/ai-lab/"+encodeURIComponent(c.slug);
    metadata.set(base,entry(base,c.title,"lab","Interactive AI Lab",c.description));
    for(const t of c.topics) {
      const url=base+"/"+encodeURIComponent(t.slug);
      metadata.set(url,entry(url,t.title,"lab",`Interactive AI Lab · ${c.title}`,t.description));
      for(const d of t.demos) {
        const demo=url+"/"+encodeURIComponent(d.slug);
        metadata.set(demo,entry(demo,d.title,"lab",`Interactive AI Lab · ${c.title} · ${t.title}`,d.description));
      }
    }
  }
  for(const b of BLOG_POSTS) {
    const url="/blog/"+encodeURIComponent(b.slug);
    metadata.set(url,entry(url,b.title,"blog",`Research Blog · ${b.category}`,b.excerpt,b.tags.join(" ")));
  }
  const cats=new Map(getPracticeCategories().map(c=>[c.id,c.name]));
  const sections=new Map(getSections().map(s=>[s.id,s.name]));
  for(const q of getQuestions()) {
    const url="/practice/"+encodeURIComponent(q.id);
    metadata.set(url,entry(url,q.title,"practice",`Coding Practice · ${cats.get(q.categoryId)??""} · ${sections.get(q.sectionId)??""}`,
      q.description,`${q.difficulty} coding algorithm practice Python`));
  }
  for(const p of PRACTICALS) {
    const url="/practicals/"+p.slug;
    metadata.set(url,entry(url,p.title,"lab",`Practical & Viva · ${SUBJECT_LABELS[p.subject]} · ${p.grades.map(g=>GRADE_LABELS[g]).join(" / ")}`,
      p.summary,`practical viva experiment ${p.shortTitle} ${p.boards.map(b=>BOARD_LABELS[b]).join(" ")}`));
  }
  for(const url of canonicalPaths) {
    if(url.startsWith("/roadmap/visual/")) {
      const id=decodeSegment(url.slice("/roadmap/visual/".length));
      const item=getMilestoneById(id);
      if(item)metadata.set(url,entry(url,isAimlPhase(item)?item.title:item.levelName,"page","Visual Learning Roadmap",item.description,isAimlPhase(item)?item.scope:item.subtitle));
    }
    if(url.startsWith("/concepts/")) {
      const [,subject,slug]=url.split("/").filter(Boolean).map(decodeSegment);
      if(subject&&slug) {
        const dir=path.join(ROOT,"content","concepts",subject);
        const file=[path.join(dir,slug+".mdx"),path.join(dir,slug+".md")].find(f=>fs.existsSync(f));
        if(file) {
          const raw=fs.readFileSync(file,"utf8");
          const meta=readSourceMeta(file);
          const fm=raw.match(/^---[\s\S]*?---/)?.[0]??"";
          const get=(k:string)=>fm.match(new RegExp("^"+k+":\\s*(.+)$","m"))?.[1]?.trim().replace(/^["']|["']$/g,"")??"";
          metadata.set(url,entry(url,meta.title||slugTitle(slug),"concept",`Visual Concepts · ${STEM_SUBJECT_LABELS[subject]??slugTitle(subject)}`,
            get("summary")||meta.description,get("domain")));
        }
      }
    }
  }

  const index:SearchEntry[]=[];
  const fallbackPaths:string[]=[];
  for(const url of canonicalPaths) {
    if(/^\/(?:dashboard|account|api|preview)(?:\/|$)/.test(url)||url.includes("/draft"))throw new Error("Private or draft route in allowlist: "+url);
    let row=metadata.get(url);
    if(!row && (url.startsWith("/academy/")||url.startsWith("/ai-ml/"))) row=academyEntry(url,url.split("/").filter(Boolean).map(decodeSegment));
    if(!row) {
      fallbackPaths.push(url);
      const parts=url.split("/").filter(Boolean).map(decodeSegment);
      row=entry(url,slugTitle(parts.at(-1)??"Home"),"page",parts.slice(0,-1).map(slugTitle).join(" · ")||"Theory of Intelligence");
    }
    index.push(row);
  }
  for(const [url,[title,description,keywords]] of Object.entries(extraPublicTools)) {
    if(canonicalPaths.has(url))continue;
    const routeDir=path.join(ROOT,"src","app",url.slice(1));
    if(!["page.tsx","page.mdx"].some(file=>fs.existsSync(path.join(routeDir,file))))throw new Error("Explicit public tool page is absent: "+url);
    index.push(entry(url,title,"page","Public tool landing page",description,keywords));
  }
  // The derivation route emits public metadata even when the detailed steps
  // require Pro. Include only the public title/context, never its statement,
  // locked steps, assumptions, solution formula, or other gated content.
  const derivationRoute=path.join(ROOT,"src","app","derivations","[slug]","page.tsx");
  if(!fs.existsSync(derivationRoute))throw new Error("Public derivation detail route is absent");
  for(const d of DERIVATIONS) {
    const url="/derivations/"+encodeURIComponent(d.slug);
    if(canonicalPaths.has(url))continue;
    index.push(entry(url,d.title,"practice",`Public derivation page · ${gradeLabel(d.classLevel)} · ${d.subject} · ${d.chapter}`,
      d.isFree?"Free derivation practice.":"Pro derivation preview.",`${aliases[d.classLevel]} ${d.boards.join(" ")} derivation proof`));
  }

  // Retain the canonical allowlist exactly, sort for deterministic output, and
  // fail loudly if a path or tuple drifts rather than silently publishing it.
  index.sort((a,b)=>a[0].localeCompare(b[0]));
  const urls=new Set(index.map(row=>row[0]));
  if(urls.size!==index.length||[...canonicalPaths].some(url=>!urls.has(url)))throw new Error("Search route coverage or uniqueness check failed");
  if(index.some(row=>row.length<4||row.length>6||row.some(v=>typeof v!=="string")||!row[0].startsWith("/")||row[0].startsWith("//")))throw new Error("Invalid search tuple");
  const data=JSON.stringify(index);
  const compressed=gzipSync(data,{level:9}).length;
  if(compressed>500*1024)throw new Error(`Search index exceeds 500KiB compressed (${compressed} bytes)`);
  fs.mkdirSync(path.dirname(OUTPUT),{recursive:true});
  fs.writeFileSync(OUTPUT,data);
  const counts=Object.fromEntries([...new Set(index.map(row=>row[2]))].sort().map(kind=>[kind,index.filter(row=>row[2]===kind).length]));
  const mlLessons=index.filter(row=>row[0].startsWith("/ai-ml/")&&row[2]==="lesson").length;
  console.log(JSON.stringify({canonical:canonicalPaths.size,total:index.length,extra:index.length-canonicalPaths.size,
    mlLessons,mockPapers:publishedMocks.length,kinds:counts,rawBytes:Buffer.byteLength(data),gzipBytes:compressed,
    fallbackCount:fallbackPaths.length,fallbackPaths:fallbackPaths.slice(0,20)},null,2));
}

build().catch(error=>{console.error(error);process.exitCode=1});
