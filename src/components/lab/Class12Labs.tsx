"use client";

import { useState, type ReactNode } from "react";
import { Lab, Plot, Slider, Reset, Readout, Arrow, fmt, teal, blue, amber, gray, pale, plain, active, path, text } from "./Class9Labs";
import { CLASS12_LABS } from "./Class12LabManifest";
import { CartesianGrid, cartesianFrame } from "./CartesianGrid";

/** Offline, deliberately bounded classroom models. No device/network/database access. */
type Values = readonly number[];
type Value = [name:string, value:string, detail:string];
type Control = { label:string; initial:number; min:number; max:number; step?:number; unit?:string; choices?:readonly string[] };
type Trial = { controls:Control[]; visual:(v:Values)=>ReactNode; results:(v:Values)=>Value[]; question:string; challenge:string; explanation:string };
const slide=(label:string,initial:number,min:number,max:number,step=1,unit=""):Control=>({label,initial,min,max,step,unit});
const choose=(label:string,choices:readonly string[],initial=0):Control=>({label,initial,min:0,max:choices.length-1,choices});
const stepRange=(label:string,initial:number,max:number):Control=>slide(label,initial,0,max);
const arr=(count:number,fn:(i:number)=>number)=>Array.from({length:count},(_,i)=>fn(i));
const pct=(x:number)=>fmt(x*100,1)+"%";
const n=(x:number,d=2)=>fmt(x,d);
const degrees=(x:number)=>x*Math.PI/180;
const V=(label:string,children:ReactNode)=><Plot label={label}>{children}</Plot>;
const card=(x:number,y:number,w:number,h:number,label:string,sub:string,color=teal)=><g><rect x={x} y={y} width={w} height={h} rx="9" fill={color} fillOpacity=".09" stroke={color} strokeWidth="1.8"/>{text(x+w/2,y+h/2-2,label,color,13)}{text(x+w/2,y+h/2+17,sub,"currentColor",11)}</g>;
const line=(x1:number,y1:number,x2:number,y2:number,c=gray,w=2)=> <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth={w}/>;
const dot=(x:number,y:number,c=teal,r=5)=><circle cx={x} cy={y} r={r} fill={c} stroke="white" strokeWidth="1.5"/>;
type Bounds=[number,number,number,number];
function graph(b:Bounds,xLabel:string,yLabel:string,curves:{f:(x:number)=>number;color:string;range?:[number,number]}[],marks:(X:(x:number)=>number,Y:(y:number)=>number)=>ReactNode=()=>null) {
 const [x0,x1,y0,y1]=b;const frame=cartesianFrame({xmin:x0,xmax:x1,ymin:y0,ymax:y1,left:42,right:414,top:44,bottom:254}),{X,Y}=frame;
 return <><CartesianGrid frame={frame} xLabel={xLabel} yLabel={yLabel}/>{curves.map(({f,color,range},j)=>{const [a,z]=range??[x0,x1];let d="",pen=false;for(let i=0;i<=160;i++){const x=a+(z-a)*i/160,y=f(x);if(!Number.isFinite(y)||y<y0||y>y1){pen=false;continue;}d+=(pen?"L":"M")+X(x).toFixed(2)+" "+Y(y).toFixed(2);pen=true;}return <g key={"curve"+j}>{path(d,color,2.7)}</g>})}{marks(X,Y)}</>;
}
function bars(labels:string[],values:number[],colors:string[]=[],max=Math.max(1,...values)){
 return <>{line(40,246,420,246)}{labels.map((label,i)=>{const step=360/labels.length,x=50+step*i,w=Math.min(64,step-15),h=172*values[i]/max;return <g key={label}><rect x={x} y={246-h} width={w} height={h} rx="4" fill={colors[i]??teal} opacity=".85"/>{text(x+w/2,Math.max(29,236-h),n(values[i],2),colors[i]??teal,12)}{text(x+w/2,265,label,gray,10)}</g>})}</>;
}
function make(id:string,t:Trial) {
 const meta=CLASS12_LABS.find(x=>x.id==="class12-"+id)!;
 return function Grade12Lab(){
 const [values,setValues]=useState<number[]>(()=>t.controls.map(c=>c.initial));
 const change=(i:number,a:number)=>setValues(old=>old.map((v,j)=>j===i?a:v));
 const rs=t.results(values);
 return <Lab grade={12} id={"class12-"+id+"-lab"} title={meta.label} topic={meta.categoryLabel+" · "+meta.lessonLabel} lesson={meta.lessonHref} question={t.question} visual={t.visual(values)} controls={<>{t.controls.map((c,i)=>c.choices?<div key={c.label}><p className="mb-2 text-sm font-bold">{c.label}</p><div className="flex flex-wrap gap-2">{c.choices.map((label,j)=><button key={label} type="button" aria-pressed={values[i]===j} onClick={()=>change(i,j)} className={values[i]===j?active:plain}>{label}</button>)}</div></div>:<Slider key={c.label} label={c.label} value={values[i]} onChange={v=>change(i,v)} min={c.min} max={c.max} step={c.step} unit={c.unit}/>)}<Reset onClick={()=>setValues(t.controls.map(c=>c.initial))}/></>} results={<>{rs.map(([name,value,detail])=><Readout key={name} name={name} value={value} detail={detail}/>)}</>} challenge={t.challenge} explanation={t.explanation}/>;
 };
}
export const ExponentialClass12=make("exponential",{
 controls:[slide("Base a",2,.25,3,.25),slide("Input x",2,-3,3,.25)],
 question:"Which bases produce growth and which produce decay? Compare the graph of y = aˣ with its output at a chosen input.",
 visual:([a,x])=>{const value=a**x,ymax=Math.max(12,Math.ceil((value+1)/5)*5);return V("Exponential graph showing growth or decay",graph([-3,3,0,ymax],"x","y = aˣ",[{f:t=>a**t,color:teal}],(X,Y)=><>{line(X(x),Y(0),X(x),Y(value),pale,1.4)}<circle data-plot-point="selected" data-x={x} data-y={value} cx={X(x)} cy={Y(value)} r="5" fill={amber} stroke="white" strokeWidth="1.5"/></>))},
 results:([a,x])=>[["Function value",n(a**x,4),"a raised to selected x"],["Behavior",a>1?"Growth":a<1?"Decay":"Constant","Compare a with 1"],["At x = 0","1","For every positive base"]],
 challenge:"Set a = 2, then a = 0.5. Compare the values at x = 2.", explanation:"An exponential has a positive base; the special base 1 gives the constant function y = 1, rather than a one-to-one exponential."
});
export const TangentClass12=make("tangent",{
 controls:[slide("Contact x₀",1,-2,2,.25),slide("Parabola coefficient a",.5,.25,1,.25)],
 question:"How do a tangent and a normal depend on the derivative? Move the point along y = ax².",
 visual:([x,a])=>{const y=a*x*x,m=2*a*x;return V("Parabola with tangent and perpendicular normal",graph([-4,4,-4,6],"x","Curve and lines",[{f:t=>a*t*t,color:teal},{f:t=>y+m*(t-x),color:blue},...(Math.abs(m)>1e-9?[{f:(t:number)=>y-(t-x)/m,color:amber}]:[])],(X,Y)=><>{Math.abs(m)<1e-9?line(X(x),44,X(x),254,amber,2):null}{dot(X(x),Y(y),teal,6)}{text(99,17,"Curve",teal,11)}{text(220,17,"Tangent",blue,11)}{text(343,17,"Normal",amber,11)}</>))},
 results:([x,a])=>[["Contact","("+n(x)+", "+n(a*x*x)+")","Point on curve"],["Tangent slope",n(2*a*x),"f′(x₀) = 2ax₀"],["Normal slope",x===0?"Vertical":n(-1/(2*a*x)),"Perpendicular to tangent"]],
 challenge:"Set x₀ = 0. Why is the normal vertical rather than having a finite slope?", explanation:"For a nonzero tangent slope m, the normal slope is −1/m."
});
function areas(a:number,b:number){const F=(x:number)=>.5*x*x;const p=F(Math.max(0,b))-F(Math.max(0,a));const q=F(Math.min(0,a))-F(Math.min(0,b));return {p,q,signed:p-q};}
export const AreaClass12=make("area",{
 controls:[slide("Lower limit a",-2,-3,0,.25),slide("Upper limit b",3,0,3,.25)],
 question:"Can positive and negative areas cancel? Evaluate ∫ x dx over an interval that crosses zero.",
 visual:([a,b])=>V("Signed regions under the line y=x",graph([-3,3,-3,3],"x","y = x",[{f:x=>x,color:teal}],(X,Y)=><><path d={`M${X(a)} ${Y(0)}L${X(a)} ${Y(a)}L${X(0)} ${Y(0)}Z`} fill={amber} fillOpacity=".32"/><path d={`M${X(0)} ${Y(0)}L${X(b)} ${Y(b)}L${X(b)} ${Y(0)}Z`} fill={teal} fillOpacity=".32"/>{text(101,17,"Negative",amber,11)}{text(324,17,"Positive",teal,11)}</>)),
 results:([a,b])=>{const {p,q,signed}=areas(a,b);return [["Signed integral",n(signed,3),"b²/2 − a²/2"],["Geometric area",n(p+q,3),"Add both regions' magnitudes"],["Positive / negative",n(p)+" / "+n(q),"Magnitude of each region"]]},
 challenge:"Choose a = −2 and b = 2. Compare signed and geometric area.", explanation:"Definite integrals account for sign. Physical area uses absolute magnitude."
});
export const SeparableClass12=make("separable",{
 controls:[slide("Rate k",.2,-.5,.5,.1),slide("Initial value y(0)",2,1,4,.5),slide("Input t",2,0,4,.25)],
 question:"A rule dy/dt = ky tells us how a quantity changes. What happens when k changes sign?",
 visual:([k,c,t])=>{const f=(x:number)=>c*Math.exp(k*x),max=Math.max(5,c*Math.exp(Math.max(0,k)*4)*1.1);return V("Solution curve with selected initial condition",graph([0,4,0,max],"t","y(t) = C eᵏᵗ",[{f,color:teal}],(X,Y)=><>{dot(X(0),Y(c),blue,6)}{dot(X(t),Y(f(t)),amber,6)}</>))},
 results:([k,c,t])=>[["Solution y(t)",n(c*Math.exp(k*t),3),"Separate dy/y = k dt"],["Current derivative",n(k*c*Math.exp(k*t),3),"k times current y"],["Initial condition",n(c),"Integration constant C"]],
 challenge:"Set k = 0, positive, then negative. Explain the three behaviors.",explanation:"The example is a separable first-order model. With the chosen positive initial values, division by y is valid."
});
export const LineAngleClass12=make("line-angle",{
 controls:[slide("Line A direction",25,0,175,5,"°"),slide("Line B direction",105,0,175,5,"°")],
 question:"Two nonvertical or vertical lines cross. What is their acute angle, and when are they perpendicular?",
 visual:([a,b])=>{const X=(t:number,r:number)=>220+r*Math.cos(degrees(t)),Y=(t:number,r:number)=>145-r*Math.sin(degrees(t));const d=Math.min(Math.abs(a-b),180-Math.abs(a-b));return V("Two crossing lines and their smaller angle",<>{line(45,145,395,145,pale,1)}{line(220,24,220,266,pale,1)}{line(X(a,-125),Y(a,-125),X(a,125),Y(a,125),teal,3)}{line(X(b,-125),Y(b,-125),X(b,125),Y(b,125),blue,3)}{dot(220,145,gray)}{text(106,27,"A: "+a+"°",teal,13)}{text(330,27,"B: "+b+"°",blue,13)}{text(220,288,"Smaller angle = "+d+"°",amber,15)}</>)},
 results:([a,b])=>{const d=Math.min(Math.abs(a-b),180-Math.abs(a-b));return [["Acute angle",n(d)+"°","min(|A−B|,180°−|A−B|)"],["Slope A",a===90?"Vertical":n(Math.tan(degrees(a))),"tan direction A"],["Slope B",b===90?"Vertical":n(Math.tan(degrees(b))),"tan direction B"]]},
 challenge:"Make the lines perpendicular, then parallel. Include a vertical line.",explanation:"Directions are measured from the positive x-axis; a vertical line has undefined slope."
});
export const EllipseClass12=make("ellipse",{
 controls:[slide("Semi-major axis a",4,3,6,.5),slide("Axis ratio b/a",.6,.3,1,.1),slide("Point parameter",35,0,360,5,"°")],
 question:"Slide a point on the ellipse. The two focal distances vary, but does their sum change?",
 visual:([a,ratio,t])=>{const b=a*ratio,c=Math.sqrt(a*a-b*b),u=degrees(t),x=a*Math.cos(u),y=b*Math.sin(u),S=115/a;return V("Ellipse with two foci and a moving point",<>{line(35,145,405,145,pale,1)}{line(220,20,220,270,pale,1)}<ellipse cx="220" cy="145" rx={a*S} ry={b*S} fill={teal} fillOpacity=".08" stroke={teal} strokeWidth="3"/>{line(220-c*S,145,220+x*S,145-y*S,blue,2)}{line(220+c*S,145,220+x*S,145-y*S,amber,2)}{dot(220-c*S,145,blue)}{dot(220+c*S,145,amber)}{dot(220+x*S,145-y*S,teal)}{text(220-c*S,170,"F₁",blue,11)}{text(220+c*S,124,"F₂",amber,11)}{text(220,290,"F₁P + F₂P = 2a",teal,15)}</>)},
 results:([a,r,t])=>{const b=a*r,c=Math.sqrt(a*a-b*b),x=a*Math.cos(degrees(t)),y=b*Math.sin(degrees(t)),p=Math.hypot(x+c,y),q=Math.hypot(x-c,y);return [["Focal distances",n(p)+" + "+n(q),"Distance to each focus"],["Sum",n(p+q),"Constant 2a = "+n(2*a)],["Eccentricity",n(c/a,3),"c/a"]]},
 challenge:"Move P all the way around. Then make b/a = 1 and observe the coincident foci.",explanation:"The ellipse and focal segments are drawn with the same scale on both axes."
});
export const RectilinearClass12=make("rectilinear",{
 controls:[slide("Initial velocity u",2,-2,5,.5,"m/s"),slide("Acceleration a",1,-2,2,.5,"m/s²"),slide("Time t",3,0,5,.25,"s")],
 question:"Position is a function of time. How do its first and second derivatives describe motion?",
 visual:([u,a,t])=>{const f=(s:number)=>u*s+.5*a*s*s,g=(s:number)=>u+a*s;return V("Position-time curve and instantaneous tangent",graph([0,5,-40,60],"Time (s)","Position (m)",[{f,color:teal},{f:s=>f(t)+g(t)*(s-t),color:blue}],(X,Y)=><>{dot(X(t),Y(f(t)),amber,6)}{text(102,17,"Position",teal,11)}{text(325,17,"Tangent",blue,11)}</>))},
 results:([u,a,t])=>[["Position",n(u*t+.5*a*t*t)+" m","s = ut + ½at²"],["Velocity",n(u+a*t)+" m/s","ds/dt = u+at"],["Acceleration",n(a)+" m/s²","d²s/dt² = a"]],
 challenge:"Choose negative acceleration and positive initial velocity. Find when velocity becomes zero.",explanation:"This assumes constant acceleration along a straight axis, with starting position zero."
});
function bisect(k:number){let l=1,r=2;const f=(x:number)=>x*x-2;for(let i=0;i<k;i++){const m=(l+r)/2;if(f(m)>0)r=m;else l=m;}return {l,r,m:(l+r)/2,f};}
export const BisectionClass12=make("bisection",{
 controls:[stepRange("Number of halvings",0,12)],
 question:"The root of x²−2 lies between 1 and 2 because the endpoint signs differ. How fast does the bracket shrink?",
 visual:([k])=>{const {l,r,m,f}=bisect(k);return V("A shrinking sign-changing interval",graph([1,2,-1.1,2.1],"x","f(x) = x² − 2",[{f,color:teal}],(X,Y)=><><rect x={X(l)} y={44} width={Math.max(1,X(r)-X(l))} height={210} fill={blue} fillOpacity=".17"/>{dot(X(l),Y(f(l)),blue,5)}{dot(X(r),Y(f(r)),amber,5)}{dot(X(m),Y(0),teal,6)}</>))},
 results:([k])=>{const {l,r,m}=bisect(k);return [["Bracket","["+n(l,5)+", "+n(r,5)+"]","Opposite endpoint signs"],["Midpoint estimate",n(m,6),"Approximation to √2"],["Width",n(r-l,6),"Interval length after k halvings"]]},
 challenge:"Advance to 10 halvings. Predict the maximum midpoint error: half the bracket width.",explanation:"Continuity and opposite signs guarantee at least one root; here the root is unique in [1,2]."
});
export const InverseSineClass12=make("inverse-sine",{
 controls:[slide("Sine output y",.5,-1,1,.1)],
 question:"Why does inverse sine require a principal branch? Move y and find the angle within −90° to 90°.",
 visual:([y])=>V("Restricted sine graph with inverse reflection",graph([-Math.PI/2,Math.PI/2,-Math.PI/2,Math.PI/2],"Input (radians or ratio)","Output",[{f:x=>Math.sin(x),color:teal},{f:x=>Math.asin(x),range:[-1,1],color:blue},{f:x=>x,color:pale}],(X,Y)=><>{dot(X(Math.asin(y)),Y(y),teal,6)}{dot(X(y),Y(Math.asin(y)),blue,6)}{text(92,17,"sin x",teal,11)}{text(348,17,"arcsin x",blue,11)}</>)),
 results:([y])=>[["Principal angle",n(Math.asin(y)*180/Math.PI,2)+"°","Between −90° and 90°"],["Angle (radians)",n(Math.asin(y),4),"arcsin(y)"],["Check sin(angle)",n(Math.sin(Math.asin(y)),3),"Returns the selected ratio"]],
 challenge:"Compare arcsin(0.5) and arcsin(−0.5). Why does arcsin return only one angle?",explanation:"sin x restricted to [−π/2, π/2] is one-to-one; its inverse is reflected across y=x."
});
function sineRoots(k:number){const alpha=Math.asin(k)*180/Math.PI;return [...new Set([((alpha+360)%360+360)%360,((180-alpha+360)%360+360)%360].map(x=>Math.round(x*1e8)/1e8))].sort((a,b)=>a-b);}
export const TrigSolutionsClass12=make("trig-solutions",{
 controls:[slide("Target sin θ",.5,-1,1,.1)],
 question:"A horizontal line intersects a sine wave. How many angles in one complete revolution solve sin θ = k?",
 visual:([k])=>V("Sine wave and all intersection roots over one cycle",graph([0,360,-1.2,1.2],"θ (degrees)","sin θ",[{f:t=>Math.sin(degrees(t)),color:teal},{f:()=>k,color:amber}],(X,Y)=>sineRoots(k).map(t=><g key={t}>{dot(X(t),Y(k),blue,6)}</g>))),
 results:([k])=>[["Solutions in [0°,360°)",sineRoots(k).map(x=>n(x,2)+"°").join(", "),"Distinct intersections"],["Number of roots",String(sineRoots(k).length),"At ±1 the roots meet"],["Target",n(k,2),"sin θ = k"]],
 challenge:"Set the target to 0, then 1, then −1. What changes?",explanation:"The displayed interval excludes 360° because 360° repeats 0°. General solutions add integer multiples of 360° to each listed root."
});
export const VectorMotionClass12=make("vector-motion",{
 controls:[slide("Radius r",2,1,4,.5,"m"),slide("Angular speed ω",1,.5,2,.25,"rad/s"),slide("Time t",1,0,6,.25,"s")],
 question:"For r(t) = R(cos ωt, sin ωt), the position, velocity and acceleration point in different directions.",
 visual:([r,w,t])=>{const a=w*t,px=220+110*Math.cos(a),py=145-110*Math.sin(a);return V("Circular parametric curve, tangent velocity and inward acceleration arrows",<>{line(54,145,386,145,pale,1)}{line(220,20,220,270,pale,1)}<circle cx="220" cy="145" r="110" fill={teal} fillOpacity=".06" stroke={teal} strokeWidth="2"/><Arrow x1={220} y1={145} x2={px} y2={py} color={teal}/><Arrow x1={px} y1={py} x2={px-54*Math.sin(a)} y2={py-54*Math.cos(a)} color={blue}/><Arrow x1={px} y1={py} x2={px-50*Math.cos(a)} y2={py+50*Math.sin(a)} color={amber}/>{dot(px,py,teal)}{text(95,20,"Position",teal,11)}{text(220,20,"Velocity",blue,11)}{text(342,20,"Acceleration",amber,11)}{text(220,286,"Arrows show direction; lengths normalized",gray,11)}</>)},
 results:([r,w,t])=>[["Position","("+n(r*Math.cos(w*t))+", "+n(r*Math.sin(w*t))+") m","R(cos ωt,sin ωt)"],["Speed",n(r*w)+" m/s","|dr/dt| = Rω"],["Acceleration",n(r*w*w)+" m/s²","|d²r/dt²| = Rω², inward"]],
 challenge:"Double ω. What happens to speed and acceleration?",explanation:"For constant ω the speed is constant, but the velocity direction changes."
});
function gasP(T:number,Vl:number){return 8.314*T/Vl;}
function particles(T:number,Vl:number){const right=92+Vl*9;return <>{path(`M48 45V238H${right}V45Z`,gray,2)}<rect x={right-8} y="35" width="16" height="213" rx="4" fill={pale}/>{text((right+48)/2,268,n(Vl)+" L (schematic volume)",gray,12)}{arr(26,i=>i).map(i=>{const x=60+((i*47+13)%103)/103*(right-73),y=57+((i*67+19)%167),angle=i*2.4;return <g key={i}>{dot(x,y,teal,4)}{line(x,y,x+Math.cos(angle)*Math.sqrt(T/300)*13,y+Math.sin(angle)*Math.sqrt(T/300)*13,blue,1.5)}</g>})}{text(220,23,"Random molecular directions · arrows scale with √T",gray,11)}</>}
export const GasPressureClass12=make("gas-pressure",{
 controls:[slide("Absolute temperature",300,200,600,20,"K"),slide("Volume",20,5,30,1,"L")],
 question:"More frequent or stronger collisions with the container walls mean higher pressure. Model one mole of an ideal gas.",
 visual:([T,Vl])=>V("Illustrative gas molecules and movable boundary",particles(T,Vl)),
 results:([T,Vl])=>[["Pressure",n(gasP(T,Vl),2)+" kPa","P = nRT/V; amount = 1 mol"],["Temperature",n(T)+" K","Thermal molecular motion"],["Volume",n(Vl)+" L","Smaller volume at fixed T raises pressure"]],
 challenge:"Hold temperature fixed and halve volume. Compare the old and new pressures.",explanation:"The dots and velocities are illustrative, not a molecular dynamics solver; pressure is calculated from the ideal gas equation."
});
export const GasEnergyClass12=make("gas-energy",{
 controls:[slide("Temperature T₁",300,100,800,25,"K"),slide("Temperature T₂",600,100,800,25,"K")],
 question:"Mean translational energy depends on absolute temperature, not on the molecular mass.",
 visual:([a,b])=>V("Average molecular translational energy at two temperatures",bars(["Gas 1","Gas 2"],[1.5*1.380649e-23*a/1e-21,1.5*1.380649e-23*b/1e-21],[teal,blue],17)),
 results:([a,b])=>[["Mean energy gas 1",n(1.5*1.380649e-23*a/1e-21,3)+" ×10⁻²¹ J","(3/2)kᴮT₁"],["Mean energy gas 2",n(1.5*1.380649e-23*b/1e-21,3)+" ×10⁻²¹ J","(3/2)kᴮT₂"],["Energy ratio",n(b/a,3),"T₂/T₁"]],
 challenge:"Set T₂ to twice T₁. Is the average energy doubled or quadrupled?",explanation:"The graph uses units of 10⁻²¹ J per particle and ideal-gas translational motion."
});
export const ShmPhaseClass12=make("shm-phase",{
 controls:[slide("Amplitude A",1,.5,3,.25,"cm"),slide("Angular frequency ω",2,.5,4,.25,"rad/s"),slide("Phase θ",60,0,360,5,"°")],
 question:"At what phase is the velocity largest and the acceleration zero? Compare the three sinusoidal graphs.",
 visual:([A,w,t])=>V("Normalized SHM displacement, velocity and acceleration curves",graph([0,360,-1.2,1.2],"Phase θ (degrees)","Normalized curves",[{f:x=>Math.cos(degrees(x)),color:teal},{f:x=>-Math.sin(degrees(x)),color:blue},{f:x=>-Math.cos(degrees(x)),color:amber}],(X,Y)=><>{line(X(t),44,X(t),254,gray,1.5)}{[Math.cos(degrees(t)),-Math.sin(degrees(t)),-Math.cos(degrees(t))].map((y,i)=><g key={i}>{dot(X(t),Y(y),[teal,blue,amber][i])}</g>)}{text(90,17,"x/A",teal,11)}{text(220,17,"v/(Aω)",blue,11)}{text(343,17,"a/(Aω²)",amber,11)}</>)),
 results:([A,w,t])=>[["Displacement",n(A*Math.cos(degrees(t)))+" cm","A cos θ"],["Velocity",n(-A*w*Math.sin(degrees(t)))+" cm/s","−Aω sin θ"],["Acceleration",n(-A*w*w*Math.cos(degrees(t)))+" cm/s²","−ω²x"]],
 challenge:"Set θ to 0°, 90° and 180°. Explain the velocity and acceleration signs.",explanation:"The displayed curves are normalized so their phase relations remain visible for different amplitude and frequency."
});
function orders(lines:number,nm:number){return [-3,-2,-1,0,1,2,3].map(m=>({m,s:m*nm*1e-6*lines})).filter(o=>Math.abs(o.s)<=1).map(o=>({m:o.m,angle:Math.asin(o.s)}));}
export const GratingClass12=make("grating",{
 controls:[slide("Grating lines per mm",400,100,600,25),slide("Light wavelength",550,400,700,10,"nm")],
 question:"Principal maxima appear when waves from adjacent slits differ by an integer number of wavelengths.",
 visual:([D,w])=>V("Diffraction grating and visible angular orders around a central maximum",<>{text(220,24,"Normal incidence · angular view",gray,13)}{line(40,145,125,145,blue,3)}<rect x="122" y="35" width="7" height="220" fill={gray}/>{arr(12,i=>i).map(i=><g key={i}>{line(116,40+i*18,135,40+i*18,pale,1)}</g>)}{orders(D,w).map(({m,angle})=>{const r=125,ex=145+r*Math.cos(angle),ey=145-r*Math.sin(angle);return <g key={m}>{line(145,145,ex,ey,m===0?amber:teal,2.5)}{dot(ex,ey,m===0?amber:teal,4)}{text(ex+32*Math.cos(angle),ey-12*Math.sin(angle),String(m),gray,11)}</g>})}{text(220,286,"Displayed orders: −3 to +3 where allowed",gray,11)}</>),
 results:([D,w])=>[["Slit spacing",n(1000/D,3)+" μm","d = reciprocal of line density"],["First-order angle",n(Math.asin(w*1e-6*D)*180/Math.PI,2)+"°","sin θ = λ/d"],["Maximum allowed |m|",String(Math.floor(1/(w*1e-6*D))),"Higher orders require |sin θ| ≤ 1"]],
 challenge:"Increase wavelength or reduce slit spacing. Which change increases the first-order angle?",explanation:"A normal-incidence ideal grating with equal spacing. This is a schematic angular plot, not a real optical apparatus design."
});
export const CapacitorsClass12=make("capacitors",{
 controls:[slide("Capacitor C₁",4,1,12,1,"μF"),slide("Capacitor C₂",6,1,12,1,"μF"),choose("Arrangement",["Series","Parallel"])],
 question:"Does combining capacitors store charge like adding resistors? Compare series with parallel using ideal capacitances.",
 visual:([a,b,p])=>V("Ideal circuit diagram of two capacitors in series or parallel",<>{text(220,27,p?"Parallel connection":"Series connection",teal,15)}{p?<>{path("M48 145H100V80H190M236 80H340V145H392",gray,3)}{path("M100 145V210H190M236 210H340V145",gray,3)}{line(190,58,190,102,teal,4)}{line(236,58,236,102,teal,4)}{line(190,188,190,232,blue,4)}{line(236,188,236,232,blue,4)}{text(213,52,"C₁ "+a+" μF",teal,12)}{text(213,259,"C₂ "+b+" μF",blue,12)}</>:<>{path("M45 145H112M148 145H290M326 145H395",gray,3)}{line(112,114,112,176,teal,4)}{line(148,114,148,176,teal,4)}{line(290,114,290,176,blue,4)}{line(326,114,326,176,blue,4)}{text(130,99,"C₁ "+a+" μF",teal,12)}{text(308,99,"C₂ "+b+" μF",blue,12)}</>}{dot(45,145,gray)}{dot(395,145,gray)}{text(220,286,"Equivalent capacitance between two terminals",gray,11)}</>),
 results:([a,b,p])=>[["Equivalent capacitance",n(p?a+b:a*b/(a+b),3)+" μF",p?"C₁ + C₂":"C₁C₂/(C₁+C₂)"],["C₁",a+" μF","First component"],["C₂",b+" μF","Second component"]],
 challenge:"Choose C₁=C₂=4 μF. Compare the equivalent capacitances.",explanation:"These are ideal linear capacitors. No mains connection or hardware operation is involved."
});
function rlc(f:number,R:number){const w=2*Math.PI*f,L=.1,C=10e-6,xl=w*L,xc=1/(w*C),z=Math.hypot(R,xl-xc);return {xl,xc,z,res:1/(2*Math.PI*Math.sqrt(L*C)),phase:Math.atan2(xl-xc,R)*180/Math.PI};}
export const RlcResonanceClass12=make("rlc-resonance",{
 controls:[slide("Frequency f",160,50,500,5,"Hz"),slide("Resistance R",40,10,100,5,"Ω")],
 question:"In an ideal series RLC circuit, inductive and capacitive reactances can cancel, reducing the impedance.",
 visual:([f,R])=>{const v=rlc(f,R),s=100/Math.max(R,Math.abs(v.xl-v.xc),1),x=110+R*s,y=150-(v.xl-v.xc)*s;return V("Resistance and net reactance impedance triangle",<>{line(110,150,395,150,pale,1)}{line(110,20,110,276,pale,1)}<Arrow x1={110} y1={150} x2={x} y2={150} color={teal}/><Arrow x1={x} y1={150} x2={x} y2={y} color={amber}/><Arrow x1={110} y1={150} x2={x} y2={y} color={blue}/>{text(220,28,"Z = vector sum of R and (Xₗ − X꜀)",gray,13)}{text(220,270,"Teal R · amber net reactance · blue Z",gray,11)}</>)},
 results:([f,R])=>{const v=rlc(f,R);return [["Impedance",n(v.z,2)+" Ω","√(R²+(Xₗ−X꜀)²)"],["Reactances",n(v.xl,1)+" / "+n(v.xc,1)+" Ω","Xₗ / X꜀"],["Resonant f",n(v.res,2)+" Hz","L=0.1 H, C=10 μF; φ="+n(v.phase,1)+"°"]]},
 challenge:"Set frequency close to 160 Hz, then far away. Where is impedance near R?",explanation:"An idealized phasor model for classroom AC concepts; no actual electrical hardware or mains instructions."
});
const ePhoton=(f:number)=>4.135667696e-3*f;
export const PhotoelectricClass12=make("photoelectric",{
 controls:[slide("Frequency f",700,300,1200,25,"THz"),slide("Work function Φ",2.4,1.5,4.5,.1,"eV")],
 question:"Light transfers energy in quanta. Electrons escape only when a photon has enough energy to overcome the surface work function.",
 visual:([f,p])=>V("Photon energy breakdown and electron emission threshold",<>{text(220,26,"Incident photons → metal surface",gray,13)}{[65,110,155,200].map((y,i)=><g key={i}><Arrow x1={52} y1={y} x2={175} y2={y} color={blue}/></g>)}<rect x="178" y="45" width="35" height="190" rx="5" fill={pale} stroke={gray}/>{ePhoton(f)>=p?<>{[70,135,200].map((y,i)=><g key={i}><Arrow x1={216} y1={y} x2={330} y2={y-17} color={teal}/>{dot(335,y-17,teal)}</g>)}{text(330,260,"Emission possible",teal,13)}</>:text(322,145,"Below threshold",amber,13)}{text(196,260,"Metal",gray,11)}</>),
 results:([f,p])=>[["Photon energy",n(ePhoton(f),3)+" eV","E=hf"],["Maximum kinetic energy",ePhoton(f)>=p?n(Math.max(0,ePhoton(f)-p),3)+" eV":"No emission","Kmax = hf−Φ if hf≥Φ"],["Threshold frequency",n(p/4.135667696e-3,1)+" THz","Φ/h"]],
 challenge:"Hold Φ fixed and sweep f. Find the minimum frequency that permits emission.",explanation:"The threshold model ignores intensity and material-specific probability of emission; it compares energies only."
});
export const HalfLifeClass12=make("half-life",{
 controls:[slide("Initial sample units",100,20,200,20),slide("Half-life",5,1,10,1,"time units"),slide("Elapsed time",10,0,40,1,"time units")],
 question:"Each equal half-life interval leaves half the expected undecayed sample. How does the remaining fraction change over time?",
 visual:([N,H,t])=>V("Expected normalized decay curve",graph([0,40,0,200],"Time (arbitrary units)","Remaining sample units",[{f:x=>N*2**(-x/H),color:teal}],(X,Y)=><>{dot(X(t),Y(N*2**(-t/H)),amber,6)}{line(X(t),Y(0),X(t),Y(N*2**(-t/H)),pale,1.4)}</>)),
 results:([N,H,t])=>[["Expected remaining",n(N*2**(-t/H),2),"N₀ × 2^(−t/T)"],["Remaining fraction",pct(2**(-t/H)),"Relative to starting sample"],["Half-life count",n(t/H,2),"Elapsed time ÷ half-life"]],
 challenge:"Set elapsed time to 1, 2 and 3 times the half-life. Record 50%, 25%, and 12.5%.",explanation:"A generic normalized statistical decay model; real individual decay events are random. No particular radioactive substance is specified."
});
export const UltrasoundClass12=make("ultrasound",{
 controls:[slide("Echo round-trip time",80,20,200,10,"μs"),slide("Assumed sound speed",1500,1400,1600,20,"m/s")],
 question:"An ultrasound pulse travels to a boundary and back. Why do we divide the round-trip distance by two?",
 visual:([t,c])=>{const depth=c*t*1e-6/2,y=70+depth/.16*140;return V("Illustrative pulse and returning echo between two tissue boundaries",<>{card(130,15,180,42,"Transducer","Send / receive",blue)}<rect x="40" y="62" width="360" height="196" rx="8" fill={teal} fillOpacity=".045" stroke={pale}/>{line(48,y,392,y,gray,2)}<Arrow x1={180} y1={62} x2={180} y2={y-3} color={blue}/><Arrow x1={260} y1={y-3} x2={260} y2={62} color={amber}/>{text(220,y+20,"Reflecting interface",gray,12)}{text(100,80,"Send",blue,11)}{text(330,80,"Echo",amber,11)}{text(220,282,"Illustrative depth ruler: "+n(depth*100,2)+" cm",teal,13)}</>)},
 results:([t,c])=>[["Depth",n(c*t*1e-6/2*100,2)+" cm","d = ct/2"],["Round-trip distance",n(c*t*1e-6*100,2)+" cm","c × t"],["Time",n(t)+" μs","Assumed constant sound speed"]],
 challenge:"Double the round-trip time. What happens to calculated depth?",explanation:"A homogeneous-medium teaching model only. Real medical imaging uses tissue properties and clinical interpretation; this is not diagnostic guidance."
});
function flux(L:number,r:number){return L*3.828e26/(4*Math.PI*(r*1.495978707e11)**2);}
export const RadiantFluxClass12=make("radiant-flux",{
 controls:[slide("Luminosity relative to Sun",1,.5,3,.25),slide("Distance",2,.5,4,.25,"AU")],
 question:"The same radiant power spreads over a larger sphere as distance increases. How quickly does its intensity fall?",
 visual:([L,r])=>V("Spherical shells in a cross-section and inverse-square flux",<>{text(220,24,"Same output; area increases with distance²",gray,13)}<circle cx="220" cy="145" r={25+22*r} fill={blue} fillOpacity=".05" stroke={blue} strokeWidth="2" strokeDasharray="5 4"/><circle cx="220" cy="145" r="47" fill="none" stroke={teal} strokeDasharray="4 4"/>{arr(12,i=>i).map(i=>{const a=i*Math.PI/6;return <g key={i}><Arrow x1={220+18*Math.cos(a)} y1={145+18*Math.sin(a)} x2={220+(25+22*r)*Math.cos(a)} y2={145+(25+22*r)*Math.sin(a)} color={amber}/></g>})}<circle cx="220" cy="145" r={12+L*3} fill={amber}/>{text(220,283,"Distance "+n(r)+" AU · sphere cross-section",gray,12)}</>),
 results:([L,r])=>[["Radiant flux",n(flux(L,r),1)+" W/m²","L / (4πr²)"],["Relative to 1 AU",n(1/(r*r),3),"At the same luminosity"],["Luminosity",n(L)+" L☉","L☉ ≈ 3.828 ×10²⁶ W"]],
 challenge:"Set distance from 1 to 2 AU without changing luminosity. Compare flux.",explanation:"The star is treated as an isotropic source. Absorption and scattering are neglected."
});
function density(T:number,S:number){return 1025-.2*(T-20)+.75*(S-35);}
export const SalinityClass12=make("salinity",{
 controls:[slide("Parcel A temperature",16,10,25,1,"°C"),slide("Parcel A salinity",36,30,40,1,"PSU"),slide("Parcel B temperature",22,10,25,1,"°C"),slide("Parcel B salinity",34,30,40,1,"PSU")],
 question:"Cold salty water tends to be denser than warm fresher water. Compare two parcels in an illustrative ocean model.",
 visual:([ta,sa,tb,sb])=>{const a=density(ta,sa),b=density(tb,sb),ya=a>b?170:90,yb=a>b?90:170;return V("Two ocean parcels shift to show relative density",<>{text(220,26,"Relative density sorting (illustrative)",gray,13)}<rect x="52" y="43" width="336" height="226" rx="12" fill={blue} fillOpacity=".045" stroke={pale}/>{card(75,ya,135,60,"Parcel A",n(a,1)+" kg/m³",teal)}{card(230,yb,135,60,"Parcel B",n(b,1)+" kg/m³",blue)}{Math.abs(a-b)>.01?<Arrow x1={220} y1={70} x2={220} y2={244} color={amber}/>:text(220,145,"Equal",gray,11)}{text(220,290,"Denser parcel tends to sink",gray,12)}</>)},
 results:([ta,sa,tb,sb])=>{const a=density(ta,sa),b=density(tb,sb);return [["Density A",n(a,2)+" kg/m³","Illustrative linear estimate"],["Density B",n(b,2)+" kg/m³","Illustrative linear estimate"],["Denser parcel",Math.abs(a-b)<.01?"Equal":a>b?"A":"B","Greater density tends to sink"]]},
 challenge:"Keep salinity equal and change temperature. Then keep temperature equal and change salinity.",explanation:"A simple local linear approximation around 20°C and 35 PSU (10–25°C only); not a seawater density calculator or circulation forecast."
});

