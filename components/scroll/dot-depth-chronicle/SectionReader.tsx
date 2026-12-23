import {ChevronUp} from "lucide-react"
import {useEffectEvent, useLayoutEffect, useRef, useState} from "react"
import {Glyph} from "../../shared/Glyph"
import "../../shared/controls.css"
import "./style.css"

export type SectionReaderProps = {
  label: string
  items: readonly {id: string; title: string; text: string}[]
  disabled?: boolean
  onChange?: (sectionId: string) => void
}

export function SectionReader({label,items=[],disabled,onChange}: SectionReaderProps){
  const pane=useRef<HTMLDivElement>(null)
  const tabs=useRef<HTMLDivElement>(null)
  const [active,setActive]=useState(items[0]?.id)
  const [progress,setProgress]=useState(0)
  const current=useRef(active)
  const target=useRef<string | null>(null)
  const signature=JSON.stringify(items)
  function activate(id:string){
    if(current.current===id) return
    current.current=id
    setActive(id)
    onChange?.(id)
  }
  function measure(){
    const p=pane.current
    if(!p || !items.length) return
    const max=p.scrollHeight-p.clientHeight
    setProgress(max>0 ? Math.min(1,Math.max(0,p.scrollTop/max)) : 1)
    if(disabled || max<=0) return
    if(target.current!==null){
      const goal=Array.from(p.children).find(el=>el.getAttribute("data-section")===target.current) as HTMLElement|undefined
      if(goal && Math.abs(p.scrollTop-Math.min(max,goal.offsetTop))>1) return
      target.current=null
    }
    const first=Array.from(p.children).filter(el=>(el as HTMLElement).offsetTop<=p.scrollTop+2).length-1
    const index=p.scrollTop>=max-1 ? items.length-1 : Math.max(first,0)
    activate(items[index].id)
  }
  function jump(i:number){
    const p=pane.current
    if(disabled || !p || !items[i]) return
    activate(items[i].id)
    target.current=items[i].id
    p.scrollTo({top:(p.children[i] as HTMLElement).offsetTop,
      behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"})
  }
  const onResize=useEffectEvent(measure)
  useLayoutEffect(()=>{
    const p=pane.current
    current.current=items[0]?.id
    setActive(current.current)
    target.current=null
    if(!p) {setProgress(0);return}
    p.scrollTo({top:0,behavior:"instant"})
    const resize=new ResizeObserver(()=>onResize())
    resize.observe(p)
    for(const child of p.children) resize.observe(child)
    return ()=>resize.disconnect()
  },[signature])
  useLayoutEffect(()=>{
    const t=tabs.current
    const b=t?.querySelector<HTMLButtonElement>("[aria-current=true]")
    if(!t || !b) return
    if(b.offsetLeft<t.scrollLeft+4 || b.offsetLeft+b.offsetWidth>t.scrollLeft+t.clientWidth-4)
      t.scrollLeft=b.offsetLeft-6
  },[active])
  function interrupt(){
    if(target.current===null) return
    target.current=null
    const p=pane.current
    if(p) p.scrollTo({top:p.scrollTop,behavior:"instant"})
    measure()
  }
  return <section className="md-control md-panel md-reader" data-testid="section-reader" aria-label={label}>
    <div className="sr-head">
      <span className="mc-title">{label}</span>
      {!!items.length && <button type="button" disabled={disabled || !progress} onClick={()=>jump(0)} aria-label="回到开头">
        {Math.round(progress*100)}% <Glyph icon={ChevronUp} size={16}/>
      </button>}
    </div>
    {items.length ? <>
      <div ref={tabs} className="sr-tabs">
        {items.map((s,i)=><button key={s.id} type="button" aria-current={active===s.id} disabled={disabled}
          onClick={()=>jump(i)}>{s.title}</button>)}
      </div>
      <div className="sr-bar"><i style={{transform:"scaleX("+progress+")"}}/></div>
      <div ref={pane} className="sr-body" role="region" aria-label={label} tabIndex={disabled?-1:0}
        aria-disabled={disabled} onScroll={measure} onWheel={interrupt} onPointerDown={interrupt} onKeyDown={interrupt}>
        {items.map((s,i)=><div key={s.id} data-section={s.id}>
          <strong><i>{String(i+1).padStart(2,"0")}</i>{s.title}</strong>
          <p>{s.text}</p>
        </div>)}
      </div>
    </> : <div className="mc-empty">暂无内容</div>}
  </section>
}
