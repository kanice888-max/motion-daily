import {useCallback, useEffect, useRef, useState, type CSSProperties} from "react"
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
  /** Controlled value. When set, the host owns the state via `onChange`. */
  value?: number
  /** Initial value when uncontrolled. Defaults to the middle of the range. */
  defaultValue?: number
  disabled?: boolean
  /** Host theming entry: override the `--md-gear-*` variables here. */
  style?: CSSProperties
  className?: string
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
  label = "调节",
  unit = "%",
  min = 0,
  max = 100,
  value: controlledValue,
  defaultValue,
  disabled = false,
  style,
  className,
  onChange,
}: GearDialProps) {
  const range = max - min
  const clamp = useCallback((v: number) => Math.min(max, Math.max(min, v)), [min, max])
  const [innerValue, setInnerValue] = useState(() => clamp(defaultValue ?? min + range / 2))
  const value = controlledValue === undefined ? innerValue : clamp(controlledValue)
  const [gear, setGear] = useState<GearName>("standard")
  // Ring under the pointer before any press: pre-lights that zone and
  // previews its gear in the chip, so the three rings are discoverable
  // at rest instead of only mid-drag.
  const [hoverGear, setHoverGear] = useState<GearName | null>(null)
  const [dragging, setDragging] = useState(false)
  const [spinning, setSpinning] = useState(false)
  const [detent, setDetent] = useState(0)
  const dialRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{id: number; angle: number; gear: GearName; lastT: number; vel: number} | null>(null)
  const valueRef = useRef(value)
  valueRef.current = value
  const rafRef = useRef(0)
  const reduced = useRef(false)

  const stopSpin = useCallback(() => {
    cancelAnimationFrame(rafRef.current)
    setSpinning(false)
  }, [])

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  useEffect(() => {
    if (disabled) stopSpin()
  }, [disabled, stopSpin])

  const apply = useCallback(
    (next: number, g: GearName) => {
      const clamped = clamp(next)
      const prevRounded = Math.round(valueRef.current)
      valueRef.current = clamped
      if (controlledValue === undefined) setInnerValue(clamped)
      if (Math.round(clamped) !== prevRounded) setDetent(d => d + 1)
      onChange?.({value: Math.round(clamped), gear: g})
      return clamped
    },
    [clamp, controlledValue, onChange],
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

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return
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
    if (!drag) {
      if (!disabled && e.pointerType === "mouse") setHoverGear(gearAt(e)?.gear ?? null)
      return
    }
    if (drag.id !== e.pointerId) return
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
    // Time-weighted smoothing: sparse events weigh less, so the release
    // velocity reflects the last ~60ms of motion, not one jumpy sample.
    const alpha = 1 - Math.exp(-dt / 60)
    const cap = range * 0.00055
    drag.vel = Math.max(-cap, Math.min(cap, drag.vel * (1 - alpha) + (dv / dt) * alpha))
    drag.lastT = now
    apply(valueRef.current + dv, hit.gear)
  }

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag || drag.id !== e.pointerId) return
    dragRef.current = null
    setDragging(false)
    // A pointer held still before release must not fling: the velocity
    // estimate goes stale, so drop it after a short pause.
    const stale = performance.now() - drag.lastT > 90
    const vel = stale ? 0 : drag.vel
    if (disabled || reduced.current || Math.abs(vel) < range * 0.0002) return
    setSpinning(true)
    let v = vel
    let last = performance.now()
    const stopVelocity = range * 0.00004
    const step = (now: number) => {
      const dt = Math.min(32, now - last)
      last = now
      // Stronger decay than the first version: the glide settles in about
      // 150ms of visible travel instead of coasting past the target.
      v *= Math.pow(0.0012, dt / 1000)
      const raw = valueRef.current + v * dt
      const next = apply(raw, drag.gear)
      // Hitting either end stops dead on the bound: no bounce, no drift.
      if (Math.abs(v) < stopVelocity || next !== raw) {
        setSpinning(false)
        return
      }
      rafRef.current = requestAnimationFrame(step)
    }
    rafRef.current = requestAnimationFrame(step)
  }

  // A cancelled pointer (system gesture, capture loss) ends the drag
  // without inertia — the user did not choose to fling.
  const cancelDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag || drag.id !== e.pointerId) return
    dragRef.current = null
    setDragging(false)
    stopSpin()
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return
    const step = e.shiftKey ? range / 10 : range / 100
    const keys: Record<string, number> = {
      ArrowRight: step,
      ArrowUp: step,
      ArrowLeft: -step,
      ArrowDown: -step,
      PageUp: range / 10,
      PageDown: -range / 10,
    }
    const keyGear: GearName = e.shiftKey || e.key.startsWith("Page") ? "coarse" : "standard"
    if (e.key === "Home") {
      e.preventDefault()
      stopSpin()
      apply(min, keyGear)
    } else if (e.key === "End") {
      e.preventDefault()
      stopSpin()
      apply(max, keyGear)
    } else if (e.key in keys) {
      e.preventDefault()
      stopSpin()
      apply(valueRef.current + keys[e.key], keyGear)
    }
  }

  const frac = range === 0 ? 0 : (value - min) / range
  // Chip shows a gear only while it is actually engaged (drag / inertia /
  // hover preview); at rest it returns to a neutral hint instead of
  // hanging on to the last-used gear.
  const liveGear = dragging || spinning ? gear : null
  const shownGear = liveGear ?? hoverGear
  const isBrightness = label.includes("亮度")
  const pointerAngle = -135 + frac * 270
  const arc = 2 * Math.PI * 46
  const ticks = Array.from({length: 41}, (_, i) => i)

  return (
    <div
      className={`md-gear${disabled ? " is-disabled" : ""}${isBrightness ? " is-brightness" : ""}${className ? ` ${className}` : ""}`}
      style={{...style, "--md-gear-level": frac} as CSSProperties}
    >
      <div className="md-gear__head">
        <span className="md-gear__label">{label}</span>
        <span
          className={`md-gear__gear${shownGear ? ` md-gear__gear--${shownGear}` : " md-gear__gear--neutral"}${liveGear ? " is-live" : hoverGear ? " is-hover" : ""}`}
          data-gear-chip={shownGear ?? "neutral"}
        >
          {shownGear ? GEARS[shownGear].text : "外慢 · 内快"}
        </span>
      </div>
      <div
        ref={dialRef}
        className={`md-gear__dial${shownGear ? ` md-gear__dial--${shownGear}` : ""}${dragging ? " is-dragging" : ""}${liveGear ? " is-live" : hoverGear ? " is-hover" : ""}`}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-description="画圈拖动调节：外圈微调，中圈标准，中心快速"
        aria-disabled={disabled || undefined}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={Math.round(value)}
        aria-valuetext={`${Math.round(value)}${unit}${shownGear ? `，${GEARS[shownGear].text}` : ""}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={cancelDrag}
        onPointerLeave={() => setHoverGear(null)}
        onKeyDown={onKeyDown}
      >
        <svg className="md-gear__rings" viewBox="0 0 100 100" aria-hidden="true">
          <circle className="md-gear__zone md-gear__zone--fine" cx="50" cy="50" r="44.5" />
          <circle className="md-gear__zone md-gear__zone--standard" cx="50" cy="50" r="32" />
          <circle className="md-gear__zone md-gear__zone--coarse" cx="50" cy="50" r="19" />
          {/* Zone boundaries + per-zone dot density (fine densest, coarse
              sparsest) keep the three rings legible at rest. */}
          <circle className="md-gear__bound" cx="50" cy="50" r="39" />
          <circle className="md-gear__bound" cx="50" cy="50" r="25" />
          {Array.from({length: 24}, (_, i) => {
            const a = (i * 15 * Math.PI) / 180
            return <circle key={`s${i}`} className="md-gear__dot md-gear__dot--standard" cx={50 + 32 * Math.cos(a)} cy={50 + 32 * Math.sin(a)} r="0.65" />
          })}
          {Array.from({length: 8}, (_, i) => {
            const a = ((i * 45 + 22) * Math.PI) / 180
            return <circle key={`c${i}`} className="md-gear__dot md-gear__dot--coarse" cx={50 + 22 * Math.cos(a)} cy={50 + 22 * Math.sin(a)} r="0.95" />
          })}
          {frac > 0 && (
          <circle
            className="md-gear__arc"
            cx="50"
            cy="50"
            r="46"
            strokeDasharray={`${arc * 0.75 * frac} ${arc}`}
            transform="rotate(135 50 50)"
          />
          )}
          {ticks.map(i => {
            const a = ((135 + i * 6.75) * Math.PI) / 180
            const major = i % 10 === 0
            const r1 = major ? 40.5 : 42.5
            return (
              <line
                key={i}
                className={`md-gear__tick${frac > 0 && i <= frac * 40 + 1e-9 ? " is-on" : ""}${major ? " is-major" : ""}`}
                x1={50 + r1 * Math.cos(a)}
                y1={50 + r1 * Math.sin(a)}
                x2={50 + 45 * Math.cos(a)}
                y2={50 + 45 * Math.sin(a)}
              />
            )
          })}
          <g transform={`rotate(${pointerAngle} 50 50)`}>
            <line className="md-gear__pointer" x1="50" y1="29" x2="50" y2="13" />
            <circle className={`md-gear__tip${frac <= 0 ? " is-zero" : ""}`} cx="50" cy="11.5" r="2.6" />
          </g>
        </svg>
        <div className="md-gear__readout" aria-hidden="true">
          <strong key={detent} className="md-gear__value">
            {Math.round(value)}
          </strong>
          <small>{unit}</small>
        </div>
      </div>
    </div>
  )
}
