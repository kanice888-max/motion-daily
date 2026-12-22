import {useId,useState,useRef,type CSSProperties,type PointerEvent,type KeyboardEvent} from "react"
import "./frame.css"

const options = [
  {ratio:"16:9", label:"Wide", width:1920, height:1080, x:96, y:72},
  {ratio:"1:1", label:"Square", width:1080, height:1080, x:72, y:96},
  {ratio:"4:5", label:"Portrait", width:1080, height:1350, x:57.6, y:96},
] as const
export type FrameRatio = typeof options[number]["ratio"]
export function isFrameRatio(value: string | null): value is FrameRatio {
  return options.some(option=>option.ratio===value)
}
type FrameShiftProps = {initialRatio?:FrameRatio; onChange?:(ratio:FrameRatio)=>void}

function Landscape(){
  const uid=useId()
  return <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id={uid+"sky"} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#112067"/><stop offset=".72" stopColor="#406ab1"/><stop offset="1" stopColor="#d6988e"/></linearGradient>
      <radialGradient id={uid+"sun"} cx=".32" cy=".27" r=".8"><stop stopColor="#fff1b5"/><stop offset=".36" stopColor="#ffb76c"/><stop offset="1" stopColor="#ff602f"/></radialGradient>
      <linearGradient id={uid+"arch"} x1="0" y1="0" x2="1" y2=".65"><stop stopColor="#f7c4a9"/><stop offset=".6" stopColor="#de846b"/><stop offset="1" stopColor="#a14c49"/></linearGradient>
      <linearGradient id={uid+"floor"} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#e6a790"/><stop offset="1" stopColor="#935965"/></linearGradient>
      <linearGradient id={uid+"hill"} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#c77975"/><stop offset="1" stopColor="#594f8d"/></linearGradient>
      <pattern id={uid+"grain"} width="7" height="7" patternUnits="userSpaceOnUse"><path d="M1 1h.5M4 5h.4" stroke="#fff" opacity=".12" strokeWidth=".65"/></pattern>
    </defs>
    <path fill={`url(#${uid}sky)`} d="M0 0h400v300H0z"/>
    <g stroke="#d9d9f3" fill="none" opacity=".18" strokeWidth=".7"><path d="M0 68Q157 30 400 76M0 80Q158 44 400 89M0 94Q160 59 400 102"/></g>
    <circle cx="208" cy="120" r="39" fill={`url(#${uid}sun)`}/>
    <path fill="#857299" d="M0 164Q74 135 146 174T295 164Q348 138 400 151V300H0Z"/>
    <path fill={`url(#${uid}hill)`} d="M0 184Q72 163 134 187T250 185Q323 158 400 183V300H0Z"/>
    <path fill={`url(#${uid}floor)`} d="M0 209Q96 192 196 213Q288 229 400 203V300H0Z"/>
    <path d="M74 300V171a118 118 0 0 1 236 0v129h-53V171a65 65 0 0 0-130 0v129Z" fill="#5e455b" transform="translate(10 2)"/>
    <path d="M65 300V171a118 118 0 0 1 236 0v129h-53V171a65 65 0 0 0-130 0v129Z" fill={`url(#${uid}arch)`}/>
    <path d="M65 300V171a118 118 0 0 1 236 0" stroke="#ffe1c7" strokeWidth="2" opacity=".8" fill="none"/>
    <path d="M118 300l130-46h89l-89 46z" fill="#603e5b" opacity=".26"/>
    <path d="M0 248q64-16 117-5M263 254q65-11 137 6M0 270q57-13 112-9M293 279q55-8 107 5" stroke="#fff0d9" opacity=".35" strokeWidth=".8" fill="none"/>
    <path fill={`url(#${uid}grain)`} d="M0 0h400v300H0z"/>
  </svg>
}

