import {useRef,useState,useLayoutEffect,type CSSProperties} from "react"
import {ScrollShutter,type ScrollShutterProps} from "./ScrollShutter"
import "./reader.css"
export type ShutterSection={title:string;body:string}
export type ShutterReaderProps=ScrollShutterProps & {sections?:ShutterSection[];height?:number}
/** Compatibility/demo composition. The exported core never renders articles. */
export function ShutterReader({label="Reading",sections,height=330,...rest}:ShutterReaderProps){
 if(!sections)return <ScrollShutter label={label} {...rest}/>
 return <Reader label={label} sections={sections} height={height} {...rest}/>
}
function Reader({label,sections,height,...rest}:ShutterReaderProps){
 const scroll=useRef<HTMLDivElement>(null),[progress,setProgress]=useState(0)
 const h=Number.isFinite(height)?Math.max(180,Math.min(640,height??330)):330
 function measure(){const e=scroll.current;if(e)setProgress(e.scrollHeight>e.clientHeight?e.scrollTop/(e.scrollHeight-e.clientHeight)*100:0)}
 useLayoutEffect(()=>{const el=scroll.current;if(!el)return;measure();const ro=new ResizeObserver(measure);ro.observe(el);if(el.firstElementChild)ro.observe(el.firstElementChild);return()=>ro.disconnect()},[sections,height])
 return <div className="ss-example"><div className="ss-bar"><span>{label}</span><span>{Math.round(progress)}%</span><ScrollShutter {...rest} progress={progress} label={label+" progress"}/></div><div className="ss-scroll" ref={scroll} onScroll={measure} tabIndex={0} role="region" aria-label={label} style={{maxHeight:h}}><div>{sections?.length?sections.map((s,i)=><article key={i}><h3>{s.title}</h3><p>{s.body}</p></article>):<p>No content</p>}</div></div></div>
}
