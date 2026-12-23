import {useEffect,useRef,useState,type CSSProperties,type PointerEvent,type ReactNode} from "react"
import "./vector-pad.css"
export type PleatSplitProps={leftContent?:ReactNode;rightContent?:ReactNode;label?:string;value?:number;defaultValue?:number;min?:number;disabled?:boolean;onChange?:(value:number)=>void;className?:string;style?:CSSProperties}
const clamp=(n:number,lo:number,hi:number)=>Number.isFinite(n)?Math.max(lo,Math.min(hi,n)):50
export function PleatSplit({leftContent,rightContent,label="Resize panels",value,defaultValue=50,min:minimum=24,disabled,onChange,className="",style}:PleatSplitProps){
 const [internal,setInternal]=useState(defaultValue),[active,setActive]=useState(false),[bend,setBend]=useState(0),[available,setAvailable]=useState(0)
 const frame=useRef<HTMLDivElement>(null),drag=useRef<{id:number;x:number}|null>(null)
 const min=clamp(Math.max(minimum,available>0?Math.ceil(10000/Math.max(1,available-44)):0),0,42),ratio=Math.round(clamp(value??internal,min,100-min))
 useEffect(()=>{const el=frame.current;if(!el)return;const update=()=>setAvailable(el.clientWidth);update();const observer=new ResizeObserver(update);observer.observe(el);return()=>observer.disconnect()},[])
 function adjust(next:number){if(disabled)return;const n=Math.round(clamp(next,min,100-min));if(n===ratio)return;if(value===undefined)setInternal(n);onChange?.(n)}
 function move(e:PointerEvent<HTMLDivElement>){
  if(!drag.current||!frame.current||drag.current.id!==e.pointerId)return
  const b=frame.current.getBoundingClientRect(),dx=e.clientX-drag.current.x;drag.current.x=e.clientX;setBend(clamp(dx*1.3,-14,14));adjust((e.clientX-b.left-22)/Math.max(1,b.width-44)*100)
 }
 function stop(){drag.current=null;setActive(false);setBend(0)}
 return <div className={"md-vector-pad md-pleat-split "+className} style={{...style,"--ps-ratio":ratio/100,"--ps-bend":bend+"px"} as CSSProperties} data-active={active}>
 <div className="ps-frame" ref={frame}>
 <div className="ps-pane ps-left">{leftContent}</div>
 <div className="ps-separator" role="separator" aria-label={label} aria-orientation="vertical" aria-valuemin={min} aria-valuemax={100-min} aria-valuenow={ratio} aria-valuetext={ratio+"% / "+(100-ratio)+"%"} aria-disabled={!!disabled} tabIndex={disabled?-1:0}
 onKeyDown={e=>{if(disabled)return;const n=e.key==="ArrowLeft"?ratio-2:e.key==="ArrowRight"?ratio+2:e.key==="Home"?min:e.key==="End"?100-min:NaN;if(Number.isFinite(n)){e.preventDefault();adjust(n)}}}
 onPointerDown={e=>{if(disabled||e.button!==0)return;e.currentTarget.focus();drag.current={id:e.pointerId,x:e.clientX};e.currentTarget.setPointerCapture(e.pointerId);setActive(true)}}
 onPointerMove={move} onPointerUp={e=>{if(drag.current?.id===e.pointerId){stop();if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId)}}} onPointerCancel={stop} onLostPointerCapture={stop}>
 <span className="ps-pleat" aria-hidden="true"><i/><i/><i/><i/><i/></span><span className="ps-grip" aria-hidden="true"><i/><i/></span>
 </div>
 <div className="ps-pane ps-right">{rightContent}</div>
 </div></div>
}
