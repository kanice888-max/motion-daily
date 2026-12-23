import {useState,type CSSProperties} from "react"
import "./latch-switch.css"
export type LatchSwitchProps={label?:string;onLabel?:string;offLabel?:string;value?:boolean;defaultValue?:boolean;disabled?:boolean;onChange?:(v:boolean)=>void;className?:string;style?:CSSProperties}
export function LatchSwitch({label="Switch",onLabel="On",offLabel="Off",value,defaultValue=false,disabled,onChange,className="",style}:LatchSwitchProps){
 const [local,set]=useState(defaultValue),on=value??local
 function toggle(){if(disabled)return;if(value===undefined)set(!on);onChange?.(!on)}
 return <div className={"md-latch-switch "+className} style={style}><div className="ls-title">{label}</div><button type="button" role="switch" aria-label={label} aria-checked={on} disabled={disabled} onClick={toggle} className="ls-button">
 <span className="ls-state">{offLabel}</span><span className="ls-track" aria-hidden="true"><i className="ls-pin"/><i className="ls-lever"/></span><span className="ls-state">{onLabel}</span></button></div>
}
