import {TapButton} from "../shared"
import {useRef,useState,type PointerEvent} from "react"
import {clamp} from "../shared"
import "../base.css"
import "./range.css"
import {useValue} from "../../../components/shared/reuse"
export type RangeEchoProps={values:readonly number[];value?:[number,number];defaultValue?:[number,number];unit?:string;disabled?:boolean;onChange?:(range:[number,number])=>void}
export function RangeEcho({values=[],value,defaultValue,unit="",disabled=false,onChange}:RangeEchoProps){
 const n=values.length,initial: [number,number]=defaultValue??[Math.floor(n/2),n],mean=(start:number,end:number)=>values.slice(start,end).reduce((a,b)=>a+b,0)/(end-start);const [range,setRange]=useValue(value,initial,onChange);const [a,b]=range,len=b-a,prev=a-len,selected=mean(a,b),baseline=mean(prev,a)
 const drag=useRef<{kind:"a"|"b"|"shift";before:[number,number];start:number;id:number}|null>(null)
 const update=(kind:"a"|"b"|"shift",d:number,from:[number,number])=>{if(disabled)return;const [x,y]=from,len=y-x;if(kind==="a")setRange([clamp(x+d,Math.ceil(y/2),y-2),y]);else if(kind==="b")setRange([x,clamp(y+d,x+2,Math.min(n,x*2))]);else{const nx=clamp(x+d,len,n-len);setRange([nx,nx+len])}}
 const start=(e:PointerEvent<HTMLDivElement>)=>{if(disabled||e.button!==0)return;const t=(e.target as HTMLElement).closest<HTMLElement>("[data-range-action]");if(!t)return;e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);drag.current={kind:t.dataset.rangeAction as "a"|"b"|"shift",before:range,start:e.clientX,id:e.pointerId}}
 const move=(e:PointerEvent<HTMLDivElement>)=>{const d=drag.current;if(!d||d.id!==e.pointerId)return;const box=e.currentTarget.getBoundingClientRect();update(d.kind,Math.round((e.clientX-d.start)/box.width*n),d.before)}
 if(n<4||values.some(v=>!Number.isFinite(v)||v<0)||!Number.isInteger(a)||!Number.isInteger(b)||a<len||b>n||len<2)return <section className="ten echo-range" data-testid="range">Provide at least four nonnegative data points and a valid pair of equal ranges.</section>
 return <section className="ten echo-range" data-testid="range" data-range={range.join("-")}>
 <div className="range-metrics"><div><span>Current mean</span><b className="ten-num">{selected.toFixed(1)}{unit}</b></div><div><span>vs previous</span><b className="ten-num">{baseline===0?"—":(selected>=baseline?"+":"")+((selected-baseline)/baseline*100).toFixed(1)+"%"}</b></div></div>
 <div className="range-plot ten-gesture" onPointerDown={start} onPointerMove={move} onPointerUp={()=>drag.current=null} onPointerCancel={()=>{if(drag.current)setRange(drag.current.before);drag.current=null}}>
 <div className="range-bars" style={{gridTemplateColumns:`repeat(${n},minmax(0,1fr))`}}>{values.map((v,i)=><span key={i} className={i>=a&&i<b?"current":i>=prev&&i<a?"prior":""} style={{height:(v/Math.max(1,...values)*100)+"%"}}><i>{v}</i></span>)}</div>
 <div className="range-window prior" style={{left:prev/n*100+"%",width:len/n*100+"%"}}/>
 <div className="range-window selected" style={{left:a/n*100+"%",width:len/n*100+"%"}} data-range-action="shift" tabIndex={disabled?-1:0} aria-disabled={disabled} role="group" aria-label="Move selected range using left and right arrows" onKeyDown={e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();update("shift",e.key==="ArrowRight"?1:-1,range)}}}>
 {(["a","b"] as const).map((side)=><button key={side} disabled={disabled} className={"range-handle "+side} data-range-action={side} aria-label={side==="a"?"Range start":"Range end"} onKeyDown={e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.stopPropagation();e.preventDefault();update(side,e.key==="ArrowRight"?1:-1,range)}}}>⋮</button>)}
 </div></div>
 <div className="range-legend"><span><i/> Prior D{prev+1}–{a}</span><span><i/> Current D{a+1}–{b}</span></div>
 <footer className="ten-footer"><TapButton disabled={disabled} className="ten-quiet" onActivate={()=>setRange(initial)}>Reset</TapButton></footer>
 </section>
}