const nodes=[[220,63],[349,131],[300,244],[140,244],[91,131]] as const;
const netEdges=(kind:number):[number,number][]=>kind===0?[[0,1],[0,2],[0,3],[0,4]]:kind===1?[[0,1],[1,2],[2,3],[3,4],[4,0]]:[[0,1],[0,2],[0,3],[0,4],[1,2],[2,3],[3,4],[4,1]];
const network=(v:Values)=>{const edges=netEdges(v[0]),cut=v[1]?Math.min(v[1]-1,edges.length-1):-1,seen=new Set([0]);for(let k=0;k<5;k++)edges.forEach(([a,b],i)=>{if(i!==cut){if(seen.has(a))seen.add(b);if(seen.has(b))seen.add(a);}});return {edges,cut,seen};};
export const TopologyClass12=make("topology",{
 controls:[choose("Topology",["Star","Ring","Mesh"]),choose("Illustrative link",["Healthy","First link interrupted","Second link interrupted"])],
 question:"Does an interrupted link isolate a computer or can another path carry messages?",
 visual:v=>{const {edges,cut,seen}=network(v);return V("Five linked computers",<>{edges.map(([a,b],i)=><g key={i}><line x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} stroke={i===cut?amber:teal} strokeWidth="4" strokeDasharray={i===cut?"7 7":undefined}/></g>)}{nodes.map(([x,y],i)=><g key={i}>{card(x-32,y-23,64,46,i===0?"Origin":"PC "+i,seen.has(i)?"linked":"isolated",seen.has(i)?teal:amber)}</g>)}</>);},
 results:v=>{const q=network(v);return [["Reachable devices",String(q.seen.size-1)+" / 4","Other nodes reachable from origin."],["Link count",String(q.edges.length),"Physical connections in this small model."]];},
 challenge:"Interrupt one link in star, ring and mesh. Which offers another route?",explanation:"Reachability depends on a connected path. A redundant path can preserve communication; extra links also add complexity."});
