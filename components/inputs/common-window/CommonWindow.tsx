import {useState,useMemo,useRef,useEffect,useLayoutEffect,type CSSProperties,type KeyboardEvent} from 'react'
import './common-window.css'

export interface FreeSpan {start:number;end:number}
export interface WindowParticipant {id:string;label:string;free:FreeSpan[]}
export interface WindowSelection {start:number;end:number;duration:number;participantIds:string[]}
export interface CommonWindowProps {
  participants:WindowParticipant[]; rangeStart?:number; rangeEnd?:number; step?:number; duration?:number
  label?:string; value?:number|null; defaultValue?:number|null; disabled?:boolean
  onSelect?:(selection:WindowSelection)=>void; className?:string; style?:CSSProperties
}
const integer=(v:unknown,lo:number,hi:number,fallback:number)=>typeof v==='number'&&Number.isFinite(v)?Math.max(lo,Math.min(hi,Math.round(v))):fallback
const time=(m:number)=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
function normalized(input:unknown,start:number,end:number):FreeSpan[]{
  if(!Array.isArray(input))return []
  const list=input.filter((r):r is FreeSpan=>r&&typeof r.start==='number'&&typeof r.end==='number'&&Number.isFinite(r.start)&&Number.isFinite(r.end))
    .map(r=>({start:Math.max(start,Math.ceil(r.start)),end:Math.min(end,Math.floor(r.end))})).filter(r=>r.end>r.start).sort((a,b)=>a.start-b.start)
  const merged:FreeSpan[]=[]
  for(const r of list){const last=merged.at(-1);if(last&&r.start<=last.end)last.end=Math.max(last.end,r.end);else merged.push({...r})}
  return merged
}
export function CommonWindow({participants,rangeStart=540,rangeEnd=720,step=30,duration=60,label='共同空档',value,defaultValue,disabled=false,onSelect,className='',style}:CommonWindowProps){
  const start=integer(rangeStart,0,1439,540),end=integer(rangeEnd,0,1440,720)
  const interval=integer(step,15,120,30),length=integer(duration,15,240,60)
  const span=Math.max(0,end-start),columns=Math.max(1,Math.ceil(span/interval)),gridSpan=columns*interval
  const data=useMemo(()=>{
    if(!Array.isArray(participants)||participants.length===0||participants.length>12)return null
    const ids=new Set<string>(),out:WindowParticipant[]=[]
    for(const p of participants){
      if(!p||typeof p.id!=='string'||!p.id||ids.has(p.id)||typeof p.label!=='string')return null
      ids.add(p.id);out.push({id:p.id,label:p.label||p.id,free:normalized(p.free,start,end)})
    }
    return out
  },[participants,start,end])
  const starts=useMemo(()=>Array.from({length:columns},(_,i)=>start+i*interval),[columns,start,interval])
  const allowed=useMemo(()=>data&&span>0?starts.filter(t=>t+length<=end&&data.every(p=>p.free.some(r=>r.start<=t&&r.end>=t+length))):[],[data,span,starts,length,end])
  const [internal,setInternal]=useState<number|null>(()=>defaultValue===undefined?(allowed[0]??null):defaultValue)
  const controlled=value!==undefined,current=controlled?value:internal
  const selected=typeof current==='number'&&allowed.includes(current)?current:null
  useEffect(()=>{if(!controlled&&internal!==null&&!allowed.includes(internal))setInternal(null)},[controlled,internal,allowed])
  const refs=useRef(new Map<number,HTMLButtonElement>())
  const scroll=useRef<HTMLDivElement>(null)
  useLayoutEffect(()=>{
    const viewport=scroll.current;if(!viewport||selected===null)return
    const reveal=()=>{const button=refs.current.get(selected);if(!button)return
      const frame=viewport.getBoundingClientRect(),rect=button.getBoundingClientRect()
      const label=viewport.querySelector('.cw-name')?.getBoundingClientRect().width??0
      const overlay=viewport.querySelector('.cw-overlay')?.getBoundingClientRect()
      const left=overlay?overlay.left+(selected-start)*overlay.width/gridSpan:rect.left
      const maxRight=overlay?left+length*overlay.width/gridSpan:rect.right
      const right=(maxRight-left<=frame.width-label-8)?Math.max(rect.right,maxRight):rect.right
      if(right>frame.right)viewport.scrollLeft+=right-frame.right+3
      if(left<frame.left+label)viewport.scrollLeft+=left-frame.left-label-3
    }
    reveal();if(typeof ResizeObserver==='undefined')return
    const observer=new ResizeObserver(reveal);observer.observe(viewport);return()=>observer.disconnect()
  },[selected,columns,start,gridSpan,length])
  const choose=(t:number)=>{
    if(disabled||!data||!allowed.includes(t)||t===selected)return
    if(!controlled)setInternal(t)
    onSelect?.({start:t,end:t+length,duration:length,participantIds:data.map(p=>p.id)})
  }
  const key=(e:KeyboardEvent<HTMLButtonElement>,t:number)=>{
    const i=allowed.indexOf(t);let n:number|undefined
    if(e.key==='ArrowLeft')n=allowed[Math.max(i-1,0)]
    else if(e.key==='ArrowRight')n=allowed[Math.min(i+1,allowed.length-1)]
    else if(e.key==='Home')n=allowed[0]
    else if(e.key==='End')n=allowed.at(-1)
    if(n===undefined||disabled)return;e.preventDefault();refs.current.get(n)?.focus();choose(n)
  }
  const pct=(t:number)=>(t-start)*100/gridSpan+'%'
  return <section className={'cw '+className} style={style} aria-label={label}>
    <div className="cw-head">
      <div className="cw-reading"><span className="cw-k">{label}</span><strong className="cw-time">{selected===null?'未选时段':time(selected)+'–'+time(selected+length)}</strong></div>
      <div className="cw-meta"><span>{length} 分钟</span><span className="cw-count"><i aria-hidden="true"/>{allowed.length} 个可选开始</span></div>
    </div>
    {data&&span>0?<div className="cw-scroll" ref={scroll}>
      <div className="cw-grid" style={{gridTemplateColumns:'var(--cw-label) repeat('+columns+',minmax(var(--cw-cell),1fr))',minWidth:'calc(var(--cw-label) + '+columns+' * var(--cw-cell))',gridTemplateRows:'25px repeat('+data.length+',minmax(36px,auto)) 52px'}}>
        <div className="cw-name cw-axis-name" style={{gridColumn:1,gridRow:1}}>可用时间</div>
        {starts.map((t,i)=><span key={t} className="cw-axis" style={{gridColumn:i+2,gridRow:1}}>{time(t)}</span>)}
        {data.map((p,i)=><div key={p.id} className="cw-name" title={p.label} style={{gridColumn:1,gridRow:i+2}}><span>{p.label}</span></div>)}
        {data.map((p,i)=><div key={p.id} className="cw-lane" role="img" aria-label={p.label+'：'+(p.free.map(r=>time(r.start)+'–'+time(r.end)).join('，')||'无空档')} style={{gridColumn:'2 / -1',gridRow:i+2}}>
          {p.free.map((r,j)=><div key={j} className="cw-free" style={{left:pct(r.start),width:(r.end-r.start)*100/gridSpan+'%'}}/>)}
        </div>)}
        <div className="cw-overlay" aria-hidden="true" style={{gridColumn:'2 / -1',gridRow:'2 / '+(data.length+2)}}>
          <div data-visible={selected!==null} className="cw-window" style={{left:pct(selected??start),width:length*100/gridSpan+'%'}}><i/><i/></div>
        </div>
        <div className="cw-name cw-action-name" style={{gridColumn:1,gridRow:data.length+2}}>选择开始</div>
        {starts.map((t,i)=>{const valid=allowed.includes(t),active=t===selected;return <button key={t} className="cw-choice" type="button" data-start={t} data-valid={valid} aria-pressed={active} aria-label={valid?time(t)+' 至 '+time(t+length)+'，所有人可用':time(t)+'，不可用'} disabled={disabled||!valid}
          ref={el=>{if(el)refs.current.set(t,el);else refs.current.delete(t)}} style={{gridColumn:i+2,gridRow:data.length+2}} onClick={()=>choose(t)} onKeyDown={e=>key(e,t)}><span>{valid?time(t):'—'}</span></button>})}
      </div>
    </div>:<div className="cw-empty">暂无有效可用时间</div>}
    <div className="cw-foot" aria-live="polite">
      <span className="cw-legend"><i aria-hidden="true"/>各方可用</span>
      <span>{!data||span<=0?'请提供有效时间和参与者':allowed.length===0?'无满足时长的共同空档':selected===null?'请选择可用开始时间':data.length+' 人均可参加'}</span>
    </div>
  </section>
}
