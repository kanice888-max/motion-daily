import {useId,useState,type CSSProperties} from "react"
import "./latch-switch.css"
export type LatchSwitchProps={label?:string;onLabel?:string;offLabel?:string;value?:boolean;defaultValue?:boolean;disabled?:boolean;onChange?:(v:boolean)=>void;className?:string;style?:CSSProperties}
export function LatchSwitch({label="Switch",onLabel="On",offLabel="Off",value,defaultValue=false,disabled,onChange,className="",style}:LatchSwitchProps){
 const [local,set]=useState(defaultValue),on=value??local,id=useId().replace(/[^a-z0-9_-]/gi,"")
 function toggle(){if(disabled)return;if(value===undefined)set(!on);onChange?.(!on)}
 const paint=(key:string)=>"url(#"+id+key+")"
 return <div className={"md-latch-switch "+className} style={style}>
 <div className="ls-heading"><span className="ls-title">{label}</span><span className="ls-current"><i data-on={on}/>{on?onLabel:offLabel}</span></div>
 <button type="button" role="switch" aria-label={label} aria-checked={on} disabled={disabled} onClick={toggle} className="ls-button">
 <svg className="ls-mechanism" viewBox="0 0 320 172" aria-hidden="true">
 <defs>
 <linearGradient id={id+"plate"} x1="0" y1="0" x2=".9" y2="1"><stop stopColor="#d3d4cd"/><stop offset=".2" stopColor="#858b86"/><stop offset=".55" stopColor="#b8bcb5"/><stop offset="1" stopColor="#686d69"/></linearGradient>
 <linearGradient id={id+"well"} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#111815"/><stop offset=".6" stopColor="#3e4941"/><stop offset="1" stopColor="#151d19"/></linearGradient>
 <linearGradient id={id+"lever"} x1="0" y1="0" x2="1" y2=".25"><stop stopColor="#515752"/><stop offset=".2" stopColor="#b8bcb6"/><stop offset=".49" stopColor="#f2f2e9"/><stop offset=".68" stopColor="#b6bab4"/><stop offset="1" stopColor="#626864"/></linearGradient>
 <radialGradient id={id+"pivot"} cx=".35" cy=".28" r=".72"><stop stopColor="#eee"/><stop offset=".40" stopColor="#a3aba3"/><stop offset=".72" stopColor="#6a716b"/><stop offset="1" stopColor="#303b32"/></radialGradient>
 </defs>
 <rect x="10" y="7" width="300" height="154" rx="20" fill="#101814"/>
 <rect x="10" y="3" width="300" height="154" rx="20" fill={paint("plate")} stroke="#e2e5d7" strokeWidth=".7"/>
 {Array.from({length:25},(_,i)=><path key={i} d={"M29 "+(10+i*5.6)+"H291"} stroke="#24372a" strokeOpacity=".08" strokeWidth=".55"/>)}
 <path d="M66 69 Q160 -18 254 69 L210 135 H110Z" fill="#405047" stroke="#e3e4d7" strokeWidth="1.5"/>
 <path d="M66 65 Q160 -22 254 65 L210 130 H110Z" fill={paint("well")} stroke="#1b211b" strokeWidth="2"/>
 <path d="M90 53 Q160 -3 230 53" stroke="#c3c9b2" strokeOpacity=".58" strokeWidth="1.5" strokeDasharray="2 6" fill="none"/>
 {[-42,42].map((a,i)=><g key={a} transform={"rotate("+a+" 160 112)"}><rect x="137" y="19" width="46" height="45" rx="8" fill="#0b120d" stroke={on===!!i?"#dbe2a5":"#667264"} strokeWidth="1.5"/><rect x="141" y="23" width="38" height="37" rx="6" fill="#1c281d"/></g>)}
 <g className="ls-arm" style={{transform:"rotate("+(on?42:-42)+"deg)"}}>
 <path d="M148 27H172L177 90Q185 106 173 120H147Q135 106 143 90Z" fill="#060c08" opacity=".7" transform="translate(3 5)"/>
 <path d="M146 24H174L176 85Q185 105 173 119H147Q135 105 144 85Z" fill={paint("lever")} stroke="#fbfae8" strokeWidth=".7"/>
 <rect x="137" y="20" width="46" height="33" rx="7" fill="#424941" stroke="#252d27"/>
 <rect x="137" y="17" width="46" height="31" rx="7" fill={paint("lever")} stroke="#e2e5dc" strokeWidth=".8"/>
 {[25,30,35,40].map(y=><path key={y} d={"M144 "+y+"h32"} stroke="#5e645a" strokeWidth="1.7" strokeLinecap="round"/>)}
 </g>
 <circle cx="160" cy="112" r="18" fill="#283329" stroke="#d5dbcc" strokeWidth="1.2"/>
 <circle cx="160" cy="112" r="12.8" fill={paint("pivot")} stroke="#a4ad9d" strokeWidth=".8"/>
 <path d="M153 112h14" stroke="#263c2d" strokeWidth="2.5" strokeLinecap="round" transform="rotate(-28 160 112)"/>
 {[["32","25"],["288","25"],["32","136"],["288","136"]].map(([x,y])=><g key={x+y}><circle cx={x} cy={y} r="6.5" fill="#6d776d" stroke="#e1e4d7" strokeWidth="1"/><path d={"M"+(Number(x)-3)+" "+y+"h6"} stroke="#293a2e" strokeWidth="1.5"/></g>)}
 </svg>
 <span className="ls-states"><span data-selected={!on}>{offLabel}</span><span data-selected={on}>{onLabel}</span></span></button>
 </div>
}