const octet=(x:number)=>x.toString(2).padStart(8,"0");
export const SubnetClass12=make("subnet",{
 controls:[slide("Host A last octet",18,1,254),slide("Host B last octet",44,1,254),slide("Prefix length",26,24,30)],
 question:"When do two IPv4 addresses belong to the same address group?",
 visual:([a,b,p])=>V("Network and host bits",<>{[a,b].map((q,i)=><g key={i}>{text(220,49+i*115,"192.0.2."+q,gray,15)}{octet(q).split("").map((c,j)=><g key={j}>{card(28+j*49,65+i*115,42,44,c,j<p-24?"net":"host",j<p-24?teal:blue)}</g>)}</g>)}{text(220,284,"Network bits are shared; host bits distinguish addresses.",gray,12)}</>),
 results:([a,b,p])=>{const size=2**(32-p),A=Math.floor(a/size)*size,B=Math.floor(b/size)*size;return [["Address blocks",A===B?"Same subnet":"Different subnets","Compare network portions."],["Network addresses","192.0.2."+A+" / 192.0.2."+B,"Documentation-only IPv4 addresses."],["Addresses per block",String(size),"Includes network and broadcast addresses."]];},
 challenge:"Keep both addresses fixed and shorten the prefix until they share a block.",explanation:"The network prefix selects the shared leading bits. The remaining bits designate addresses inside that block."});
