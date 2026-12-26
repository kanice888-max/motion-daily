import {useEffect,useId,useRef,useState,type CSSProperties} from "react"
import "./loom-surface.css"
export interface LoomSurfaceProps{phase?:number;period?:number;ribbon?:number;motion?:"flow"|"still";className?:string;style?:CSSProperties}
const clamp=(n:number|undefined,f:number,a:number,b:number)=>typeof n==="number"&&Number.isFinite(n)?Math.min(b,Math.max(a,n)):f
type Point=[number,number]
const pt=(p:Point)=>p.map(v=>v.toFixed(2)).join(" ")
type Cubic=[Point,Point,Point,Point]
function curves(a:Point[]):Cubic[]{return a.slice(0,-1).map((p,i)=>{const prev=a[Math.max(0,i-1)],q=a[i+1],next=a[Math.min(a.length-1,i+2)];return [p,[p[0]+(q[0]-prev[0])/6,p[1]+(q[1]-prev[1])/6],[q[0]-(next[0]-p[0])/6,q[1]-(next[1]-p[1])/6],q]})}
const path=(segments:Cubic[])=>"M "+pt(segments[0][0])+segments.map(s=>" C "+s.slice(1).map(pt).join(" ")).join("")
export function LoomSurface({phase=18,period=18,ribbon=32,motion="flow",className,style}:LoomSurfaceProps){
 const start=clamp(phase,18,0,100)%100,duration=clamp(period,18,6,60),width=clamp(ribbon,32,16,42)
 const prefix="md-ls-"+useId().replace(/[^a-zA-Z0-9_-]/g,"")
 const [current,setCurrent]=useState(start),root=useRef<HTMLDivElement>(null),rate=useRef(duration);rate.current=duration
 useEffect(()=>{
  setCurrent(start);if(motion==="still")return
  const node=root.current;if(!node)return
  let frame=0,last:number|null=null,value=start,visible=false,alive=true
  const media=matchMedia("(prefers-reduced-motion: reduce)")
  function stop(){if(frame)cancelAnimationFrame(frame);frame=0;last=null}
  function tick(time:number){frame=0;if(!alive||!visible||document.hidden||media.matches)return
   if(last!==null)value=(value+Math.min(50,time-last)*.1/rate.current)%100
   last=time;setCurrent(value);frame=requestAnimationFrame(tick)}
  function sync(){stop();if(visible&&!document.hidden&&!media.matches)frame=requestAnimationFrame(tick)}
  const io=typeof IntersectionObserver==="undefined"?null:new IntersectionObserver(([e])=>{visible=!!e?.isIntersecting;sync()},{threshold:.01})
  if(io)io.observe(node);else{visible=true;sync()}
  document.addEventListener("visibilitychange",sync);media.addEventListener("change",sync)
  return()=>{alive=false;stop();io?.disconnect();document.removeEventListener("visibilitychange",sync);media.removeEventListener("change",sync)}
 },[start,motion])
 const actual=motion==="still"?start:current,theta=2*Math.PI*actual/100
 // Both axes share a vertex lattice. Mask only an underlying strand at alternating crossings.
 const grid=Array.from({length:9},(_,r)=>Array.from({length:13},(_,c):Point=>[-48+c*58+9*Math.sin(theta+c*.67+r*.8),-48+r*58+8*Math.cos(theta-c*.68+r*.66)]))
 const h=grid.map(curves),v=grid[0].map((_,c)=>curves(grid.map(row=>row[c])))
 const strands=[...v.map((d,i)=>({d:path(d),axis:"v" as const,key:"v"+i})),...h.map((d,i)=>({d:path(d),axis:"h" as const,key:"h"+i}))]
 function strand(d:string,axis:"h"|"v",key:string){
  const main=axis==="h"?"var(--ls-h,#c99d6d)":"var(--ls-v,#517a78)",light=axis==="h"?"var(--ls-h-light,#ead5ae)":"var(--ls-v-light,#85aaa4)"
  return <g key={key} id={prefix+"-"+key} className={`md-ls-${axis}`} strokeLinejoin="round" strokeLinecap="butt" fill="none">
   <path d={d} className="md-ls-shadow" style={{stroke:"var(--ls-shadow,#172023)"}} strokeWidth={width+4}/><path d={d} className="md-ls-thread" style={{stroke:main}} strokeWidth={width}/><path d={d} className="md-ls-satin" style={{stroke:`color-mix(in srgb,${main} 62%,${light})`}} strokeWidth={width*.72}/><path d={d} className="md-ls-glint" style={{stroke:`color-mix(in srgb,${main} 56%,${light})`}} strokeWidth={width*.25}/>
  </g>
 }
 return <div ref={root} className={["md-loom-surface",className].filter(Boolean).join(" ")} data-phase={actual.toFixed(4)} style={style} aria-hidden="true">
  <svg viewBox="0 0 600 360" preserveAspectRatio="xMidYMid slice" focusable="false">
    <defs>
      {h.map((_,r)=><mask key={r} id={prefix+"-weave-"+r} maskUnits="userSpaceOnUse" x={-100} y={-88+r*58} width={850} height={80}>
        <rect x={-100} y={-88+r*58} width={850} height={80} fill="white"/>
        <path d={strands.filter((s,c)=>s.axis==="v"&&(r+c)%2!==0).map(s=>s.d).join(" ")} stroke="black" strokeWidth={width+3.5} fill="none"/>
      </mask>)}
    </defs>
    {strands.filter(s=>s.axis==="v").map(s=>strand(s.d,s.axis,s.key))}
    {strands.filter(s=>s.axis==="h").map((s,r)=><g key={s.key} mask={"url(#"+prefix+"-weave-"+r+")"}>{strand(s.d,s.axis,s.key)}</g>)}
  </svg>
 </div>
}
