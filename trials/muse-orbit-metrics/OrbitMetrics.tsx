import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"
import "./orbit-metrics.css"

export interface OrbitMetric {
  id: string
  label: string
  value: string
  detail?: string
}

export interface OrbitMetricsProps {
  items: OrbitMetric[]
  /** Center subject; defaults to the active metric's detail. */
  children?: ReactNode
  /** Orbit speed in degrees per second. 0 = still. */
  speed?: number
  tone?: "paper" | "ink"
  activeId?: string
  defaultActiveId?: string
  onActiveChange?: (id: string) => void
  label?: string
}

export function OrbitMetrics({
  items, children, speed = 7, tone = "paper",
  activeId, defaultActiveId, onActiveChange, label = "环绕指标",
}: OrbitMetricsProps) {
  const [inner, setInner] = useState(defaultActiveId ?? items[0]?.id)
  const active = activeId ?? inner
  const [angle, setAngle] = useState(-90)
  const [held, setHeld] = useState(false)
  const [narrow, setNarrow] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const stateRef = useRef({ angle: -90, held: false, visible: true })
  stateRef.current.held = held

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const ro = new ResizeObserver(([e]) => setNarrow(e.contentRect.width < 340))
    ro.observe(root)
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduced || speed === 0) return () => ro.disconnect()
    const io = new IntersectionObserver(([e]) => { stateRef.current.visible = e.isIntersecting })
    io.observe(root)
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(64, now - last)
      last = now
      const s = stateRef.current
      if (!s.held && s.visible && !document.hidden) {
        s.angle = (s.angle + (speed * dt) / 1000) % 360
        setAngle(s.angle)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect() }
  }, [speed])

  const pick = (id: string) => { setInner(id); onActiveChange?.(id) }
  const activeItem = items.find(i => i.id === active) ?? items[0]
  const n = Math.max(items.length, 1)

  return (
    <div ref={rootRef} className={`md-orbit md-orbit--${tone}`} role="group" aria-label={label}
      onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
      <svg className="md-orbit__ring" viewBox="0 0 100 62" preserveAspectRatio="none" aria-hidden="true">
        <ellipse cx="50" cy="31" rx={narrow ? 35 : 42} ry="24" fill="none" strokeDasharray="1.6 2.4" />
      </svg>
      <div className="md-orbit__center" aria-live="polite">
        {children ?? (activeItem && (
          <>
            <span className="md-orbit__center-label">{activeItem.label}</span>
            <strong className="md-orbit__center-value">{activeItem.value}</strong>
            {activeItem.detail && <span className="md-orbit__center-detail">{activeItem.detail}</span>}
          </>
        ))}
      </div>
      {items.map((item, i) => {
        const rad = ((angle + (360 / n) * i) * Math.PI) / 180
        const x = 50 + (narrow ? 35 : 42) * Math.cos(rad)
        const y = 50 + 38 * Math.sin(rad)
        const depth = (Math.sin(rad) + 1) / 2 // 0 back, 1 front
        const isActive = item.id === active
        const style = {
          left: `${x}%`, top: `${y}%`,
          transform: `translate(-50%,-50%) scale(${isActive ? 1.08 : 0.88 + depth * 0.18})`,
          opacity: isActive ? 1 : 0.68 + depth * 0.32,
          zIndex: isActive ? 30 : Math.round(depth * 20),
        } as CSSProperties
        return (
          <button key={item.id} type="button" style={style}
            className={`md-orbit__chip${isActive ? " is-active" : ""}`}
            aria-pressed={isActive} onClick={() => pick(item.id)}>
            <span className="md-orbit__chip-label">{item.label}</span>
            <strong className="md-orbit__chip-value">{item.value}</strong>
          </button>
        )
      })}
    </div>
  )
}
