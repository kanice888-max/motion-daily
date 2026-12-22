import {TapButton} from "../shared"
import {useRef,useState,type PointerEvent} from "react"
import {clamp} from "../shared"
import "../base.css"
import "./range.css"
const values=[24,37,29,56,44,66,48,60,65,54,73,68,83,69,91,76]
const mean=(start:number,end:number)=>values.slice(start,end).reduce((a,b)=>a+b,0)/(end-start)
export function RangeEcho(){
 const [range,setRange]=useState<[number,number]>([10,14]),[a,b]=range,len=b-a,prev=a-len,selected=mean(a,b),baseline=mean(prev,a)
 const drag=useRef<{kind:"a"|"b"|"shift";before:[number,number];start:number;id:number}|null>(null)
 const update=(kind:"a"|"b"|"shift",d:number,from:[number,number])=>{const [x,y]=from,n=y-x;if(kind==="a")setRange([clamp(x+d,Math.ceil(y/2),y-2),y]);else if(kind==="b")setRange([x,clamp(y+d,x+2,Math.min(16,x*2))]);else{const nx=clamp(x+d,n,16-n);setRange([nx,nx+n])}}
 const start=(e:PointerEvent<HTMLDivElement>)=>{if(e.button!==0)return;const t=(e.target as HTMLElement).closest<HTMLElement>("[data-range-action]");if(!t)return;e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);drag.current={kind:t.dataset.rangeAction as "a"|"b"|"shift",before:range,start:e.clientX,id:e.pointerId}}
 const move=(e:PointerEvent<HTMLDivElement>)=>{const d=drag.current;if(!d||d.id!==e.pointerId)return;const box=e.currentTarget.getBoundingClientRect();update(d.kind,Math.round((e.clientX-d.start)/box.width*16),d.before)}
 return <section className="ten echo-range" data-testid="range" data-range={range.join("-")}>
 <header className="ten-head"><span className="ten-code">WEEKLY SIGNAL</span><span className="ten-code">WINDOW vs PRIOR</span></header>
 <div className="range-metrics"><div><span>Current mean</span><b className="ten-num">{selected.toFixed(1)}</b></div><div><span>vs previous</span><b className="ten-num">{selected>=baseline?"+":""}{((selected-baseline)/baseline*100).toFixed(1)}%</b></div></div>
 <div className="range-plot ten-gesture" onPointerDown={start} onPointerMove={move} onPointerUp={()=>drag.current=null} onPointerCancel={()=>drag.current=null}>
 <div className="range-bars">{values.map((v,i)=><span key={i} className={i>=a&&i<b?"current":i>=prev&&i<a?"prior":""} style={{height:v+"%"}}><i>{v}</i></span>)}</div>
 <div className="range-window prior" style={{left:prev/16*100+"%",width:len/16*100+"%"}}/>
 <div className="range-window selected" style={{left:a/16*100+"%",width:len/16*100+"%"}} data-range-action="shift" tabIndex={0} role="group" aria-label="Move selected range using left and right arrows" onKeyDown={e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();update("shift",e.key==="ArrowRight"?1:-1,range)}}}>
 {(["a","b"] as const).map((side)=><button key={side} className={"range-handle "+side} data-range-action={side} aria-label={side==="a"?"Range start":"Range end"} onKeyDown={e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.stopPropagation();e.preventDefault();update(side,e.key==="ArrowRight"?1:-1,range)}}}>⋮</button>)}
 </div></div>
 <div className="range-legend"><span><i/> Prior D{prev+1}–{a}</span><span><i/> Current D{a+1}–{b}</span></div>
 <footer className="ten-footer"><p className="ten-help">Move or resize. The prior window follows.</p><TapButton className="ten-quiet" onActivate={()=>setRange([10,14])}>Reset</TapButton></footer>
 </section>
}
