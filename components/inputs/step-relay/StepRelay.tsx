import {useEffect,useLayoutEffect,useRef,useState,type CSSProperties,type PointerEvent} from 'react'
import './step-relay.css'

export interface StepRelayProps {
  value?:number; defaultValue?:number; min?:number; max?:number; step?:number
  label?:string; unit?:string; disabled?:boolean; holdDelay?:number
  onChange?:(value:number)=>void; className?:string; style?:CSSProperties
}
type Hold={id:number;dir:1|-1;button:HTMLButtonElement;timer:ReturnType<typeof setTimeout>|null;started:number;repeated:boolean}
const integer=(v:unknown,f:number)=>typeof v==='number'&&Number.isFinite(v)?Math.trunc(v):f
const limit=(v:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,v))

export function StepRelay({value,defaultValue=3,min=1,max=99,step=1,label='Quantity',unit='',disabled=false,holdDelay=380,onChange,className='',style}:StepRelayProps){
  const lo=limit(integer(min,1),0,99999),hi=limit(integer(max,99),lo,99999),stride=limit(integer(step,1),1,99999)
  const dwell=limit(integer(holdDelay,380),250,800)
  const [internal,setInternal]=useState(()=>limit(integer(defaultValue,3),lo,hi))
  const controlled=value!==undefined, actual=limit(integer(controlled?value:internal,lo),lo,hi)
  const [editing,setEditing]=useState(false),[draft,setDraft]=useState(String(actual)),[held,setHeld]=useState<1|-1|0>(0),[repeating,setRepeating]=useState(false)
  const ref=useRef(actual),pending=useRef<number|null>(null),last=useRef(actual),before=useRef(actual)
  const hold=useRef<Hold|null>(null),input=useRef<HTMLInputElement>(null),editFlag=useRef(false),skipBlur=useRef(false)
  const live=useRef({lo,hi,stride,controlled,disabled,onChange})
  live.current={lo,hi,stride,controlled,disabled,onChange}
  ref.current=actual

  function stop(){
    const h=hold.current;hold.current=null
    if(h?.timer!=null)clearTimeout(h.timer)
    if(h?.button.hasPointerCapture(h.id))try{h.button.releasePointerCapture(h.id)}catch{}
    setHeld(0);setRepeating(false)
  }
  function request(n:number){
    const c=live.current, next=limit(integer(n,ref.current),c.lo,c.hi)
    if(c.disabled||next===ref.current)return false
    pending.current=next
    if(!c.controlled){ref.current=next;setInternal(next)}
    c.onChange?.(next)
    return true
  }
  function move(dir:1|-1){return request(ref.current+dir*live.current.stride)}
  useLayoutEffect(()=>{
    if(actual!==last.current){
      before.current=last.current
      if(actual!==pending.current){if(hold.current)stop();if(editFlag.current){editFlag.current=false;setEditing(false);setDraft(String(actual));input.current?.blur()}}
      if(editFlag.current&&actual===pending.current)setDraft(String(actual))
      pending.current=null;last.current=actual
    }
  },[actual])
  useEffect(()=>{stop();pending.current=null;if(!controlled)setInternal(n=>limit(n,lo,hi));return()=>{const h=hold.current;hold.current=null;if(h?.timer!=null)clearTimeout(h.timer)}},[lo,hi,stride,disabled,dwell,controlled])
  useEffect(()=>{
    const pause=()=>stop(),visibility=()=>{if(document.hidden)pause()}
    window.addEventListener('blur',pause);document.addEventListener('visibilitychange',visibility)
    return()=>{window.removeEventListener('blur',pause);document.removeEventListener('visibilitychange',visibility)}
  },[])
  function start(e:PointerEvent<HTMLButtonElement>,dir:1|-1){
    if(disabled||!e.isPrimary||e.button!==0||hold.current)return
    const button=e.currentTarget, h:Hold={id:e.pointerId,dir,button,timer:null,started:performance.now(),repeated:false}
    try{button.setPointerCapture(e.pointerId)}catch{return}
    hold.current=h;setHeld(dir);setRepeating(false)
    const tick=()=>{
      if(hold.current!==h)return
      if(live.current.controlled&&h.repeated&&pending.current!==null){stop();return}
      if(!move(dir)){stop();return}
      h.repeated=true;setRepeating(true)
      const elapsed=performance.now()-h.started-dwell
      h.timer=setTimeout(tick,elapsed>1600?85:elapsed>600?120:180)
    }
    h.timer=setTimeout(tick,dwell)
  }
  function inside(e:PointerEvent<HTMLButtonElement>){
    const r=e.currentTarget.getBoundingClientRect()
    return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom
  }
  function finish(e:PointerEvent<HTMLButtonElement>){
    const h=hold.current
    if(!h||e.pointerId!==h.id)return
    const tap=!h.repeated&&inside(e);stop()
    if(tap)move(h.dir)
  }
  function cancelEdit(commit:boolean){
    if(!editFlag.current)return
    editFlag.current=false;setEditing(false)
    if(commit&&/^\d+$/.test(draft.trim()))request(Number(draft.trim()))
    setDraft(String(ref.current))
  }
  const previous=actual===last.current?before.current:last.current
  const direction=actual>=previous?1:-1
  const digits=String(actual),old=String(previous)
  function control(dir:1|-1){
    const blocked=disabled||(dir<0?actual<=lo:actual>=hi)
    return <button type="button" className="srly-key" data-dir={dir} data-held={held===dir} data-repeating={held===dir&&repeating}
      aria-label={dir<0?'Decrease '+label:'Increase '+label} disabled={blocked}
      onPointerDown={e=>start(e,dir)} onPointerMove={e=>{if(hold.current?.id===e.pointerId&&!inside(e))stop()}}
      onPointerUp={finish} onPointerCancel={e=>{if(hold.current?.id===e.pointerId)stop()}} onLostPointerCapture={e=>{if(hold.current?.id===e.pointerId)stop()}}
      onClick={e=>{if(e.detail===0)move(dir)}} onContextMenu={e=>e.preventDefault()}>
        <svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true"><path d={dir<0?'M5 12h14':'M5 12h14M12 5v14'} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
        <span className="srly-dwell" aria-hidden="true"/>
    </button>
  }
  return <div className={'srly '+className} data-disabled={disabled} style={{'--srly-dwell':dwell+'ms',...style} as CSSProperties}>
    {control(-1)}
    <div className="srly-reading" data-editing={editing}>
      <div className="srly-figures" aria-hidden="true" data-direction={direction} style={{'--srly-sign':direction} as CSSProperties}>
        {digits.split('').map((d,i)=>{const reverse=digits.length-i-1,prior=old[old.length-reverse-1];return <span className="srly-slot" key={reverse}><span className={prior!==undefined&&prior!==d?'srly-digit srly-roll':'srly-digit'} key={d}>{d}</span></span>})}
      </div>
      <input ref={input} className="srly-input" type="text" inputMode="numeric" role="spinbutton" aria-label={label} aria-valuemin={lo} aria-valuemax={hi} aria-valuenow={actual} aria-valuetext={unit?actual+' '+unit:undefined}
        autoComplete="off" disabled={disabled} value={editing?draft:String(actual)} maxLength={10}
        onFocus={e=>{stop();editFlag.current=true;skipBlur.current=false;setDraft(String(actual));setEditing(true);e.currentTarget.select()}}
        onChange={e=>{const v=e.target.value;if(/^\d*$/.test(v))setDraft(v)}}
        onBlur={()=>{if(!skipBlur.current)cancelEdit(true);skipBlur.current=false}}
        onKeyDown={e=>{
          if(e.key==='Escape'){e.preventDefault();skipBlur.current=true;cancelEdit(false);e.currentTarget.blur()}
          if(e.key==='Enter'){e.preventDefault();cancelEdit(true);e.currentTarget.blur()}
          if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();const base=/^\d+$/.test(draft)?limit(Number(draft),lo,hi):ref.current;const n=limit(base+(e.key==='ArrowUp'?stride:-stride),lo,hi);request(n);setDraft(String(controlled?ref.current:n))}
        }}/>
      {unit&&<span className="srly-unit" aria-hidden="true">{unit}</span>}
    </div>
    {control(1)}
  </div>
}
