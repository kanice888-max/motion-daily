import {useId,useLayoutEffect,useRef,useState} from "react"
import "./route-fork.css"

export type RouteOption={id:string;label:string;detail?:string;disabled?:boolean}
export type RouteForkProps={
 label:string; items:readonly RouteOption[]; value?:string|null;defaultValue?:string|null;
 onChange?:(value:string)=>void;disabled?:boolean;name?:string;emptyLabel?:string;error?:string
}
type Geometry={height:number;centers:number[]}
const path=(y:number,mid:number)=>`M 5 ${mid} H 15 C 35 ${mid} 35 ${y} 55 ${y} H 80`

/** Native radio semantics beneath an animated, single-route diagram. */
export function RouteFork({label,items=[],value,defaultValue,onChange,disabled=false,name,emptyLabel="No available routes",error}:RouteForkProps){
 const id=useId(),groupName=name??id
 const options=items.filter((item,i)=>item.id!==""&&items.findIndex(x=>x.id===item.id)===i)
 const [internal,setInternal]=useState<string|null>(()=>defaultValue===undefined?options.find(o=>!o.disabled)?.id??null:defaultValue)
 const selected=value===undefined?internal:value
 const index=options.findIndex(o=>o.id===selected)
 const body=useRef<HTMLDivElement>(null),active=useRef<SVGPathElement>(null),point=useRef<SVGCircleElement>(null)
 const position=useRef<number|null>(null)
 const [geo,setGeo]=useState<Geometry>({height:0,centers:[]})
 useLayoutEffect(()=>{
  const el=body.current;if(!el)return
  const measure=()=>{
   const bb=el.getBoundingClientRect()
   const centers=Array.from(el.querySelectorAll<HTMLElement>(".rf-option")).map(row=>{const r=row.getBoundingClientRect();return r.top-bb.top+r.height/2})
   const next={height:bb.height,centers}
   setGeo(g=>g.height===next.height&&g.centers.length===centers.length&&g.centers.every((v,i)=>Math.abs(v-centers[i])<.15)?g:next)
  }
  measure();const observer=new ResizeObserver(measure);observer.observe(el);el.querySelectorAll(".rf-option").forEach(row=>observer.observe(row))
  return()=>observer.disconnect()
 },[options.map(o=>o.id).join("\u0001")])
 const mid=geo.height/2,target=geo.centers[index]
 useLayoutEffect(()=>{
  const line=active.current,dot=point.current
  if(!line||!dot)return
  if(target===undefined){position.current=null;return}
  let raf=0
  const from=position.current??target
  const render=(y:number)=>{position.current=y;line.setAttribute("d",path(y,mid));dot.setAttribute("cy",String(y))}
  if(matchMedia("(prefers-reduced-motion: reduce)").matches||Math.abs(from-target)<.2){render(target);return}
  const start=performance.now()
  const tick=(now:number)=>{const p=Math.min(1,(now-start)/260);render(from+(target-from)*(1-Math.pow(1-p,3)));if(p<1)raf=requestAnimationFrame(tick)}
  render(from);raf=requestAnimationFrame(tick)
  return()=>cancelAnimationFrame(raf)
 },[target,mid])
 const choose=(next:string)=>{if(disabled||selected===next||!options.some(o=>o.id===next&&!o.disabled))return;if(value===undefined)setInternal(next);onChange?.(next)}
 return <fieldset className="rf" disabled={disabled} aria-invalid={error?true:undefined} aria-describedby={error?id+"-error":undefined}>
  <legend className="rf-title">{label}</legend>
  {options.length?<div className="rf-body" ref={body}>
   <svg className="rf-diagram" aria-hidden="true" viewBox={`0 0 80 ${Math.max(1,geo.height)}`} preserveAspectRatio="none">
    {geo.centers.map((y,i)=><path key={options[i]?.id??i} className="rf-branch" d={path(y,mid)}/>)}
    <circle className="rf-origin" cx="5" cy={mid} r="3.5"/>
    <path ref={active} className="rf-active" style={{opacity:target===undefined?0:1}} d={path(position.current??target??mid,mid)}/>
    <circle ref={point} className="rf-tip" style={{opacity:target===undefined?0:1}} cx="80" cy={position.current??target??mid} r="3"/>
   </svg>
   <div className="rf-options">
   {options.map(option=><label className="rf-option" key={option.id} data-selected={selected===option.id} data-disabled={disabled||!!option.disabled}>
    <input type="radio" name={groupName} value={option.id} checked={selected===option.id} disabled={option.disabled} onChange={()=>choose(option.id)} aria-labelledby={id+"-label-"+options.indexOf(option)} aria-describedby={option.detail?id+"-"+options.indexOf(option):undefined}/>
    <span className="rf-marker" aria-hidden="true"><span/></span>
    <span className="rf-copy"><span id={id+"-label-"+options.indexOf(option)} className="rf-label">{option.label}</span>{option.detail&&<span id={id+"-"+options.indexOf(option)} className="rf-detail">{option.detail}</span>}</span>
   </label>)}
   </div>
  </div>:<div className="rf-empty" role="status">{emptyLabel}</div>}
  {error&&<div className="rf-error" id={id+"-error"} role="alert">{error}</div>}
 </fieldset>
}
