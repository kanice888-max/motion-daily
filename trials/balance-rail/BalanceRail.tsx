import {useRef,useState,type CSSProperties,type KeyboardEvent,type PointerEvent} from "react"
import "./balance.css"
export type Allocation = {id:string;label:string;minimum?:number}
export type BalanceRailProps = {items:readonly Allocation[];value?:readonly number[];defaultValue?:readonly number[];onChange?:(value:number[])=>void;onCommit?:(value:number[])=>void;label:string;unit?:string;step?:number;disabled?:boolean;className?:string;style?:CSSProperties}
const clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n))
const sum=(a:readonly number[])=>a.reduce((n,x)=>n+x,0)
const valid=(items:readonly Allocation[],v:readonly number[])=>items.length>=2&&items.length===v.length&&new Set(items.map(i=>i.id)).size===items.length&&v.every((n,i)=>Number.isSafeInteger(n)&&n>=0&&Number.isSafeInteger(items[i].minimum??0)&&n>=Math.max(0,items[i].minimum??0))&&Number.isSafeInteger(sum(v))&&sum(v)>0
export function BalanceRail({items,value,defaultValue,onChange,onCommit,label,unit="",step=1,disabled=false,className="",style}:BalanceRailProps){
 const [internal,setInternal]=useState<number[]>(()=>[...(defaultValue??[])]),vals=value??internal,total=sum(vals),min=items.map(i=>Math.max(0,i.minimum??0)),inc=Number.isSafeInteger(step)&&step>0?step:1
 const rail=useRef<HTMLDivElement>(null),drag=useRef<{id:number;index:number;origin:number;before:number[];last:number[]}|null>(null),[active,setActive]=useState<number|null>(null)
 const format=(n:number)=>unit==="%"?n+"%":unit? n.toLocaleString()+" "+unit:n.toLocaleString()
 const emit=(next:number[])=>{if(value===undefined)setInternal(next);onChange?.(next)}
 const shift=(arr:readonly number[],i:number,delta:number)=>{const next=[...arr];const d=clamp(delta,min[i]-arr[i],arr[i+1]-min[i+1]);next[i]+=d;next[i+1]-=d;return next}
 const start=(e:PointerEvent<HTMLDivElement>,i:number)=>{if(disabled||e.button!==0||drag.current)return;e.preventDefault();e.currentTarget.focus();e.currentTarget.setPointerCapture(e.pointerId);drag.current={id:e.pointerId,index:i,origin:e.clientX,before:[...vals],last:[...vals]};setActive(i)}
 const move=(e:PointerEvent<HTMLDivElement>)=>{const d=drag.current;if(!d||d.id!==e.pointerId||!rail.current)return;const px=rail.current.getBoundingClientRect().width;const delta=Math.round((e.clientX-d.origin)/px*total/inc)*inc;const next=shift(d.before,d.index,delta);if(next.some((x,i)=>x!==d.last[i])){d.last=next;emit(next)}}
 const end=(e:PointerEvent<HTMLDivElement>,cancel=false)=>{const d=drag.current;if(!d||d.id!==e.pointerId)return;drag.current=null;setActive(null);if(cancel)emit(d.before);else onCommit?.(d.last)}
 const key=(e:KeyboardEvent<HTMLDivElement>,i:number)=>{if(disabled||vals[i]+vals[i+1]<=min[i]+min[i+1])return;let delta:number;if(e.key==="ArrowLeft"||e.key==="ArrowDown")delta=-inc;else if(e.key==="ArrowRight"||e.key==="ArrowUp")delta=inc;else if(e.key==="Home")delta=min[i]-vals[i];else if(e.key==="End")delta=vals[i+1]-min[i+1];else return;e.preventDefault();const next=shift(vals,i,delta);emit(next);onCommit?.(next)}
 if(!valid(items,vals))return <div className={`md-balance-rail ${className}`} style={style} data-testid="balance-rail" data-invalid="true" role="status">Provide at least two uniquely named allocations and a matching set of whole-number values, respecting minimums.</div>
 let running=0
 return <section aria-label={label} className={`md-balance-rail ${className}`} style={style} data-testid="balance-rail" data-values={vals.join(",")} data-active={active??""} data-disabled={disabled}>
 <header className="br-head"><span>{label}</span><b>{format(total)}</b></header>
 <div className="br-track" ref={rail}>
  <div className="br-segments">{items.map((item,i)=><div className="br-segment" key={item.id} data-index={i} data-neighbor={active!==null&&(i===active||i===active+1)} style={{width:vals[i]/total*100+"%","--br-i":i} as CSSProperties}><span>{Math.round(vals[i]/total*100)}%</span></div>)}</div>
  {items.slice(0,-1).map((item,i)=>{running+=vals[i];const leftMin=min[i],leftMax=vals[i]+vals[i+1]-min[i+1],can=leftMax>leftMin&&!disabled;return <div key={item.id} className="br-seam" role="slider" tabIndex={disabled?-1:0} aria-disabled={!can} aria-label={`Adjust ${item.label} / ${items[i+1].label}`} aria-valuemin={leftMin} aria-valuemax={leftMax} aria-valuenow={vals[i]} aria-valuetext={`${item.label}: ${format(vals[i])}; ${items[i+1].label}: ${format(vals[i+1])}`} style={{left:running/total*100+"%"}} onKeyDown={e=>key(e,i)} onPointerDown={e=>can&&start(e,i)} onPointerMove={move} onPointerUp={e=>end(e)} onPointerCancel={e=>end(e,true)} onLostPointerCapture={e=>end(e,true)}><span><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M6 5v8m6-8v8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg></span></div>})}
 </div>
 <ul className="br-legend">{items.map((item,i)=><li key={item.id} data-neighbor={active!==null&&(i===active||i===active+1)}><i style={{"--br-i":i} as CSSProperties}/><span>{item.label}</span><b>{format(vals[i])}</b></li>)}</ul>
 </section>
}
