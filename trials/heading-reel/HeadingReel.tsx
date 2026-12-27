import {useEffect,useLayoutEffect,useRef,useState,type CSSProperties,type KeyboardEvent,type PointerEvent} from "react"
import {flushSync} from "react-dom"
import "./heading-reel.css"

export interface HeadingReelProps {
  /** Orientation in degrees. North = 0, clockwise positive. */
  value?:number
  defaultValue?:number
  label?:string
  coast?:boolean
  disabled?:boolean
  onChange?:(degrees:number)=>void
  className?:string
  style?:CSSProperties
}
const wrap=(v:number)=>((v%360)+360)%360
const degree=(v:number)=>Math.round(wrap(Number.isFinite(v)?v:0))%360
const clamp=(v:number,min:number,max:number)=>Math.min(max,Math.max(min,v))
const cardinal=["N","NE","E","SE","S","SW","W","NW"]
const nearest=(p:number,v:number)=>p+wrap(v-p+180)-180
const PX=4
type Drag={id:number,startX:number,lastX:number,lastT:number,lastMove:number,velocity:number,travel:boolean}
type Frame={pos:number,speed:number,phase:"idle"|"drag"|"coast"|"seek"}
export function HeadingReel({value,defaultValue=68,label="Heading",coast=true,disabled=false,onChange,className="",style}:HeadingReelProps){
 const initial=degree(value??defaultValue)
 const [frame,setFrame]=useState<Frame>({pos:initial,speed:0,phase:"idle"})
 const pos=useRef(initial),last=useRef(initial),previous=useRef(value),drag=useRef<Drag|null>(null)
 const latest=useRef({value,onChange,disabled,coast});latest.current={value,onChange,disabled,coast}
 const rail=useRef<HTMLDivElement>(null),raf=useRef(0),timer=useRef<ReturnType<typeof setTimeout>|null>(null),motion=useRef(false),reduced=useRef(false)
 function clearIdle(){if(timer.current!==null){clearTimeout(timer.current);timer.current=null}}
 function clearCoast(){cancelAnimationFrame(raf.current);raf.current=0;motion.current=false}
 function paint(p:number,speed:number,phase:Frame["phase"],emit=true){
   pos.current=p
   setFrame({pos:p,speed,phase})
   const n=degree(p)
   if(emit&&n!==last.current){last.current=n;latest.current.onChange?.(n)}
 }
 function releaseCapture(){
   const d=drag.current;drag.current=null;clearIdle()
   if(d&&rail.current?.hasPointerCapture(d.id))rail.current.releasePointerCapture(d.id)
 }
 function settle(emit=true){
   clearCoast();releaseCapture()
   const external=latest.current.value
   const target=external!==undefined?nearest(pos.current,degree(external)):Math.round(pos.current)
   if(external!==undefined)last.current=degree(external)
   paint(target,0,"idle",emit&&external===undefined)
 }
 function interrupt(){settle(false)}
 useLayoutEffect(()=>{
   const v=value
   if(v!==undefined){
     const n=degree(v)
     // A changed authoritative value that isn't an acknowledgement takes control.
     if(previous.current===undefined||degree(previous.current)!==n){
       if(n!==last.current||previous.current===undefined){
         clearCoast();releaseCapture();last.current=n
         paint(nearest(pos.current,n),0,"idle",false)
       }else if(!motion.current&&!drag.current&&degree(pos.current)!==n)paint(nearest(pos.current,n),0,"idle",false)
     }
   }
   previous.current=v
 },[value])
 useEffect(()=>{if(disabled)interrupt();else if(!coast&&motion.current)settle()},[disabled,coast])
 useEffect(()=>{
   const mq=matchMedia("(prefers-reduced-motion: reduce)")
   const sync=()=>{reduced.current=mq.matches;if(mq.matches&&motion.current)settle()}
   const visibility=()=>{if(document.hidden)interrupt()}
   sync();mq.addEventListener("change",sync);window.addEventListener("blur",interrupt);document.addEventListener("visibilitychange",visibility)
   return()=>{clearCoast();clearIdle();drag.current=null;mq.removeEventListener("change",sync);window.removeEventListener("blur",interrupt);document.removeEventListener("visibilitychange",visibility)}
 },[])
 function direct(p:number){
   clearCoast();releaseCapture()
   paint(Math.round(p),0,"idle")
   // Controlled hosts may reject a request; redraw accepted value after the render.
   if(latest.current.value!==undefined){
     raf.current=requestAnimationFrame(()=>{raf.current=0;if(!motion.current&&!drag.current)settle(false)})
   }
 }
 function seek(target:number){
   clearCoast();releaseCapture()
   const from=pos.current,to=Math.round(target),distance=to-from
   if(reduced.current||Math.abs(distance)<2){direct(to);return}
   const duration=150+Math.min(75,Math.abs(distance)*1.3),start=performance.now()
   motion.current=true
   paint(from,0,"seek",false)
   const tick=(now:number)=>{
     if(!motion.current)return
     const t=clamp((now-start)/duration,0,1),k=1-(1-t)**3
     const speed=distance*3*(1-t)**2/duration
     if(t===1){
       flushSync(()=>paint(to,0,"idle"));clearCoast()
       if(latest.current.value!==undefined)raf.current=requestAnimationFrame(()=>{raf.current=0;settle(false)})
     }else{
       flushSync(()=>paint(from+distance*k,speed,"seek"));raf.current=requestAnimationFrame(tick)
     }
   }
   raf.current=requestAnimationFrame(tick)
 }
 function down(e:PointerEvent<HTMLDivElement>){
   if(disabled||!e.isPrimary||e.button!==0||drag.current)return
   clearCoast();clearIdle()
   e.currentTarget.focus({preventScroll:true})
   e.currentTarget.setPointerCapture(e.pointerId)
   const t=performance.now()
   drag.current={id:e.pointerId,startX:e.clientX,lastX:e.clientX,lastT:t,lastMove:t,velocity:0,travel:false}
   paint(pos.current,0,"drag",false)
 }
 function move(e:PointerEvent<HTMLDivElement>){
   const d=drag.current;if(!d||d.id!==e.pointerId)return
   // Until the threshold is crossed, keep both coordinates of the sample at pointerdown.
   if(!d.travel && Math.abs(e.clientX-d.startX)<4)return
   d.travel=true
   const t=performance.now(),dt=Math.max(5,t-d.lastT)
   const delta=-(e.clientX-d.lastX)/PX
   if(delta!==0){
     const instant=t-d.lastMove>=100 && Math.abs(delta)<.5 ? 0 : clamp(delta/dt,-1.8,1.8)
     // Reversal is not averaged with opposite old motion.
     d.velocity=Math.sign(instant)===Math.sign(d.velocity)&&t-d.lastMove<80?d.velocity*.28+instant*.72:instant
     d.lastMove=t
     paint(pos.current+delta,d.velocity,"drag")
     clearIdle();timer.current=setTimeout(()=>{if(drag.current===d){d.velocity=0;paint(pos.current,0,"drag",false)}},100)
   }
   d.lastX=e.clientX;d.lastT=t
 }
 function up(e:PointerEvent<HTMLDivElement>){
   const d=drag.current;if(!d||d.id!==e.pointerId)return
   // Include a final coordinate if the browser didn't emit an intermediate move.
   if(e.clientX!==d.lastX)move(e)
   const t=performance.now(),age=t-d.lastMove
   const v=age>=100?0:d.velocity*Math.max(0,1-age/100)
   releaseCapture()
   if(!d.travel){
     const box=e.currentTarget.getBoundingClientRect()
     seek(pos.current+(e.clientX-box.left-box.width/2)/PX);return
   }
   if(!coast||reduced.current||Math.abs(v)<.035){settle();return}
   motion.current=true;let vel=v,lastTime=t
   const tick=(now:number)=>{
     if(!motion.current)return
     const dt=clamp(now-lastTime,0,40);lastTime=now
     const next=vel*Math.exp(-dt/155)
     const p=pos.current+(vel-next)*155
     vel=next
     if(Math.abs(vel)<.012){flushSync(()=>paint(Math.round(p),0,"idle"));clearCoast()
       if(latest.current.value!==undefined)raf.current=requestAnimationFrame(()=>{raf.current=0;settle(false)})
       return}
     flushSync(()=>paint(p,vel,"coast"));raf.current=requestAnimationFrame(tick)
   }
   paint(pos.current,v,"coast",false);raf.current=requestAnimationFrame(tick)
 }
 function cancel(e:PointerEvent<HTMLDivElement>){if(drag.current?.id===e.pointerId)interrupt()}
 function keys(e:KeyboardEvent<HTMLDivElement>){
   if(disabled)return
   if(e.key==="Escape"){if(drag.current||motion.current){e.preventDefault();interrupt()}return}
   const delta:Record<string,number>={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,PageUp:15,PageDown:-15}
   if(e.key==="Home"||e.key==="End"){e.preventDefault();direct(nearest(pos.current,e.key==="Home"?0:359))}
   else if(e.key in delta){e.preventDefault();direct(Math.round(pos.current)+delta[e.key]*(e.shiftKey?5:1))}
 }
 const n=degree(frame.pos),dir=cardinal[Math.floor((n+22.5)/45)%8]
 const base=Math.floor(frame.pos/5)*5
 const ticks=Array.from({length:47},(_,i)=>base+(i-23)*5)
 const force=Math.min(1,Math.abs(frame.speed)/.8)
 return <div className={"hr-reel "+className} style={style} data-phase={frame.phase} data-heading={n} data-speed={Math.round(frame.speed*1000)} data-disabled={disabled||undefined}>
  <div className="hr-head">
   <span className="hr-label">{label}</span>
   <div className="hr-read"><span className="hr-number">{String(n).padStart(3,"0")}<sup>°</sup></span><span className="hr-cardinal">{dir}</span></div>
   <div className="hr-steps"><button type="button" disabled={disabled} aria-label="Decrease heading by one degree" onClick={()=>direct(Math.round(pos.current)-1)}>−</button><button type="button" disabled={disabled} aria-label="Increase heading by one degree" onClick={()=>direct(Math.round(pos.current)+1)}>+</button></div>
  </div>
  <div ref={rail} className="hr-rail" role="slider" aria-label={label} aria-valuemin={0} aria-valuemax={359} aria-valuenow={n} aria-valuetext={n+"° "+dir} aria-disabled={disabled} tabIndex={disabled?-1:0}
   onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel} onLostPointerCapture={cancel} onKeyDown={keys} onBlur={()=>{if(drag.current||motion.current)interrupt()}}>
   <div className="hr-ticks" aria-hidden="true">{ticks.map(t=>{
      const v=wrap(t),major=v%30===0,card=v%90===0
      return <div key={t} className={"hr-tick"+(major?" hr-major":"")+(card?" hr-north":"")} style={{left:"calc(50% + "+((t-frame.pos)*PX)+"px)"}}><i/>{major&&<span>{card?cardinal[v/45]:String(v).padStart(3,"0")}</span>}</div>
   })}</div>
   <div className="hr-horizon" aria-hidden="true"><i style={{transform:"scaleX("+force+")",transformOrigin:frame.speed>=0?"left center":"right center",left:frame.speed>=0?"50%":"auto",right:frame.speed<0?"50%":"auto"}}/></div>
   <div className="hr-index" aria-hidden="true"><i/></div>
  </div>
 </div>
}
export default HeadingReel
