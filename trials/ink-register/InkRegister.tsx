import type {CSSProperties} from "react"
import "./ink-register.css"
export type InkRegisterProps={text?:string;offset?:number;align?:"left"|"center";enabled?:boolean;marks?:boolean;className?:string;style?:CSSProperties}
const Mark=()=> <svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="10"/><path d="M18 1v34M1 18h34"/></svg>
export function InkRegister({text="",offset=12,align="left",enabled=true,marks=false,className="",style}:InkRegisterProps){
 const d=enabled&&Number.isFinite(offset)?Math.max(0,Math.min(24,offset)):0
 return <span className={"md-ink-register "+className} data-cjk={/[\u3400-\u9fff]/.test(text)} style={{...style,"--register-offset":d+"px","--register-angle":d*.09+"deg",textAlign:align} as CSSProperties}>
  {marks&&<span className="ir-mark ir-mark-one" aria-hidden="true"><span><Mark/></span><span><Mark/></span></span>}
  <span className="ir-print ir-under" aria-hidden="true">{text}</span>
  <span className="ir-print ir-top">{text}</span>
  {marks&&<span className="ir-mark ir-mark-two" aria-hidden="true"><span><Mark/></span><span><Mark/></span></span>}
 </span>
}
