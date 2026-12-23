import {useId,useState,type CSSProperties} from "react"
import "./latch-switch.css"
export type LatchSwitchProps={label?:string;onLabel?:string;offLabel?:string;value?:boolean;defaultValue?:boolean;disabled?:boolean;onChange?:(v:boolean)=>void;className?:string;style?:CSSProperties}
export function LatchSwitch({label="Switch",onLabel="I",offLabel="O",value,defaultValue=false,disabled,onChange,className="",style}:LatchSwitchProps){
 const [local,set]=useState(defaultValue),on=value??local,id=useId().replace(/[^a-z0-9_-]/gi,"")
 function toggle(){if(disabled)return;if(value===undefined)set(!on);onChange?.(!on)}
 const paint=(key:string)=>"url(#"+id+key+")"
 return <button type="button" role="switch" aria-label={label} aria-checked={on} disabled={disabled} onClick={toggle} className={"md-latch-switch "+className} style={style}>
 <svg className="ls-mechanism" viewBox="0 0 136 80" aria-hidden="true">
 <defs>
 <linearGradient id={id+"plate"} x1="0" y1="0" x2=".2" y2="1"><stop stopColor="#f1f0eb"/><stop offset=".43" stopColor="#d9d9d4"/><stop offset="1" stopColor="#a5aaa8"/></linearGradient>
 <linearGradient id={id+"well"} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#262d2b"/><stop offset="1" stopColor="#515955"/></linearGradient>
 <linearGradient id={id+"lever"} x1="0" y1="0" x2="1" y2="0"><stop stopColor="#777e7b"/><stop offset=".19" stopColor="#c1c4bf"/><stop offset=".49" stopColor="#fcfcf6"/><stop offset=".74" stopColor="#d2d5ce"/><stop offset="1" stopColor="#838b86"/></linearGradient>
 <radialGradient id={id+"pivot"} cx=".33" cy=".22" r=".75"><stop stopColor="#f1f2ee"/><stop offset=".6" stopColor="#a6aea8"/><stop offset="1" stopColor="#6e7872"/></radialGradient>
 </defs>
 <rect x="3" y="5" width="130" height="73" rx="16" fill="#28332e" opacity=".13"/>
 <rect x="3" y="2" width="130" height="73" rx="16" fill={paint("plate")} stroke="#8a938d" strokeWidth=".55"/>
 <rect x="7" y="6" width="122" height="65" rx="13" fill="none" stroke="#fff" strokeOpacity=".65" strokeWidth=".8"/>
 <path d="M29 34 Q68 -2 107 34 L89 64 H47 Z" fill={paint("well")} stroke="#777f79" strokeWidth=".6"/>
 {[-44,44].map((a,i)=><g key={a} transform={"rotate("+a+" 68 55)"}><rect x="56.5" y="7" width="23" height="22" rx="5.5" fill="#181f1c" stroke={on===!!i?"#d4e3b3":"#737b73"} strokeWidth=".9"/><path d="M60 10H76" stroke="#fff" strokeOpacity=".12" strokeLinecap="round"/></g>)}
 <g className="ls-arm" style={{transform:"rotate("+(on?44:-44)+"deg)"}}>
  <path d="M63 12H73L76 48Q77 54 73 60H63Q59 54 60 48Z" fill="#1b231d" opacity=".5" transform="translate(2 2)"/>
  <path d="M63 11H73L76 49Q78 55 73 61H63Q58 55 60 49Z" fill={paint("lever")} stroke="#fff" strokeWidth=".6"/>
  <rect x="57" y="7" width="22" height="19" rx="5" fill={paint("lever")} stroke="#f5f6ee" strokeWidth=".6"/>
  <path d="M61 13h14M61 17h14M61 21h14" stroke="#7c8580" strokeWidth="1.15" strokeLinecap="round"/>
 </g>
 <circle cx="68" cy="55" r="7.5" fill={paint("pivot")} stroke="#5b655e" strokeWidth=".8"/>
 <path d="M64.5 55h7" stroke="#3f4943" strokeWidth="1.2" strokeLinecap="round" transform="rotate(-25 68 55)"/>
 <circle className="ls-status" cx="18" cy="39" r="3.5" data-on={false} data-selected={!on}/><circle className="ls-status" cx="118" cy="39" r="3.5" data-on={true} data-selected={on}/>
 <text x="18" y="53" textAnchor="middle" className="ls-state-symbol">{offLabel.length>2?"O":offLabel}</text><text x="118" y="53" textAnchor="middle" className="ls-state-symbol">{onLabel.length>2?"I":onLabel}</text>
 </svg>
 </button>
}
