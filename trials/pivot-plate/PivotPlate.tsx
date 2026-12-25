import {useEffect,useLayoutEffect,useRef,useState,type CSSProperties,type PointerEvent} from "react"
import {useValue} from "../../components/shared/reuse"
import "./pivot-plate.css"

export interface PivotPlateProps {
  frontTitle:string
  backTitle:string
  frontDetail?:string
  backDetail?:string
  flipped?:boolean
  defaultFlipped?:boolean
  onChange?:(flipped:boolean)=>void
  disabled?:boolean
  className?:string
  style?:CSSProperties
}
type Drag={id:number,y:number,start:number,angle:number,moved:boolean}
const limit=(n:number)=>Math.max(0,Math.min(180,n))
function readAngle(node:HTMLElement|null,fallback:number){
  if(!node)return fallback
  const value=getComputedStyle(node).transform
  if(value==="none")return fallback
  // CSS rotateX has sin(theta) in m23 and cos(theta) in m22.
  const matrix=new DOMMatrixReadOnly(value)
  return limit(Math.atan2(matrix.m23,matrix.m22)*180/Math.PI)
}

function Face({back,title,detail}:{back:boolean;title:string;detail?:string}){
  return <span aria-hidden="true" className={"pivot-face "+(back?"pivot-back":"pivot-front")}>
    <span className="pivot-face-id">{back?"02 · 反面":"01 · 正面"}</span>
    <span className="pivot-content"><span className="pivot-title">{title}</span>{detail&&<span className="pivot-detail">{detail}</span>}</span>
    <span className="pivot-foot"><span className="pivot-grip">
      <span>{back?"翻回正面":"翻到反面"}</span>
      <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {back?<path d="M6 7h12M12 7v12m-5-5 5 5 5-5"/>:<path d="M6 17h12M12 17V5m-5 5 5-5 5 5"/>}
      </svg>
    </span></span>
  </span>
}

export function PivotPlate({frontTitle,backTitle,frontDetail,backDetail,flipped,defaultFlipped=false,onChange,disabled=false,className="",style}:PivotPlateProps){
  const [current,setCurrent]=useValue(flipped,defaultFlipped,onChange)
  const [angle,setAngle]=useState<number|null>(null)
  const rotor=useRef<HTMLSpanElement>(null)
  const drag=useRef<Drag|null>(null)
  const suppress=useRef(false)
  const button=useRef<HTMLButtonElement>(null)
  const snap=current?180:0
  useLayoutEffect(()=>{
    const node=button.current,plate=rotor.current
    if(!node||!plate)return
    // Reserve a small motion envelope and scale viewing distance to the actual
    // plate height, so even a tall card stays inside the host while tilting.
    const update=()=>node.style.setProperty("--pivot-view-distance",Math.max(1500,plate.offsetHeight*12)+"px")
    const ro=new ResizeObserver(update);ro.observe(plate);update()
    return ()=>ro.disconnect()
  },[])
  const cancel=(preventPointerClick=false)=>{
    const active=drag.current
    if(active&&preventPointerClick)suppress.current=true
    drag.current=null
    if(active&&button.current?.hasPointerCapture(active.id))button.current.releasePointerCapture(active.id)
    setAngle(null)
  }
  useEffect(()=>{
    if(disabled)cancel(true)
  },[disabled])
  const onDown=(e:PointerEvent<HTMLButtonElement>)=>{
    if(disabled||!e.isPrimary||e.button!==0||drag.current)return
    // A new physical gesture clears suppression from the previous cancelled drag.
    suppress.current=false
    drag.current={id:e.pointerId,y:e.clientY,start:snap,angle:snap,moved:false}
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onMove=(e:PointerEvent<HTMLButtonElement>)=>{
    const d=drag.current
    if(!d||d.id!==e.pointerId||disabled)return
    const delta=d.y-e.clientY
    if(!d.moved&&Math.abs(delta)<5)return
    if(!d.moved){d.start=readAngle(rotor.current,snap);d.moved=true}
    const h=e.currentTarget.clientHeight||200
    d.angle=limit(d.start+delta*180/Math.max(92,h*.72))
    setAngle(d.angle)
  }
  const onUp=(e:PointerEvent<HTMLButtonElement>)=>{
    const d=drag.current
    if(!d||d.id!==e.pointerId)return
    if(d.moved){
      suppress.current=true
      const next=d.angle>=90
      if(next!==current)setCurrent(next)
    }
    cancel()
  }
  const title=current?backTitle:frontTitle,detail=current?backDetail:frontDetail
  return <button type="button" ref={button} className={"pivot-plate "+className}
    aria-pressed={current} aria-label={`${current?"反面":"正面"}：${title??""}${detail?`，${detail}`:""}。点击${current?"翻回正面":"翻到反面"}`}
    disabled={disabled} style={style} data-dragging={angle!==null?"true":"false"}
    onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp}
    onPointerCancel={()=>cancel(true)} onLostPointerCapture={()=>{if(drag.current)cancel(true)}} onBlur={()=>cancel(true)}
    onKeyDown={e=>{if(e.key==="Escape"&&drag.current){e.preventDefault();cancel(true)}}}
    onClick={e=>{if(suppress.current&&e.detail!==0){suppress.current=false;return}if(!disabled)setCurrent(!current)}}>
    <span ref={rotor} className="pivot-rotor" style={{"--pivot-angle":`${angle??snap}deg`} as CSSProperties}>
      <Face back={false} title={frontTitle??""} detail={frontDetail}/>
      <Face back title={backTitle??""} detail={backDetail}/>
      <span aria-hidden="true" className="pivot-edge pivot-edge-top"/>
      <span aria-hidden="true" className="pivot-edge pivot-edge-bottom"/>
    </span>
  </button>
}
