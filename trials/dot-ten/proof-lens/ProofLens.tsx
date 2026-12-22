import {TapButton} from "../shared"
import {useId,useState} from "react"
import {clamp,keyMove,usePlane} from "../shared"
import "../base.css"
import "./proof.css"
import {useValue} from "../../../components/shared/reuse"
export type LensPoint={x:number;y:number}
export type ProofLensProps={src:string;comparisonSrc:string;alt?:string;labels?:[string,string];value?:LensPoint;defaultValue?:LensPoint;large?:boolean;defaultLarge?:boolean;disabled?:boolean;onChange?:(point:LensPoint)=>void;onSizeChange?:(large:boolean)=>void}
export function ProofLens({src,comparisonSrc,alt="Image comparison",labels=["Base","Comparison"],value,defaultValue={x:.5,y:.5},large:controlledLarge,defaultLarge=false,disabled=false,onChange,onSizeChange}:ProofLensProps){
 const id=useId().replace(/:/g,""),[p,setP]=useValue(value,defaultValue,onChange),[large,setLarge]=useValue(controlledLarge,defaultLarge,onSizeChange),r=large?77:50
 const drag=usePlane((x,y)=>{if(!disabled)setP({x,y})})
 return <section className="ten proof" data-testid="proof" data-x={Math.round(p.x*100)} data-size={large?"large":"small"}>
 <div className="proof-stage ten-gesture" role="group" tabIndex={disabled?-1:0} aria-disabled={disabled} aria-label="Move comparison lens with arrow keys" {...drag} onKeyDown={e=>{if(!disabled)keyMove(e,(dx,dy)=>setP(v=>({x:clamp(v.x+dx*.04),y:clamp(v.y+dy*.04)})))}}>
 <svg viewBox="0 0 400 250" role="img" aria-label={alt}><defs><clipPath id={id}><circle cx={p.x*400} cy={p.y*250} r={r}/></clipPath></defs>{src&&<image href={src} width="400" height="250" preserveAspectRatio="xMidYMid slice"/>}<g clipPath={`url(#${id})`}>{comparisonSrc&&<image href={comparisonSrc} width="400" height="250" preserveAspectRatio="xMidYMid slice"/>}</g><circle cx={p.x*400} cy={p.y*250} r={r} fill="none" stroke="var(--md-lens,#fff)" strokeWidth="2.5"/><circle cx={p.x*400} cy={p.y*250} r="3" fill="var(--md-lens,#fff)"/><path d={`M${p.x*400+r} ${p.y*250}h18`} stroke="var(--md-lens,#fff)" strokeWidth="1.5"/></svg>
 </div><footer className="proof-bar"><span><i/> {labels[0]}</span><span><i/> {labels[1]}</span><TapButton disabled={disabled} className="ten-quiet" onActivate={()=>setLarge(v=>!v)}>{large?"Small lens":"Large lens"}</TapButton></footer>
 </section>
}
