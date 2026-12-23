import { useLayoutEffect, useRef, type CSSProperties } from "react"
import "./line-reveal.css"

export type LineRevealProps = {
  text: string
  direction?: "up" | "down" | "left" | "right"
  /** Interval between lines, in milliseconds. */
  delay?: number
  duration?: number
  className?: string
  style?: CSSProperties
}

const offsets = {up:"0, 1.05em",down:"0, -1.05em",left:"1.25em, 0",right:"-1.25em, 0"}
const clamp = (n:number, max:number) => Number.isFinite(n) ? Math.max(0, Math.min(max,n)) : 0

export function LineReveal({text, direction="up", delay=120, duration=650, className="", style}:LineRevealProps) {
  const source = useRef<HTMLSpanElement>(null)
  const layers = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const el=source.current!, overlay=layers.current!
    const media=matchMedia("(prefers-reduced-motion: reduce)")
    if (!text || text.length>2048 || !text.trim() || !duration || media.matches || !el.animate) return
    let alive=true
    const motion: Animation[]=[]
    const finish=()=>{
      if (!alive) return
      alive=false
      motion.forEach(a=>a.cancel())
      overlay.replaceChildren()
      el.style.opacity=""
      resize.disconnect()
      visibility?.disconnect()
      media.removeEventListener("change", finish)
      document.fonts?.removeEventListener("loadingdone", finish)
    }
    // Measure the browser's real wrapping, including blank lines and mixed scripts.
    // Only the original text participates in layout, selection and the accessible tree.
    const width=el.offsetWidth, height=el.offsetHeight
    const resize=new ResizeObserver(()=>{
      if(width!==el.offsetWidth || height!==el.offsetHeight) finish()
    })
    const visibility=typeof IntersectionObserver==="undefined" ? null : new IntersectionObserver(entries=>{
      if(!alive) return
      for(const a of motion) {
        if(entries[0].isIntersecting) { if(a.playState==="paused") a.play() }
        else if(a.playState==="running") a.pause()
      }
    })
    const range=document.createRange()
    range.selectNodeContents(el)
    const box=el.getBoundingClientRect()
    const rows:number[]=[]
    for(const rect of range.getClientRects()) {
      if(!rect.width || !rect.height) continue
      const center=rect.top-box.top+rect.height/2
      if(!rows.length || center-rows[rows.length-1]>rect.height*.5) rows.push(center)
    }
    // Long articles and hidden containers fall back to readable static content.
    if(!rows.length || rows.length>24 || !box.height) return
    const split=(i:number)=>((rows[i-1]+rows[i])/2/box.height)*100
    const distance=Object.hasOwn(offsets,direction) ? offsets[direction] : offsets.up
    rows.forEach((_,i)=>{
      const frame=document.createElement("span")
      const line=document.createElement("span")
      frame.style.clipPath="inset("+(i ? split(i) : 0)+"% -0.2em "+
        (i+1===rows.length ? 0 : 100-split(i+1))+"% -0.2em)"
      // Clip the moving layer too so adjacent rows never slide into this frame.
      line.style.clipPath=frame.style.clipPath
      line.textContent=text
      frame.append(line)
      overlay.append(frame)
      motion.push(line.animate([
        {transform:"translate("+distance+")",opacity:0},
        {transform:"translate(0,0)",opacity:1}
      ],{duration:clamp(duration,3000),delay:i*clamp(delay,400),fill:"both",easing:"cubic-bezier(.2,.78,.18,1)"}))
    })
    el.style.opacity="0"
    resize.observe(el)
    visibility?.observe(el)
    media.addEventListener("change",finish)
    document.fonts?.addEventListener("loadingdone",finish)
    Promise.all(motion.map(a=>a.finished)).then(finish,finish)
    return finish
  },[text, direction, delay, duration])

  return <span className={("md-line-reveal "+className).trim()} style={style}>
    <span className="md-lr-content">
      <span ref={source}>{text}</span>
      <span ref={layers} aria-hidden="true" className="md-lr-layers"/>
    </span>
  </span>
}
