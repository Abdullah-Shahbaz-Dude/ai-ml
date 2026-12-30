"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { FileDown, FileText, Play, ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import logo from "@/app/logo.png";
import { renderMathLabel } from "@/lib/renderMathLabel";
import type { RadarCatalog, PracticePaper, PracticeQuestion, PracticeReview, PracticeMark } from "@/lib/test-session/types";

const COUNTS=[20,50,100,200] as const;
const primary="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-40";
const secondary="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 dark:border-slate-700 dark:bg-[#14212b] dark:text-slate-200 disabled:opacity-40";

function QuestionText({question}:{question:PracticeQuestion}) {
  return <><div className="whitespace-pre-wrap font-medium">{renderMathLabel(question.statement)}</div>{!question.multipleChoice && question.parts.length>0&&<ul className="mt-2 space-y-1 pl-4 text-sm">{question.parts.map((part,i)=><li key={i}>({part.label}) {renderMathLabel(part.text)}</li>)}</ul>}</>;
}

export default function CustomPracticeBuilder({catalog,isPro,preview,onPracticeOpen}:{catalog:RadarCatalog;isPro:boolean;preview:boolean;onPracticeOpen:(open:boolean)=>void}) {
  const available=catalog.practiceQuestionCount;
  const [count,setCount]=useState<number>(20);
  const [paper,setPaper]=useState<PracticePaper|null>(null);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState<string|null>(null);
  const [mode,setMode]=useState<"paper"|"active"|"done">("paper");
  const [index,setIndex]=useState(0);
  const [answers,setAnswers]=useState<Record<string,string>>({});
  const [review,setReview]=useState<PracticeReview|null>(null);
  const [submitting,setSubmitting]=useState(false);
  const [submitted,setSubmitted]=useState(false);
  const [showAnswerSheet,setShowAnswerSheet]=useState(false);
  const canBuild=(isPro||preview) && count<=available;
  const answered=Object.values(answers).filter(value=>value.trim()).length;
  const create=async()=>{
    if(!canBuild||loading)return;
    setLoading(true);setError(null);
    try{
      const res=await fetch("/api/test-session/practice",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({board:catalog.board,grade:catalog.grade,subject:catalog.subject,count,preview})});
      const data=await res.json();if(!res.ok)throw new Error(data.error||"Unable to build test.");
      setPaper(data.paper);setAnswers({});setReview(null);setSubmitted(false);setShowAnswerSheet(false);setIndex(0);setMode("paper");onPracticeOpen(true);
    }catch(err){setError(err instanceof Error?err.message:"Unable to build test.");}finally{setLoading(false);}
  };
  const close=()=>{if(mode==="active"&&!submitted&&answered>0&&!window.confirm("Leave this practice test? Your unsaved answers will be lost."))return;setPaper(null);setMode("paper");setAnswers({});setReview(null);setSubmitted(false);setShowAnswerSheet(false);onPracticeOpen(false);};
  const finish=async()=>{
    if(!paper||submitting)return;
    if(submitted){setMode("done");setShowAnswerSheet(true);return;}
    setSubmitting(true);setError(null);
    try{
      const res=await fetch("/api/test-session/practice",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"review",board:paper.board,grade:paper.grade,subject:paper.subject,count:paper.questions.length,questionIds:paper.questions.map(question=>question.id),answers,preview})});
      const data=await res.json();
      if(!res.ok)throw new Error(data.error||"Unable to mark the paper.");
      setReview(data.review);setSubmitted(true);setMode("done");setShowAnswerSheet(true);
    }catch(err){setError(err instanceof Error?err.message:"Unable to mark the paper.");}
    finally{setSubmitting(false);}
  };
  const markById=new Map(review?.marks.map(mark=>[mark.id,mark])??[]);
  const currentMark:PracticeMark|undefined=paper?markById.get(paper.questions[index]?.id):undefined;
  const current=paper?.questions[index];
  return <section className="space-y-3">
    {!paper ? <div className="no-print rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-700 dark:bg-[#14212b]">
      <div className="flex flex-wrap justify-between gap-3 items-center"><div><h2 className="text-lg font-black">Build a practice test</h2><p className="mt-1 text-xs text-slate-500">{available} distinct textbook questions available · Choose a test length.</p></div><span className="text-xs font-semibold text-teal-700">{preview?"Development preview": "Question bank"}</span></div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {COUNTS.map(n=><button key={n} type="button" disabled={n>available||loading} aria-pressed={count===n} onClick={()=>setCount(n)} className={`rounded-xl border px-4 py-2 text-sm font-bold disabled:opacity-35 ${count===n?"border-teal-500 bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-200":"border-slate-200 dark:border-slate-700"}`}>{n} questions</button>)}
        {(isPro||preview) ? <button type="button" className={primary+" sm:ml-auto"} onClick={()=>void create()} disabled={!canBuild||loading}><FileText size={16}/>{loading?"Building…":"Create test"}</button> : <Link href="/pricing" className={primary+" sm:ml-auto"}>Unlock with Pro</Link>}
      </div>
      {available<20&&<p className="mt-2 text-xs text-slate-500">At least 20 distinct questions are needed for a custom test.</p>}
      {error&&<p role="alert" className="mt-3 text-sm text-rose-600">{error}</p>}
      <p className="mt-3 text-xs text-slate-500">Uses stored textbook questions. Matched answer keys are marked automatically; other responses are available for teacher review.</p>
    </div> : <>
      <div className="no-print flex flex-wrap items-center gap-2">
        <button type="button" onClick={close} className={secondary}><ArrowLeft size={16}/> Back to bank</button>
        {mode==="paper"&&<button type="button" onClick={()=>setMode("active")} className={primary}><Play size={16}/> Start Test</button>}
        <button type="button" className={secondary} onClick={()=>{const oldTitle=document.title;document.title="Theory of Intelligence - "+paper.subjectLabel+(submitted&&showAnswerSheet?" answer sheet":" question paper");window.print();document.title=oldTitle;}}><FileDown size={16}/> {submitted&&showAnswerSheet?"Save answer sheet PDF":"Print / Save PDF"}</button>
        {submitted&&<button type="button" className={secondary} onClick={()=>{setMode("done");setShowAnswerSheet(value=>!value);}}>{showAnswerSheet?"View blank paper":"View answer sheet"}</button>}
        {mode==="active"&&<span className="ml-auto text-xs font-bold text-slate-500">{answered}/{paper.questions.length} answered</span>}
      </div>
      {error&&<p role="alert" className="no-print rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      {mode==="active" && current && <section className="no-print rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-[#14212b]">
        <div className="flex items-center justify-between gap-2"><p className="text-xs font-bold text-teal-700">Question {index+1} of {paper.questions.length}</p><p className="text-xs text-slate-500">Chapter {current.chapterNo}</p></div>
        <div className="mt-4 text-lg"><QuestionText question={current}/></div>
        {current.multipleChoice ? <div className="mt-4 grid gap-2">{current.parts.map((part,i)=><label key={i} className="flex cursor-pointer items-start gap-2 rounded-xl border border-slate-200 p-3 dark:border-slate-700"><input type="radio" name={current.id} checked={answers[current.id]===String(i)} disabled={submitted||submitting} onChange={()=>setAnswers(prev=>({...prev,[current.id]:String(i)}))}/><span>{renderMathLabel(part.text)}</span></label>)}</div> : <textarea value={answers[current.id]??""} readOnly={submitted||submitting} onChange={event=>setAnswers(prev=>({...prev,[current.id]:event.target.value}))} aria-label="Your answer" placeholder="Write your answer here…" className="mt-4 min-h-32 w-full rounded-xl border border-slate-200 bg-transparent p-3 dark:border-slate-700"/>}
        {submitted&&currentMark&&<div className="mt-3 rounded-lg bg-slate-50 p-3 text-sm dark:bg-[#0b1118]">{currentMark.correctIndex!==null?<><p className="font-bold">Correct answer: {renderMathLabel(current.parts[currentMark.correctIndex]?.text??"")}</p><p>Marks: {currentMark.earned}/{currentMark.possible} · {currentMark.status}</p>{currentMark.explanation&&<p className="mt-1 text-xs">{renderMathLabel(currentMark.explanation)}</p>}</>:<p>Needs marking — no verified answer key is stored for this question.</p>}</div>}
        <div className="mt-5 flex flex-wrap justify-between gap-2">
          <button type="button" disabled={index===0} className={secondary} onClick={()=>setIndex(i=>i-1)}><ArrowLeft size={15}/> Previous</button>
          <div className="flex gap-2"><button type="button" className={secondary} disabled={submitting} onClick={()=>void finish()}>{submitting?"Preparing review…":submitted?"Return to answer sheet":"Finish"}</button>{index<paper.questions.length-1&&<button type="button" className={primary} onClick={()=>setIndex(i=>i+1)}>Next <ArrowRight size={15}/></button>}</div>
        </div>
      </section>}
      {mode==="done"&&<section className="no-print rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-[#14212b]"><h2 className="text-xl font-black">Practice complete</h2><p className="mt-2 text-sm text-slate-500">{answered} of {paper.questions.length} questions answered. {review?.possible ? `${review.earned}/${review.possible} marks from matched MCQ keys.` : "No matching stored keys; no automatic marks awarded."} {review?.needsMarking ? `${review.needsMarking} answered question(s) need teacher review.` : ""}</p><button className={secondary+" mt-4"} onClick={()=>{setIndex(0);setMode("active");}}>Review responses one by one</button></section>}
      <article className={`practice-paper-sheet exam-print-sheet rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 text-slate-900 ${mode==="active"?"hidden print:block":""}`}>
        <div className="practice-paper-brand flex items-center gap-3 border-b-2 border-slate-900 pb-4">
          <Image src={logo} alt="Theory of Intelligence" width={50} height={50} unoptimized/>
          <div><p className="text-lg font-black">Theory of Intelligence Academy</p><p className="text-xs">theoryofintelligence.com · {submitted&&showAnswerSheet?"Completed answer sheet":"Textbook practice test"}</p></div>
        </div>
        <h2 className="mt-4 text-xl font-bold">{paper.subjectLabel} · Class {paper.grade.replace("th","")}</h2>
        <div className="mt-2 grid grid-cols-2 gap-1 text-sm"><p>{paper.board==="punjab"?"Punjab BISE":"Federal FBISE"}</p><p>Questions: {paper.questions.length}</p><p>Student: ___________________</p><p>Date: ___________________</p></div>
        {submitted&&showAnswerSheet&&<div className="mt-4 rounded-xl border border-slate-200 p-3 text-sm"><p className="font-bold">Answered: {answered} / {paper.questions.length}</p><p>{review?.possible?`Automatically marked MCQs: ${review.earned} / ${review.possible}`:"Automatically marked MCQs: no matching stored answer key"}</p><p>Answered questions needing review: {review?.needsMarking??0}</p><p className="mt-1 text-xs">One mark per matched MCQ. No overall score is assigned to unmarked answers.</p></div>}
        <ol className="mt-5 space-y-4">
          {paper.questions.map((question,i)=>{
            const mark=markById.get(question.id);
            const annotated=submitted&&showAnswerSheet;
            const answer=answers[question.id];
            return <li key={question.id} className="practice-question flex items-start gap-2 text-sm"><span className="shrink-0 font-bold">{i+1}.</span><div className="min-w-0 flex-1">
              <QuestionText question={question}/>
              {question.multipleChoice&&<ul className="mt-1 grid grid-cols-1 sm:grid-cols-2 gap-1 pl-2">{question.parts.map((part,j)=>{
                const selected=annotated&&answer===String(j);const correct=annotated&&mark?.correctIndex===j;
                return <li key={j} className="flex items-start gap-1.5"><span className={selected?"practice-circled":"shrink-0"}>({String.fromCharCode(97+j)})</span><span>{renderMathLabel(part.text)}</span>{correct&&<span className="practice-correct-mark flex shrink-0 items-center gap-1"><Check size={15}/><span className="sr-only">Correct answer</span></span>}{selected&&mark?.correctIndex!=null&&!correct&&<span className="practice-wrong-mark flex shrink-0 items-center gap-1"><X size={15}/><span className="sr-only">Incorrect</span></span>}</li>
              })}</ul>}
              {annotated&&<div className="practice-response mt-3 border-l-2 border-slate-300 pl-3">
                {question.multipleChoice?<p><strong>Student answer:</strong> {answer!==undefined && question.parts[Number(answer)]?renderMathLabel(question.parts[Number(answer)].text):"Not answered"}</p>:<div><strong>Student answer:</strong> <p className="mt-1 whitespace-pre-wrap break-words">{answer?.trim()||"Not answered"}</p></div>}
                {mark?.correctIndex!=null?<><p className="mt-1"><strong>Correct answer:</strong> {renderMathLabel(question.parts[mark.correctIndex]?.text??"")}</p><p className="mt-1 font-bold">Marks: {mark.earned}/{mark.possible} · {mark.status}</p>{mark.explanation&&<p className="mt-1 text-xs">{renderMathLabel(mark.explanation)}</p>}</>:<p className="mt-1 text-xs font-semibold">{answer?.trim()?"Needs teacher marking; verified answer key not available.":"Not attempted; verified answer key not available."} Marks: ____</p>}
              </div>}
            </div></li>;
          })}
        </ol>
      </article>
    </>}
  </section>;
}
