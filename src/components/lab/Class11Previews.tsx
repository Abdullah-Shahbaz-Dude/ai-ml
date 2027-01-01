import type { ReactNode } from "react";
const teal="#0d9488",blue="#2563eb",amber="#b45309",slate="#64748b",navy="#1e293b";
const p=(d:string,color=teal,w=2.4)=><path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round"/>;
const r=(x:number,y:number,w:number,h:number,color=teal)=><rect x={x} y={y} width={w} height={h} rx="4" fill={color} fillOpacity=".18" stroke={color} strokeWidth="1.6"/>;
const c=(x:number,y:number,n=4,color=teal)=><circle cx={x} cy={y} r={n} fill={color}/>;
const t=(x:number,y:number,s:string,color=navy)=><text x={x} y={y} fill={color} fontSize="10" textAnchor="middle" fontWeight="600">{s}</text>;
const axes=()=>p("M20 94H220M113 106V13",slate,1);
const bar=(x:number,h:number,color=teal)=>r(x,100-h,18,h,color);
const frame=(a:()=>ReactNode)=>()=> <g>{a()}</g>;
const P:Record<string,()=>ReactNode>={
"complex-polar":frame(()=> <>{axes()}<circle cx="113" cy="63" r="41" fill="none" stroke={slate} strokeDasharray="4 4"/>{p("M113 63L146 38",teal,3)}{c(146,38)}{t(156,28,"r, θ")}</>),
"root-graph":frame(()=> <>{axes()}{p("M113 94Q133 57 211 43")}{p("M75 85Q95 48 174 34",blue)}{t(172,22,"√x")}</>),
"absolute-quadratic":frame(()=> <>{axes()}{p("M25 19Q113 145 202 19",slate)}{p("M25 19Q57 66 69 94Q113 30 158 94Q178 47 202 19",teal,3)}{t(113,19,"|f(x)|")}</>),
"determinant":frame(()=> <>{axes()}<polygon points="113,94 161,94 199,34 151,34" fill={teal} fillOpacity=".2" stroke={teal}/>{p("M113 94H161M113 94L151 34",blue,3)}{t(177,27,"det A")}</>),
"partial-fractions":frame(()=> <>{r(14,24,83,53)}{t(55,46,"A")}{p("M30 52H80",navy,1)}{t(55,66,"x − a")}{t(113,53,"+")}{r(130,24,83,53,blue)}{t(170,46,"B")}{p("M146 52H196",navy,1)}{t(170,66,"x − b")}</>),
"geometric-series":frame(()=> <>{p("M20 100H222",slate,1)}{[72,45,28,18,11,7].map((h,i)=> <g key={i}>{bar(25+i*31,h)}{t(34+i*31,113,String(i+1))}</g>)}{t(120,17,"a, ar, ar², …")}</>),
"counting":frame(()=> <>{[["A","B"],["B","A"],["A","C"],["C","A"]].map(([a,b],i)=><g key={i}>{r(20+i*53,22,22,27)}{r(44+i*53,22,22,27,blue)}{t(31+i*53,39,a)}{t(55+i*53,39,b)}</g>)}{p("M20 62H220",slate,1)}{t(120,83,"AB = BA?")}</>),
"pascal":frame(()=> <>{[[1],[1,1],[1,2,1],[1,3,3,1]].map((row,i)=>row.map((v,j)=><g key={i+"-"+j}>{c(120+(j-i/2)*34,19+i*26,12,i===3?teal:slate)}<text x={120+(j-i/2)*34} y={23+i*26} fill="white" textAnchor="middle" fontSize="10">{v}</text></g>))}</>),
"remainder":frame(()=> <>{axes()}{p("M30 23C76 28 78 111 114 94S178 18 209 55")}{c(114,94,5,amber)}{t(172,20,"P(a) = 0?")}</>),
"unit-circle":frame(()=> <>{axes()}<circle cx="113" cy="63" r="40" stroke={slate} fill="none"/>{p("M113 63H143V36L113 63",teal,2.5)}{c(143,36)}{t(140,77,"cos θ")}{t(168,51,"sin θ")}</>),
"trig-graph":frame(()=> <>{axes()}{p("M20 62C40 15 61 15 83 62S125 109 145 62S188 15 210 62",teal,2.6)}{t(120,17,"sin θ")}</>),
"limit":frame(()=> <>{axes()}{p("M24 100L105 57M118 50L210 9",teal,2.6)}<circle cx="112" cy="53" r="5" fill="white" stroke={amber} strokeWidth="2"/>{p("M74 72L99 59M148 35L124 47",blue,2)}{t(114,24,"limit")}</>),
"optimization":frame(()=> <>{r(20,36,94,46)}{r(130,20,74,74,blue)}{t(67,62,"A₁")}{t(167,61,"A₂")}{t(120,111,"same perimeter")}</>),
"cross-product":frame(()=> <>{axes()}<polygon points="113,94 179,94 213,37 147,37" fill={teal} fillOpacity=".15" stroke={teal}/>{p("M113 94H179M113 94L147 37",blue,2.6)}{t(181,108,"A")}{t(157,29,"B")}</>),
"uncertainty":frame(()=> <>{r(24,34,192,30,slate)}{Array.from({length:11},(_,i)=><g key={i}>{p("M"+(32+i*17)+" 34V"+(i%5===0?53:44),navy,1)}</g>)}{p("M84 75H146M84 70V80M146 70V80",amber,2.5)}{t(115,98,"x ± Δx")}</>),
"collision":frame(()=> <>{r(23,43,51,29)}{r(164,43,51,29,blue)}{c(34,78,6,navy)}{c(64,78,6,navy)}{c(174,78,6,navy)}{c(204,78,6,navy)}{p("M76 55H119L110 48M163 55H127L136 62",amber,2.5)}{p("M13 87H225",slate,1)}</>),
"inertia":frame(()=> <>{r(21,56,198,7,slate)}{c(120,60,6,navy)}{c(55,60,13,teal)}{c(185,60,13,teal)}{p("M120 31H185M120 25V37M185 25V37",blue,2)}{t(153,22,"r")}{t(120,97,"I = Σmr²")}</>),
"variable-work":frame(()=> <>{axes()}<polygon points="20,94 20,70 200,20 200,94" fill={teal} fillOpacity=".22"/>{p("M20 70L200 20")}{t(118,76,"area = W")}</>),
"buoyancy":frame(()=> <>{r(20,48,200,58,blue)}{r(92,25,56,65)}{p("M120 65V15L114 21M120 65V95L126 89",amber,2.5)}{t(150,19,"Fᵦ")}{t(160,97,"mg")}</>),
"first-law":frame(()=> <>{r(75,24,90,79)}{r(85,34,70,16,slate)}{p("M120 34V13M35 65H75M165 54H206",amber,3)}{t(47,55,"Q")}{t(203,44,"W")}{t(120,80,"ΔU")}</>),
"standing-wave":frame(()=> <>{p("M15 62H225",slate,1)}{p("M15 62Q50 10 85 62T155 62T225 62",teal,2.7)}{p("M15 62Q50 114 85 62T155 62T225 62",blue,2)}{[15,85,155,225].map(x=><g key={x}>{c(x,62,4,amber)}</g>)}{t(120,18,"nodes & antinodes")}</>),
"malus":frame(()=> <>{p("M18 58H221",slate,1)}{r(64,25,18,69,blue)}{r(156,25,18,69,teal)}{p("M70 40V80M161 77L171 44",navy,2.5)}{t(120,18,"θ")}{t(120,105,"I = I₀ cos² θ")}</>),
"ohm":frame(()=> <>{p("M40 36H95L100 29L110 43L120 29L130 43L140 29L145 36H200V91H130M111 91H40V36",teal,2.5)}{p("M111 78V104M130 85V97",navy,2.5)}{t(120,18,"R")}{t(164,76,"I")}</>),
"flux":frame(()=> <>{[24,48,72,96].map(y=><g key={y}>{p("M15 "+y+"H218",blue,1.3)}</g>)}<polygon points="81,20 146,35 162,98 97,82" fill={teal} fillOpacity=".35" stroke={teal} strokeWidth="2"/>{p("M120 60L178 43",amber,3)}{t(185,35,"n")}</>),
"time-dilation":frame(()=> <>{[65,175].map((x,i)=><g key={x}><circle cx={x} cy="58" r="30" fill="none" stroke={i?blue:teal} strokeWidth="2.5"/>{p("M"+x+" 58V35M"+x+" 58L"+(x+18)+" "+(i?51:78),navy,2)}{c(x,58,3,navy)}</g>)}{t(65,103,"Δτ")}{t(175,103,"Δt")}</>),
"half-life":frame(()=> <>{p("M20 100H221M20 100V15",slate,1)}{p("M20 20Q60 85 105 92T221 100",teal,2.7)}{[48,76,104].map(x=><g key={x}>{p("M"+x+" 100V25",slate,1)}</g>)}{t(144,20,"N = N₀/2ⁿ")}</>),
"sdlc":frame(()=> <>{["Plan","Design","Build","Test"].map((a,i)=><g key={a}>{r(10+i*57,40,48,36,i===3?blue:teal)}{t(34+i*57,62,a)}{i<3&&p("M"+(58+i*57)+" 58h9",navy,1.4)}</g>)}{p("M202 77Q120 110 34 77",amber,1.8)}</>),
"project-timeline":frame(()=> <>{[["A",30,65],["B",95,80],["C",95,48]].map(([a,x,w],i)=><g key={a}>{t(20,35+i*27,String(a))}{r(Number(x),21+i*27,Number(w),19,i===2?blue:teal)}</g>)}{p("M25 107H220",slate,1)}</>),
"python-expression":frame(()=> <>{r(23,21,194,31)}{t(120,41,"2 + 3 × 4")}{p("M120 53V73",blue,2)}{r(85,74,70,28,blue)}{t(120,92,"14")}</>),
"python-loop":frame(()=> <>{[1,2,3,4].map((v,i)=><g key={v}>{r(18+i*55,32,43,38)}{t(39+i*55,48,"i="+v)}{t(39+i*55,64,"Σ="+v*(v+1)/2)}</g>)}{t(120,99,"for i in range")}</>),
"python-objects":frame(()=> <>{r(80,12,80,35)}{t(120,33,"Class")}{p("M120 47V59H48V73M120 59H192V73",slate,2)}{r(14,73,68,33,blue)}{r(158,73,68,33,blue)}{t(48,94,"instance A")}{t(192,94,"instance B")}</>),
"binary-search":frame(()=> <>{[3,8,12,17,23,31,42].map((v,i)=><g key={v}>{r(13+i*31,40,26,36,i>3?teal:slate)}{t(26+i*31,62,String(v))}</g>)}{p("M122 19V38",amber,3)}{t(122,13,"mid")}{t(175,96,"search right")}</>),
"stack-queue":frame(()=> <>{[0,1,2].map(i=><g key={i}>{r(38,18+i*27,55,23)}{t(65,34+i*27,String(3-i))}{r(112+i*36,47,33,35,blue)}{t(128+i*36,69,String(i+1))}</g>)}{t(65,108,"LIFO")}{t(162,108,"FIFO")}</>),
"stats-outlier":frame(()=> <>{p("M14 98H226",slate,1)}{[38,40,39,41,83].map((v,i)=><g key={i}>{bar(25+i*42,v,i===4?amber:teal)}</g>)}{p("M12 54H225",blue,2)}{t(120,16,"mean vs median")}</>),
"cloud-capacity":frame(()=> <>{[22,82,142].map((x,i)=><g key={x}>{r(x,21,48,55)}{p("M"+(x+7)+" 38h34M"+(x+7)+" 52h34",teal,1.5)}{c(x+38,65,3,i===2?amber:teal)}</g>)}{p("M120 87V104",slate,2)}{t(120,115,"capacity")}</>),
"digital-citizenship":frame(()=> <>{r(21,24,87,67)}{t(64,46,"Share?")}{p("M46 62L58 74L82 52",teal,3)}{r(132,24,87,67,amber)}{p("M155 50L196 74M155 74L196 50",amber,3)}{t(175,42,"Pause")}</>),
"source-check":frame(()=> <>{r(30,12,95,94,slate)}{p("M43 26H112M43 40H112M43 54H112M43 68H91",slate,2)}<circle cx="145" cy="65" r="23" fill={teal} fillOpacity=".13" stroke={teal} strokeWidth="2.5"/>{p("M162 82L190 107",teal,5)}{t(166,22,"Evidence?")}</>),
"break-even":frame(()=> <>{p("M20 100H223M20 100V12",slate,1)}{p("M20 100L210 16",blue,2.6)}{p("M20 67L210 43",amber,2.6)}{c(125,54,5,teal)}{t(150,83,"break-even")}</>),
};
export const CLASS11_PREVIEWS:Record<string,()=>ReactNode>=Object.fromEntries(Object.entries(P).map(([id,preview])=>["class11-"+id,preview]));
