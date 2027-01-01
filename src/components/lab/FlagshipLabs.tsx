"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { Play, Pause, RotateCcw, ArrowRight } from "lucide-react";
import { CartesianGrid, cartesianFrame } from "./CartesianGrid";

const panel = "rounded-2xl border border-slate-200 bg-white dark:border-neutral-800 dark:bg-neutral-900";
const button = "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-bold hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-teal-600 dark:border-neutral-700 dark:hover:bg-neutral-800";
const selected = "border-teal-700 bg-teal-700 text-white hover:bg-teal-800 dark:border-[#00D2B4] dark:bg-[#00D2B4] dark:text-slate-950";
const fmt = (v: number, digits = 2) => Number(v.toFixed(digits)).toString();

function Intro({title, topic, question, links}: {title:string;topic:string;question:string;links:{href:string;label:string}[]}) {
  return <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
    <div className="max-w-3xl min-w-0"><p className="text-xs font-bold uppercase tracking-wide text-teal-700 dark:text-[#00D2B4]">{topic}</p><h1 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">{title}</h1><p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">{question}</p></div>
    <div className="flex flex-wrap gap-2">{links.map(l=><Link key={l.href} href={l.href} prefetch={false} className={button}>{l.label}<ArrowRight size={15}/></Link>)}</div>
  </header>;
}
function Slider({label, value, unit, min, max, step, onChange}: {label:string;value:number;unit?:string;min:number;max:number;step:number;onChange:(v:number)=>void}) {
  const id=useId();
  return <div className="space-y-1"><div className="flex items-center justify-between gap-2 text-sm"><label htmlFor={id} className="font-semibold">{label}</label><output htmlFor={id} className="shrink-0 font-mono text-teal-700 dark:text-[#00D2B4]">{fmt(value)}{unit?" "+unit:""}</output></div><input className="block w-full cursor-pointer accent-teal-700 dark:accent-[#00D2B4]" id={id} aria-label={label} type="range" min={min} max={max} step={step} value={value} onChange={e=>onChange(Number(e.target.value))}/></div>;
}
function Stat({title,value,detail}: {title:string;value:string;detail:string}) {
  return <div className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-neutral-800 dark:bg-neutral-950"><p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{title}</p><p className="mt-1 break-words font-mono text-base font-black text-teal-700 dark:text-[#00D2B4] sm:text-xl">{value}</p><p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{detail}</p></div>;
}
function Insight({children}: {children:React.ReactNode}) {return <div className="rounded-xl border-l-4 border-teal-600 bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-700 dark:bg-neutral-950 dark:text-slate-200">{children}</div>}

export function CircularMotionFlagship() {
  const [radius,setRadius]=useState(3), [speed,setSpeed]=useState(3), [angle,setAngle]=useState(0), [playing,setPlaying]=useState(false);
  const omega=speed/radius, acceleration=speed*speed/radius, period=2*Math.PI/omega;
  useEffect(()=>{if(!playing)return;let frame=0, last=0;const update=(time:number)=>{if(last)setAngle(a=>(a+omega*Math.min((time-last)/1000,0.1))%(2*Math.PI));last=time;frame=requestAnimationFrame(update)};frame=requestAnimationFrame(update);return()=>cancelAnimationFrame(frame)},[playing,omega]);
  const id=useId().replace(/:/g,""), center={x:230,y:173}, r=27*radius, x=center.x+r*Math.cos(angle), y=center.y-r*Math.sin(angle);
  const tangent={x:-Math.sin(angle),y:-Math.cos(angle)}, inward={x:-Math.cos(angle),y:Math.sin(angle)};
  const vLength=34+speed*5, aLength=Math.min(r-5,22+acceleration*5);
  const motionReset=()=>{setPlaying(false);setRadius(3);setSpeed(3);setAngle(0)};
  return <div data-testid="circular-motion-lab">
    <Intro title="Circular motion: why does velocity turn?" topic="Class 11 Physics • Chapter 3 • Sections 3.1–3.2" question="Imagine a rider moving at constant speed around a circular track. The speedometer stays steady, but the direction changes. Which way is the acceleration?" links={[{href:"/academy/11th/physics/circular-and-rotational-motion/3-2-centripetal-force",label:"Read centripetal force"}]}/>
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(245px,1fr)]">
      <div className={panel+" p-3 sm:p-5"}>
        <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-bold">Top view • circular track</p><span className="text-xs text-slate-500 dark:text-slate-400">Motion at simulated real time</span></div>
        <svg viewBox="0 0 460 350" className="mt-2 w-full rounded-xl bg-slate-50 dark:bg-neutral-950" role="img" aria-label="Circular track showing a moving rider with tangential velocity and inward acceleration">
          <defs><pattern id={id+"grid"} width="23" height="23" patternUnits="userSpaceOnUse"><path d="M23 0H0V23" fill="none" stroke="currentColor" opacity=".08"/></pattern><marker id={id+"v"} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#0891b2"/></marker><marker id={id+"a"} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#f97316"/></marker></defs>
          <rect width="460" height="350" fill={"url(#"+id+"grid)"}/>
          <circle cx={center.x} cy={center.y} r={r} fill="#94a3b8" fillOpacity=".09" stroke="#64748b" strokeWidth="18" strokeOpacity=".32"/>
          <circle cx={center.x} cy={center.y} r={r} fill="none" stroke="#64748b" strokeWidth="1.2" strokeDasharray="4 5"/>
          <line x1={center.x} y1={center.y} x2={x} y2={y} stroke="#64748b" strokeWidth="2" strokeDasharray="4 4"/>
          <circle cx={center.x} cy={center.y} r="4" fill="#64748b"/><text x={center.x} y={center.y+17} fontSize="11" textAnchor="middle" fill="currentColor">centre</text>
          <line x1={x} y1={y} x2={x+tangent.x*vLength} y2={y+tangent.y*vLength} stroke="#0891b2" strokeWidth="3.2" markerEnd={"url(#"+id+"v)"}/>
          <line x1={x} y1={y} x2={x+inward.x*aLength} y2={y+inward.y*aLength} stroke="#f97316" strokeWidth="3.2" markerEnd={"url(#"+id+"a)"}/>
          <g transform={`translate(${x},${y}) rotate(${-angle*180/Math.PI-90})`}><rect x="-12" y="-7" width="24" height="14" rx="5" fill="#0f766e" stroke="#fff" strokeWidth="1.5"/><rect x="-8" y="-5" width="10" height="10" rx="2" fill="#99f6e4"/><path d="M6 -4L10 0L6 4Z" fill="white"/></g>
          <text x="20" y="26" fontSize="12" fontWeight="700" fill="currentColor">θ = {fmt(angle*180/Math.PI,0)}°</text>
          <line x1="22" y1="325" x2="49" y2="325" stroke="currentColor" strokeWidth="2"/><text x="56" y="329" fontSize="11" fill="currentColor">1 m</text>
        </svg>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold"><span className="text-cyan-700 dark:text-cyan-300">━━ Tangential velocity v</span><span className="text-orange-700 dark:text-orange-300">━━ Inward centripetal acceleration a</span><span className="text-slate-500">- - Radius r</span><span className="text-slate-500">Arrow lengths illustrative</span></div>
      </div>
      <div className={panel+" space-y-5 p-4 sm:p-5"}>
        <h2 className="font-bold">Change the experiment</h2>
        <Slider label="Track radius" value={radius} min={1} max={5} step={.5} unit="m" onChange={setRadius}/>
        <Slider label="Tangential speed" value={speed} min={1} max={6} step={.5} unit="m/s" onChange={setSpeed}/>
        <Slider label="Angular position" value={angle*180/Math.PI} min={0} max={359} step={1} unit="°" onChange={v=>{setPlaying(false);setAngle(v*Math.PI/180)}}/>
        <div className="flex flex-wrap gap-2"><button className={button+" "+selected} onClick={()=>setPlaying(p=>!p)}>{playing?<Pause size={17}/>:<Play size={17}/>} {playing?"Pause":"Play"}</button><button className={button} onClick={motionReset}><RotateCcw size={16}/>Reset</button></div>
        <Insight><strong>Try it:</strong> Double the speed from 3 to 6 m/s at radius 3 m. Notice how the acceleration changes by a factor of four, while its direction always points inward.</Insight>
      </div>
    </div>
    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
      <Stat title="Angular speed ω" value={fmt(omega)+" rad/s"} detail="ω = v/r"/>
      <Stat title="Centripetal acceleration" value={fmt(acceleration)+" m/s²"} detail="a = v²/r"/>
      <Stat title="Period T" value={fmt(period)+" s"} detail="T = 2πr/v"/>
      <Stat title="Full-circle distance" value={fmt(2*Math.PI*radius)+" m"} detail="s = 2πr"/>
    </div>
    <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">The radius and acceleration are perpendicular to velocity at every point. A net inward force keeps the rider on the curve; it does not increase the speed in uniform circular motion.</p>
  </div>
}

