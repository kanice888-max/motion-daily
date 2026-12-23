import {useState,useId,useRef,type CSSProperties} from "react"
import "./hinge-nav.css"
export type HingeNavItem={id:string;label:string;href?:string;disabled?:boolean}
export type HingeNavProps={label?:string;items?:HingeNavItem[];value?:string;defaultValue?:string;defaultOpen?:boolean;disabled?:boolean;onChange?:(id:string)=>void;className?:string;style?:CSSProperties}
export function HingeNav({label="Menu",items=[],value,defaultValue,defaultOpen=false,disabled,onChange,className="",style}:HingeNavProps){
 const [open,setOpen]=useState(defaultOpen),[local,set]=useState(defaultValue??items[0]?.id),id=useId(),selected=value??local
 const trigger=useRef<HTMLButtonElement>(null);const current=items.find(x=>x.id===selected)
 function select(item:HingeNavItem){if(disabled||item.disabled)return;if(value===undefined)set(item.id);onChange?.(item.id);setOpen(false);if(!item.href)trigger.current?.focus()}
 return <nav className={"md-hinge-nav "+className} aria-label={label} style={style} onKeyDown={e=>{if(e.key==="Escape"){setOpen(false);e.currentTarget.querySelector("button")?.focus()}}}>
 <button ref={trigger} className="hn-trigger" aria-expanded={open&&!disabled} aria-controls={id} disabled={disabled} onClick={()=>setOpen(!open)}><span>{current?.label??label}</span><i aria-hidden="true"/></button>
 <div className="hn-fold" id={id} data-open={open&&!disabled} inert={!open||disabled}><div className="hn-list">{items.length?items.map((item,i)=>item.href&&!item.disabled?<a key={item.id} href={item.href} aria-current={item.id===selected?"page":undefined} onClick={()=>select(item)}><small>{String(i+1).padStart(2,"0")}</small>{item.label}</a>:<button key={item.id} disabled={item.disabled} aria-current={item.id===selected?"page":undefined} onClick={()=>select(item)}><small>{String(i+1).padStart(2,"0")}</small>{item.label}</button>):<span className="hn-empty">No destinations</span>}</div></div></nav>
}
