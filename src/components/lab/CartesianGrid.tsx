/** Shared Cartesian graph frame. Numeric ticks are derived from the actual
 * plotted bounds, so display changes never move a point in mathematical space. */
export type CartesianBounds={xmin:number;xmax:number;ymin:number;ymax:number;left:number;right:number;top:number;bottom:number};

export function cartesianFrame(bounds:CartesianBounds){
 const {xmin,xmax,ymin,ymax,left,right,top,bottom}=bounds;
 return {...bounds,X:(x:number)=>left+(x-xmin)*(right-left)/(xmax-xmin),Y:(y:number)=>bottom-(y-ymin)*(bottom-top)/(ymax-ymin)};
}
export type CartesianFrame=ReturnType<typeof cartesianFrame>;

function tickStep(span:number,target:number){
 const nominal=span/target;
 if(!Number.isFinite(nominal)||nominal<=0)return 1;
 const power=10**Math.floor(Math.log10(nominal)),n=nominal/power;
 const nice=n<=1.5?1:n<=2.2?2:n<=3.5?2.5:n<=7?5:10;
 return nice*power;
}
function ticks(min:number,max:number,step:number){
 const first=Math.ceil(min/step-1e-8)*step, count=Math.min(40,Math.floor((max-first)/step+1e-8)+1);
 return Array.from({length:Math.max(0,count)},(_,i)=>Number((first+i*step).toPrecision(10)));
}
function label(n:number){
 if(Math.abs(n)<1e-10)return "0";
 return Math.abs(n)>=1e5||Math.abs(n)<1e-3?n.toExponential(1):String(Number(n.toPrecision(5)));
}

export function CartesianGrid({frame,xLabel,yLabel,xTicks=7,yTicks=6,background=true}:{frame:CartesianFrame;xLabel?:string;yLabel?:string;xTicks?:number;yTicks?:number;background?:boolean}){
 const {xmin,xmax,ymin,ymax,left,right,top,bottom,X,Y}=frame;
 const xs=ticks(xmin,xmax,tickStep(xmax-xmin,xTicks)),ys=ticks(ymin,ymax,tickStep(ymax-ymin,yTicks));
 const xZero=xmin<=0&&xmax>=0,yZero=ymin<=0&&ymax>=0;
 return <g data-cartesian-grid="true" data-xmin={xmin} data-xmax={xmax} data-ymin={ymin} data-ymax={ymax} data-left={left} data-right={right} data-top={top} data-bottom={bottom}>
   {background&&<rect x={left} y={top} width={right-left} height={bottom-top} rx="2" className="fill-white dark:fill-neutral-900"/>}
   <rect x={left} y={top} width={right-left} height={bottom-top} fill="none" stroke="currentColor" strokeOpacity=".22" strokeWidth=".8"/>
   {xs.map((x,i)=><g key={"x"+x}><line x1={X(x)} y1={top} x2={X(x)} y2={bottom} stroke="currentColor" strokeOpacity=".13" strokeWidth=".7"/><text x={X(x)} y={bottom+13} fill="currentColor" fontSize="10" className={(xs.length>8&&i%2?"max-sm:hidden ":"")+"max-sm:text-[15px]"} textAnchor="middle">{label(x)}</text></g>)}
   {ys.map(y=><g key={"y"+y}><line x1={left} y1={Y(y)} x2={right} y2={Y(y)} stroke="currentColor" strokeOpacity=".13" strokeWidth=".7"/><text x={left-7} y={Y(y)+3.2} fill="currentColor" fontSize={label(y).length>5?8:10} className={label(y).length>5?"max-sm:text-[10px]":left<35?"max-sm:text-[12px]":"max-sm:text-[14px]"} textAnchor="end">{label(y)}</text></g>)}
   {xZero&&<line x1={X(0)} y1={top} x2={X(0)} y2={bottom} stroke="currentColor" strokeOpacity=".72" strokeWidth="1.75"/>}
   {yZero&&<line x1={left} y1={Y(0)} x2={right} y2={Y(0)} stroke="currentColor" strokeOpacity=".72" strokeWidth="1.75"/>}
   {xLabel&&<text x={(left+right)/2} y={bottom+27} fontSize="11" className="max-sm:text-[15px]" fontWeight="600" fill="currentColor" textAnchor="middle">{xLabel}</text>}
   {yLabel&&<text x={(left+right)/2} y={top-10} fontSize="11" className="max-sm:text-[15px]" fontWeight="600" fill="currentColor" textAnchor="middle">{yLabel}</text>}
 </g>
}
