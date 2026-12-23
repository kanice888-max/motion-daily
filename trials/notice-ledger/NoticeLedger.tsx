import {Info,CircleCheck,TriangleAlert,CircleAlert,ChevronDown,X,type LucideIcon} from "lucide-react"
import {useId,useLayoutEffect,useRef,useState,type CSSProperties} from "react"
import "./notice.css"
export type NoticeTone = "info"|"success"|"warning"|"error"
export type NoticeItem = {id:string;title:string;description?:string;tone?:NoticeTone;time?:string;dismissible?:boolean}
export type NoticeLedgerProps = {items:readonly NoticeItem[];label:string;emptyText?:string;expanded?:boolean;defaultExpanded?:boolean;disabled?:boolean;onExpandedChange?:(expanded:boolean)=>void;onDismiss?:(id:string)=>void;className?:string;style?:CSSProperties}
const icon:Record<NoticeTone,LucideIcon>={info:Info,success:CircleCheck,warning:TriangleAlert,error:CircleAlert}
const names:Record<NoticeTone,string>={info:"Information",success:"Success",warning:"Warning",error:"Error"}
export function NoticeLedger({items,label,emptyText="No notifications",expanded,defaultExpanded=false,disabled=false,onExpandedChange,onDismiss,className="",style}:NoticeLedgerProps){
 const [internal,setInternal]=useState(defaultExpanded),open=expanded??internal,root=useRef<HTMLElement>(null),toggle=useRef<HTMLButtonElement>(null),list=useId(),pending=useRef<number|null>(null),positions=useRef(new Map<string,number>()),previousOpen=useRef(open)
 const rows=items.filter((x,i)=>items.findIndex(y=>y.id===x.id)===i)
 const change=()=>{if(disabled||rows.length<2)return;if(expanded===undefined)setInternal(!open);onExpandedChange?.(!open)}
 // Retain keyboard focus after the host accepts a dismissal; don't steal focus otherwise.
 useLayoutEffect(()=>{if(pending.current===null)return;const active=document.activeElement;if(active&&active!==document.body&&!root.current?.contains(active)){pending.current=null;return}const buttons=root.current?.querySelectorAll<HTMLButtonElement>(".nl-slot:not([inert]) .nl-dismiss:not(:disabled)");const n=pending.current;pending.current=null;(buttons?.[Math.min(n,buttons.length-1)]??(toggle.current?.disabled?root.current:toggle.current))?.focus()},[items])
 useLayoutEffect(()=>{
  const rows=Array.from(root.current?.querySelectorAll<HTMLElement>(".nl-slot:not([inert]) .nl-row")??[])
  const next=new Map<string,number>();const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;const rootTop=root.current?.getBoundingClientRect().top??0
  for(const row of rows){const id=row.dataset.id!;const slot=row.parentElement!;const top=slot.getBoundingClientRect().top-rootTop;const previous=positions.current.get(id);next.set(id,top)
   if(!reduced&&previousOpen.current===open&&previous!==undefined){const transform=getComputedStyle(row).transform;const currentOffset=transform==="none"?0:new DOMMatrixReadOnly(transform).m42;row.getAnimations().forEach(a=>a.cancel());const delta=previous+currentOffset-top;if(Math.abs(delta)>1)row.animate([{transform:`translateY(${delta}px)`},{transform:"translateY(0)"}],{duration:180,easing:"cubic-bezier(.22,.75,.25,1)"})}
  }
  positions.current=next;previousOpen.current=open
 },[items,open])
 const dismiss=(id:string,e:React.MouseEvent<HTMLButtonElement>)=>{if(!onDismiss||disabled)return;if(document.activeElement===e.currentTarget){const controls=Array.from(root.current?.querySelectorAll<HTMLButtonElement>(".nl-slot:not([inert]) .nl-dismiss:not(:disabled)")??[]);pending.current=controls.indexOf(e.currentTarget)}onDismiss(id)}
 return <section ref={root} tabIndex={-1} aria-label={label} className={`md-notice-ledger ${className}`} style={style} data-testid="notice-ledger" data-count={rows.length} data-expanded={open}>
  <button ref={toggle} className="nl-heading" type="button" onClick={change} aria-expanded={open} aria-controls={list} disabled={disabled||rows.length<2}><span>{label}</span><span className="nl-counter">{rows.length}</span>{rows.length>1&&<ChevronDown aria-hidden="true"/>}</button>
  <div className="nl-body" id={list}>
   {rows.length===0?<div className="nl-empty">{emptyText}</div>:<ul className="nl-list" aria-label={label}>{rows.map((item,i)=>{
    const tone=item.tone&&Object.hasOwn(icon,item.tone)?item.tone:"info"
    const SymbolIcon=icon[tone]
    return <li className="nl-slot" key={item.id} inert={!open&&i>0} data-visible={open||i===0}><div className="nl-row" data-id={item.id} data-tone={tone}>
     <div className="nl-symbol" aria-label={names[tone]} role="img"><SymbolIcon size={18} aria-hidden="true"/></div>
     <div className="nl-copy"><div className="nl-title">{item.title}</div>{item.description&&<div className="nl-description">{item.description}</div>}</div>
     <div className="nl-side">{item.time&&<time>{item.time}</time>}{onDismiss&&item.dismissible!==false&&<button type="button" className="nl-dismiss" aria-label={`Dismiss ${item.title}`} disabled={disabled} onClick={e=>dismiss(item.id,e)}><X aria-hidden="true"/></button>}</div>
    </div></li>
   })}</ul>}
   {!open&&rows.length>1&&<div className="nl-sheets" aria-hidden="true">{Array.from({length:Math.min(2,rows.length-1)},(_,i)=><i key={i}/>)}</div>}
  </div>
  <div className="nl-sr" role="status">{rows.length} {label}</div>
 </section>
}