const bool=(op:number,a:number,b:number)=>[a&&b,a||b,a!==b,!a||b][op]?1:0;
export const TruthTablesClass12=make("truth-tables",{
 controls:[choose("Operation",["AND","OR","XOR","Implication"]),choose("Selected inputs",["0,0","0,1","1,0","1,1"],3)],
 question:"How does changing an operation alter its entire output column?",
 visual:([op,row])=>V("Truth table",<>{["A","B","Output"].map((s,i)=><g key={s}>{text(85+i*135,31,s,gray,14)}</g>)}{[0,1,2,3].map((i)=><g key={i}><rect x="22" y={45+i*57} width="396" height="48" rx="7" fill={i===row?teal:pale} fillOpacity={i===row?0.18:0.5}/>{[i>>1,i%2,bool(op,i>>1,i%2)].map((q,j)=><g key={j}>{text(85+j*135,75+i*57,String(q),j===2?teal:gray,21)}</g>)}</g>)}</>),
 results:([op,row])=>[["Selected output",String(bool(op,row>>1,row%2)),"Computed for selected A and B."],["True rows",String([0,1,2,3].filter(i=>bool(op,i>>1,i%2)).length)+" / 4","Count all four assignments."]],
 challenge:"Find the input where OR and XOR disagree.",explanation:"A truth table enumerates every assignment, so equivalence requires identical outputs in all rows."});
