import {useState} from "react"
import {clamp,keyMove,usePlane,style,TapButton} from "../shared"
import "../base.css"
import "./loom.css"
const words="Design is the quiet art of making room for the things that matter most.".split(" ")
type Word={w:string;x:number;y:number;i:number}
function pack(columns:number,justify:boolean){
 const lines:Word[][]=[[]];let x=0,y=0
 words.forEach((w,i)=>{if(x+w.length>columns&&x){lines.push([]);x=0;y++}lines[y].push({w,x,y,i});x+=w.length+1})
 const natural=lines.map(row=>row.at(-1)!.x+row.at(-1)!.w.length)
 const packed=lines.flatMap((row,y)=>row.map((v,j)=>({...v,x:v.x+(justify&&y<lines.length-1&&row.length>1?(columns-natural[y])*j/(row.length-1):0)})))
 return {packed,natural,lines}
}
export function ParagraphLoom(){
 const [width,setWidth]=useState(23),[justify,setJustify]=useState(false),[moving,setMoving]=useState(false),[aligning,setAligning]=useState(false)
 const cols=Math.round(width),{packed,natural,lines}=pack(cols,justify)
 const remaining=natural.reduce((a,b)=>a+cols-b,0)
 const controls=usePlane(x=>{setMoving(true);setAligning(false);setWidth(clamp(Math.round(x*32),12,32))},()=>setMoving(false))
 const setMode=(v:boolean)=>{setAligning(true);setJustify(v)}
 return <section className="ten loom" data-testid="loom" data-cols={cols} data-justify={justify} data-dragging={moving} data-aligning={aligning}>
 <header className="ten-head"><span className="ten-code">TYPE PROOF / 01</span><span className="ten-code">32-column matrix</span></header>
 <div className="loom-title">Flow<span> / </span><i>Follows.</i><span className="loom-edition">SET<br/>01</span></div>
 <div className="loom-controls"><div className="loom-stats"><b className="ten-num">{cols}<small> ch</small></b><span><b className="ten-num">{lines.length}</b> lines<br/><small>{justify?"Justified":remaining+" vacant ch"}</small></span></div><div className="loom-segment" aria-label="Alignment"><TapButton aria-pressed={!justify} onActivate={()=>setMode(false)}>Rag</TapButton><TapButton aria-pressed={justify} onActivate={()=>setMode(true)}>Justify</TapButton></div></div>
 <div className="loom-measure"><span>01</span><span>08</span><span>16</span><span>24</span><span>32 CH</span></div>
 <div className="loom-plane ten-gesture" tabIndex={0} role="slider" aria-label="Column width" aria-valuemin={12} aria-valuemax={32} aria-valuenow={cols} aria-valuetext={cols+" characters, "+lines.length+" lines"} {...controls} onKeyDown={e=>{setAligning(false);if(e.key==="Home"||e.key==="End"){e.preventDefault();setWidth(e.key==="Home"?12:32)}else keyMove(e,dx=>setWidth(v=>clamp(v+dx,12,32)))}}>
 <div className="loom-column" style={{width:cols/32*100+"%"}}/>
 <div className="loom-guides">{Array.from({length:33},(_,i)=><i key={i} style={{left:i/32*100+"%"}}/>)}</div>
 {natural.map((n,i)=><div className="loom-rag" key={i} style={{top:i*29+25+"px",left:(justify&&i<lines.length-1&&lines[i].length>1?cols:n)/32*100+"%",width:Math.max(0,(cols-(justify&&i<lines.length-1&&lines[i].length>1?cols:n))/32*100)+"%"}}/>)}
 <div className="loom-ruler" style={{left:cols/32*100+"%"}}><span>↔</span></div>
 {packed.map(({w,x,y,i})=><span className="loom-word" key={i+":"+y} style={style({"--x":x/32*100+"%","--y":y*29+"px"})}>{w}</span>)}
 </div><footer className="ten-footer"><p className="ten-help"><i className="loom-legend"/> Orange marks unused line measure.</p><TapButton className="ten-quiet" onActivate={()=>{setAligning(false);setWidth(23);setJustify(false)}}>Reset</TapButton></footer>
 </section>
}