type Point={x:number;y:number}
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n))
const defaultFocus:Point={x:52,y:40}
function frameFor(option:typeof options[number],focus:Point){
  return {x:clamp(focus.x,option.x/2,100-option.x/2),y:clamp(focus.y,option.y/2,100-option.y/2),w:option.x,h:option.y}
}
export function FrameShift({initialRatio="16:9",onChange}:FrameShiftProps){
  const [ratio,setRatio]=useState<FrameRatio>(initialRatio)
  const [focus,setFocus]=useState<Point>(defaultFocus)
  const [peek,setPeek]=useState<FrameRatio|null>(null)
  const [dragging,setDragging]=useState(false)
  const pointer=useRef<number|null>(null)
  const choiceTouch=useRef<{id:number;x:number;y:number}|null>(null)
  const resetTouch=useRef<{id:number;x:number;y:number}|null>(null),resetStamp=useRef(-1000)
  const selectedRef=useRef<FrameRatio>(initialRatio)
  function choose(next:FrameRatio){
    setPeek(null)
    if(selectedRef.current===next)return
    selectedRef.current=next
    setRatio(next);onChange?.(next)
  }
  const group=useId(),hintId=useId()
  const index=options.findIndex(item=>item.ratio===ratio)
  const option=options[index]
  const frame=frameFor(option,focus)
  const candidate=peek&&peek!==ratio?options.find(item=>item.ratio===peek):undefined
  const ghost=candidate?frameFor(candidate,focus):null
  const constrained=Math.abs(frame.x-focus.x)>1||Math.abs(frame.y-focus.y)>1
  const style={"--frame-w":frame.w+"%","--frame-h":frame.h+"%","--frame-x":frame.x+"%","--frame-y":frame.y+"%","--frame-index":index,"--focus-x":focus.x+"%","--focus-y":focus.y+"%"} as CSSProperties
  function locate(e:PointerEvent<HTMLDivElement>){
    const r=e.currentTarget.getBoundingClientRect()
    setFocus({x:clamp((e.clientX-r.left)/r.width*100,2,98),y:clamp((e.clientY-r.top)/r.height*100,2,98)})
  }
  function begin(e:PointerEvent<HTMLDivElement>){
    if(e.button!==0||pointer.current!==null)return
    pointer.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId)
    setDragging(true);setPeek(null);locate(e)
  }
  function end(e:PointerEvent<HTMLDivElement>){
    if(pointer.current!==e.pointerId)return
    pointer.current=null;setDragging(false)
    if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId)
  }
  function keys(e:KeyboardEvent<HTMLDivElement>){
    const step=e.shiftKey?8:2
    if(e.key==="Home"){e.preventDefault();setFocus(defaultFocus);return}
    const dirs:Record<string,Point>={ArrowLeft:{x:-step,y:0},ArrowRight:{x:step,y:0},ArrowUp:{x:0,y:-step},ArrowDown:{x:0,y:step}}
    const d=dirs[e.key];if(!d)return
    e.preventDefault();setFocus(p=>({x:clamp(p.x+d.x,2,98),y:clamp(p.y+d.y,2,98)}))
  }
  return <section className="md-frame" data-ratio={ratio} data-dragging={dragging} data-peek={candidate?.ratio??""} style={style} aria-label="Frame Shift aspect ratio preview">
    <div className="md-frame-art" tabIndex={0} aria-label="Framing focus. Drag, click, or use arrow keys to move the focus point." aria-describedby={hintId}
      onPointerDown={begin} onPointerMove={e=>{if(pointer.current===e.pointerId)locate(e)}} onPointerUp={end} onPointerCancel={end}
      onLostPointerCapture={()=>{pointer.current=null;setDragging(false)}} onKeyDown={keys}>
      <Landscape/>
      <div className="md-frame-top"><span className="md-frame-marker"><i/> FOCUS</span><span className="md-frame-mode">{candidate?"PREVIEW "+candidate.ratio:constrained?"EDGE LIMIT":""}</span></div>
      <div className="md-frame-crop" aria-hidden="true">
        <span className="md-frame-grid"/>
        {["tl","tr","bl","br"].map(corner=><i key={corner} className={"md-frame-corner "+corner}/>)}
      </div>
      {ghost&&<div className="md-frame-ghost" aria-hidden="true" style={{left:ghost.x+"%",top:ghost.y+"%",width:ghost.w+"%",height:ghost.h+"%"}}/>}
      {constrained&&<svg className="md-frame-tether" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line x1={focus.x} y1={focus.y} x2={frame.x} y2={frame.y} stroke="#ffbb9f" strokeWidth=".34" strokeDasharray="1.1 1.1"/><circle cx={frame.x} cy={frame.y} r=".65" fill="#ffbb9f"/></svg>}
      <div className="md-frame-pin" aria-hidden="true"><i/><b/><span/></div>
    </div>
    <div className="md-frame-controls">
    <fieldset className="md-frame-options">
      <legend className="md-frame-sr">Choose aspect ratio</legend>
      <span className="md-frame-selected" aria-hidden="true"/>
      {options.map(({ratio:next,label})=><label key={next} className="md-frame-opt" onPointerEnter={e=>{if(e.pointerType!=="touch")setPeek(next)}} onPointerLeave={()=>setPeek(null)}
        onPointerDown={e=>{if(e.pointerType==="touch")choiceTouch.current={id:e.pointerId,x:e.clientX,y:e.clientY}}}
        onPointerUp={e=>{const t=choiceTouch.current;choiceTouch.current=null;if(e.pointerType==="touch"&&t?.id===e.pointerId&&Math.hypot(e.clientX-t.x,e.clientY-t.y)<=10)choose(next)}}
        onPointerCancel={()=>{choiceTouch.current=null}}>
        <input type="radio" name={group} value={next} checked={ratio===next} onFocus={()=>setPeek(next)} onBlur={()=>setPeek(null)} onChange={()=>choose(next)}/>
        <span className="md-frame-icon" data-shape={label.toLowerCase()} aria-hidden="true"/>
        <span className="md-frame-label"><b>{next}</b><small>{label}</small></span>
      </label>)}
    </fieldset>
    <div className="md-frame-focusbar"><div className="md-frame-size" role="status"><strong>{option.width} × {option.height}</strong><span>Focus {Math.round(focus.x)}% / {Math.round(focus.y)}%</span></div><button type="button" className="md-frame-reset" aria-label="Reset focus" onPointerDown={e=>{if(e.pointerType==="touch")resetTouch.current={id:e.pointerId,x:e.clientX,y:e.clientY}}} onPointerUp={e=>{const p=resetTouch.current;resetTouch.current=null;if(e.pointerType==="touch"&&p?.id===e.pointerId&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<10){resetStamp.current=performance.now();setFocus(defaultFocus)}}} onPointerCancel={()=>{resetTouch.current=null}} onClick={e=>{if(e.detail&&performance.now()-resetStamp.current<400)return;setFocus(defaultFocus)}}>↺ <span>Reset focus</span></button></div>
    </div>
    <p id={hintId} className="md-frame-tip"><span className="md-frame-tip-pointer">Drag the focus pin. Hover a format to preview.</span><span className="md-frame-tip-touch">Drag the focus pin, then tap a format.</span></p>
  </section>
}
