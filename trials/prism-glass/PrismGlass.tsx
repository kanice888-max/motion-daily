import type {CSSProperties} from "react"
import "./prism-glass.css"
export type PrismGlassProps={angle?:number;spread?:number;palette?:"violet"|"sunrise"|"arctic";className?:string;style?:CSSProperties}
export function PrismGlass({angle=35,spread=55,palette="violet",className="",style}:PrismGlassProps){
 const a=Number.isFinite(angle)?Math.max(-90,Math.min(90,angle)):35,s=Number.isFinite(spread)?Math.max(0,Math.min(100,spread)):55
 return <div aria-hidden="true" className={"md-prism-glass "+className} data-palette={palette} style={{...style,"--prism-angle":a+"deg","--prism-spread":s/100} as CSSProperties}>
 <div className="pg-rays">{Array.from({length:9},(_,i)=><i key={i} style={{"--i":i-4} as CSSProperties}/>)}</div><div className="pg-cut"/>
 </div>
}
