import {GripVertical,ChevronUp,ChevronDown} from "lucide-react"
import {useEffect, useLayoutEffect, useRef, useState, type PointerEvent} from "react"
import {useValue} from "../../shared/reuse"
import {Glyph} from "../../shared/Glyph"
import "../../shared/controls.css"
import "./style.css"

export type PriorityListProps = {
  label: string
  items: readonly {id: string; label: string; detail?: string}[]
  value?: string[]
  defaultValue?: string[]
  disabled?: boolean
  onChange?: (order: string[]) => void
}
type Drag = {
  id:string; pointer:number; start:number; centers:number[]; height:number
  min:number; max:number; target:number; dy:number; version:string
}
function move(ids:string[],from:number,to:number) {
  const next=ids.slice()
  next.splice(to,0,...next.splice(from,1))
  return next
}

export function PriorityList({label,items=[],value,defaultValue=[],disabled,onChange}:PriorityListProps){
  const [order,commit]=useValue(value,defaultValue,onChange)
  const byId=new Map(items.map(item=>[item.id,item]))
  const ids=Array.from(new Set([...order.filter(id=>byId.has(id)),...byId.keys()]))
  const list=useRef<HTMLOListElement>(null)
  const focus=useRef<HTMLElement|null>(null)
  const previous=useRef<Map<string,number>>(new Map())
  const [gesture,setGesture]=useState<Drag>()
  const version=JSON.stringify([ids,items,disabled])
  const drag=gesture?.version===version ? gesture : undefined
  const from=drag ? ids.indexOf(drag.id) : -1
  const preview=drag ? move(ids,from,drag.target) : ids
  const positions=new Map(preview.map((id,index)=>[id,index]))
  const rows=()=>Array.from(list.current?.children??[]) as HTMLElement[]
  const capture=()=>{previous.current=new Map(rows().map(el=>[el.dataset.id!,el.getBoundingClientRect().top]))}

  useEffect(()=>{
    const cancel=()=>{capture();setGesture(undefined)}
    const escape=(e:KeyboardEvent)=>{if(e.key==="Escape") cancel()}
    if(!gesture) return
    window.addEventListener("blur",cancel)
    window.addEventListener("resize",cancel)
    window.addEventListener("keydown",escape)
    return ()=>{
      window.removeEventListener("blur",cancel)
      window.removeEventListener("resize",cancel)
      window.removeEventListener("keydown",escape)
    }
  },[gesture?.pointer])
  useLayoutEffect(()=>{
    if(gesture && !drag) setGesture(undefined)
    if(drag || !previous.current.size) return
    for(const row of rows()){
      const top=previous.current.get(row.dataset.id!)
      row.getAnimations().forEach(a=>a.cancel())
      if(top===undefined || matchMedia("(prefers-reduced-motion: reduce)").matches) continue
      const delta=top-row.getBoundingClientRect().top
      if(delta) row.animate([{transform:"translateY("+delta+"px)"},{transform:"none"}],{duration:190,easing:"ease-out"})
    }
    previous.current.clear()
    focus.current?.focus({preventScroll:true})
    focus.current=null
  })

  function start(e:PointerEvent<HTMLSpanElement>,i:number){
    if(disabled || drag || e.button!==0 || !e.isPrimary || ids.length<2) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const boxes=rows().map(row=>{
      row.getAnimations().forEach(a=>a.cancel())
      return row.getBoundingClientRect()
    })
    const box=boxes[i]
    setGesture({id:ids[i],pointer:e.pointerId,start:e.clientY,version,dy:0,target:i,
      height:box.height,min:boxes[0].top-box.top,max:boxes.at(-1)!.bottom-box.bottom,
      centers:boxes.map(r=>r.top+r.height/2)})
  }
  function slide(e:PointerEvent){
    if(!drag || drag.pointer!==e.pointerId) return
    const dy=Math.min(drag.max,Math.max(drag.min,e.clientY-drag.start))
    const y=drag.centers[from]+dy
    let target=from
    // Cross the neighbour's midpoint with the leading edge, even for unequal row heights.
    if(dy>0) while(target+1<ids.length && y+drag.height/2>=drag.centers[target+1]) target++
    if(dy<0) while(target>0 && y-drag.height/2<=drag.centers[target-1]) target--
    setGesture({...drag,dy,target})
  }
  function finish(e:PointerEvent,save:boolean){
    if(drag?.pointer!==e.pointerId) return
    capture()
    setGesture(undefined)
    if(save && from!==drag.target) commit(preview)
  }
  function step(i:number,delta:number){
    if(disabled || drag || i+delta<0 || i+delta>=ids.length) return
    if(list.current?.contains(document.activeElement)) focus.current=document.activeElement as HTMLElement
    capture()
    commit(move(ids,i,i+delta))
  }
  return <section className="md-control md-panel md-priority" data-testid="priority-list" data-drag={!!drag}>
    <div className="mc-title">{label}</div>
    {!ids.length && <div className="mc-empty">暂无项目</div>}
    <ol ref={list} aria-label={label}>
      {ids.map((id,i)=>{
        const item=byId.get(id)!
        const slot=positions.get(id)!
        const y=drag ? (i===from ? drag.dy : (slot-i)*drag.height) : 0
        return <li key={id} data-id={id} data-held={i===from} style={{transform:"translateY("+y+"px)"}}
          onKeyDown={e=>{
            if(e.key==="ArrowUp" || e.key==="ArrowDown"){
              e.preventDefault()
              step(i,e.key==="ArrowUp"?-1:1)
            }
          }}>
          <span className="pl-grip" aria-hidden="true" data-enabled={!disabled && ids.length>1}
            onPointerDown={e=>start(e,i)} onPointerMove={slide} onPointerUp={e=>finish(e,true)}
            onPointerCancel={e=>finish(e,false)} onLostPointerCapture={e=>finish(e,false)}>
            <Glyph icon={GripVertical}/><b>{String(slot+1).padStart(2,"0")}</b>
          </span>
          <div className="pl-text">{item.label}{item.detail && <div className="mc-note">{item.detail}</div>}</div>
          {([-1,1] as const).map(d=><button key={d} type="button" className="mc-icon" disabled={disabled}
            aria-disabled={i+d<0 || i+d>=ids.length || !!drag}
            aria-label={(d<0?"上移 ":"下移 ")+item.label} onClick={()=>step(i,d)}>
            <Glyph icon={d<0?ChevronUp:ChevronDown}/>
          </button>)}
        </li>
      })}
    </ol>
    <span className="pl-live" role="status">{ids.map(id=>byId.get(id)!.label).join("、")}</span>
  </section>
}
