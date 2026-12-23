import {useState,useLayoutEffect,useRef,type CSSProperties} from "react"
import "./scroll-shutter.css"
export type ShutterSection={title:string;body:string}
export type ScrollShutterProps={label?:string;sections?:ShutterSection[];height?:number;className?:string;style?:CSSProperties}
export function ScrollShutter({label="Reading",sections=[],height=330,className="",style}:ScrollShutterProps){
 const scroll=useRef<HTMLDivElement>(null),[progress,setProgress]=useState(0)
 const h=Number.isFinite(height)?Math.max(180,Math.min(640,height)):330
 function measure(){const el=scroll.current;if(el)setProgress(el.scrollHeight>el.clientHeight?Math.round(el.scrollTop/(el.scrollHeight-el.clientHeight)*100):0)}
 useLayoutEffect(()=>{const el=scroll.current;if(!el)return;measure();const ro=new ResizeObserver(measure);ro.observe(el);if(el.firstElementChild)ro.observe(el.firstElementChild);return()=>ro.disconnect()},[sections,height])
 return <section className={"md-scroll-shutter "+className} style={style}><div className="ss-bar"><span>{label}</span><span aria-label="Scroll progress">{progress}%</span><div className="ss-shutter" aria-hidden="true">{Array.from({length:12},(_,i)=><i key={i} style={{"--amount":Math.max(0,Math.min(1,progress/100*12-i))} as CSSProperties}/>)}</div></div><div className="ss-scroll" ref={scroll} onScroll={measure} tabIndex={0} role="region" aria-label={label} style={{maxHeight:h}}><div>{sections.length?sections.map((s,i)=><article key={i}><small aria-hidden="true">{String(i+1).padStart(2,"0")}</small><h3>{s.title}</h3><p>{s.body}</p></article>):<p>No content</p>}</div></div></section>
}
