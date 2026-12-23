import { useLayoutEffect, useRef, useState, type CSSProperties } from "react"
import "./tideprint.css"

export type TideprintProps = {
  /** Pressure of the two travelling folds, 0–100. */
  fold?: number
  /** Seconds per continuous cycle, 4–32. */
  period?: number
  palette?: "midnight" | "paper" | "oxide"
  motion?: "flow" | "still"
  /** Change to deliberately restart the loop at its first frame. */
  restartKey?: number
  className?: string
  style?: CSSProperties
}
const TAU=Math.PI*2
const COUNT=37
const STEPS=80
const clamp=(value:number|undefined,min:number,max:number,fallback:number)=>typeof value==="number"&&Number.isFinite(value)?Math.min(max,Math.max(min,value)):fallback
const coordinates=Array.from({length:STEPS+1},(_,i)=>{const a=i/STEPS*TAU;return {a,s:Math.sin(a),c:Math.cos(a)}})
// Nested contours: pressure alters the *spacing* and center of each ring, not just its scale.
function contour(index:number,phase:number,fold:number) {
  const t=(index+1)/COUNT
  const p=fold/100
  const radius=10+350*t
  const envelope=Math.sin(Math.PI*t)
  const cx=320+42*p*envelope*Math.cos(phase+1.1*t)-35*t
  const cy=199+32*p*envelope*Math.sin(phase-2*t)+9*t
  const out=coordinates.map(({a,s,c},i)=>{
    const ripple=1+p*(.23*Math.sin(2*a+phase-2.3*t)+.12*Math.cos(3*a-phase+3.4*t))
    const pinch=.24*p*radius*envelope*Math.sin(a+phase+t)
    const x=c*radius*ripple
    const y=s*radius*.63*ripple+pinch
    // A diagonal lean gives the field a print-like, rather than concentric, silhouette.
    return (i?"L":"M")+(cx+x+.35*y).toFixed(1)+" "+(cy+y-.18*x).toFixed(1)
  })
  return out.join("")+"Z"
}
export function Tideprint({fold=72,period=14,palette="midnight",motion="flow",restartKey=0,className="",style}:TideprintProps){
  const svg=useRef<SVGSVGElement>(null)
  const lines=useRef<(SVGPathElement|null)[]>([])
  const initialFold=clamp(fold,0,100,72)
  const target=useRef({fold:initialFold,period:clamp(period,4,32,14),flow:motion!=="still",restartKey})
  const controller=useRef<(()=>void)|null>(null)
  const first=useRef(initialFold)
  const [paths]=useState(()=>Array.from({length:COUNT},(_,i)=>contour(i,0,initialFold)))
  useLayoutEffect(()=>{
    target.current={fold:clamp(fold,0,100,72),period:clamp(period,4,32,14),flow:motion!=="still",restartKey}
    controller.current?.()
  },[fold,period,motion,restartKey])
  useLayoutEffect(()=>{
    const node=svg.current!
    const reduced=matchMedia("(prefers-reduced-motion: reduce)")
    let phase=0, pressure=first.current, speed=1/target.current.period, key=target.current.restartKey
    let visible=true, frame=0, last=0, alive=true
    function draw(){for(let i=0;i<COUNT;i++)lines.current[i]?.setAttribute("d",contour(i,phase,pressure))}
    function stop(){cancelAnimationFrame(frame);frame=0;last=0}
    function tick(now:number){
      frame=0
      // The preference may change before the media query event is delivered.
      if(!alive||!visible||document.hidden||reduced.matches){sync();return}
      const dt=last?Math.min((now-last)/1000,.05):0
      last=now
      const ease=1-Math.exp(-dt*11)
      pressure+=(target.current.fold-pressure)*ease
      speed+=(1/target.current.period-speed)*ease
      if(Math.abs(target.current.fold-pressure)<.02)pressure=target.current.fold
      if(target.current.flow)phase=(phase+dt*speed*TAU)%TAU
      draw()
      if(target.current.flow||pressure!==target.current.fold)frame=requestAnimationFrame(tick)
      else last=0
    }
    function sync(){
      if(!alive)return
      if(key!==target.current.restartKey || reduced.matches){
        stop()
        key=target.current.restartKey
        phase=0
        pressure=target.current.fold
        speed=1/target.current.period
        draw()
        if(reduced.matches)return
      }
      if(!visible||document.hidden){stop();return}
      if(!target.current.flow&&pressure===target.current.fold){stop();draw();return}
      if(!frame)frame=requestAnimationFrame(tick)
    }
    const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()})
    observer.observe(node)
    reduced.addEventListener("change",sync)
    document.addEventListener("visibilitychange",sync)
    controller.current=sync
    draw();sync()
    return ()=>{alive=false;stop();observer.disconnect();reduced.removeEventListener("change",sync);document.removeEventListener("visibilitychange",sync);controller.current=null}
  },[])
  return <svg ref={svg} className={("md-tideprint "+className).trim()} style={style} data-palette={palette==="paper"||palette==="oxide"?palette:"midnight"} viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    {paths.map((d,i)=><path key={i} ref={el=>{lines.current[i]=el}} d={d} className={i%6===2?"md-tideprint-accent":"md-tideprint-ink"} vectorEffect="non-scaling-stroke" />)}
  </svg>
}
