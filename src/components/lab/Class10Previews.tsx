import type { ReactNode } from "react";
const t="#0d9488", b="#2563eb", a="#d97706", g="#64748b", p="#94a3b8";
const L=(x1:number,y1:number,x2:number,y2:number,c=g,w=2)=><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth={w} strokeLinecap="round"/>;
const C=(x:number,y:number,r:number,c=t)=><circle cx={x} cy={y} r={r} fill={c}/>;
const O=(x:number,y:number,r:number,c=g)=><circle cx={x} cy={y} r={r} stroke={c} strokeWidth="2" fill="none"/>;
const R=(x:number,y:number,w:number,h:number,c=t)=><rect x={x} y={y} width={w} height={h} rx="4" fill={c}/>;
const T=(x:number,y:number,s:string,c=g,z=11)=><text x={x} y={y} fill={c} fontSize={z} textAnchor="middle" fontWeight="600">{s}</text>;
const P=(d:string,c=t,w=2.5)=><path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round"/>;
const axes=()=> <>{L(20,60,220,60)}{L(120,10,120,110)}</>;
export const CLASS10_PREVIEWS:Record<string,()=>ReactNode>={
"class10-complex":()=> <>{axes()}{L(120,60,175,24,t,3)}{L(120,60,175,96,a,3)}{C(175,24,4,t)}{C(175,96,4,a)}{T(191,23,"z",t)}{T(192,102,"z̄",a)}{T(216,54,"Re")}</>,
"class10-discriminant":()=> <>{axes()}{P("M37 12Q120 150 203 12")}{C(77,60,4,a)}{C(163,60,4,a)}{T(120,115,"b² − 4ac",t)}</>,
"class10-matrix-product":()=> <>{[0,1,2].map(j=><g key={j}>{[0,1,2,3].map(i=><g key={i}>{R(12+j*80+i%2*25,27+Math.floor(i/2)*25,22,22,i%2===j%2?t:p)}{T(23+j*80+i%2*25,42+Math.floor(i/2)*25,String(i+1),"white")}</g>)}</g>)}{T(79,55,"×")}{T(159,55,"=")}{T(120,109,"row × column")}</>,
"class10-absolute-value":()=> <>{axes()}{P("M46 16L120 85L194 16",t,3)}{C(120,85,4,a)}{T(175,99,"|x − h| + k",t)}</>,
"class10-rational-hole":()=> <>{axes()}{P("M28 97L203 18")}{C(139,47,6,"white")}{O(139,47,6,t)}{T(170,72,"hole",a)}</>,
"class10-vector-add":()=> <>{P("M35 88L112 35l-8 1m8-1-3 8",b)}{P("M112 35L200 72l-8-1m8 1-5-6",a)}{P("M35 88L200 72l-8-4m8 4-7 6",t)}{T(90,44,"A",b)}{T(170,40,"B",a)}{T(122,100,"A + B",t)}</>,
"class10-bearing":()=> <>{O(120,60,43)}{L(120,15,120,105)}{L(75,60,165,60)}{P("M120 60L157 30l-9 0m9 0-2 9",t,3)}{P("M120 35A25 25 0 0 1 139 44",a)}{T(120,13,"N")}{T(176,61,"E")}{T(120,117,"bearing clockwise")}</>,
"class10-chord":()=> <>{O(120,60,45)}{L(81,39,159,39,t,3)}{L(120,60,120,39,a)}{C(120,60,4,b)}{T(120,28,"chord",t)}</>,
"class10-sector":()=> <><path d="M120 63L120 18A45 45 0 0 1 159 85Z" fill={t} opacity=".44"/>{O(120,63,45)}{L(120,63,120,18)}{L(120,63,159,85)}{T(142,50,"θ",a)}{T(120,117,"sector area")}</>,
"class10-circumcircle":()=> <>{O(120,59,47,t)}{P("M120 12L80 82L158 86Z",b)}{P("M80 82L158 86M119 84L120 58",a)}{C(120,59,4,a)}{T(120,115,"circumcentre")}</>,
"class10-boxplot":()=> <>{L(22,80,218,80)}{L(35,55,204,55,t)}{L(35,44,35,66,t)}{L(204,44,204,66,t)}{R(82,31,78,48,p)}{L(123,31,123,79,a,3)}{T(123,20,"median",a)}{T(120,108,"quartiles")}</>,
"class10-conditional-probability":()=> <><circle cx="94" cy="54" r="42" fill={b} opacity=".28"/><circle cx="146" cy="54" r="42" fill={t} opacity=".45"/>{T(79,50,"A",b)}{T(161,50,"B",t)}{T(120,70,"A∩B",g)}{T(120,112,"P(A | B)")}</>,
"class10-specific-heat":()=> <>{R(68,24,34,69,p)}{R(72,67,26,22,b)}{R(138,24,34,69,p)}{R(142,38,26,51,a)}{T(85,108,"water",b)}{T(155,108,"metal",a)}</>,
"class10-conduction":()=> <>{Array.from({length:8},(_,i)=><g key={i}>{R(20+i*25,42,23,36,`hsl(${15+i*27} 75% 50%)`)}</g>)}{T(33,33,"hot",a)}{T(207,33,"cold",b)}{P("M30 94H210l-7-5m7 5-7 5",g)}</>,
"class10-waves":()=> <>{L(16,59,224,59)}{P("M16 59Q42 6 68 59T120 59T172 59T224 59",t,3)}{L(16,102,120,102,a)}{T(68,115,"λ",a)}</>,
"class10-sound":()=> <>{L(18,33,220,33)}{P("M18 33Q50 4 82 33T146 33T210 33",b)}{L(18,83,220,83)}{P("M18 83Q27 55 36 83T54 83T72 83T90 83T108 83T126 83T144 83T162 83T180 83T198 83T216 83",t)}{T(120,117,"low → high pitch")}</>,
"class10-refraction":()=> <><rect x="15" y="60" width="210" height="50" fill={b} opacity=".12"/>{L(15,60,225,60)}{L(120,8,120,112,p,1)}{P("M55 14L120 60L143 110",a,3)}{T(40,51,"air")}{T(60,86,"glass",b)}</>,
"class10-coulomb":()=> <>{C(68,62,18,a)}{T(68,67,"+","white",18)}{C(172,62,18,b)}{T(172,67,"−","white",18)}{P("M68 29H108l-7-5m7 5-7 5",t)}{P("M172 29H132l7-5m-7 5 7 5",t)}{L(68,100,172,100)}{T(120,114,"distance")}</>,
"class10-resistors":()=> <>{P("M30 30H210V93H30ZM30 61H210",g)}{R(92,18,56,25,t)}{R(92,49,56,25,a)}{T(120,35,"R₁","white")}{T(120,66,"R₂","white")}{T(120,110,"parallel circuit")}</>,
"class10-wire-field":()=> <>{[20,35,48].map(r=><g key={r}>{O(120,60,r,t)}</g>)}{C(120,60,10,b)}{T(120,64,"⊙","white",13)}{P("M168 66L168 54l-5 6m5-6 5 6",a,2)}</>,
"class10-transformer":()=> <><rect x="62" y="18" width="116" height="81" rx="9" stroke={g} strokeWidth="9" fill="none"/>{[3,5].map((n,j)=><g key={j}>{Array.from({length:n},(_,i)=><ellipse key={i} cx={j?178:62} cy={30+i*56/(n-1)} rx="16" ry="6" stroke={j?t:a} strokeWidth="2" fill="none"/>)}</g>)}{T(120,115,"turns ratio")}</>,
"class10-diode":()=> <>{P("M22 61H218",g,3)}<path d="M86 35L134 61L86 87Z" fill={t}/>{L(137,35,137,87,t,4)}{T(120,109,"forward bias")}</>,
"class10-half-life":()=> <>{L(24,12,24,94)}{L(24,94,220,94)}{P("M24 14Q64 50 105 73T219 92",t,3)}{C(105,73,4,a)}{T(153,30,"half-life",t)}</>,
"class10-planet-data":()=> <>{C(28,60,15,a)}{[57,82,103,134,168,210].map((x,i)=><g key={i}>{C(x,60,4+i*.8,i===2?b:t)}</g>)}{L(46,86,220,86)}{T(120,110,"planet distance")}</>,
"class10-fcfs":()=> <>{[5,3,2].map((n,i)=><g key={i}>{R(23+[0,90,144][i],40,n*18-2,42,[t,b,a][i])}{T(23+[45,117,162][i],65,"P"+(i+1),"white")}</g>)}{T(23,96,"0")}{T(113,96,"5")}{T(167,96,"8")}{T(203,96,"10")}{T(120,114,"CPU timeline")}</>,
"class10-file-path":()=> <>{R(86,8,68,25,t)}{T(120,25,"School","white")}{P("M120 33V48H54V62M120 48H186V62",g)}{R(22,62,64,24,b)}{R(154,62,64,24,b)}{T(54,78,"Math","white")}{T(186,78,"Computer","white",10)}{T(186,108,"program.py",g)}</>,
"class10-recovery":()=> <>{R(76,10,88,26,b)}{T(120,27,"Problem","white")}{P("M120 36V51H55V65M120 51H185V65",g)}{R(12,65,86,32,t)}{R(142,65,86,32,a)}{T(55,85,"Safe step","white")}{T(185,85,"Avoid harm","white",10)}</>,
"class10-operators":()=> <>{R(14,34,55,43,b)}{T(41,60,"7","white",17)}{R(92,34,55,43,a)}{T(120,60,"//","white",17)}{R(170,34,55,43,b)}{T(197,60,"3","white",17)}{T(120,106,"7 // 3 = 2",t,16)}</>,
"class10-conditionals":()=> <>{R(84,8,72,23,b)}{T(120,24,"score","white")}{P("M120 31V42M120 67V80H45V91M120 80V91M120 80H195V91",g)}<path d="M120 42L167 56L120 70L73 56Z" fill={a}/>{T(120,60,"test","white")}{[45,120,195].map((x,i)=><g key={x}>{R(x-30,91,60,21,i===1?t:p)}{T(x,105,["if","elif","else"][i],"white")}</g>)}</>,
"class10-loops":()=> <>{Array.from({length:5},(_,i)=><g key={i}>{R(17+i*42,32,34,35,i<3?t:p)}{T(34+i*42,55,String(i+1),"white",13)}</g>)}{T(120,95,"total = 1+2+3",t,14)}</>,
"class10-lists":()=> <>{[4,7,2,9].map((v,i)=><g key={i}>{R(20+i*50,30,43,43,i===1?t:b)}{T(41+i*50,57,String(v),"white",15)}{T(41+i*50,91,"["+i+"]")}</g>)}</>,
"class10-clean-data":()=> <>{["12","(missing)","12"," 9 "].map((v,i)=><g key={v+i}>{R(34,13+i*24,172,21,i===1?a:p)}{T(120,28+i*24,v,i===1?"white":g)}</g>)}</>,
"class10-confusion":()=> <>{[[8,t],[2,a],[10,a],[80,t]].map(([n,c],i)=><g key={i}>{R(50+i%2*72,16+Math.floor(i/2)*44,69,41,String(c))}{T(84+i%2*72,41+Math.floor(i/2)*44,String(n),"white",15)}</g>)}{T(120,115,"prediction vs actual")}</>,
"class10-label-data":()=> <>{C(55,40,22,b)}<path d="M120 17L95 62H145Z" fill={a}/>{C(183,40,22,b)}{T(55,83,"circle",t)}{T(120,83,"triangle",t)}{T(183,83,"?")}{T(120,112,"label examples")}</>,
"class10-ethical-business":()=> <>{R(73,12,94,27,b)}{T(120,29,"Decision","white")}{P("M120 39V58H46V77M120 58V77M120 58H194V77",g)}{["Consent","Rights","Trust"].map((v,i)=><g key={v}>{R(14+i*74,77,64,28,t)}{T(46+i*74,95,v,"white",10)}</g>)}</>,
};
