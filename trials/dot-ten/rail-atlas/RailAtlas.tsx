import {clamp,keyMove,usePlane} from "../shared"
import "../base.css"
import "./atlas.css"
import {useValue} from "../../../components/shared/reuse"
export type AtlasItem={name:string;id:string;tone?:string;src?:string}
export type RailAtlasProps={items:readonly AtlasItem[];value?:number;defaultValue?:number;disabled?:boolean;onChange?:(index:number)=>void}
export function RailAtlas({items:spaces=[],value,defaultValue=0,disabled=false,onChange}:RailAtlasProps){
 const [raw,setFocus]=useValue(value,defaultValue,onChange),n=spaces.length,focus=clamp(raw,0,Math.max(0,n-1))
 const c=usePlane(x=>{if(!disabled)setFocus(clamp(Math.floor(x*n),0,n-1))});if(!n)return <section className="ten atlas" data-testid="atlas">No sections</section>
 return <section className="ten atlas" data-testid="atlas" data-active={focus}>
 <div className="atlas-fold" style={{gridTemplateColumns:spaces.map((_,i)=>i===focus?"minmax(0,6fr)":"minmax(32px,1fr)").join(" ")}}>
 {spaces.map((space,i)=><button key={space.id} disabled={disabled} aria-pressed={i===focus} aria-label={space.name} onClick={()=>setFocus(i)} className="atlas-panel" style={{background:space.tone??(space.src?"#273338":`var(--md-atlas-${i%4},var(--md-accent,#f3a795))`)}}>
 {space.src ? <img key={space.src} className="atlas-photo" src={space.src} alt="" draggable={false} onError={e=>{e.currentTarget.hidden=true}}/> : <div className="atlas-art" aria-hidden="true">{[0,1,2,3].map((n)=><i key={n} style={{transform:"rotate("+((n+1)*(i+1)*13)+"deg)",inset:10+n*8+"%"}}/>)}</div>}
 <span className="atlas-id">{space.id}</span><b>{space.name}</b>
 </button>)}
 </div>
 <div className="atlas-track ten-gesture" tabIndex={disabled?-1:0} aria-disabled={disabled} role="slider" aria-label="Workspace" aria-valuemin={1} aria-valuemax={n} aria-valuenow={focus+1} aria-valuetext={spaces[focus].name} {...c} style={{gridTemplateColumns:`repeat(${n},1fr)`}} onKeyDown={e=>{if(!disabled)keyMove(e,(dx)=>setFocus(v=>clamp(v+dx,0,n-1)))}}>
 <i style={{left:focus/n*100+"%",width:100/n+"%"}}/>{spaces.map((s,i)=><span key={s.id} data-active={i===focus}>{s.id}</span>)}</div>
 </section>
}
