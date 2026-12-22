"use client"
import { useEffect, useRef, useState } from "react"
import "./crest.css"
import {useValue} from "../../shared/reuse"

export type CrestProps = {
  label?: string
  value?:number
  disabled?:boolean
  defaultValue?: number
  onChange?: (value: number) => void
}

const clamp = (n: number) => Number.isFinite(n) ? Math.max(0, Math.min(100, Math.round(n))) : 64

/** Native range owns the value. Only its wake has inertia. */
export function Crest({label = "Intensity", value:controlled, defaultValue = 0, disabled=false,onChange}: CrestProps) {
  const [raw,setValue]=useValue(controlled,clamp(defaultValue),onChange),value=clamp(raw)
  const ruler = useRef<SVGSVGElement>(null)
  const target = useRef(value)
  const start = useRef(() => {})
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)")
    const lines = Array.from(ruler.current!.querySelectorAll("line"))
    let frame = 0, previous = 0
    let fast = target.current, slow = fast
    function draw(now: number) {
      frame = 0
      const dt = Math.min(48, now - previous || 16)
      previous = now
      const x = target.current
      fast += (x - fast) * (1 - Math.exp(-dt / 64))
      slow += (fast - slow) * (1 - Math.exp(-dt / 104))
      if (reduced.matches || Math.max(Math.abs(x-fast), Math.abs(x-slow)) < 0.025) {
        fast = slow = x
      } else frame = requestAnimationFrame(draw)
      const drift = Math.tanh((x-slow)/12)
      lines.forEach((line, i) => {
        const d = i - x
        const peak = Math.exp(-d*d/66)
        const trail = Math.exp(-Math.pow(i-slow,2)/144)
        const length = (i%10 === 0 ? 30 : i%5 === 0 ? 22 : 13)
          + 91 * peak + Math.abs(drift) * 46 * trail * (1-peak)
        line.setAttribute("y1", String(158-length))
        line.setAttribute("x1", String(i*5 + 16 - 25 * drift * (trail + peak)/2))
        line.setAttribute("stroke", d === 0 ? "var(--md-accent,#ff5726)" : d < 0 ? "var(--md-fg,#e6f2ff)" : "var(--md-muted,#718bff)")
      })
    }
    start.current = () => {
      if (!frame) {
        previous = performance.now()
        draw(previous)
      }
    }
    start.current()
    return () => cancelAnimationFrame(frame)
  }, [])
  useEffect(()=>{target.current=value;start.current()},[value])
  return <div className="md-crest" data-testid="crest">
    <div className="md-crest__readout">
      <span>{label}</span>
      <b aria-hidden="true">{value}<small>%</small></b>
    </div>
    <div className="md-crest__track">
      <svg ref={ruler} viewBox="0 0 532 198" aria-hidden="true">
        {Array.from({length:101}, (_,i) => <line key={i} x2={i*5+16} y2="158" strokeWidth={i%5===0? 2.6:1.6} strokeLinecap="round"/>)}
        <circle cx={16 + value*5} cy="17" r="7" fill="var(--md-accent,#ff5726)" />
        {[0,25,50,75,100].map(n => <text key={n} x={16+n*5} y="190" fill="var(--md-fg,#e4ebff)" textAnchor="middle" fontSize="14" fontFamily="monospace">{n.toString().padStart(2,"0")}</text>)}
      </svg>
      <input type="range" min="0" max="100" step="1" aria-label={label}
        disabled={disabled} aria-valuetext={value+"%"} value={value} onChange={e => {
          const next = e.currentTarget.valueAsNumber
          setValue(next)
          target.current = next
          start.current()

        }}/>
    </div>
  </div>
}
