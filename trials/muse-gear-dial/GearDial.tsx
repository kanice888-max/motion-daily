import {useCallback, useEffect, useRef, useState} from "react"
import "./gear-dial.css"

export type GearName = "fine" | "standard" | "coarse"

export interface GearDialChange {
  value: number
  gear: GearName
}

export interface GearDialProps {
  label?: string
  unit?: string
  min?: number
  max?: number
  defaultValue?: number
  onChange?: (change: GearDialChange) => void
}

const GEARS: Record<GearName, {ratio: number; text: string}> = {
  fine: {ratio: 0.25, text: "微调 ×0.25"},
  standard: {ratio: 1, text: "标准 ×1"},
  coarse: {ratio: 4, text: "快速 ×4"},
}

// One full turn at standard gear sweeps half the range.
const UNITS_PER_DEGREE = 0.5 / 360

export function GearDial({
  label = "亮度",
  unit = "%",
  min = 0,
  max = 100,
  defaultValue = 42,
  onChange,
}: GearDialProps) {
  const range = max - min
  const clamp = useCallback((v: number) => Math.min(max, Math.max(min, v)), [min, max])
  const [value, setValue] = useState(() => clamp(defaultValue))
  const [gear, setGear] = useState<GearName>("standard")
  const [dragging, setDragging] = useState(false)
  const [spinning, setSpinning] = useState(false)
  const [detent, setDetent] = useState(0)
  const dialRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{id: number; angle: number; gear: GearName; lastT: number; vel: number} | null>(null)
  const valueRef = useRef(value)
  valueRef.current = value
  const rafRef = useRef(0)
  const reduced = useRef(false)

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  const apply = useCallback(
    (next: number, g: GearName) => {
      const clamped = clamp(next)
      const prevRounded = Math.round(valueRef.current)
      valueRef.current = clamped
      setValue(clamped)
      if (Math.round(clamped) !== prevRounded) setDetent(d => d + 1)
      onChange?.({value: Math.round(clamped), gear: g})
      return clamped
    },
    [clamp, onChange],
  )

  const gearAt = (e: React.PointerEvent): {gear: GearName; angle: number} | null => {
    const el = dialRef.current
    if (!el) return null
    const rect = el.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const dx = e.clientX - cx
    const dy = e.clientY - cy
    const radius = Math.hypot(dx, dy) / (rect.width / 2)
    const g: GearName = radius > 0.78 ? "fine" : radius > 0.5 ? "standard" : "coarse"
    return {gear: g, angle: (Math.atan2(dy, dx) * 180) / Math.PI}
  }

  const stopSpin = () => {
    cancelAnimationFrame(rafRef.current)
    setSpinning(false)
  }

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const hit = gearAt(e)
    if (!hit) return
    stopSpin()
    try {
      dialRef.current?.setPointerCapture(e.pointerId)
    } catch {
      // Synthetic or already-released pointers have nothing to capture.
    }
    dialRef.current?.focus()
    dragRef.current = {id: e.pointerId, angle: hit.angle, gear: hit.gear, lastT: performance.now(), vel: 0}
    setGear(hit.gear)
    setDragging(true)
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag || drag.id !== e.pointerId) return
    const hit = gearAt(e)
    if (!hit) return
    let delta = hit.angle - drag.angle
    if (delta > 180) delta -= 360
    if (delta < -180) delta += 360
    drag.angle = hit.angle
    // The gear follows the ring the pointer is currently over, so one
    // gesture can sweep coarsely, then slide outward to fine-tune.
    drag.gear = hit.gear
    setGear(hit.gear)
    const dv = delta * UNITS_PER_DEGREE * range * GEARS[hit.gear].ratio
    const now = performance.now()
    const dt = Math.max(8, now - drag.lastT)
    drag.vel = Math.max(-range * 0.001, Math.min(range * 0.001, drag.vel * 0.6 + (dv / dt) * 0.4))
    drag.lastT = now
    apply(valueRef.current + dv, hit.gear)
  }

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag || drag.id !== e.pointerId) return
    dragRef.current = null
    setDragging(false)
    const vel = drag.vel
    if (reduced.current || Math.abs(vel) < 0.02) return
    setSpinning(true)
    let v = vel
    let last = performance.now()
    const step = (now: number) => {
      const dt = Math.min(32, now - last)
      last = now
      v *= Math.pow(0.0035, dt / 1000)
      const next = apply(valueRef.current + v * dt, drag.gear)
      if (Math.abs(v) < 0.004 || next === min || next === max) {
        setSpinning(false)
        return
      }
      rafRef.current = requestAnimationFrame(step)
    }
    rafRef.current = requestAnimationFrame(step)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? range / 10 : range / 100
    const keys: Record<string, number> = {
      ArrowRight: step,
      ArrowUp: step,
      ArrowLeft: -step,
      ArrowDown: -step,
      PageUp: range / 10,
      PageDown: -range / 10,
    }
    if (e.key === "Home") {
      e.preventDefault()
      stopSpin()
      apply(min, gear)
    } else if (e.key === "End") {
      e.preventDefault()
      stopSpin()
      apply(max, gear)
    } else if (e.key in keys) {
      e.preventDefault()
      stopSpin()
      apply(valueRef.current + keys[e.key], gear)
    }
  }

  const frac = range === 0 ? 0 : (value - min) / range
  const pointerAngle = -135 + frac * 270
  const arc = 2 * Math.PI * 46
  const ticks = Array.from({length: 41}, (_, i) => i)

  return (
    <div className="md-gear">
      <div className="md-gear__head">
        <span>{label}</span>
        <span className={`md-gear__gear md-gear__gear--${gear}${dragging || spinning ? " is-live" : ""}`}>
          {GEARS[gear].text}
        </span>
      </div>
      <div
        ref={dialRef}
        className={`md-gear__dial md-gear__dial--${gear}${dragging ? " is-dragging" : ""}${dragging || spinning ? " is-live" : ""}`}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={Math.round(value)}
        aria-valuetext={`${Math.round(value)}${unit}，${GEARS[gear].text}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={onKeyDown}
      >
        <svg className="md-gear__rings" viewBox="0 0 100 100" aria-hidden="true">
          <circle className="md-gear__zone md-gear__zone--fine" cx="50" cy="50" r="44.5" />
          <circle className="md-gear__zone md-gear__zone--standard" cx="50" cy="50" r="32" />
          <circle className="md-gear__zone md-gear__zone--coarse" cx="50" cy="50" r="19" />
          <circle
            className="md-gear__arc"
            cx="50"
            cy="50"
            r="46"
            strokeDasharray={`${arc * 0.75 * frac} ${arc}`}
            transform="rotate(135 50 50)"
          />
          {ticks.map(i => {
            const a = ((-135 + i * 6.75) * Math.PI) / 180
            const major = i % 10 === 0
            const r1 = major ? 40.5 : 42.5
            return (
              <line
                key={i}
                className={`md-gear__tick${i / 40 <= frac ? " is-on" : ""}${major ? " is-major" : ""}`}
                x1={50 + r1 * Math.cos(a)}
                y1={50 + r1 * Math.sin(a)}
                x2={50 + 45 * Math.cos(a)}
                y2={50 + 45 * Math.sin(a)}
              />
            )
          })}
          <g transform={`rotate(${pointerAngle} 50 50)`}>
            <line className="md-gear__pointer" x1="50" y1="29" x2="50" y2="13" />
            <circle className="md-gear__tip" cx="50" cy="11.5" r="2.6" />
          </g>
        </svg>
        <div className="md-gear__readout" aria-hidden="true">
          <strong key={detent} className="md-gear__value">
            {Math.round(value)}
          </strong>
          <small>{unit}</small>
        </div>
      </div>
      <div className="md-gear__legend" aria-hidden="true">
        <span className={gear === "fine" ? "is-on" : ""}>外圈 · 微调 ×0.25</span>
        <span className={gear === "standard" ? "is-on" : ""}>中圈 · 标准 ×1</span>
        <span className={gear === "coarse" ? "is-on" : ""}>中心 · 快速 ×4</span>
      </div>
      <p className="md-gear__hint">在外圈转是微调，越靠近中心档位越快；一次手势里滑到不同圈即可换挡，甩动带惯性。</p>
    </div>
  )
}