export const QuantifiersClass12=make("quantifiers",{
 controls:[slide("Threshold (value ≥ threshold)",4,0,10),slide("Last object",8,0,10)],
 question:"Does every object pass a rule, or is just one enough?",
 visual:([t,last])=>V("Predicate over a finite domain",<>{text(220,31,"Predicate: value ≥ "+t,gray,15)}{[2,4,6,last].map((a,i)=><g key={i}>{card(22+i*103,91,89,88,String(a),a>=t?"true":"false",a>=t?teal:amber)}</g>)}{text(220,240,"Domain contains four objects",gray,15)}</>),
 results:([t,last])=>{const count=[2,4,6,last].filter(x=>x>=t).length;return [["∀x P(x)",count===4?"True":"False","Every object satisfies the rule."],["∃x P(x)",count>0?"True":"False","At least one object satisfies the rule."],["Satisfying objects",String(count)+" / 4","Count in the displayed domain."]];},
 challenge:"Choose a threshold for which the existential statement is true but universal is false.",explanation:"A single counterexample refutes a universal statement; a single witness establishes an existential statement."});
export const OopStateClass12=make("oop-state",{
 controls:[slide("Instance A increment calls",1,0,10),slide("Instance B increment calls",3,0,10),slide("Step per call",2,1,5)],
 question:"Do two objects made from the same class share their instance state?",
 visual:([a,b,s])=>V("Two counter objects",<>{card(128,24,184,57,"Counter class","increment(step)",blue)}{line(220,81,110,115,gray)}{line(220,81,330,115,gray)}{card(38,115,144,102,"Object A","value = "+a*s,teal)}{card(258,115,144,102,"Object B","value = "+b*s,amber)}{text(220,266,"Same method, separate instance fields",gray,14)}</>),
 results:([a,b,s])=>[["A.value",String(a*s),"A receives its own calls."],["B.value",String(b*s),"B receives its own calls."]],
 challenge:"Change A's call count only; observe B.",explanation:"Instances hold separate attributes. A class defines the common behavior; the method operates on the receiving object."});
