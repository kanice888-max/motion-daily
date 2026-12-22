import {useRef,useState} from "react"
import {clamp} from "../shared"
import "../base.css"
import "./depth.css"
const layers=[{title:"Sunlit",m:0,copy:"Light reaches the surface.",color:"#72c4ca",symbol:"☀︎"},{title:"Twilight",m:200,copy:"The last daylight fades.",color:"#387b9b",symbol:"◐"},{title:"Midnight",m:1000,copy:"Sunlight is gone.",color:"#234568",symbol:"✳︎"},{title:"Abyss",m:4000,copy:"A cold, silent plain.",color:"#172a49",symbol:"✦"}]
export function DepthChronicle(){
 const rail=useRef<HTMLDivElement>(null),[pos,setPos]=useState(0),idx=Math.round(pos*3)
 const offsets=(e:HTMLDivElement)=>Array.from(e.children).map(c=>(c as HTMLElement).offsetLeft-(e.children[0] as HTMLElement).offsetLeft)
 const go=(i:number)=>{const e=rail.current;if(e)e.scrollTo({left:offsets(e)[clamp(i,0,3)],behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"})}
 const depth=Math.round(layers[Math.floor(pos*3)].m+(layers[Math.ceil(pos*3)].m-layers[Math.floor(pos*3)].m)*(pos*3%1))
 return <section className="ten depth" data-testid="depth" data-chapter={idx}>
 <header className="ten-head"><span className="ten-code">OCEAN / TRANSECT</span><span className="ten-code">HORIZONTAL STORY</span></header>
 <div className="depth-index"><b className="ten-num">{depth.toLocaleString()} <small>m</small></b><div className="depth-gauge"><i style={{width:pos*100+"%"}}/></div></div>
 <div ref={rail} className="depth-rail" tabIndex={0} aria-label="Scroll horizontally through four ocean layers" onScroll={e=>{const t=e.currentTarget;const a=offsets(t),x=t.scrollLeft,snap=a.findIndex(v=>Math.abs(x-v)<2);if(snap>=0){setPos(snap/3);return}const seg=Math.max(0,Math.min(2,a.findIndex((v,i)=>i<3&&x>=v&&x<a[i+1])));setPos(x>=a[3]-1?1:clamp((seg+(x-a[seg])/(a[seg+1]-a[seg]||1))/3))}} onKeyDown={e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();go(idx+(e.key==="ArrowRight"?1:-1))}}}>
 {layers.map((l,i)=><article key={l.title} className="depth-chapter" style={{background:l.color}}><div className="depth-water" aria-hidden="true">{[0,1,2,3,4,5].map(n=><i key={n} style={{top:(n*17)+"%",opacity:(6-n)/13}}/>)}</div><span className="ten-code">LAYER / 0{i+1}</span><svg className="depth-symbol" viewBox="0 0 52 52" aria-hidden="true">{i===0?<><circle cx="26" cy="26" r="12" fill="currentColor"/>{Array.from({length:8},(_,n)=><path key={n} d="M26 4v6" stroke="currentColor" strokeWidth="2" transform={`rotate(${n*45} 26 26)`}/>)}</>:i===1?<path d="M32 6a21 21 0 1 0 14 34A21 21 0 0 1 32 6z" fill="currentColor"/>:i===2?<><path d="M26 3v46M3 26h46M10 10l32 32M42 10L10 42" stroke="currentColor" strokeWidth="1.5"/><circle cx="26" cy="26" r="5" fill="currentColor"/></>:<path d="M26 3 32 20 49 26 32 32 26 49 20 32 3 26 20 20Z" fill="currentColor"/>}</svg><h3>{l.title}</h3><p>{l.copy}</p></article>)}
 </div><div className="depth-tabs">{layers.map((l,i)=><button key={l.title} aria-pressed={idx===i} onClick={()=>go(i)}>{String(i+1).padStart(2,"0")}</button>)}</div>
 <footer className="ten-footer"><p className="ten-help">Scroll sideways to descend.</p><span className="ten-code">{layers[idx].title}</span></footer>
 </section>
}
