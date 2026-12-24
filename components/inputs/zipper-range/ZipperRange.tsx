import {useEffect,useRef,useState,type CSSProperties,type KeyboardEvent,type PointerEvent} from "react"
import "./zipper-range.css"

export type Interval=readonly [number,number]
export type ZipperRangeProps={
 min?:number;max?:number;step?:number;value?:Interval;defaultValue?:Interval;label?:string;unit?:string
 disabled?:boolean;onChange?:(range:Interval)=>void;onPreview?:(range:Interval)=>void
 className?:string;style?:CSSProperties
}
type Part="start"|"end"|"band"
const number=(n:unknown,fallback:number)=>typeof n==="number"&&Number.isFinite(n)?n:fallback
const clamp=(n:number,a:number,b:number)=>Math.min(b,Math.max(a,n))
const same=(a:Interval,b:Interval)=>a[0]===b[0]&&a[1]===b[1]
const clean=(n:number)=>Number(n.toFixed(8))
export function ZipperRange({min=0,max=100,step=1,value,defaultValue,label="Selection",unit="",disabled=false,onChange,onPreview,className="",style}:ZipperRangeProps){
 const low=number(min,0),high=Math.max(low,number(max,100)),increment=number(step,1)>0?number(step,1):1,span=high-low
 const snap=(n:number)=>{const v=clamp(n,low,high);return v===high||v===low?v:clamp(clean(low+Math.round((v-low)/increment)*increment),low,high)}
 const normalize=(v:Interval|undefined):Interval=>{const a=clamp(number(v?.[0],snap(low+span*.28)),low,high),b=clamp(number(v?.[1],snap(low+span*.72)),low,high);return a<=b?[a,b]:[b,a]}
 const [internal,setInternal]=useState<Interval>(()=>normalize(defaultValue))
 const committed=normalize(value??internal),[draft,setDraft]=useState<Interval|null>(null),current=draft??committed
 const plot=useRef<HTMLDivElement>(null),drag=useRef<{id:number;part:Part;x:number;origin:Interval;latest:Interval;button:HTMLButtonElement}|null>(null)
 const [dragging,setDragging]=useState<Part|null>(null)
 const blocked=disabled||span===0
 const percent=(n:number)=>span?(n-low)/span*100:0
 const format=(n:number)=>String(clean(n))+unit
 const update=(part:Part,origin:Interval,delta:number):Interval=>{
  if(part==="start")return [Math.min(snap(origin[0]+delta),origin[1]),origin[1]]
  if(part==="end")return [origin[0],Math.max(snap(origin[1]+delta),origin[0])]
  const shift=clamp(clean(Math.round(delta/increment)*increment),low-origin[0],high-origin[1])
  return [clean(origin[0]+shift),clean(origin[1]+shift)]
 }
 const apply=(next:Interval)=>{if(!same(next,committed)){if(value===undefined)setInternal(next);onChange?.(next)}}
 const cancel=(restore=true)=>{
  const g=drag.current;if(!g)return
  drag.current=null;setDraft(null);setDragging(null)
  if(restore&&!same(g.latest,g.origin))onPreview?.(g.origin)
  if(g.button.hasPointerCapture(g.id))g.button.releasePointerCapture(g.id)
 }
 // External constraints/selection and loss of window focus cancel uncommitted drags.
 useEffect(()=>{cancel(false)},[low,high,increment,disabled,value?.[0],value?.[1]])
 const cancelRef=useRef(cancel);cancelRef.current=cancel
 useEffect(()=>{const blur=()=>cancelRef.current();window.addEventListener("blur",blur);return()=>window.removeEventListener("blur",blur)},[])
 const pointerDown=(part:Part,e:PointerEvent<HTMLButtonElement>)=>{
  if(blocked||e.button!==0||drag.current)return
  e.preventDefault();e.currentTarget.focus({preventScroll:true})
  const now:Interval=[committed[0],committed[1]]
  drag.current={id:e.pointerId,part,x:e.clientX,origin:now,latest:now,button:e.currentTarget}
  setDragging(part);setDraft(now);e.currentTarget.setPointerCapture(e.pointerId)
 }
 const pointerMove=(e:PointerEvent<HTMLButtonElement>)=>{
  const g=drag.current;if(!g||e.pointerId!==g.id||!plot.current)return
  const w=plot.current.getBoundingClientRect().width;if(!w)return
  const next=update(g.part,g.origin,(e.clientX-g.x)/w*span)
  if(!same(next,g.latest)){g.latest=next;setDraft(next);onPreview?.(next)}
 }
 const pointerUp=(e:PointerEvent<HTMLButtonElement>)=>{
  const g=drag.current;if(!g||e.pointerId!==g.id)return
  pointerMove(e);const result=g.latest;cancel(false);apply(result)
 }
 const key=(part:Part,e:KeyboardEvent<HTMLButtonElement>)=>{
  if(e.key==="Escape"&&drag.current){e.preventDefault();cancel();return}
  if(blocked||drag.current)return
  const delta=increment*(e.shiftKey?10:1)
  let next:Interval|undefined
  if(["ArrowRight","ArrowUp","ArrowLeft","ArrowDown"].includes(e.key))next=update(part,committed,["ArrowRight","ArrowUp"].includes(e.key)?delta:-delta)
  else if(e.key==="Home")next=part==="end"?[committed[0],committed[0]]:part==="band"?[low,clean(low+committed[1]-committed[0])]:[low,committed[1]]
  else if(e.key==="End")next=part==="start"?[committed[1],committed[1]]:part==="band"?[clean(high-committed[1]+committed[0]),high]:[committed[0],high]
  if(next){e.preventDefault();apply(next)}
 }
 const events=(part:Part)=>({onPointerDown:(e:PointerEvent<HTMLButtonElement>)=>pointerDown(part,e),onPointerMove:pointerMove,onPointerUp:pointerUp,onPointerCancel:()=>cancel(),onLostPointerCapture:()=>cancel(),onKeyDown:(e:KeyboardEvent<HTMLButtonElement>)=>key(part,e),onBlur:()=>cancel()})
 const from=percent(current[0]),to=percent(current[1])
 const labelWidth=Math.max(...[low,high,clean(low+increment),clean(high-increment),number(defaultValue?.[0],low),number(defaultValue?.[1],high)].map(n=>format(n).length))*8+26
 const handle=(part:"start"|"end")=>{
  const start=part==="start",n=start?current[0]:current[1]
  return <button type="button" className={"zr-handle zr-"+part} role="slider" aria-label={label+" "+part} aria-valuemin={start?low:current[0]} aria-valuemax={start?current[1]:high} aria-valuenow={n} aria-valuetext={format(n)} disabled={blocked} style={{left:percent(n)+"%"}} {...events(part)}>
   <span className="zr-handle-face"><span className="zr-grip" aria-hidden="true">{start?"‹":"›"}</span><span>{format(n)}</span></span><span className="zr-stem" aria-hidden="true"/>
  </button>
 }
 return <section className={("md-zipper-range "+className).trim()} style={{...style,"--zr-label-width":labelWidth+"px","--zr-handle-height":labelWidth>126?"60px":"44px"} as CSSProperties} aria-label={label} data-long-domain={labelWidth>126} data-dragging={dragging??""} data-start={current[0]} data-end={current[1]}>
  <header className="zr-caption"><span>{label}</span><span className="zr-length" aria-label={"Length "+format(clean(current[1]-current[0]))}>{format(clean(current[1]-current[0]))}<small> selected</small></span></header>
  <div className="zr-plot" ref={plot}>
   <svg className="zr-teeth" viewBox="0 0 480 64" preserveAspectRatio="none" aria-hidden="true">
    <path className="zr-guide" d="M0 32H480"/>
    {Array.from({length:30},(_,i)=>{
     const x=i*16,top=(x+4)/480*100,bottom=(x+12)/480*100
     return <g key={i}>
      <path className="zr-tooth zr-upper" data-joined={top>=from&&top<=to&&to>from} d={`M${x+1} 12 h6 v23 q0 3 -3 3 q-3 0 -3 -3 Z`}/>
      <path className="zr-tooth zr-lower" data-joined={bottom>=from&&bottom<=to&&to>from} d={`M${x+9} 52 h6 V29 q0 -3 -3 -3 q-3 0 -3 3 Z`}/>
     </g>
    })}
   </svg>
   {handle("start")}
   <button type="button" className="zr-band" data-wide={to-from>=14} aria-label={label+" move interval"} disabled={blocked||current[0]===current[1]} style={{left:(from+to)/2+"%",width:"max(44px, "+(to-from)+"%)"}} {...events("band")}><span aria-hidden="true"/></button>
   {handle("end")}
  </div>
  <footer className="zr-scale"><span>{format(low)}</span><span>{format(high)}</span></footer>
 </section>
}