export const GuiEventClass12=make("gui-event",{
 controls:[choose("Widget layout",["Vertical pack","Two-column grid"]),slide("Button click events",2,0,10)],
 question:"How does a GUI event connect a button with state changes?",
 visual:([layout,count])=>V("Mock GUI window",<>{card(36,21,368,45,"Tkinter-style window","Illustrative layout",blue)}{layout===0?<>{card(88,86,264,62,"Button","click",teal)}{card(88,171,264,62,"Counter label",String(count),blue)}</>:<>{card(38,112,174,83,"Button","click",teal)}{card(228,112,174,83,"Counter label",String(count),blue)}</>}{text(220,266,"Each click calls a handler, then refreshes the label.",gray,12)}</>),
 results:([layout,count])=>[["Label text",String(count),"Each simulated click adds one."],["Layout",layout===0?"Pack":"Grid","Geometry changes, state remains."]],
 challenge:"Change layout without altering the click count.",explanation:"Event handling updates program state; a geometry manager controls placement independently."});
const dbRows=(v:Values)=>{const [operation,id,mark]=v;let rows=[{id:1,mark:68},{id:2,mark:82},{id:3,mark:74}],message="";if(operation===0){if(rows.some(r=>r.id===id))message="Duplicate key rejected";else{rows.push({id,mark});message="Inserted";}}else if(operation===1)message=rows.some(r=>r.id===id)?"Record found":"Not found";else if(operation===2){message=rows.some(r=>r.id===id)?"Updated":"Not found";rows=rows.map(r=>r.id===id?{id,mark}:r);}else{message=rows.some(r=>r.id===id)?"Deleted":"Not found";rows=rows.filter(r=>r.id!==id);}return{rows,message};};
export const DatabaseCrudClass12=make("database-crud",{
 controls:[choose("Operation",["Create","Read","Update","Delete"],2),slide("Mock record ID",2,1,5),slide("New score",90,0,100)],
 question:"What changes when a record is created, retrieved, updated or removed?",
 visual:v=>V("Isolated sample table",<>{text(110,39,"Before",gray,15)}{text(330,39,"After",gray,15)}{[ [{id:1,mark:68},{id:2,mark:82},{id:3,mark:74}],dbRows(v).rows ].map((rs,j)=>rs.map((r,i)=><g key={j+"-"+r.id}>{card(30+j*220,60+i*50,160,45,"ID "+r.id,"Score "+r.mark,r.id===v[1]?teal:blue)}</g>))}{text(220,284,"Each operation starts from the same sample table.",gray,11)}</>),
 results:v=>{const {rows,message}=dbRows(v);return [["Outcome",message,"Only synthetic records are used."],["Rows remaining",String(rows.length),"Primary key identifies a single record."]];},
 challenge:"Try Create with ID 2, then with ID 4. Why are results different?",explanation:"CRUD describes create, read, update and delete. Unique keys prevent ambiguous identification; a read does not change the table."});
