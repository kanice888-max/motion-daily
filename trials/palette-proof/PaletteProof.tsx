import {useEffect,useId,useLayoutEffect,useRef,useState,type CSSProperties,type KeyboardEvent} from "react"
import "./palette-proof.css"
export interface ProofPalette {
 id:string
 name:string
 background:string
 foreground:string
 accent:string
}
export interface PaletteProofProps {
 options:ProofPalette[]
 value?:string
 defaultValue?:string
 label?:string
 disabled?:boolean
 onPreviewChange?:(id:string|null)=>void
 onChange?:(id:string)=>void
 className?:string
 style?:CSSProperties
}
const hex=(v:unknown,fallback:string)=>typeof v==="string"&&/^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(v)?v:fallback
function validOptions(input:ProofPalette[]){
 if(!Array.isArray(input))return []
 const seen=new Set<string>()
 return input.flatMap(o=>{
  if(!o||typeof o.id!=="string"||!o.id.trim()||seen.has(o.id))return []
  seen.add(o.id)
  return [{id:o.id,name:typeof o.name==="string"&&o.name.trim()?o.name:o.id,background:hex(o.background,"#eee9db"),foreground:hex(o.foreground,"#252925"),accent:hex(o.accent,"#b75439")}]
 })
}
const inkStyle=(p:ProofPalette):CSSProperties=>({"--pp-bg":p.background,"--pp-fg":p.foreground,"--pp-ac":p.accent} as CSSProperties)
function Specimen({palette,temporary}:{palette:ProofPalette;temporary:boolean}){
 return <div className="pp-specimen" style={inkStyle(palette)}>
  <div className="pp-proof-label"><span className={temporary?"pp-state pp-temp":"pp-state"}>{temporary?"试用":"已选"}</span><span className="pp-name" title={palette.name}>{palette.name}</span></div>
  <div className="pp-ink" aria-hidden="true"><span className="pp-glyph">Aa</span><span className="pp-accent"><svg viewBox="0 0 24 24"><path d="M12 2v20M2 12h20M5 5l14 14M19 5 5 19" fill="none" stroke="currentColor" strokeWidth="1.8"/></svg></span></div>
  <div className="pp-bands" aria-hidden="true"><i/><i/><i/></div>
 </div>
}
export function PaletteProof({options,value,defaultValue,label="配色试印",disabled=false,onPreviewChange,onChange,className="",style}:PaletteProofProps){
 const items=validOptions(options),ids=new Set(items.map(x=>x.id))
 const [internal,setInternal]=useState(defaultValue??items[0]?.id??"")
 const selected=ids.has(value??internal)?(value??internal):items[0]?.id??""
 const [draft,setDraft]=useState<string|null>(null),draftRef=useRef<string|null>(null)
 const previous=useRef({selected,value,disabled}),latest=useRef({onChange,onPreviewChange,selected,disabled,controlled:value!==undefined,ids})
 latest.current={onChange,onPreviewChange,selected,disabled,controlled:value!==undefined,ids}
 const root=useRef<HTMLDivElement>(null),optionsRef=useRef(new Map<string,HTMLButtonElement>()),epoch=useRef(0)
 const statusId=useId(),active=draft!==null&&ids.has(draft)&&draft!==selected&&!disabled?draft:null
 const current=items.find(x=>x.id===selected),candidate=items.find(x=>x.id===active)
 function preview(id:string|null){
  const s=latest.current
  const next=id!==null&&s.ids.has(id)&&id!==s.selected&&!s.disabled?id:null
  if(next===draftRef.current)return
  epoch.current++;draftRef.current=next;setDraft(next);s.onPreviewChange?.(next)
 }
 function cancel(restoreFocus=false){
  const target=draftRef.current
  preview(null)
  if(restoreFocus&&target)optionsRef.current.get(target)?.focus({preventScroll:true})
 }
 function apply(){
  const s=latest.current,id=draftRef.current
  if(!id||!s.ids.has(id)||id===s.selected||s.disabled)return
  const token=++epoch.current
  draftRef.current=null;setDraft(null)
  if(!s.controlled)setInternal(id)
  // Formal result is emitted synchronously; no animation callback commits.
  s.onChange?.(id)
  if(epoch.current===token)s.onPreviewChange?.(null)
  // The action becomes disabled after acceptance; return focus to the swatch.
  if(epoch.current===token)optionsRef.current.get(id)?.focus({preventScroll:true})
 }
 useLayoutEffect(()=>{
  if(value===undefined&&selected!==internal)setInternal(selected)
  const old=previous.current
  const changed=old.selected!==selected||old.value!==value
  previous.current={selected,value,disabled}
  if(draftRef.current!==null&&(changed||disabled||!ids.has(draftRef.current)||draftRef.current===selected))cancel()
 },[selected,value,disabled,items.map(x=>x.id).join("\u0000"),internal])
 useEffect(()=>{
  const blur=()=>cancel()
  const hidden=()=>{if(document.hidden)cancel()}
  window.addEventListener("blur",blur);document.addEventListener("visibilitychange",hidden)
  return()=>{window.removeEventListener("blur",blur);document.removeEventListener("visibilitychange",hidden)
   if(draftRef.current!==null){draftRef.current=null;epoch.current++;latest.current.onPreviewChange?.(null)}
  }
 },[])
 function key(e:KeyboardEvent<HTMLDivElement>){
  if(e.key==="Escape"&&draftRef.current!==null){e.preventDefault();e.stopPropagation();cancel(true);return}
  const n=items.length
  if(disabled||!n||!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End"].includes(e.key))return
  const button=(e.target as HTMLElement).closest<HTMLButtonElement>(".pp-option")
  if(!button)return
  const i=items.findIndex(x=>x.id===button.dataset.id)
  const next=e.key==="Home"?0:e.key==="End"?n-1:(i+(e.key==="ArrowLeft"||e.key==="ArrowUp"?-1:1)+n)%n
  e.preventDefault();const id=items[next].id;optionsRef.current.get(id)?.focus({preventScroll:true});preview(id)
 }
 return <div ref={root} className={"pp-root "+className} style={style} aria-label={label} role="group" data-value={selected} data-preview={active??""} data-exploring={candidate?"true":"false"} data-disabled={disabled?"true":"false"} onKeyDown={key}>
  {current?<><div className="pp-proof" aria-describedby={statusId}>
   <div className="pp-current"><Specimen palette={current} temporary={false}/></div>
   <div className="pp-candidate" aria-hidden={!candidate}><Specimen palette={candidate??current} temporary={true}/></div>
  </div>
  <div className="pp-strip" role="group" aria-label="候选配色">
   {items.map(p=><button key={p.id} ref={node=>{if(node)optionsRef.current.set(p.id,node);else optionsRef.current.delete(p.id)}} className="pp-option" data-id={p.id} data-current={p.id===selected?"true":"false"} data-preview={p.id===active?"true":"false"} style={inkStyle(p)} type="button" aria-label={p.name+(p.id===selected?"，已选":p.id===active?"，试用":"，体验此方案")} aria-pressed={p.id===(active??selected)} disabled={disabled} onClick={()=>preview(p.id)}>
    <span className="pp-chip" aria-hidden="true"><i/><i/><i/>{p.id===selected&&<span className="pp-mark"><svg viewBox="0 0 12 12"><path d="M2 6l3 3 5-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg></span>}{p.id===active&&<span className="pp-ghost"/>}</span>
    <span className="pp-option-name">{p.name}</span>
   </button>)}
  </div>
  <div className="pp-actions"><button type="button" className="pp-cancel" disabled={!candidate||disabled} onClick={()=>cancel(true)}>放弃试用</button><button type="button" className="pp-apply" disabled={!candidate||disabled} onClick={apply}>应用配色 <span aria-hidden="true">↗</span></button></div>
  <span id={statusId} className="pp-sr" role="status" aria-live="polite">{candidate?"已选："+current.name+"；正在试用："+candidate.name+"，未应用":"已选："+current.name}</span></>:<div className="pp-empty" role="status">暂无候选配色</div>}
 </div>
}
export default PaletteProof
