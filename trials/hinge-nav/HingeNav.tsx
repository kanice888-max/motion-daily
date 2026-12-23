import {useState,useId,useRef,useEffect,type CSSProperties} from "react"
import "./hinge-nav.css"
export type HingeNavItem={id:string;label:string;href?:string;disabled?:boolean}
export type HingeNavProps={label?:string;items?:HingeNavItem[];value?:string;defaultValue?:string;defaultOpen?:boolean;disabled?:boolean;onChange?:(id:string)=>void;className?:string;style?:CSSProperties}
export function HingeNav({label="Menu",items=[],value,defaultValue,defaultOpen=false,disabled,onChange,className="",style}:HingeNavProps){
 const [open,setOpen]=useState(defaultOpen),[local,set]=useState(defaultValue??items.find(x=>!x.disabled)?.id),id=useId()
 const trigger=useRef<HTMLButtonElement>(null)
 const current=items.find(x=>x.id===(value??local)&&!x.disabled)??(value===undefined?items.find(x=>!x.disabled):undefined)
 const shown=open&&!disabled
 useEffect(()=>{if(disabled)setOpen(false)},[disabled])
 function select(item:HingeNavItem){if(disabled||item.disabled)return;if(value===undefined)set(item.id);if(item.id!==current?.id)onChange?.(item.id);setOpen(false);if(!item.href)trigger.current?.focus()}
 return <nav className={"md-hinge-nav "+className} aria-label={label} style={style} onKeyDown={e=>{if(e.key==="Escape"&&shown){e.preventDefault();setOpen(false);trigger.current?.focus()}}}>
 <button ref={trigger} className="hn-trigger" aria-expanded={shown} aria-controls={id} disabled={disabled} onClick={()=>setOpen(v=>!v)}><span>{current?.label??label}</span><i aria-hidden="true"/></button>
 <div className="hn-fold" id={id} data-open={shown} inert={!shown}><div className="hn-list">{items.length?items.map((item,i)=>item.href&&!item.disabled?<a key={item.id} href={item.href} aria-current={item.id===current?.id?"page":undefined} onClick={()=>select(item)}><small aria-hidden="true">{String(i+1).padStart(2,"0")}</small><span>{item.label}</span></a>:<button key={item.id} disabled={item.disabled} aria-current={item.id===current?.id?"page":undefined} onClick={()=>select(item)}><small aria-hidden="true">{String(i+1).padStart(2,"0")}</small><span>{item.label}</span></button>):<span className="hn-empty">No destinations</span>}</div></div></nav>
}