export const UnitTestsClass12=make("unit-tests",{
 controls:[choose("Implementation",["Buggy: n % 2 ≠ 0","Correct: n % 2 = 0"]),slide("Extra input",0,-5,5)],
 question:"Can tests expose a function that produces incorrect results?",
 visual:([mode,x])=>{const vals=[-2,-1,0,1,2,x];return V("Expected and actual results",<>{text(76,31,"Input",gray,13)}{text(205,31,"Expected",gray,13)}{text(340,31,"Actual",gray,13)}{vals.map((a,i)=>{const e=a%2===0,c=mode===1?e:!e;return <g key={i}><rect x="27" y={44+i*38} width="388" height="32" rx="5" fill={c===e?teal:amber} fillOpacity=".13"/>{text(76,65+i*38,String(a),gray,13)}{text(205,65+i*38,String(e),gray,13)}{text(340,65+i*38,String(c),c===e?teal:amber,13)}</g>;})}</>);},
 results:([mode])=>[["Tests passed",mode===0?"0 / 6":"6 / 6","Expected values use the mathematical definition of even."],["Status",mode===0?"Fail":"Pass","Compare expected versus actual output."]],
 challenge:"Fix the implementation and test zero and a negative input.",explanation:"A unit test supplies input and checks a known expected output. Passing selected tests does not prove every possible case."});
