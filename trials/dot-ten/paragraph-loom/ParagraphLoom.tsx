import {useState} from "react"
import {clamp,keyMove,usePlane,style} from "../shared"
import "../base.css"
import "./loom.css"
const words="Design is the quiet art of making room for the things that matter most.".split(" ")
function place(columns:number){let x=0,y=0;return words.map((w,i)=>{const n=w.length;if(x+n>columns&&x){x=0;y++}const pos={w,x,y,i};x+=n+1;return pos})}
export function ParagraphLoom(){
 const [width,setWidth]=useState(23),cols=Math.round(width),positions=place(cols),lines=positions.at(-1)!.y+1
 const controls=usePlane((x)=>setWidth(clamp(Math.round(x*32),12,32)))
 return <section className="ten loom" data-testid="loom" data-cols={cols}>
 <header className="ten-head"><span className="ten-code">TYPE SYSTEM / 01</span><span className="ten-code">REFLOW STUDY</span></header>
 <div className="loom-title">Flow<span> / </span><i>Follows.</i></div>
 <div className="loom-stats"><b className="ten-num">{cols}<small> CH</small></b><span><b className="ten-num">{lines}</b> lines<br/>Same words. New rhythm.</span></div>
 <div className="loom-plane ten-gesture" tabIndex={0} role="slider" aria-label="Column width" aria-valuemin={12} aria-valuemax={32} aria-valuenow={cols} {...controls} onKeyDown={e=>keyMove(e,(dx)=>setWidth(v=>clamp(v+dx,12,32)))}>
 <div className="loom-guides">{Array.from({length:33},(_,i)=><i key={i} style={{left:i/32*100+"%"}}/>)}</div>
 <div className="loom-ruler" style={{left:cols/32*100+"%"}}><span>↔</span></div>
 {positions.map(({w,x,y,i})=><span className="loom-word" key={i} style={style({"--x":x/32*100+"%","--y":y*31+"px"})}>{w}</span>)}
 </div><footer className="ten-footer"><p className="ten-help">Drag the blue margin. Words retain their identity.</p><button className="ten-quiet" onClick={()=>setWidth(23)}>Reset</button></footer>
 </section>
}
