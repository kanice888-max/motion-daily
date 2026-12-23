import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react"
import "./bow-seam.css"

export type BowScene = {
  label: string
  caption?: string
  /** Sky gradient stops, top to horizon. */
  sky: [string, string]
  /** Building silhouette colour. */
  building: string
  /** Sun / moon colour. */
  orb: string
  /** Lit windows (night scenes). */
  lit?: boolean
  /** Building heights as % of stage height; a shared skyline keeps both sides aligned. */
  heights?: number[]
}

export type BowSeamProps = {
  before: BowScene
  after: BowScene
  /** Controlled seam position, 0–100 (% of width showing `before`). */
  value?: number
  defaultValue?: number
  onChange?: (value: number) => void
  /** Max pixels the seam bows while dragging fast. Default 28; 0 = rigid seam. */
  bow?: number
  /** Externally driven seam bend in px (e.g. tuning preview sweep); overrides drag bend while set. */
  previewBend?: number
  label?: string
  disabled?: boolean
  className?: string
  style?: CSSProperties
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const DEFAULT_HEIGHTS = [34, 52, 41, 63, 47, 58, 38, 55, 44, 66, 49, 36]

function Scene({ scene, side }: { scene: BowScene; side: "before" | "after" }) {
  const heights = scene.heights ?? DEFAULT_HEIGHTS
  return (
    <div className={`md-seam__scene is-${side}`} aria-hidden="true"
      style={{ background: `linear-gradient(180deg, ${scene.sky[0]} 0%, ${scene.sky[1]} 72%)` }}>
      <span className="md-seam__orb" style={{ background: scene.orb }} />
      <div className="md-seam__skyline">
        {heights.map((h, i) => (
          <span key={i} className="md-seam__tower" style={{ height: `${h}%`, background: scene.building }}>
            {scene.lit && <i className="md-seam__windows" style={{ ["--md-seam-lit" as string]: scene.orb }} />}
          </span>
        ))}
      </div>
    </div>
  )
}

export function BowSeam({
  before, after, value, defaultValue = 50, onChange,
  bow = 28, previewBend, label = "拖动查看前后对比", disabled, className, style,
}: BowSeamProps) {
  const [inner, setInner] = useState(clamp(defaultValue, 0, 100))
  const pos = clamp(value ?? inner, 0, 100)
  const [bend, setBend] = useState(0) // px, seam midpoint offset
  const stage = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; t: number; id: number } | null>(null)
  const bendRef = useRef(0)
  const raf = useRef(0)
  const reduced = useRef(false)

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    return () => cancelAnimationFrame(raf.current)
  }, [])

  const setPos = (next: number) => {
    const v = Math.round(clamp(next, 0, 100) * 10) / 10
    if (value === undefined) setInner(v)
    if (v !== pos) onChange?.(v)
  }

  // Spring the bend back to straight; runs only while bent.
  const settle = () => {
    cancelAnimationFrame(raf.current)
    const tick = () => {
      bendRef.current *= 0.82
      if (Math.abs(bendRef.current) < 0.15) { bendRef.current = 0; setBend(0); return }
      setBend(bendRef.current)
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
  }

  const posFromEvent = (clientX: number) => {
    const rect = stage.current!.getBoundingClientRect()
    return { pct: ((clientX - rect.left) / rect.width) * 100, width: rect.width }
  }

  const onPointerDown = (e: PointerEvent) => {
    if (disabled) return
    stage.current?.setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, t: performance.now(), id: e.pointerId }
    cancelAnimationFrame(raf.current)
    setPos(posFromEvent(e.clientX).pct)
  }
  const onPointerMove = (e: PointerEvent) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const now = performance.now()
    const dt = Math.max(8, now - d.t)
    const velocity = (e.clientX - d.x) / dt // px per ms
    d.x = e.clientX; d.t = now
    setPos(posFromEvent(e.clientX).pct)
    if (!reduced.current && bow > 0) {
      // Seam lags the hand: fast drags bow it, slow drags stay near-straight.
      const target = clamp(-velocity * bow * 0.55, -bow, bow)
      bendRef.current += (target - bendRef.current) * 0.55
      setBend(bendRef.current)
    }
  }
  const endDrag = (e: PointerEvent) => {
    if (drag.current?.id !== e.pointerId) return
    drag.current = null
    settle()
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (disabled) return
    const step = e.shiftKey ? 10 : 2
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); setPos(pos - step) }
    else if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); setPos(pos + step) }
    else if (e.key === "Home") { e.preventDefault(); setPos(0) }
    else if (e.key === "End") { e.preventDefault(); setPos(100) }
  }

  // Approximate the quadratic seam as a clip polygon for the `after` scene.
  const width = stage.current?.clientWidth ?? 560
  const bendPct = ((previewBend ?? bend) / width) * 100
  const points: string[] = []
  for (let i = 0; i <= 16; i++) {
    const t = i / 16
    const x = pos + 2 * (1 - t) * t * bendPct * 2 // control point at pos + 2*bendPct
    points.push(`${x.toFixed(2)}% ${(t * 100).toFixed(1)}%`)
  }
  const clip = `polygon(${points.join(", ")}, 100% 100%, 100% 0%)`
  const knobX = clamp(pos + bendPct, 0, 100)

  return (
    <div className={`md-seam${className ? ` ${className}` : ""}${disabled ? " is-disabled" : ""}`} style={style}>
      <div
        ref={stage}
        className="md-seam__stage"
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pos)}
        aria-valuetext={`${before.label} ${Math.round(pos)}%，${after.label} ${100 - Math.round(pos)}%`}
        aria-disabled={disabled || undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={onKeyDown}
      >
        <Scene scene={before} side="before" />
        <div className="md-seam__after" style={{ clipPath: clip }}>
          <Scene scene={after} side="after" />
        </div>
        <svg className="md-seam__line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d={`M ${pos} 0 Q ${pos + bendPct * 2} 50 ${pos} 100`} vectorEffect="non-scaling-stroke" />
        </svg>
        <span className="md-seam__knob" style={{ left: `${knobX}%` }} aria-hidden="true">‹ ›</span>
        <span className="md-seam__tag is-before" style={{ opacity: pos < 18 ? 0 : 1 }}>{before.label}</span>
        <span className="md-seam__tag is-after" style={{ opacity: pos > 82 ? 0 : 1 }}>{after.label}</span>
        <span className="md-seam__label-echo" aria-hidden="true">{label}</span>
      </div>
      {(before.caption || after.caption) && (
        <p className="md-seam__caption" aria-live="polite">
          {pos >= 50 ? before.caption ?? before.label : after.caption ?? after.label}
        </p>
      )}
    </div>
  )
}
