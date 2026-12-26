import { useEffect, useRef, useState, type CSSProperties, type MouseEventHandler, type PointerEvent, type ReactNode } from "react"
import "./magnet-button.css"

export interface MagnetButtonProps {
  children: ReactNode
  /** Max lean toward the pointer, in px. 0 = still. Capped at 12 so aiming stays easy. */
  strength?: number
  tone?: "paper" | "ink"
  disabled?: boolean
  onClick?: MouseEventHandler<HTMLButtonElement>
  label?: string
}

export function MagnetButton({
  children, strength = 6, tone = "paper", disabled = false, onClick, label,
}: MagnetButtonProps) {
  const [lean, setLean] = useState({ x: 0, y: 0 })
  const [near, setNear] = useState(false)
  const reduced = useRef(false)
  const firstStrength = useRef(true)
  const cap = Math.max(0, Math.min(12, strength))

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  }, [])

  // When strength changes (playground), lean once so the new value is visible at rest.
  useEffect(() => {
    if (firstStrength.current) { firstStrength.current = false; return }
    if (reduced.current || cap === 0) { setLean({ x: 0, y: 0 }); return }
    setNear(true)
    setLean({ x: cap, y: cap * 0.35 })
    const t = setTimeout(() => { setNear(false); setLean({ x: 0, y: 0 }) }, 420)
    return () => clearTimeout(t)
  }, [cap])

  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (disabled || reduced.current || cap === 0) return
    const r = e.currentTarget.getBoundingClientRect()
    const dx = ((e.clientX - r.left) / r.width) * 2 - 1
    const dy = ((e.clientY - r.top) / r.height) * 2 - 1
    const len = Math.hypot(dx, dy) || 1
    const mag = Math.min(1, len)
    setNear(true)
    setLean({ x: (dx / len) * mag * cap, y: (dy / len) * mag * cap * 0.7 })
  }
  const reset = () => { setNear(false); setLean({ x: 0, y: 0 }) }

  const surface = {
    transform: `translate(${lean.x}px, ${lean.y}px)`,
  } as CSSProperties
  const text = {
    transform: `translate(${lean.x * 0.45}px, ${lean.y * 0.45}px)`,
  } as CSSProperties

  return (
    <button
      type="button"
      className={`md-magnet md-magnet--${tone}${near ? " is-near" : ""}`}
      disabled={disabled}
      aria-label={label}
      onClick={onClick}
      onPointerMove={onMove}
      onPointerLeave={reset}
      onBlur={reset}
    >
      <span className="md-magnet__surface" style={surface}>
        <span className="md-magnet__text" style={text}>{children}</span>
      </span>
    </button>
  )
}