export function QuadraticFlagship() {
  const [a,setA]=useState(1),[h,setH]=useState(0),[k,setK]=useState(0),[d,setD]=useState(2),[branch,setBranch]=useState<"both"|"left"|"right">("both");
  const fn=(x:number)=>a*(x-h)**2+k, output=fn(h+d), bounds=Math.max(4,Math.ceil((Math.max(Math.abs(h-d),Math.abs(h+d),Math.abs(k),Math.abs(output))+1.2)/2)*2),size=360;
  const frame=cartesianFrame({xmin:-bounds,xmax:bounds,ymin:-bounds,ymax:bounds,left:36,right:336,top:20,bottom:320}),{X,Y}=frame;
  const path=(f:(t:number)=>[number,number],lo:number,hi:number)=>Array.from({length:161},(_,i)=>{const [x,y]=f(lo+(hi-lo)*i/160);return `${i?"L":"M"}${X(x).toFixed(2)},${Y(y).toFixed(2)}`}).join(" ");
  const id=useId().replace(/:/g,"");
  const signed=(n:number)=>n<0?"− "+fmt(-n):"+ "+fmt(n);
  const inverse=branch==="both"?"Not a function":"f⁻¹(y) = "+fmt(h)+(branch==="left"?" − ":" + ")+"√((y "+signed(-k)+") / "+fmt(a)+")";
  return <div data-testid="quadratic-function-lab">
    <Intro title="Quadratic functions & their inverses" topic="Class 11 Mathematics • Chapter 3 • Sections 3.1–3.2" question="Two inputs at equal distances from a parabola's vertex produce the same output. Can we reverse the process without being given a side?" links={[{href:"/academy/11th/math/theory-of-quadratic-functions/3-1-quadratic-function-basics",label:"Quadratic functions"},{href:"/academy/11th/math/theory-of-quadratic-functions/3-2-inverse-of-quadratic",label:"Inverse lesson"}]}/>
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(245px,1fr)]">
      <div className={panel+" p-3 sm:p-4"}>
        <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-bold">Graph & reflection</p><p className="font-mono text-sm font-bold text-teal-700 dark:text-[#00D2B4]">f(x) = {fmt(a)}(x {signed(-h)})² {signed(k)}</p></div>
        <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto mt-2 w-full max-w-[640px] rounded-lg bg-slate-50 dark:bg-neutral-950" aria-label="Graph of quadratic function, horizontal output test, and inverse reflection" role="img">
          <defs><clipPath id={id}><rect x={frame.left} y={frame.top} width={frame.right-frame.left} height={frame.bottom-frame.top}/></clipPath></defs>
          <CartesianGrid frame={frame} xLabel="x" yLabel="y" xTicks={7} yTicks={7}/>
          <g clipPath={"url(#"+id+")"}>
            <path d={path(t=>[t,t],-bounds,bounds)} stroke="#64748b" strokeDasharray="4 4" strokeWidth="1.3" fill="none"/>
            <path d={path(x=>[x,fn(x)],-bounds,bounds)} fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeDasharray={branch==="both"?undefined:"4 4"} opacity={branch==="both"?1:.65}/>
            <path d={path(x=>[x,fn(x)],branch==="right"?h:-bounds,branch==="left"?h:bounds)} stroke="#0d9488" fill="none" strokeWidth="3" />
            {branch!=="both"&&<path d={path(x=>[fn(x),x],branch==="right"?h:-bounds,branch==="left"?h:bounds)} fill="none" stroke="#d97706" strokeWidth="3"/>}
            <path d={`M${frame.left} ${Y(output)}H${frame.right}`} stroke="#64748b" strokeWidth="1.5" strokeDasharray="5 3"/>
            <path d={`M${X(h)} ${frame.top}V${frame.bottom}`} stroke="#0d9488" strokeWidth="1.2" strokeDasharray="3 4"/>
            <circle data-plot-point="vertex" data-x={h} data-y={k} cx={X(h)} cy={Y(k)} r="4" fill="#0d9488"/>
            {(branch==="both"?[h-d,h+d]:[branch==="left"?h-d:h+d]).map((x,i)=><g key={i}><circle data-plot-point="output" data-x={x} data-y={output} cx={X(x)} cy={Y(output)} r="4.5" stroke="white" strokeWidth="1.5" fill="#0d9488"/>{branch!=="both"&&<circle data-plot-point="inverse" data-x={output} data-y={x} cx={X(output)} cy={Y(x)} r="4.5" stroke="white" strokeWidth="1.5" fill="#d97706"/>}</g>)}
          </g>
        </svg>
        <div className="flex flex-wrap gap-3 text-xs font-semibold"><span className="text-teal-700 dark:text-[#00D2B4]">━━ f(x)</span><span className="text-amber-700 dark:text-amber-300">━━ inverse (after restriction)</span><span className="text-slate-500">- - y=x / output test</span></div>
        <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">The view adjusts to keep selected points visible; both axes share the same scale.</p>
      </div>
      <div className={panel+" space-y-4 p-4 sm:p-5"}>
        <h2 className="font-bold">1. Change the parabola</h2>
        <Slider label="Curvature (a)" value={a} min={-2} max={2} step={.5} onChange={v=>setA(v===0?(a>0?-.5:.5):v)}/>
        <p className="text-xs text-slate-500">a ≠ 0 for a quadratic; the slider skips zero.</p>
        <Slider label="Vertex horizontal (h)" value={h} min={-3} max={3} step={.5} onChange={setH}/>
        <Slider label="Vertex vertical (k)" value={k} min={-3} max={3} step={.5} onChange={setK}/>
        <Slider label="Distance from vertex" value={d} min={.5} max={2.5} step={.5} onChange={setD}/>
        <h2 className="border-t border-slate-200 pt-3 text-sm font-bold dark:border-neutral-800">2. Choose allowed inputs</h2>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-1">{(["both","left","right"] as const).map(b=><button key={b} aria-pressed={branch===b} className={button+(b===branch?" "+selected:"")} onClick={()=>setBranch(b)}>{b==="both"?"Both sides":b==="left"?"Left (x ≤ h)":"Right (x ≥ h)"}</button>)}</div>
        <button className={button} onClick={()=>{setA(1);setH(0);setK(0);setD(2);setBranch("both")}}><RotateCcw size={15}/>Reset</button>
      </div>
    </div>
    <div className="mt-4 grid gap-3 sm:grid-cols-3"><Stat title="Vertex" value={`(${fmt(h)}, ${fmt(k)})`} detail={a>0?"Minimum; opens upward":"Maximum; opens downward"}/><Stat title="Test output f(x)" value={fmt(output)} detail={branch==="both"?`Both x = ${fmt(h-d)} and ${fmt(h+d)} produce this`:`Only x = ${fmt(branch==="left"?h-d:h+d)} is allowed`}/><Stat title="Reverse operation" value={branch==="both"?"Two possible inputs":fmt(branch==="left"?h-d:h+d)} detail={branch==="both"?"Not one-to-one":"Exactly one allowed input"}/></div>
    <div className="mt-4"><Insight>{branch==="both"?<><strong>Try it:</strong> Select the right branch. The two intersections become one, so the inverse becomes a function.</>:<><strong>{inverse}</strong><br/>The amber graph reflects the chosen green branch across y=x. Its domain is {a>0?"y ≥ k":"y ≤ k"}, the range of the original quadratic. Its output is restricted to {branch==="left"?"x ≤ h":"x ≥ h"}.</>}</Insight></div>
  </div>
}

