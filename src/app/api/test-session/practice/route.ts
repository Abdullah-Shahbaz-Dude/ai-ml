import { NextRequest, NextResponse } from "next/server";
import { getTestSessionAccess } from "@/lib/test-session/access";
import { listAcademyChapters, uniquePracticeQuestions } from "@/lib/test-session/catalog";
import { isAcademySubjectSlug, isGradeId, subjectLabel } from "@/lib/test-session/subjects";
import { COMPREHENSIVE_MCQ_BANK } from "@/lib/content/examMcqBank";
import { classLevelFromGrade, examPrepSubjectId } from "@/lib/test-session/subjects";
import type { PracticePaper, PracticeMark, PracticeReview } from "@/lib/test-session/types";
import { randomInt } from "node:crypto";

export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  const body = await request.json().catch(()=>null);
  const grade=body?.grade,subject=body?.subject,board=body?.board,count=body?.count;
  if(typeof grade!=="string" || !isGradeId(grade) || typeof subject!=="string" || !isAcademySubjectSlug(subject) || (board!=="punjab" && board!=="fbise") || !Number.isInteger(count) || ![20,50,100,200].includes(count)) return NextResponse.json({error:"Choose a valid class, subject and question count."},{status:400});
  const preview=body?.preview===true && process.env.NODE_ENV==="development" && process.env.TOI_DEV_ROLE_PREVIEW==="1" && ["localhost","127.0.0.1","[::1]"].includes(request.nextUrl.hostname);
  if(!preview){
    const access=await getTestSessionAccess();
    if(!access.userId || !access.isPro) return NextResponse.json({error:"Sign in with AI Tutor Pro to build a full practice paper."},{status:access.userId?403:401});
  }
  const pool=uniquePracticeQuestions(listAcademyChapters(grade,subject));
  if(body?.action==="review"){
    const ids=body?.questionIds,answers=body?.answers;
    if(!Array.isArray(ids) || ids.length!==count || ids.some(id=>typeof id!=="string") || new Set(ids).size!==count || !answers || typeof answers!=="object" || Array.isArray(answers)){
      return NextResponse.json({error:"Invalid practice submission."},{status:400});
    }
    const byId=new Map(pool.map(question=>[question.id,question]));
    if(ids.some(id=>!byId.has(id)))return NextResponse.json({error:"A question is no longer available. Please create a fresh paper."},{status:400});
    const normalize=(value:string)=>value.trim().replace(/\s+/g," ").toLowerCase();
    const bank=COMPREHENSIVE_MCQ_BANK.filter(item=>item.classLevel===classLevelFromGrade(grade) && item.subject===examPrepSubjectId(subject));
    const marks:PracticeMark[]=ids.map(id=>{
      const q=byId.get(id)!;
      const value=typeof answers[id]==="string"?answers[id].trim():"";
      // Only grade a textbook MCQ if the existing board-bank key matches
      // the full prompt AND every option. Never infer the answer position.
      const options=q.parts.map(part=>normalize(part.text));
      const matches=q.multipleChoice?bank.filter(item=>normalize(item.question)===normalize(q.statement) && item.options.length===options.length && item.options.map(normalize).sort().join("\0")===options.slice().sort().join("\0")):[];
      const keys=new Set(matches.map(item=>options.indexOf(normalize(item.options[item.correctAnswer]??""))));
      const correctIndex=keys.size===1?[...keys][0]:-1;
      if(correctIndex<0 || options.filter(option=>option===options[correctIndex]).length!==1){
        return {id,status:value?"needs-marking":"unanswered",correctIndex:null,explanation:null,earned:null,possible:null};
      }
      const correct=value===String(correctIndex);
      return {id,status:!value?"unanswered":correct?"correct":"incorrect",correctIndex,explanation:matches[0]?.explanation??null,earned:correct?1:0,possible:1};
    });
    const review:PracticeReview={marks,earned:marks.reduce((sum,mark)=>sum+(mark.earned??0),0),possible:marks.reduce((sum,mark)=>sum+(mark.possible??0),0),needsMarking:marks.filter(mark=>mark.status==="needs-marking").length};
    return NextResponse.json({review},{headers:{"Cache-Control":"private, no-store"}});
  }
  if(pool.length<count) return NextResponse.json({error:`Only ${pool.length} distinct stored questions are available for this subject.`},{status:400});
  for(let i=pool.length-1;i>0;i--){const j=randomInt(i+1);[pool[i],pool[j]]=[pool[j],pool[i]];}
  const questions=pool.slice(0,count).sort((a,b)=>a.chapterNo-b.chapterNo);
  const paper:PracticePaper={board,grade,subject,subjectLabel:subjectLabel(subject),questions};
  return NextResponse.json({paper},{headers:{"Cache-Control":"private, no-store"}});
}
