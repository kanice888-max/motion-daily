import {TapButton} from "../shared"
import {useState} from "react"
import {clamp,usePlane,keyMove} from "../shared"
import "../base.css"
import "./light.css"
const cells=Array.from({length:42},(_,i)=>({x:i%7,y:Math.floor(i/7),kind:(i*13+Math.floor(i/7))%3}))
export function LightRake(){
 const [p,setP]=useState({x:.25,y:.25}),drag=usePlane((x,y)=>setP({x,y}))
 const angle=Math.atan2(p.y-.5,p.x-.5),dx=Math.cos(angle)*3.2,dy=Math.sin(angle)*3.2
 return <section className="ten rake" data-testid="rake" data-x={Math.round(p.x*100)}>
 <header className="ten-head"><span className="ten-code">Raking light · 07</span><span className="ten-code">{Math.round((angle*180/Math.PI+360)%360)}°</span></header>
 <div className="rake-sample ten-gesture" role="group" tabIndex={0} aria-label="Move a virtual light source" {...drag} onKeyDown={e=>keyMove(e,(x,y)=>setP(v=>({x:clamp(v.x+x*.07),y:clamp(v.y+y*.07)})))}>
 <svg viewBox="0 0 350 300" aria-label="Engraved texture lit at a variable angle"><rect width="350" height="300" fill="#9d9d90"/>
 {cells.map(({x,y,kind},i)=>{const cx=x*50+25,cy=y*50+25,d=kind===0?`M${cx-16} ${cy}a16 16 0 1 0 32 0a16 16 0 1 0 -32 0`:kind===1?`M${cx-15} ${cy-15}h30v30h-30Z`:`M${cx} ${cy-19}l19 19 -19 19 -19 -19Z`;return <g key={i}><path d={d} transform={`translate(${-dx},${-dy})`} fill="none" stroke="#e8e6d3" opacity=".72" strokeWidth="4"/><path d={d} transform={`translate(${dx},${dy})`} fill="none" stroke="#484b40" opacity=".65" strokeWidth="4"/><path d={d} fill="none" stroke="#95988a" strokeWidth="2"/></g>})}</svg>
 <div className="rake-light" style={{background:`radial-gradient(circle at ${p.x*100}% ${p.y*100}%,#fffed170 0%,transparent 55%,#33392a50 95%)`}}/><i className="rake-source" style={{left:p.x*100+"%",top:p.y*100+"%"}}>＋</i>
 </div><footer className="ten-footer"><p className="ten-help">Raking light reveals surface relief.</p><TapButton className="ten-quiet" onActivate={()=>setP({x:.25,y:.25})}>Reset light</TapButton></footer>
 </section>
}