type Point={x:number;y:number;label:0|1};
type Model={wx:number;wy:number;b:number;steps:number};
function classify(m:Model,x:number,y:number){const z=m.wx*x+m.wy*y+m.b;return 1/(1+Math.exp(-z))}
function sample(kind:"linear"|"xor"):Point[]{return Array.from({length:64},(_,i)=>{const x=-1.75+(i%8)*.5+Math.sin(i*19)*.09,y=-1.75+Math.floor(i/8)*.5+Math.cos(i*13)*.09;return {x,y,label:(kind==="linear"?x+y>.15:x*y>0)?1:0}})}
function train(m:Model,pts:Point[]):Model {let dx=0,dy=0,db=0;for(const p of pts){const e=classify(m,p.x,p.y)-p.label;dx+=e*p.x;dy+=e*p.y;db+=e}return {wx:m.wx-.4*dx/pts.length,wy:m.wy-.4*dy/pts.length,b:m.b-.4*db/pts.length,steps:m.steps+1}}
const initialModel:Model={wx:.4,wy:-.4,b:.1,steps:0};
export function DecisionBoundaryFlagship() {
  const [kind,setKind]=useState<"linear"|"xor">("linear"),[model,setModel]=useState<Model>(initialModel),[training,setTraining]=useState(false),[threshold,setThreshold]=useState(.5);
  const pts=sample(kind), score=pts.filter(p=>(classify(model,p.x,p.y)>=threshold?1:0)===p.label).length,loss=-pts.reduce((s,p)=>{const prob=Math.max(1e-9,Math.min(1-1e-9,classify(model,p.x,p.y)));return s+p.label*Math.log(prob)+(1-p.label)*Math.log(1-prob)},0)/pts.length;
  useEffect(()=>{if(!training)return;const timer=setInterval(()=>setModel(m=>{if(m.steps>=200)return m;return train(m,sample(kind))}),100);return()=>clearInterval(timer)},[training,kind]);
  useEffect(()=>{if(model.steps>=200&&training)setTraining(false)},[model.steps,training]);
  const choose=(next:typeof kind)=>{setTraining(false);setKind(next);setModel(initialModel);setThreshold(.5)};
  const size=320,X=(x:number)=>size/2+x*70,Y=(y:number)=>size/2-y*70;
  const normSquared=model.wx**2+model.wy**2, intercept=Math.log(threshold/(1-threshold))-model.b;
  const bx=normSquared>1e-12?intercept*model.wx/normSquared:0, by=normSquared>1e-12?intercept*model.wy/normSquared:0;
  const ux=normSquared>1e-12?-model.wy/Math.sqrt(normSquared):0, uy=normSquared>1e-12?model.wx/Math.sqrt(normSquared):0;
  return <div data-testid="decision-boundary-lab">
    <Intro title="How does a classifier learn a boundary?" topic="Machine Learning • Supervised learning • Binary classification" question="The circles and squares are labeled examples. Train a simple logistic classifier to divide the plane into two regions, then try a dataset it cannot separate with one straight line." links={[{href:"/ai-ml/machine-learning/supervised-learning/classification/1-1-training-a-binary-classifier",label:"Read classification"}]}/>
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(245px,1fr)]">
      <div className={panel+" p-3 sm:p-5"}>
        <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-bold">Training data & predicted regions</p><span className="text-xs text-slate-500">64 fixed toy points</span></div>
        <svg className="mx-auto mt-2 w-full max-w-[620px] rounded-lg border border-slate-200 dark:border-neutral-800" viewBox="0 0 320 320" role="img" aria-label="Blue and amber regions showing predicted classes with circle and square training examples">
          {Array.from({length:400},(_,i)=>{const x=i%20,y=Math.floor(i/20),p=classify(model,(x*16+8-160)/70,(160-y*16-8)/70);return <rect key={i} x={x*16} y={y*16} width="16.2" height="16.2" fill={p>=threshold?"#bfdbfe":"#fde68a"}/>})}
          <g stroke="#334155" strokeOpacity=".5" strokeWidth="1"><path d="M160 0V320M0 160H320"/></g>
          {normSquared>1e-12&&<line x1={X(bx+ux*10)} y1={Y(by+uy*10)} x2={X(bx-ux*10)} y2={Y(by-uy*10)} stroke="#334155" strokeWidth="2.4"/>}
          {pts.map((p,i)=>p.label?<circle key={i} cx={X(p.x)} cy={Y(p.y)} r="5" stroke="#fff" strokeWidth="1.5" fill="#1d4ed8"/>:<rect key={i} x={X(p.x)-4.7} y={Y(p.y)-4.7} width="9.4" height="9.4" rx="1.5" stroke="#fff" strokeWidth="1.5" fill="#b45309"/>)}
          <text x="308" y="151" textAnchor="end" fontSize="10" fill="#334155">x₁</text><text x="166" y="12" fontSize="10" fill="#334155">x₂</text>
        </svg>
        <div className="mt-3 flex flex-wrap gap-4 text-xs font-semibold"><span className="text-blue-700 dark:text-blue-300">● Class 1</span><span className="text-amber-800 dark:text-amber-200">■ Class 0</span><span className="text-slate-600 dark:text-slate-300">Background shows predicted class; markers show actual labels.</span></div>
      </div>
      <div className={panel+" space-y-4 p-4 sm:p-5"}>
        <h2 className="font-bold">Choose the data</h2>
        <div className="flex flex-wrap gap-2">{(["linear","xor"] as const).map(k=><button key={k} className={button+(kind===k?" "+selected:"")} aria-pressed={kind===k} onClick={()=>choose(k)}>{k==="linear"?"Separable":"XOR (four groups)"}</button>)}</div>
        <h2 className="border-t border-slate-200 pt-3 font-bold dark:border-neutral-800">Train the model</h2>
        <div className="flex flex-wrap gap-2"><button className={button+" "+selected} disabled={model.steps>=200&&!training} onClick={()=>setTraining(t=>!t)}>{training?<Pause size={16}/>:<Play size={16}/>} {training?"Pause":"Train"}</button><button className={button} disabled={model.steps>=200} onClick={()=>{setTraining(false);setModel(m=>train(m,pts))}}>One step</button><button className={button} onClick={()=>choose(kind)}><RotateCcw size={15}/>Reset</button></div>
        <Slider label="Prediction threshold" value={threshold} min={.2} max={.8} step={.05} onChange={setThreshold}/>
        <p className="text-xs text-slate-500 dark:text-slate-400">Training uses binary cross-entropy; threshold only affects classification, not fitted weights. All calculations are local.</p>
        <Insight><strong>Try it:</strong> Train on the separable dataset. Then switch to XOR. One straight line cannot correctly split all four groups, even with more training.</Insight>
        <p className="break-words font-mono text-xs">score = {fmt(model.wx)}x₁ {model.wy<0?"−":"+"} {fmt(Math.abs(model.wy))}x₂ {model.b<0?"−":"+"} {fmt(Math.abs(model.b))}</p>
      </div>
    </div>
    <div className="mt-4 grid gap-3 sm:grid-cols-3"><Stat title="Training steps" value={String(model.steps)} detail="One full-batch gradient update per step"/><Stat title="Cross-entropy loss" value={loss.toFixed(3)} detail="Lower is better for these labels"/><Stat title="Training accuracy" value={fmt(score/pts.length*100,1)+"%"} detail={score+" / "+pts.length+" examples; not a test-set score"}/></div>
  </div>
}