const sampleScores=[.95,.88,.7,.59,.44,.81,.62,.35,.2,.05],sampleLabels=[1,1,1,1,1,0,0,0,0,0];
const matrix=(t:number)=>{let tp=0,fp=0,fn=0,tn=0;sampleScores.forEach((s,i)=>{const p=s>=t/100,a=sampleLabels[i]===1;if(p&&a)tp++;else if(p)fp++;else if(a)fn++;else tn++;});return{tp,fp,fn,tn};};
const ratio=(a:number,b:number)=>b===0?"N/A":pct(a/b);
export const ConfusionMatrixClass12=make("confusion-matrix",{
 controls:[slide("Positive threshold",60,0,100,5,"%")],
 question:"What happens to false positives and missed positives as the threshold changes?",
 visual:([t])=>{const {tp,fp,fn,tn}=matrix(t);return V("Classifier confusion matrix",<>{text(220,30,"Predicted positive / negative",gray,15)}{card(50,65,155,78,"True positive",String(tp),teal)}{card(235,65,155,78,"False negative",String(fn),amber)}{card(50,162,155,78,"False positive",String(fp),amber)}{card(235,162,155,78,"True negative",String(tn),blue)}{text(220,282,"10 fictional examples; threshold "+t+"%",gray,12)}</>);},
 results:([t])=>{const {tp,fp,fn,tn}=matrix(t);return [["Accuracy",ratio(tp+tn,10),"All correct predictions."],["Precision",ratio(tp,tp+fp),"True positives among predicted positive."],["Recall",ratio(tp,tp+fn),"True positives among actual positive."],["F1",ratio(2*tp,2*tp+fp+fn),"Harmonic mean of precision and recall."]];},
 challenge:"Raise the threshold until false positives vanish. What happens to recall?",explanation:"A classification threshold trades off different error types; accuracy alone may hide the kind of error that matters."});
const chi=(a:number)=>{const obs=[a,10,10,10,10,10],e=(a+50)/6;return{obs,e,x:obs.reduce((s,o)=>s+(o-e)**2/e,0)};};
export const HypothesisClass12=make("hypothesis",{
 controls:[slide("Observed count of face 1",10,0,40),choose("Significance level",["10%","5%","1%"],1)],
 question:"How far can observed die frequencies depart from equal expected frequencies?",
 visual:([a])=>{const {obs,e}=chi(a);return V("Observed die-face frequencies",<>{bars(["1","2","3","4","5","6"],obs,[],40)}{line(40,246-e/40*172,415,246-e/40*172,amber,2)}{text(220,19,"Amber line: expected equal count",amber,12)}</>);},
 results:([a,l])=>{const {x,e}=chi(a),crit=[9.236,11.070,15.086][l];return [["Expected per face",n(e),"All faces equally likely under H₀."],["χ² statistic",n(x),"5 degrees of freedom."],["Decision",x>crit?"Reject H₀":"Fail to reject H₀","Critical χ² = "+n(crit,3)+"."]];},
 challenge:"Increase the count of face 1 and compare decisions at 5% and 1%.",explanation:"A goodness-of-fit test compares observed and expected counts. Failure to reject is not proof of fairness; the simplified classroom model assumes independent observations."});
export const AiEthicsClass12=make("ai-ethics",{
 controls:[slide("Apple examples",80,1,100),slide("Orange examples",20,0,100)],
 question:"Does a large training set necessarily represent multiple categories equally?",
 visual:([a,b])=>V("Mock fruit dataset",<>{bars(["Apple images","Orange images"],[a,b],[teal,amber],100)}{text(220,26,"Illustrative category counts",gray,14)}</>),
 results:([a,b])=>[["Apple share",pct(a/(a+b)),"Fraction of the dataset."],["Orange share",pct(b/(a+b)),"Small representation may warrant investigation."],["Always-apple accuracy",pct(a/(a+b)),"Baseline on this sample, not evidence of a trained model."]],
 challenge:"Make orange examples rare. Can the always-apple baseline look deceptively strong?",explanation:"Inspect coverage and performance by group. Dataset composition can obscure weaknesses; this synthetic fruit example is not a human fairness assessment."});
export const DigitalSafetyClass12=make("digital-safety",{
 controls:[choose("Account access",["Reused password","Unique passphrase + MFA"]),choose("Software",["Delay updates","Install approved updates"]),choose("Project visibility",["Anyone with link","Specific collaborators"])],
 question:"What everyday choices protect a fictional class project and collaborators?",
 visual:([a,b,c])=>V("Three protective choices",<>{[["Account",a],["Software",b],["Sharing",c]].map(([s,q],i)=><g key={String(s)}>{card(23+i*138,95,123,104,String(s),q?"Protective":"Riskier",q?teal:amber)}</g>)}{text(220,242,"Review choices before sharing or submitting a project.",gray,12)}</>),
 results:([a,b,c])=>[["Protective choices",String(a+b+c)+" / 3","A learning checklist, not a security rating."],["Sharing",c?"Restricted":"Broad","Limit access to intended collaborators."]],
 challenge:"Select all three more protective practices and explain why each helps.",explanation:"Unique credentials, approved updates and least-privilege sharing reduce common exposures. Always follow the school's actual policies."});
