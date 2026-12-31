import {useEffect,useRef,useState,type CSSProperties,type PointerEvent,type KeyboardEvent} from 'react'
import './kern-joint.css'

export interface KernJointProps {
 text:string;label?:string;value?:readonly number[];defaultValue?:readonly number[];
 onChange?:(spacing:number[])=>void;disabled?:boolean;className?:string;style?:CSSProperties;
}
const MIN=-14,MAX=32
const clamp=(n:number)=>Math.max(MIN,Math.min(MAX,Math.round(Number.isFinite(n)?n:0)))
const chars=(s:string)=>typeof Intl.Segmenter==='function'?[...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(s)].map(x=>x.segment):Array.from(s)
const normalized=(arr:readonly number[]|undefined,n:number)=>Array.from({length:n},(_,i)=>clamp(arr?.[i]??0))
const fmt=(n:number)=>n===0?'0.00':(n>0?'+':'−')+(Math.abs(n)/100).toFixed(2)
const asGlyph=(s:string)=>s===' '?'·':s
export function KernJoint({text,label='字偶间距',value,defaultValue,onChange,disabled=false,className='',style}:KernJointProps){
 const glyphs=chars(typeof text==='string'?text:'')
 const valid=glyphs.length>=2&&glyphs.length<=12&&!/[\r\n\t]/.test(text??'')
 const count=valid?glyphs.length-1:0
 const [local,setLocal]=useState(()=>normalized(defaultValue,count))
 const [picked,setPicked]=useState(0)
 const [preview,setPreview]=useState<number[]|null>(null)
 const current=normalized(value??local,count)
 const selected=Math.min(picked,Math.max(0,count-1))
 const visible=preview??current
 const active=visible[selected]??0
 const handle=useRef<HTMLButtonElement>(null)
 const drag=useRef<{id:number;x:number;font:number;pair:number;original:number[];latest:number[]}|null>(null)
 const keySig=[text,disabled,value?current.join(','):'uncontrolled'].join('|')
 const cancel=()=>{const d=drag.current;drag.current=null;setPreview(null);if(d&&handle.current?.hasPointerCapture(d.id))handle.current.releasePointerCapture(d.id)}
 useEffect(()=>{cancel()},[keySig])
 useEffect(()=>{setPicked(0);if(value===undefined)setLocal(normalized(defaultValue,count))},[text])
 useEffect(()=>{const abort=()=>cancel();window.addEventListener('blur',abort);return()=>window.removeEventListener('blur',abort)},[])
 useEffect(()=>()=>{const d=drag.current;drag.current=null;if(d&&handle.current?.hasPointerCapture(d.id))handle.current.releasePointerCapture(d.id)},[])
 const commit=(updated:number[])=>{if(disabled||!valid||updated.every((x,i)=>x===current[i]))return;if(value===undefined)setLocal(updated);onChange?.([...updated])}
 const edit=(n:number)=>{cancel();const next=[...current];next[selected]=clamp(n);commit(next)}
 const select=(i:number)=>{cancel();setPicked(i)}
 const start=(e:PointerEvent<HTMLButtonElement>)=>{
  if(disabled||!e.isPrimary||e.button!==0||drag.current)return
  const font=parseFloat(getComputedStyle(e.currentTarget.closest('.kj-pair')!).fontSize)||80
  // Capture the rendered margin, not the destination of an in-flight transition.
  const base=[...current];const rendered=parseFloat(getComputedStyle(e.currentTarget.parentElement!).marginInlineStart)
  if(Number.isFinite(rendered))base[selected]=clamp(rendered/font*100)
  drag.current={id:e.pointerId,x:e.clientX,font,pair:selected,original:base,latest:base}
  e.currentTarget.setPointerCapture(e.pointerId);setPreview(base);e.preventDefault();e.currentTarget.focus()
 }
 const move=(e:PointerEvent<HTMLButtonElement>)=>{
  const d=drag.current;if(!d||e.pointerId!==d.id)return
  const next=[...d.original];next[d.pair]=clamp(d.original[d.pair]+(e.clientX-d.x)/d.font*100)
  d.latest=next;setPreview(next)
 }
 const end=(e:PointerEvent<HTMLButtonElement>)=>{
  const d=drag.current;if(!d||e.pointerId!==d.id)return
  // final coordinate also matters if pointerup arrived without a final pointermove
  const next=[...d.original];next[d.pair]=clamp(d.original[d.pair]+(e.clientX-d.x)/d.font*100)
  drag.current=null;setPreview(null);if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId)
  if(Math.abs(e.clientX-d.x)>=1)commit(next)
 }
 const cancelPointer=(e:PointerEvent<HTMLButtonElement>)=>{if(drag.current?.id===e.pointerId)cancel()}
 const keys=(e:KeyboardEvent<HTMLButtonElement>)=>{
  if(e.key==='Escape'&&drag.current){e.preventDefault();cancel();return}
  if(disabled)return
  if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','PageUp','PageDown','Home','End'].includes(e.key))return
  e.preventDefault();const delta=e.shiftKey?5:1
  edit(e.key==='Home'?MIN:e.key==='End'?MAX:active+(e.key==='ArrowLeft'||e.key==='ArrowDown'?-delta:e.key==='PageDown'?-5:e.key==='PageUp'?5:delta))
 }
 const wordStyle={'--kj-count':Math.max(1,glyphs.length)} as CSSProperties
 return <section className={'kj-joint '+className} style={style} aria-label={label} data-dragging={preview!==null||undefined}>
  <header className="kj-top"><span>{label}</span><span className="kj-pairname" aria-live="polite">{valid?asGlyph(glyphs[selected])+' / '+asGlyph(glyphs[selected+1]):'—'}</span></header>
  {valid?<><div className="kj-stage">
    <div className="kj-readout"><strong>{fmt(active)}<small>em</small></strong></div>
    <div className="kj-pair" aria-label={'编辑字偶 '+asGlyph(glyphs[selected])+' 与 '+asGlyph(glyphs[selected+1])}>
      <span className="kj-geometry" aria-hidden="true"><i/><i/><i/></span>
      <span className="kj-first" aria-hidden="true">{glyphs[selected]}</span>
      <span className="kj-second" style={{marginInlineStart:active/100+'em'}}>
       <span aria-hidden="true">{glyphs[selected+1]}</span>
       <button ref={handle} className="kj-grip" role="slider" type="button" disabled={disabled}
        aria-label={'调整 '+asGlyph(glyphs[selected])+' '+asGlyph(glyphs[selected+1])+' 间距'} aria-valuemin={MIN} aria-valuemax={MAX} aria-valuenow={active} aria-valuetext={fmt(active)+' em'}
        onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={cancelPointer} onLostPointerCapture={cancelPointer} onKeyDown={keys} onBlur={cancel}><span aria-hidden="true">↔</span></button>
      </span>
    </div>

  </div>
  <div className="kj-word" style={wordStyle} aria-label={'排字预览 '+text}>
   {glyphs.map((g,i)=><span aria-hidden="true" key={i} className={i===selected||i===selected+1?'kj-emphasis':''} style={{marginInlineStart:i?(visible[i-1]??0)/100+'em':undefined}}>{g===' '?'\u00A0':g}</span>)}
  </div>
  <div className="kj-controls">
   <div className="kj-picks" role="group" aria-label="选择字偶">{glyphs.slice(0,-1).map((g,i)=><button key={i} type="button" aria-label={'校距 '+asGlyph(g)+' '+asGlyph(glyphs[i+1])+'，第 '+(i+1)+' 组'} aria-pressed={selected===i} disabled={disabled} onClick={()=>select(i)}>{asGlyph(g)}<span>·</span>{asGlyph(glyphs[i+1])}</button>)}</div>
   <div className="kj-adjust" role="group" aria-label="精调选中字偶间距">
    <button type="button" aria-label="收紧 0.01 em" disabled={disabled||active<=MIN} onClick={()=>edit(active-1)}>−</button>
    <button type="button" aria-label="恢复为零" disabled={disabled||active===0} onClick={()=>edit(0)}>0</button>
    <button type="button" aria-label="放宽 0.01 em" disabled={disabled||active>=MAX} onClick={()=>edit(active+1)}>+</button>
   </div>
  </div></>:<p className="kj-empty" role="status">请输入 2–12 个单行字形。</p>}
 </section>
}
