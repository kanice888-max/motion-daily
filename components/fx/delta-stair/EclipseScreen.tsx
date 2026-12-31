import {useEffect,useId,useLayoutEffect,useRef,type CSSProperties} from "react"
import "./eclipse-screen.css"

export interface EclipseScreenProps {
  /** Starting phase (0–100); exact position in still mode. */
  phase?:number
  /** Seconds per orbit. */
  period?:number
  motion?:"flow"|"still"
  className?:string
  style?:CSSProperties
}
const finite=(n:unknown,fallback:number,lo:number,hi:number)=>typeof n==="number"&&Number.isFinite(n)?Math.min(hi,Math.max(lo,n)):fallback
const position=(p:number)=>({x:357+38*Math.cos(p*Math.PI*2),y:200+15*Math.sin(p*Math.PI*2),a:27+21*Math.sin(p*Math.PI*2+.5)})
const FIXED={cx:232,cy:200,rx:216,ry:127,transform:"rotate(-35 232 200)"}
const R={rx:206,ry:121}
// Two counter-swept engraving fields, with line density following an
// organic phase across the sheet. Their negative is reused in the overlap.
const STRIPES=Array.from({length:121},(_,i)=>{
  const base=-235+i*7.5
  const points=Array.from({length:41},(_,j)=>{
    const x=j*16
    const y=base+.22*(x-320)+100*Math.sin((x-320)/120+base*.005)
    return (j?"L":"M")+x+" "+y.toFixed(2)
  })
  return {d:points.join(" "),width:1.8+2.5*(.5+.5*Math.cos(i*.16))}
})
export function EclipseScreen({phase=12,period=12,motion="flow",className,style}:EclipseScreenProps){
  const id="es-"+useId().replace(/[^a-zA-Z0-9_-]/g,"")
  const offset=finite(phase,12,0,100)/100,duration=finite(period,12,4,24)
  const root=useRef<HTMLDivElement>(null)
  const moving=useRef<SVGEllipseElement[]>([])
  const last=useRef({phase:offset,target:offset,clock:0})
  const p=position(offset)
  function draw(value:number){
    const {x,y,a}=position(value)
    for(const el of moving.current){el.setAttribute("cx",String(x));el.setAttribute("cy",String(y));el.setAttribute("transform","rotate("+a+" "+x+" "+y+")")}
  }
  const ref=(i:number)=>(el:SVGEllipseElement|null)=>{if(el)moving.current[i]=el}
  useLayoutEffect(()=>{
    if(motion==="still"){last.current.phase=offset;last.current.target=offset;last.current.clock=0}
    draw(last.current.phase)
  },[offset,motion])
  useEffect(()=>{
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)")
    let active=true, visible=true, raf=0,t0=0
    const state=last.current
    const doFrame=(now:number)=>{
      if(!active)return
      if(t0){const dt=Math.min(now-t0,80)/1000;state.clock=(state.clock+dt/duration)%1
        // Phase adjustments steer along the shortest circular path instead of restarting the orbit.
        const delta=((offset-state.target+.5)%1+1)%1-.5
        state.target=((state.target+delta*(1-Math.exp(-dt*7)))%1+1)%1
        state.phase=state.clock+state.target
      }
      t0=now;draw(state.phase);raf=requestAnimationFrame(doFrame)
    }
    const refresh=()=>{
      cancelAnimationFrame(raf);raf=0;t0=0
      if(motion==="still"||reduced.matches){state.phase=offset;state.target=offset;state.clock=0;draw(offset);return}
      if(visible&&document.visibilityState!=="hidden")raf=requestAnimationFrame(doFrame)
    }
    const observer=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??false;refresh()})
    if(root.current)observer.observe(root.current)
    reduced.addEventListener("change",refresh);document.addEventListener("visibilitychange",refresh)
    refresh()
    return()=>{active=false;observer.disconnect();cancelAnimationFrame(raf);document.removeEventListener("visibilitychange",refresh);reduced.removeEventListener("change",refresh)}
  },[offset,duration,motion])
  return <div className={["es-root",className].filter(Boolean).join(" ")} ref={root} style={style} aria-hidden="true">
    <svg viewBox="0 0 640 400" focusable="false" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <g id={id+"-engraving"} fill="none">
          {STRIPES.map((line,i)=><path key={i} d={line.d} strokeWidth={line.width}/>)}
        </g>
        <pattern id={id+"-fixed"} patternUnits="userSpaceOnUse" width="640" height="400">
          <use href={"#"+id+"-engraving"} className="es-ink-line"/>
        </pattern>
        <pattern id={id+"-moving"} patternUnits="userSpaceOnUse" width="640" height="400">
          <g transform="translate(640 0) scale(-1 1)"><use href={"#"+id+"-engraving"} className="es-accent-line"/></g>
        </pattern>
        <pattern id={id+"-reverse"} patternUnits="userSpaceOnUse" width="640" height="400">
          <use href={"#"+id+"-engraving"} className="es-paper-line"/>
        </pattern>
        <clipPath id={id+"-clip"}><ellipse {...FIXED}/></clipPath>
        <mask id={id+"-cut"} maskUnits="userSpaceOnUse" x="0" y="0" width="640" height="400">
          <rect width="640" height="400" fill="white"/><ellipse ref={ref(0)} cx={p.x} cy={p.y} {...R} transform={"rotate("+p.a+" "+p.x+" "+p.y+")"} fill="black"/>
        </mask>
      </defs>
      <g mask={"url(#"+id+"-cut)"}><ellipse {...FIXED} fill={"url(#"+id+"-fixed)"}/></g>
      <ellipse ref={ref(1)} cx={p.x} cy={p.y} {...R} transform={"rotate("+p.a+" "+p.x+" "+p.y+")"} fill={"url(#"+id+"-moving)"}/>
      <g clipPath={"url(#"+id+"-clip)"}>
        <ellipse ref={ref(2)} cx={p.x} cy={p.y} {...R} transform={"rotate("+p.a+" "+p.x+" "+p.y+")"} className="es-accent"/>
        <ellipse ref={ref(3)} cx={p.x} cy={p.y} {...R} transform={"rotate("+p.a+" "+p.x+" "+p.y+")"} fill={"url(#"+id+"-reverse)"}/>
      </g>
    </svg>
  </div>
}
