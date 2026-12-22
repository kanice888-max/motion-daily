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
      <linearGradient id={uid+"sky"} x2="0" y2="1"><stop stopColor="#819cad"/><stop offset=".52" stopColor="#d5b6a8"/><stop offset="1" stopColor="#edca97"/></linearGradient>
      <radialGradient id={uid+"sun"}><stop stopColor="#fff3c3"/><stop offset="1" stopColor="#f7d698"/></radialGradient>
      <linearGradient id={uid+"far"} x2="0" y2="1"><stop stopColor="#a5909d"/><stop offset="1" stopColor="#766c82"/></linearGradient>
      <linearGradient id={uid+"near"} x2="0" y2="1"><stop stopColor="#607c82"/><stop offset="1" stopColor="#344c5b"/></linearGradient>
      <linearGradient id={uid+"water"} x2="0" y2="1"><stop stopColor="#557e81"/><stop offset="1" stopColor="#172e43"/></linearGradient>
      <pattern id={uid+"grain"} width="7" height="7" patternUnits="userSpaceOnUse"><path d="M1 1h.6M4 5h.5" stroke="#fff" opacity=".12" strokeWidth=".8"/></pattern>
    </defs>
    <path fill={`url(#${uid}sky)`} d="M0 0h400v300H0z"/>
    <circle cx="226" cy="105" r="35" fill={`url(#${uid}sun)`}/>
    <path fill={`url(#${uid}far)`} d="M0 161 67 105 111 126 164 77 240 155 297 116 400 169V300H0Z"/>
    <path fill="#f0c9b0" d="m164 77 30 31-12-3-16 10-13-12-18 2zM67 105l17 18-12-4-9 4-10-7z"/>
    <path fill={`url(#${uid}near)`} d="M0 154 41 137 109 184 159 150 202 183 281 121 356 170 400 153V300H0Z"/>
    <g stroke="#f7d8c9" strokeWidth=".55" opacity=".18" fill="none"><path d="M75 127 111 141 165 92 223 160"/><path d="M75 132 111 146 167 101 218 163"/><path d="M82 141 111 153 169 112 212 165"/></g>
    <path fill="#3e5b65" d="M0 199 75 170 125 205 192 164 242 203 327 163 400 191V300H0Z"/>
    <path fill={`url(#${uid}water)`} d="M0 208 Q90 202 200 210T400 207V300H0Z"/>
    <g stroke="#f4d7ad" strokeLinecap="round" opacity=".55"><path d="M193 219h66m-85 8h102m-77 9h45m-61 11h89m-73 14h47m-62 13h78"/><path d="M20 222h47m260 7h43m-350 26h76m224 20h49" opacity=".48"/></g>
    <path fill="#253743" d="M0 267 39 252 71 264 96 300H0ZM400 255 354 247 317 275 307 300H400Z"/>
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
    <div className="md-frame-top"><span className="md-frame-marker"><i/> FOCUS LOCK</span><span className="md-frame-mode">{candidate?"PREVIEW / "+candidate.ratio:constrained?"EDGE LIMIT":"FRAME LOCKED"}</span></div>
    <div className="md-frame-art" tabIndex={0} aria-label="Framing focus. Drag, click, or use arrow keys to move the focus point." aria-describedby={hintId}
      onPointerDown={begin} onPointerMove={e=>{if(pointer.current===e.pointerId)locate(e)}} onPointerUp={end} onPointerCancel={end}
      onLostPointerCapture={()=>{pointer.current=null;setDragging(false)}} onKeyDown={keys}>
      <Landscape/>
      <div className="md-frame-crop" aria-hidden="true">
        <span className="md-frame-grid"/>
        {["tl","tr","bl","br"].map(corner=><i key={corner} className={"md-frame-corner "+corner}/>)}
      </div>
      {ghost&&<div className="md-frame-ghost" aria-hidden="true" style={{left:ghost.x+"%",top:ghost.y+"%",width:ghost.w+"%",height:ghost.h+"%"}}/>}
      {constrained&&<svg className="md-frame-tether" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line x1={focus.x} y1={focus.y} x2={frame.x} y2={frame.y} stroke="#effaaf" strokeWidth=".34" strokeDasharray="1.1 1.1"/><circle cx={frame.x} cy={frame.y} r=".65" fill="#effaaf"/></svg>}
      <div className="md-frame-pin" aria-hidden="true"><i/><b/><span/></div>
    </div>
    <div className="md-frame-focusbar"><span><i/> FOCUS <b>{Math.round(focus.x)}% / {Math.round(focus.y)}%</b></span><button type="button" className="md-frame-reset" onClick={()=>setFocus(defaultFocus)}>Reset focus</button></div>
    <div className="md-frame-heading"><div><p>Output format</p><h2>Aspect ratio</h2></div><div className="md-frame-size" role="status" aria-live="polite"><strong>{option.width} × {option.height}</strong><span>{option.label} / pixels</span></div></div>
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
    <p id={hintId} className="md-frame-tip"><span className="md-frame-tip-pointer">Drag the focus pin. Hover a format to preview.</span><span className="md-frame-tip-touch">Drag the focus pin, then tap a format.</span></p>
  </section>
}
