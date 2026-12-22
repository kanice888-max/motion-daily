import {useLayoutEffect,useRef,useState} from "react"
import {clamp,keyMove,usePlane,style,TapButton} from "../shared"
import "./loom.css"
import {useValue} from "../../../components/shared/reuse"
export type LoomToken={text:string;kind?:"bold"|"italic"}
export type ParagraphLoomProps={tokens:readonly LoomToken[];value?:number;defaultValue?:number;justify?:boolean;defaultJustify?:boolean;disabled?:boolean;onChange?:(width:number)=>void;onJustifyChange?:(justify:boolean)=>void}
type Word={text:string;kind:string;x:number;y:number;i:number;w:number}
type Metrics={width:number;widths:number[];font:number}
function pack(words:readonly LoomToken[],metrics:Metrics,cols:number,justify:boolean){
 const measure=metrics.width*cols/32,gap=metrics.font*.18,lines:Word[][]=[[]];let x=0,y=0
 words.forEach((word,i)=>{const w=Math.min(metrics.width,metrics.widths[i]??metrics.font);if(x+w>measure+.25&&x){lines.push([]);x=0;y++}lines[y].push({...word,kind:word.kind??"bold",x,y,i,w});x+=w+gap})
 const natural=lines.map(row=>row.length?row.at(-1)!.x+row.at(-1)!.w:0)
 const packed=lines.flatMap((row,y)=>row.map((v,j)=>({...v,x:v.x+(justify&&y<lines.length-1&&row.length>1?Math.max(0,measure-natural[y])*j/(row.length-1):0)})))
 return {packed,natural,lines,measure}
}
export function ParagraphLoom({tokens:words=[],value,defaultValue=23,justify:controlledJustify,defaultJustify=false,disabled=false,onChange,onJustifyChange}:ParagraphLoomProps){
 const [width,setWidth]=useValue(value,defaultValue,onChange),[justify,setJustify]=useValue(controlledJustify,defaultJustify,onJustifyChange);const [measureOn,setMeasureOn]=useState(false),[moving,setMoving]=useState(false),[aligning,setAligning]=useState(false)
 const plane=useRef<HTMLDivElement>(null),probe=useRef<HTMLDivElement>(null)
 const [metrics,setMetrics]=useState<Metrics>({width:400,widths:words.map(w=>Math.max(24,w.text.length*24)),font:48})
 useLayoutEffect(()=>{const e=plane.current,m=probe.current;if(!e||!m)return
   const read=()=>{const next={width:e.clientWidth,widths:[...m.children].map(w=>(w as HTMLElement).getBoundingClientRect().width),font:parseFloat(getComputedStyle(m).fontSize)}
     if(next.width>0&&next.widths.every(Boolean))setMetrics(old=>Math.abs(old.width-next.width)<.1&&old.widths.length===next.widths.length&&old.widths.every((v,i)=>Math.abs(v-next.widths[i])<.1)&&old.font===next.font?old:next)}
   read();const observer=new ResizeObserver(read);observer.observe(e);observer.observe(m);return()=>observer.disconnect()
 },[words])
 const scale=Math.min(1,metrics.width/Math.max(1,...metrics.widths)),actual={...metrics,font:metrics.font*scale,widths:metrics.widths.map(w=>w*scale)}
 const cols=clamp(Math.round(width),12,32),{packed,natural,lines,measure}=pack(words,actual,cols,justify),lineHeight=actual.font*1.1
 const remaining=Math.round(natural.slice(0,-1).reduce((a,b)=>a+Math.max(0,measure-b),0))
 const controls=usePlane(x=>{if(disabled)return;setMoving(true);setAligning(false);setWidth(clamp(Math.round(x*32),12,32))},()=>setMoving(false))
 const mode=(v:boolean)=>{if(disabled)return;setAligning(true);setJustify(v)}
 return <section className="loom" data-testid="loom" data-cols={cols} data-justify={justify} data-dragging={moving} data-aligning={aligning} data-measure={measureOn}>
 <div className="loom-poster">
  <div className="loom-top"><span>LINE WIDTH</span><strong>{Math.round(cols/32*100)}<sup>%</sup></strong></div>
  <div ref={plane} className="loom-plane" tabIndex={disabled?-1:0} aria-disabled={disabled} role="slider" aria-label="Column width" aria-valuemin={12} aria-valuemax={32} aria-valuenow={cols} aria-valuetext={Math.round(cols/32*100)+" percent width, "+lines.length+" lines"} {...controls} onKeyDown={e=>{if(disabled)return;setAligning(false);if(e.key==="Home"||e.key==="End"){e.preventDefault();setWidth(e.key==="Home"?12:32)}else keyMove(e,dx=>setWidth(v=>clamp(v+dx,12,32)))}} style={{height:Math.max(lineHeight*lines.length+18,lineHeight*2.25)}}>
   <div ref={probe} className="loom-ghost-measure" aria-hidden="true">{words.map((w,i)=><span key={i} className={"loom-type "+(w.kind??"bold")}>{w.text}</span>)}</div>
   {measureOn&&<><div className="loom-column" style={{width:cols/32*100+"%"}}/><div className="loom-guides">{Array.from({length:17},(_,i)=><i key={i} style={{left:i/16*100+"%"}}/>)}</div>{natural.map((n,i)=><div className="loom-rag" key={i} style={{top:i*lineHeight+lineHeight*.92+"px",left:(justify&&i<lines.length-1&&lines[i].length>1?measure:n)+"px",width:Math.max(0,measure-(justify&&i<lines.length-1&&lines[i].length>1?measure:n))+"px"}}/>)}</>}
   <div className="loom-ruler" style={{left:cols/32*100+"%"}}><span>↔</span></div>
   {packed.map(({text,kind,x,y,i})=><span className={"loom-word loom-type "+kind} key={i+":"+y} style={style({"--x":x+"px","--y":y*lineHeight+"px","fontSize":actual.font+"px"})}>{text}</span>)}
  </div>
  {measureOn&&<div className="loom-detail">{lines.length} lines · {justify?"Justified":remaining+" px rag gap"}</div>}
  <div className="loom-baseline"/>
 </div>
 <footer className="loom-tools">
  <div className="loom-segment" aria-label="Alignment"><TapButton disabled={disabled} aria-pressed={!justify} onActivate={()=>mode(false)}>Rag</TapButton><TapButton disabled={disabled} aria-pressed={justify} onActivate={()=>mode(true)}>Justify</TapButton></div>
  <div className="loom-secondary"><TapButton disabled={disabled} className="loom-measure-btn" aria-pressed={measureOn} onActivate={()=>setMeasureOn(v=>!v)}>Measure</TapButton><TapButton disabled={disabled} className="loom-reset" onActivate={()=>{setAligning(false);setWidth(defaultValue);setJustify(defaultJustify);setMeasureOn(false)}}>↺ Reset</TapButton></div>
 </footer>
 </section>
}
