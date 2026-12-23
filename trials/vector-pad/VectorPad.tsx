import {useState,useRef,type CSSProperties,type PointerEvent} from "react"
import "./vector-pad.css"
export type Vector={x:number;y:number}
export type VectorPadProps={label?:string;xLabel?:string;yLabel?:string;value?:Vector;defaultValue?:Vector;disabled?:boolean;onChange?:(v:Vector)=>void;className?:string;style?:CSSProperties}
const clamp=(n:number)=>Number.isFinite(n)?Math.max(-100,Math.min(100,Math.round(n))):0
export function VectorPad({label="Vector",xLabel="X",yLabel="Y",value,defaultValue={x:0,y:0},disabled,onChange,className="",style}:VectorPadProps){
 const [local,setLocal]=useState(defaultValue),v=value??local,x=clamp(v.x),y=clamp(v.y),active=useRef<number|null>(null)
 function change(next:Vector){if(disabled)return;if(value===undefined)setLocal(next);onChange?.(next)}
 function position(e:PointerEvent<HTMLDivElement>){const b=e.currentTarget.getBoundingClientRect();change({x:clamp((e.clientX-b.left)/b.width*200-100),y:clamp(100-(e.clientY-b.top)/b.height*200)})}
 return <section className={"md-vector-pad "+className} style={style} aria-label={label}>
 <div className="vp-heading"><strong>{label}</strong><button disabled={disabled} onClick={()=>change({x:0,y:0})}>Reset</button></div>
 <div className="vp-field" data-disabled={!!disabled} aria-hidden="true" onPointerDown={e=>{if(disabled)return;active.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);position(e)}} onPointerMove={e=>{if(active.current===e.pointerId)position(e)}} onPointerUp={e=>{if(active.current===e.pointerId){active.current=null;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId)}}} onPointerCancel={()=>{active.current=null}} onLostPointerCapture={()=>{active.current=null}}>
 <svg viewBox="0 0 200 200" preserveAspectRatio="none"><line x1="100" y1="100" x2={100+x} y2={100-y} stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke"/></svg><i style={{left:(x+100)/2+"%",top:(100-y)/2+"%"}}/></div>
 <div className="vp-values"><label>{xLabel} <output>{x}</output><input aria-label={xLabel} type="range" min="-100" max="100" value={x} disabled={disabled} onChange={e=>change({x:Number(e.target.value),y})}/></label><label>{yLabel} <output>{y}</output><input aria-label={yLabel} type="range" min="-100" max="100" value={y} disabled={disabled} onChange={e=>change({x,y:Number(e.target.value)})}/></label></div>
 </section>
}
