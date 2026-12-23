import {useEffect,useRef,useState,type CSSProperties,type PointerEvent,type ReactNode} from "react"
import "./vector-pad.css"
export type PleatPane={title:string;src?:string;alt?:string;text?:string}
export type PleatSplitProps={left:PleatPane;right:PleatPane;leftContent?:ReactNode;rightContent?:ReactNode;value?:number;defaultValue?:number;disabled?:boolean;onChange?:(value:number)=>void;className?:string;style?:CSSProperties}
const bound=(n:number,min=26)=>Number.isFinite(n)?Math.max(min,Math.min(100-min,Math.round(n))):50
export function PleatSplit({left={title:""},right={title:""},leftContent,rightContent,value,defaultValue=50,disabled,onChange,className="",style}:PleatSplitProps){
 const [internal,setInternal]=useState(defaultValue),[active,setActive]=useState(false),[bend,setBend]=useState(0),[min,setMin]=useState(26)
 const frame=useRef<HTMLDivElement>(null),drag=useRef<{id:number;x:number}|null>(null),ratio=bound(value??internal,min)
 useEffect(()=>{const el=frame.current;if(!el)return;const update=()=>setMin(Math.min(42,Math.max(26,Math.ceil(10000/Math.max(1,el.clientWidth-44)))));update();const observer=new ResizeObserver(update);observer.observe(el);return()=>observer.disconnect()},[])
 function adjust(next:number){if(disabled)return;const n=bound(next,min);if(n===ratio)return;if(value===undefined)setInternal(n);onChange?.(n)}
 function move(e:PointerEvent<HTMLDivElement>){
  if(!drag.current||!frame.current||drag.current.id!==e.pointerId)return
  const b=frame.current.getBoundingClientRect(),dx=e.clientX-drag.current.x;drag.current.x=e.clientX;setBend(Math.max(-16,Math.min(16,dx*1.4)));adjust((e.clientX-b.left-22)/Math.max(1,b.width-44)*100)
 }
 function stop(){drag.current=null;setActive(false);setBend(0)}
 const render=(p:PleatPane,content:ReactNode,side:string)=> <div className={"ps-pane ps-"+side}>{content??(p.src?<img src={p.src} alt={p.alt??p.title} draggable={false}/>:<div className="ps-content"><h3>{p.title}</h3><p>{p.text}</p></div>)}{p.src&&<span className="ps-caption">{p.title}</span>}</div>
 return <section className={"md-vector-pad md-pleat-split "+className} style={{...style,"--ps-ratio":ratio/100,"--ps-bend":bend+"px"} as CSSProperties} data-active={active}>
 <div className="ps-frame" ref={frame}>
 {render(left,leftContent,"left")}{render(right,rightContent,"right")}
 <div className="ps-separator" role="separator" aria-label="Resize panels" aria-orientation="vertical" aria-valuemin={min} aria-valuemax={100-min} aria-valuenow={ratio} aria-valuetext={ratio+"% / "+(100-ratio)+"%"} aria-disabled={!!disabled} tabIndex={disabled?-1:0}
 onKeyDown={e=>{if(disabled)return;const n=e.key==="ArrowLeft"?ratio-2:e.key==="ArrowRight"?ratio+2:e.key==="Home"?min:e.key==="End"?100-min:NaN;if(Number.isFinite(n)){e.preventDefault();adjust(n)}}}
 onPointerDown={e=>{if(disabled||e.button!==0)return;e.currentTarget.focus();drag.current={id:e.pointerId,x:e.clientX};e.currentTarget.setPointerCapture(e.pointerId);setActive(true)}}
 onPointerMove={move} onPointerUp={e=>{if(drag.current?.id===e.pointerId){stop();if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId)}}} onPointerCancel={stop} onLostPointerCapture={stop}>
 <span className="ps-pleat" aria-hidden="true"><i/><i/><i/><i/><i/><i/><i/></span><span className="ps-grip" aria-hidden="true"><i/><i/><i/></span>
 </div>
 </div>
 <div className="ps-ratios"><output>{ratio}%</output><button type="button" disabled={disabled||ratio===50} onClick={()=>adjust(50)} aria-label="Reset split to equal">1 : 1</button><output>{100-ratio}%</output></div>
 </section>
}
