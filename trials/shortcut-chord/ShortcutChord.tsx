import { useState, useRef, useEffect, useLayoutEffect, type CSSProperties, type KeyboardEvent } from "react"
import "./shortcut-chord.css"

const modifiers = ["Ctrl","Alt","Shift","Meta"] as const
type Modifier = typeof modifiers[number]
export type Chord = { mods: Modifier[]; key: string }
const keys = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ",..."0123456789",...Array.from({length:12},(_,i)=>"F"+(i+1)),"Space","Enter","Tab","Escape","Backspace","Delete","Insert","Up","Down","Left","Right","Home","End","PageUp","PageDown","-","=","[","]",";",",",".","/","\\","\'","`"]
const caps: Record<string,string> = { Ctrl:"Ctrl", Alt:"Alt", Shift:"Shift", Meta:"Meta", Space:"Space", Up:"↑", Down:"↓", Left:"←", Right:"→", Backspace:"⌫", Delete:"Del", PageUp:"PgUp", PageDown:"PgDn" }
const empty: Chord = {mods:[],key:""}
const normalized = (v?: Chord|null): Chord|null => {if(!v||typeof v.key!=="string")return null;const key=keys.find(k=>k.toLowerCase()===v.key.toLowerCase());if(!key)return null;const alias:Record<string,Modifier>={ctrl:"Ctrl",control:"Ctrl",alt:"Alt",option:"Alt",shift:"Shift",meta:"Meta",cmd:"Meta",command:"Meta"};const supplied=Array.isArray(v.mods)?v.mods.flatMap(m=>typeof m==="string"&&alias[m.toLowerCase()]?[alias[m.toLowerCase()]]:[]):[];return {mods:modifiers.filter(m=>supplied.includes(m)),key}}
const labelOf = (v:Chord|null) => v ? [...v.mods,v.key].join(" + ") : "未设置"
function readKey(e:Pick<KeyboardEvent,"key"|"code">): string {
  if(e.key===" ")return "Space"
  if(e.key.startsWith("Arrow"))return e.key.slice(5)
  // Prefer the actual layout-dependent Latin letter, not its physical QWERTY position.
  if(/^[a-z]$/i.test(e.key))return e.key.toUpperCase()
  if(keys.includes(e.key))return e.key
  // Shifted digits / punctuation are represented as their base key plus Shift.
  if(/^Digit[0-9]$/.test(e.code)&&e.key.length===1&&/^[!@#$%^&*()_+{}|:"<>?~]$/.test(e.key))return e.code.slice(5)
  const punctuation:Record<string,string>={Minus:"-",Equal:"=",BracketLeft:"[",BracketRight:"]",Semicolon:";",Comma:",",Period:".",Slash:"/",Backslash:"\\",Quote:"'",Backquote:"`"}
  return e.key.length===1&&/^[!@#$%^&*()_+{}|:"<>?~]$/.test(e.key)?(punctuation[e.code]??e.key):e.key
}
export interface ShortcutChordProps {
  value?:Chord|null; defaultValue?:Chord|null; disabled?:boolean; label?:string; accent?:string; className?:string; style?:CSSProperties; onChange?:(next:Chord|null)=>void
}
export function ShortcutChord({value,defaultValue=null,disabled=false,label="快捷键",accent="copper",className,style,onChange}:ShortcutChordProps){
  const [stored,setInternal]=useState<Chord|null>(defaultValue)
  const current=normalized(value===undefined?stored:value)
  const setStored=(next:Chord|null)=>{if(labelOf(current)===labelOf(next))return;if(value===undefined)setInternal(next);onChange?.(next)}
  const [editing,setEditing]=useState(false),[draft,setDraft]=useState<Chord>(empty),[held,setHeld]=useState<string[]>([]),[invalid,setInvalid]=useState(false)
  const trigger=useRef<HTMLButtonElement>(null),pressed=useRef(new Map<string,string>())
  const externalSig=value===undefined?"uncontrolled":JSON.stringify(normalized(value)),lastExternal=useRef(externalSig)
  const selected=editing?draft:current
  function end(focus=true){pressed.current.clear();setEditing(false);setHeld([]);setInvalid(false);if(focus)trigger.current?.focus({preventScroll:true})}
  function start(){if(disabled)return;pressed.current.clear();setDraft(empty);setHeld([]);setInvalid(false);setEditing(true)}
  function commit(){if(disabled||!draft.key||invalid||lastExternal.current!==externalSig)return;setStored(normalized(draft));end()}
  function toggle(m:Modifier){setInvalid(false);setDraft(d=>({ ...d,mods:modifiers.filter(x=>x===m?!d.mods.includes(x):d.mods.includes(x))}))}
  function capture(e:KeyboardEvent<HTMLButtonElement>){
    if(!editing||disabled||e.key==="Tab"||e.key==="Escape"||e.nativeEvent.isComposing)return
    e.preventDefault();e.stopPropagation()
    if(e.repeat)return
    const mods=modifiers.filter(m=>({Ctrl:e.ctrlKey,Alt:e.altKey,Shift:e.shiftKey,Meta:e.metaKey}[m]))
    const key=readKey(e),isMod=["Control","Alt","Shift","Meta","OS"].includes(e.key),id=e.code||e.key
    if(isMod){
      const active=Array.from(pressed.current.values()).at(-1)??""
      setDraft({key:active,mods});setHeld([...mods,...(active?[active]:[])]);setInvalid(false);return
    }
    if(!e.getModifierState("AltGraph")&&keys.includes(key)){
      pressed.current.set(id,key);setDraft({mods,key});setHeld([...mods,...pressed.current.values()]);setInvalid(false)
    }else{pressed.current.clear();setDraft({mods,key:""});setHeld(mods);setInvalid(true)}
  }
  useLayoutEffect(()=>{if(disabled)end(false)},[disabled])
  useLayoutEffect(()=>{if(lastExternal.current!==externalSig){lastExternal.current=externalSig;if(editing)end()}},[externalSig])
  useEffect(()=>{if(!editing)return; const blur=()=>end(false)
    const clear=(e:globalThis.KeyboardEvent)=>{const id=e.code||e.key,key=({Control:"Ctrl",Alt:"Alt",Shift:"Shift",Meta:"Meta",OS:"Meta"} as Record<string,string>)[e.key]??pressed.current.get(id)??readKey(e);pressed.current.delete(id);setHeld(h=>h.filter(k=>k!==key))}
    window.addEventListener("blur",blur);window.addEventListener("keyup",clear)
    return()=>{window.removeEventListener("blur",blur);window.removeEventListener("keyup",clear);pressed.current.clear()}
  },[editing])
  return <div className={["md-shortcut-chord",className].filter(Boolean).join(" ")} data-editing={editing} data-accent={accent} data-value={labelOf(current)} style={style}
    onKeyDown={e=>{if(editing&&e.key==="Escape"){e.preventDefault();e.stopPropagation();end()}}}
    onBlur={e=>{if(editing&&!e.currentTarget.contains(e.relatedTarget as Node|null))end(false)}}>
    <div className="sc-row">
      <button ref={trigger} className="sc-trigger" type="button" disabled={disabled}
        aria-label={editing?"录入快捷键，按组合键":label+"："+labelOf(current)+"，点击修改"} aria-expanded={editing}
        onClick={()=>{if(!editing)start()}} onKeyDown={capture}>
        <span className="sc-keys" aria-hidden="true">
          {selected && [...selected.mods,...(selected.key?[selected.key]:[])].map((k,i)=><span key={k} className="sc-key" data-held={held.includes(k)} style={{"--sc-i":i} as CSSProperties}>{caps[k]??k}</span>)}
          {(!selected||!selected.key)&&<span className="sc-placeholder">{editing?(selected?.mods.length?"等待主键":"按下组合键"):"点击录入"}</span>}
        </span>
        <span className="sc-indicator" aria-hidden="true">{editing?<span className="sc-dot"/>:<svg viewBox="0 0 20 20" width="17" height="17"><path d="M3 14.8 3.7 11l9.7-9.1 4.4 4.4-9.7 9.2L3 16.8zM11.9 3.5l4.4 4.2" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></svg>}</span>
      </button>
      {editing?<button className="sc-action sc-confirm" disabled={!draft.key||disabled||invalid} aria-label="保存快捷键" title="保存快捷键" onClick={commit} type="button"><svg viewBox="0 0 20 20" width="18" height="18"><path d="m4 10 4 4 8-8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg></button>:
       current?<button className="sc-action sc-clear" disabled={disabled} aria-label="清除快捷键" title="清除快捷键" onClick={()=>{setStored(null);trigger.current?.focus()}} type="button"><svg viewBox="0 0 18 18" width="15" height="15"><path d="m5 5 8 8m0-8-8 8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg></button>:null}
    </div>
    <div className="sc-disclosure" inert={!editing} aria-hidden={!editing}><div className="sc-fields">
      <div className="sc-mods">{modifiers.map(m=><button key={m} type="button" aria-label={m} aria-pressed={draft.mods.includes(m)} disabled={disabled} onClick={()=>toggle(m)}>{caps[m]??m}</button>)}</div>
      <div className="sc-editrow"><select aria-label="主按键" value={draft.key} disabled={disabled} onChange={e=>{pressed.current.clear();setHeld([]);setDraft(d=>({...d,key:e.target.value}));setInvalid(false)}}><option value="">主按键</option>{keys.map(k=><option key={k} value={k}>{caps[k]??k}</option>)}</select><button type="button" onClick={()=>end()} className="sc-cancel">取消</button></div>
      {invalid&&<span className="sc-error" role="status">此键不支持，请选择其他主按键。</span>}
    </div></div>
    <span className="sc-sr" aria-live="polite">{editing?(draft.key?labelOf(draft):(draft.mods.length?draft.mods.join(" + ")+"，等待主键":"等待主键")):labelOf(current)}</span>
  </div>
}
