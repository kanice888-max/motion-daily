import {useEffect,useRef,useState,type CSSProperties} from "react"
import "./aperture-type.css"
export interface ApertureTypeProps{
 text:string;phase?:number;duration?:number;motion?:"flow"|"still";angle?:number;className?:string;style?:CSSProperties
}
const num=(n:number|undefined,f:number,a:number,b:number)=>typeof n==="number"&&Number.isFinite(n)?Math.max(a,Math.min(b,n)):f
export function ApertureType({text,phase=0,duration=1350,motion="flow",angle=105,className,style}:ApertureTypeProps){
 const start=num(phase,0,0,100),speed=num(duration,1350,300,5000)
 const [played,setPlayed]=useState(start),root=useRef<HTMLSpanElement>(null),speedRef=useRef(speed);speedRef.current=speed
 useEffect(()=>{
   if(motion==="still"){setPlayed(start);return}
   const node=root.current;if(!node)return
   let value=start,last:number|null=null,frame=0,visible=false,alive=true
   const media=matchMedia("(prefers-reduced-motion: reduce)")
   const stop=()=>{if(frame)cancelAnimationFrame(frame);frame=0;last=null}
   const tick=(time:number)=>{frame=0;if(!alive||!visible||document.hidden||media.matches)return
     if(last!==null)value=Math.min(100,value+100*Math.min(50,time-last)/speedRef.current)
     last=time;setPlayed(value);if(value<100)frame=requestAnimationFrame(tick)
   }
   function sync(){
     stop()
     if(media.matches){value=100;setPlayed(100);return}
     if(visible&&!document.hidden&&value<100)frame=requestAnimationFrame(tick)
   }
   setPlayed(media.matches?100:start)
   const io=typeof IntersectionObserver!=="undefined"?new IntersectionObserver(([entry])=>{visible=!!entry?.isIntersecting;sync()},{threshold:.01}):null
   if(io)io.observe(node);else{visible=true;sync()}
   document.addEventListener("visibilitychange",sync);media.addEventListener("change",sync)
   return()=>{alive=false;stop();io?.disconnect();document.removeEventListener("visibilitychange",sync);media.removeEventListener("change",sync)}
 },[start,motion])
 const p=motion==="still"?start:played
 // Two ink fronts retreat symmetrically; the warm leading edge is the only region not yet set in final ink.
 const t=p/100,extent=.8+62.2*(t*t*(3-2*t)),lead=Math.min(extent*.86,6.4*(1-Math.pow(t,2)))
 const lo=50-extent,hi=50+extent
 const vars={"--at-angle":num(angle,105,45,135)+"deg","--at-ghost":Math.min(.62,Math.max(0,(100-p)/20*.62)),"--at-lo":lo+"%","--at-hi":hi+"%","--at-ilo":(lo+lead)+"%","--at-ihi":(hi-lead)+"%",...style} as CSSProperties
 return <span ref={root} className={["md-aperture-type",className].filter(Boolean).join(" ")} style={vars} data-phase={p.toFixed(2)} data-motion={motion}>
  <span className="md-at-letters"><span className="md-at-outline">{typeof text==="string"?text:""}</span><span className="md-at-accent" aria-hidden="true">{typeof text==="string"?text:""}</span><span className="md-at-ink" aria-hidden="true">{typeof text==="string"?text:""}</span></span>
 </span>
}
