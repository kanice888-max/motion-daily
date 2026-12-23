import type {CSSProperties} from "react"
import "./ink-register.css"
export type InkRegisterProps={text?:string;offset?:number;align?:"left"|"center";enabled?:boolean;className?:string;style?:CSSProperties}
export function InkRegister({text="",offset=12,align="left",enabled=true,className="",style}:InkRegisterProps){
 const d=enabled&&Number.isFinite(offset)?Math.max(0,Math.min(24,offset)):0
 return <span className={"md-ink-register "+className} style={{...style,"--register-offset":d+"px",textAlign:align} as CSSProperties}>
 <span className="ir-print ir-under" aria-hidden="true">{text}</span>
 <span className="ir-print ir-top">{text}</span>
 </span>
}
