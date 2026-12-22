import {useId,useState,useRef,type CSSProperties,type PointerEvent,type KeyboardEvent} from "react"
import "./frame.css"
import {useValue} from "../../components/shared/reuse"

const options = [
  {ratio:"16:9", label:"Wide", width:1920, height:1080, x:96, y:72},
  {ratio:"1:1", label:"Square", width:1080, height:1080, x:72, y:96},
  {ratio:"4:5", label:"Portrait", width:1080, height:1350, x:57.6, y:96},
] as const
export type FrameRatio = typeof options[number]["ratio"]
export function isFrameRatio(value: string | null): value is FrameRatio {
  return options.some(option=>option.ratio===value)
}
export type FrameShiftProps = {src:string;alt?:string;sourceAspectRatio?:number;ratio?:FrameRatio;initialRatio?:FrameRatio;focus?:Point;initialFocus?:Point;disabled?:boolean;onChange?:(ratio:FrameRatio)=>void;onFocusChange?:(focus:Point)=>void}

export type Point={x:number;y:number}
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n))
const defaultFocus:Point={x:52,y:40}
function frameFor(option:typeof options[number],focus:Point,aspect:number){
  const target=option.width/option.height,w=96*Math.min(1,target/aspect),h=96*Math.min(1,aspect/target)
  return {x:clamp(focus.x,w/2,100-w/2),y:clamp(focus.y,h/2,100-h/2),w,h}
}
export function FrameShift({src,alt="Image preview",sourceAspectRatio=4/3,ratio:controlled,initialRatio="16:9",focus:controlledFocus,initialFocus=defaultFocus,disabled=false,onChange,onFocusChange}:FrameShiftProps){
  const [ratio,setRatio]=useValue(controlled,initialRatio,onChange)
  const [focus,setFocus]=useValue(controlledFocus,initialFocus,onFocusChange)
  const [peek,setPeek]=useState<FrameRatio|null>(null)
  const [dragging,setDragging]=useState(false)
  const pointer=useRef<number|null>(null)
  const choiceTouch=useRef<{id:number;x:number;y:number}|null>(null)
  const resetTouch=useRef<{id:number;x:number;y:number}|null>(null),resetStamp=useRef(-1000)
  function choose(next:FrameRatio){
    if(disabled)return;setPeek(null)
    if(ratio===next)return
    setRatio(next)
  }
  const group=useId(),hintId=useId()
  const index=options.findIndex(item=>item.ratio===ratio)
  const option=options[index]
  const aspect=Number.isFinite(sourceAspectRatio)&&sourceAspectRatio>0?sourceAspectRatio:4/3
  const frame=frameFor(option,focus,aspect)
  const candidate=peek&&peek!==ratio?options.find(item=>item.ratio===peek):undefined
  const ghost=candidate?frameFor(candidate,focus,aspect):null
  const constrained=Math.abs(frame.x-focus.x)>1||Math.abs(frame.y-focus.y)>1
  const style={"--frame-w":frame.w+"%","--frame-h":frame.h+"%","--frame-x":frame.x+"%","--frame-y":frame.y+"%","--frame-index":index,"--focus-x":focus.x+"%","--focus-y":focus.y+"%"} as CSSProperties
  function locate(e:PointerEvent<HTMLDivElement>){
    const r=e.currentTarget.getBoundingClientRect()
    setFocus({x:clamp((e.clientX-r.left)/r.width*100,2,98),y:clamp((e.clientY-r.top)/r.height*100,2,98)})
  }
  function begin(e:PointerEvent<HTMLDivElement>){
    if(disabled||e.button!==0||pointer.current!==null)return
    pointer.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId)
    setDragging(true);setPeek(null);locate(e)
  }
  function end(e:PointerEvent<HTMLDivElement>){
    if(pointer.current!==e.pointerId)return
    pointer.current=null;setDragging(false)
    if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId)
  }
  function keys(e:KeyboardEvent<HTMLDivElement>){
    if(disabled)return;const step=e.shiftKey?8:2
    if(e.key==="Home"){e.preventDefault();setFocus(initialFocus);return}
    const dirs:Record<string,Point>={ArrowLeft:{x:-step,y:0},ArrowRight:{x:step,y:0},ArrowUp:{x:0,y:-step},ArrowDown:{x:0,y:step}}
    const d=dirs[e.key];if(!d)return
    e.preventDefault();setFocus(p=>({x:clamp(p.x+d.x,2,98),y:clamp(p.y+d.y,2,98)}))
  }
  return <section className="md-frame" data-ratio={ratio} data-dragging={dragging} data-peek={candidate?.ratio??""} style={style} aria-label="Frame Shift aspect ratio preview">
    <div className="md-frame-art" style={{aspectRatio:aspect}} tabIndex={disabled?-1:0} aria-disabled={disabled} aria-label="Framing focus. Drag, click, or use arrow keys to move the focus point." aria-describedby={hintId}
      onPointerDown={begin} onPointerMove={e=>{if(pointer.current===e.pointerId)locate(e)}} onPointerUp={end} onPointerCancel={end}
      onLostPointerCapture={()=>{pointer.current=null;setDragging(false)}} onKeyDown={keys}>
      {src?<img src={src} alt={alt} draggable={false}/>:<span className="md-frame-empty">No image supplied</span>}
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
        <input type="radio" disabled={disabled} name={group} value={next} checked={ratio===next} onFocus={()=>setPeek(next)} onBlur={()=>setPeek(null)} onChange={()=>choose(next)}/>
        <span className="md-frame-icon" data-shape={label.toLowerCase()} aria-hidden="true"/>
        <span className="md-frame-label"><b>{next}</b><small>{label}</small></span>
      </label>)}
    </fieldset>
    <div className="md-frame-focusbar"><div className="md-frame-size" role="status"><strong>{option.width} × {option.height}</strong><span>Focus {Math.round(focus.x)}% / {Math.round(focus.y)}%</span></div><button type="button" className="md-frame-reset" disabled={disabled} aria-label="Reset focus" onPointerDown={e=>{if(e.pointerType==="touch")resetTouch.current={id:e.pointerId,x:e.clientX,y:e.clientY}}} onPointerUp={e=>{if(disabled)return;const p=resetTouch.current;resetTouch.current=null;if(e.pointerType==="touch"&&p?.id===e.pointerId&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<10){resetStamp.current=performance.now();setFocus(initialFocus)}}} onPointerCancel={()=>{resetTouch.current=null}} onClick={e=>{if(e.detail&&performance.now()-resetStamp.current<400)return;setFocus(initialFocus)}}>↺ <span>Reset focus</span></button></div>
    </div>
    <p id={hintId} className="md-frame-tip"><span className="md-frame-tip-pointer">Drag the focus pin. Hover a format to preview.</span><span className="md-frame-tip-touch">Drag the focus pin, then tap a format.</span></p>
  </section>
}
