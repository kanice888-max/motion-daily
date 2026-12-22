import {useState} from "react"
import {clamp,keyMove,usePlane} from "../shared"
import "../base.css"
import "./atlas.css"
const spaces=[{name:"Library",id:"01",text:"Collections",tone:"#f7d38b"},{name:"Studio",id:"02",text:"Working files",tone:"#f3a795"},{name:"Lab",id:"03",text:"Experiments",tone:"#bbc6ea"},{name:"Archive",id:"04",text:"Past work",tone:"#c9d6a3"}]
export function RailAtlas(){
 const [focus,setFocus]=useState(1)
 const c=usePlane(x=>setFocus(clamp(Math.floor(x*4),0,3)))
 return <section className="ten atlas" data-testid="atlas" data-active={focus}>
 <header className="ten-head"><span className="ten-code">SPATIAL INDEX</span><span className="ten-code">0{focus+1} / 04</span></header>
 <div className="atlas-fold" style={{gridTemplateColumns:spaces.map((_,i)=>i===focus?"minmax(0,6fr)":"minmax(32px,1fr)").join(" ")}}>
 {spaces.map((space,i)=><button key={space.name} aria-pressed={i===focus} aria-label={space.name} onClick={()=>setFocus(i)} className="atlas-panel" style={{background:space.tone}}>
 <span className="atlas-id">{space.id}</span><div className="atlas-art" aria-hidden="true">{[0,1,2,3].map((n)=><i key={n} style={{transform:"rotate("+((n+1)*(i+1)*13)+"deg)",inset:10+n*8+"%"}}/>)}</div><b>{space.name}</b><small>{space.text}</small>
 </button>)}
 </div>
 <div className="atlas-track ten-gesture" tabIndex={0} role="slider" aria-label="Workspace" aria-valuemin={1} aria-valuemax={4} aria-valuenow={focus+1} aria-valuetext={spaces[focus].name} {...c} onKeyDown={e=>keyMove(e,(dx)=>setFocus(n=>clamp(n+dx,0,3)))}>
 <i style={{left:focus*25+"%"}}/>{spaces.map((s)=><span key={s.id}>{s.id}</span>)}</div>
 <footer className="ten-footer"><p className="ten-help">Scrub the spine. Neighbors stay in place.</p><b>{spaces[focus].name} ↗</b></footer>
 </section>
}
