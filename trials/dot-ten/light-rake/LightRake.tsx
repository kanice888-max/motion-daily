import {useId,useState} from "react"
import {clamp,usePlane,keyMove,TapButton} from "../shared"
import "../base.css"
import "./light.css"
import {useValue} from "../../../components/shared/reuse"
export type ReliefCell={x:number;y:number;kind:0|1|2}
export type RakePoint={x:number;y:number}
export type LightRakeProps={cells:readonly ReliefCell[];value?:RakePoint;defaultValue?:RakePoint;relief?:"raised"|"recessed";defaultRelief?:"raised"|"recessed";disabled?:boolean;onChange?:(point:RakePoint)=>void;onReliefChange?:(relief:"raised"|"recessed")=>void}
const initial={x:.25,y:.25}
export function LightRake({cells=[],value,defaultValue=initial,relief,defaultRelief="raised",disabled=false,onChange,onReliefChange}:LightRakeProps){
 const id=useId().replace(/:/g,""),[p,setP]=useValue(value,defaultValue,onChange),[depth,setDepth]=useValue(relief,defaultRelief,onReliefChange)
 const drag=usePlane((x,y)=>{if(!disabled)setP({x,y})}),angle=Math.atan2(p.y-.5,p.x-.5),azimuth=Math.round((angle*180/Math.PI+360)%360)
 const flip=depth==="raised"?1:-1
 return <section className="ten rake" data-testid="rake" data-x={Math.round(p.x*100)} data-depth={depth}>
 <div className="rake-sample ten-gesture" role="group" tabIndex={disabled?-1:0} aria-disabled={disabled} aria-label="Move a virtual light source" {...drag} onKeyDown={e=>{if(!disabled)keyMove(e,(x,y)=>setP(v=>({x:clamp(v.x+x*.07),y:clamp(v.y+y*.07)})))}}>
 <svg viewBox="0 0 350 300" aria-label="Engraved texture with distance and direction dependent highlights">
 <defs><linearGradient id={id+"base"} x1="0" y1="0" x2="1" y2="1"><stop stopColor="var(--md-material,#afb19e)"/><stop offset=".55" stopColor="var(--md-material-mid,#919684)"/><stop offset="1" stopColor="var(--md-material-dark,#747b69)"/></linearGradient><radialGradient id={id+"lamp"} cx={p.x*100+"%"} cy={p.y*100+"%"} r="65%"><stop stopColor="#ffffda" stopOpacity=".32"/><stop offset="1" stopColor="#ffffda" stopOpacity="0"/></radialGradient></defs>
 <rect width="350" height="300" fill={`url(#${id}base)`}/>
 {cells.map(({x,y,kind},i)=>{const cx=x*50+25,cy=y*50+25,lx=p.x*350-cx,ly=p.y*300-cy,distance=Math.hypot(lx,ly),norm=Math.max(distance,24),power=1/(1+distance/170),dx=lx/norm*(2.3+power*1.8)*flip,dy=ly/norm*(2.3+power*1.8)*flip
 const d=kind===0?`M${cx-16} ${cy}a16 16 0 1 0 32 0a16 16 0 1 0 -32 0`:kind===1?`M${cx-15} ${cy-15}h30v30h-30Z`:`M${cx} ${cy-19}l19 19 -19 19 -19 -19Z`
 return <g key={i}><path d={d} transform={`translate(${-dx},${-dy})`} fill="none" stroke="var(--md-shadow,#303a2d)" opacity={.26+power*.5} strokeWidth="5" strokeLinejoin="round"/><path d={d} transform={`translate(${dx},${dy})`} fill="none" stroke="var(--md-highlight,#f5f3db)" opacity={.20+power*.72} strokeWidth="4.5" strokeLinejoin="round"/><path d={d} fill="none" stroke="#88917d" strokeWidth="1.8" strokeLinejoin="round"/></g>})}
 <rect width="350" height="300" fill={`url(#${id}lamp)`}/>
 </svg>
 <i className="rake-source" style={{left:p.x*100+"%",top:p.y*100+"%"}} aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor"/><path d="M12 0v6m0 12v6M0 12h6m12 0h6" stroke="currentColor" strokeWidth="1.5"/></svg></i>
 </div><footer className="rake-controls"><div className="rake-segment" aria-label="Surface relief"><TapButton disabled={disabled} aria-pressed={depth==="raised"} onActivate={()=>setDepth("raised")}>Raised</TapButton><TapButton disabled={disabled} aria-pressed={depth==="recessed"} onActivate={()=>setDepth("recessed")}>Recessed</TapButton></div><output className="rake-angle ten-num" aria-label="Azimuth">{azimuth}°</output><TapButton disabled={disabled} className="ten-quiet" onActivate={()=>{setP(defaultValue);setDepth(defaultRelief)}}>Reset light</TapButton></footer>
 </section>
}
