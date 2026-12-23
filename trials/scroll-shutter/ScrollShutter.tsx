import type {CSSProperties} from "react"
import "./scroll-shutter.css"
/** A bare scroll progress indicator; the host owns the actual scroll source. */
export type ScrollShutterProps={progress?:number;label?:string;className?:string;style?:CSSProperties}
export function ScrollShutter({progress=0,label="Scroll progress",className="",style}:ScrollShutterProps){
 const p=Number.isFinite(progress)?Math.max(0,Math.min(100,progress)):0
 return <div className={"md-scroll-shutter "+className} style={style} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p)}>
 <div className="ss-shutter" aria-hidden="true">{Array.from({length:12},(_,i)=>{const amount=Math.max(0,Math.min(1,p/100*12-i));return <i key={i} style={{"--amount":amount,"--angle":(1-amount)*-79+"deg"} as CSSProperties}><b/></i>})}</div>
 </div>
}
