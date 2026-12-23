import type {CSSProperties} from "react"
import "./pulse-stamp.css"
export type PulseStampProps={label?:string;status?:"waiting"|"working"|"success"|"error";progress?:number;className?:string;style?:CSSProperties}
export function PulseStamp({label="",status="waiting",progress=0,className="",style}:PulseStampProps){
 const s=["waiting","working","success","error"].includes(status)?status:"waiting",v=s==="success"?100:Number.isFinite(progress)?Math.max(0,Math.min(100,progress)):0
 const statusText={waiting:"Waiting",working:"In progress",success:"Complete",error:"Failed"}[s]
 return <div className={"md-pulse-stamp "+className} style={style} data-status={s} role="status" aria-label={label+" · "+statusText+(s==="working"?" "+v+"%":"")}>
 <div className="ps-seal" aria-hidden="true"><div className="ps-notches">{Array.from({length:24},(_,i)=><i key={i} data-lit={s==="success"||(s==="working"&&i<Math.ceil(v/100*24))} style={{"--r":i*15+"deg"} as CSSProperties}/>)}</div><div className="ps-center">{s==="success"?"✓":s==="error"?"!":s==="working"?Math.round(v)+"%":"·"}</div></div>
 <div className="ps-label"><strong>{label}</strong><span>{statusText}</span></div></div>
}
