import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react"
import "./lane-scrub.css"

export interface LaneScrubFrame {
  id: string
  /** Seconds from the start of the media. */
  time: number
  label: string
  /** Scene hue (0–360) used when no image is supplied. */
  hue?: number
  src?: string
}

export interface LaneScrubChange {
  time: number
  /** Precision multiplier of the lane the pointer is currently in. */
  rate: number
  scrubbing: boolean
}

export interface LaneScrubProps {
  frames: LaneScrubFrame[]
  duration: number
  value?: number
  defaultValue?: number
  label?: string
  /** Host theme overrides, e.g. CSS variables. */
  style?: CSSProperties
  onChange?: (change: LaneScrubChange) => void
  onScrubEnd?: (time: number) => void
}

/** Top lane is finest; bottom lane is fastest. */
const LANES = [
  { rate: 0.1, name: "精细" },
  { rate: 0.35, name: "慢速" },
  { rate: 1, name: "正常" },
  { rate: 2.5, name: "快速" },
] as const

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

export function formatLaneTime(seconds: number): string {
  const s = Math.max(0, seconds)
  const m = Math.floor(s / 60)
  const rest = s - m * 60
  return `${m}:${rest.toFixed(1).padStart(4, "0")}`
}

export function LaneScrub({
  frames,
  duration,
  value,
  defaultValue = 0,
  label = "媒体定位",
  style,
  onChange,
  onScrubEnd,
}: LaneScrubProps) {
  const [inner, setInner] = useState(() => clamp(defaultValue, 0, duration))
  const time = clamp(value ?? inner, 0, duration)
  const [lane, setLane] = useState<number | null>(null)
  // One-time first-use hint: shown briefly, dismissed by the first touch/key.
  // It never changes the value and never fires a callback.
  const [showHint, setShowHint] = useState(true)
  useEffect(() => {
    if (!showHint) return
    const timer = window.setTimeout(() => setShowHint(false), 4000)
    return () => window.clearTimeout(timer)
  }, [showHint])
  const dismissHint = useCallback(() => setShowHint(false), [])
  const drag = useRef<{ pointerId: number; lastX: number; time: number } | null>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const callbacks = useRef({ onChange, onScrubEnd })
  callbacks.current = { onChange, onScrubEnd }

  const sorted = useMemo(() => [...frames].sort((a, b) => a.time - b.time), [frames])
  const current = useMemo(() => {
    let found = sorted[0]
    for (const frame of sorted) if (frame.time <= time) found = frame
    return found
  }, [sorted, time])
  const [failedSrc, setFailedSrc] = useState<string>()
  const photo = current?.src && current.src !== failedSrc ? current.src : undefined
  const progress = duration > 0 ? time / duration : 0

  const commit = useCallback(
    (next: number, rate: number, scrubbing: boolean) => {
      const clamped = clamp(next, 0, duration)
      if (value === undefined) setInner(clamped)
      callbacks.current.onChange?.({ time: clamped, rate, scrubbing })
      return clamped
    },
    [duration, value],
  )

  const laneAt = (clientY: number): number => {
    const rect = stageRef.current?.getBoundingClientRect()
    if (!rect || rect.height === 0) return 2
    const ratio = clamp((clientY - rect.top) / rect.height, 0, 0.999)
    return Math.floor(ratio * LANES.length)
  }

  const onPointerDown = (event: ReactPointerEvent) => {
    dismissHint()
    if ((event.target as HTMLElement).closest("button")) return
    drag.current = { pointerId: event.pointerId, lastX: event.clientX, time }
    setLane(laneAt(event.clientY))
    try { (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId) } catch { /* synthetic pointers */ }
  }
  const onPointerMove = (event: ReactPointerEvent) => {
    const state = drag.current
    const rect = stageRef.current?.getBoundingClientRect()
    if (!state || !rect || rect.width === 0) return
    const laneIndex = laneAt(event.clientY)
    setLane(laneIndex)
    const rate = LANES[laneIndex].rate
    const dx = event.clientX - state.lastX
    state.lastX = event.clientX
    state.time = commit(state.time + (dx / rect.width) * duration * rate, rate, true)
  }
  const endDrag = () => {
    if (!drag.current) return
    const final = drag.current.time
    drag.current = null
    setLane(null)
    callbacks.current.onChange?.({ time: final, rate: 1, scrubbing: false })
    callbacks.current.onScrubEnd?.(final)
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    dismissHint()
    const step = event.shiftKey ? 0.1 : 1
    let next: number | null = null
    if (event.key === "ArrowRight") next = time + step
    else if (event.key === "ArrowLeft") next = time - step
    else if (event.key === "PageUp") next = time + duration / 10
    else if (event.key === "PageDown") next = time - duration / 10
    else if (event.key === "Home") next = 0
    else if (event.key === "End") next = duration
    if (next === null) return
    event.preventDefault()
    const final = commit(next, event.shiftKey ? 0.1 : 1, false)
    callbacks.current.onScrubEnd?.(final)
  }

  const hue = current?.hue ?? 210

  return (
    <div className="md-ls" style={style}>
      <div
        ref={stageRef}
        className={`md-ls__stage${lane !== null ? " is-scrubbing" : ""}`}
        style={{
          background: photo
            ? undefined
            : `radial-gradient(120% 130% at 50% 0%, hsl(${hue} 38% 30%) 0%, hsl(${hue} 34% 17%) 55%, hsl(${hue} 30% 10%) 100%)`,
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        {photo ? <>
          <img className="md-ls__img" src={photo} alt="" draggable={false} onError={()=>setFailedSrc(photo)} />
          <span className="md-ls__shade" aria-hidden="true"/>
        </> : (
          <>
            <span
              className="md-ls__sun"
              style={{ left: `${8 + progress * 84}%`, top: `${58 - Math.sin(progress * Math.PI) * 34}%` }}
              aria-hidden="true"
            />
            <span className="md-ls__ridge" aria-hidden="true" />
          </>
        )}
        <span className="md-ls__chapter" aria-hidden="true">{current?.label}</span>
        <div className="md-ls__lanes" aria-hidden="true">
          {LANES.map((item, index) => (
            <div key={item.name} className={`md-ls__lane${index === lane ? " is-active" : ""}`}>
              <i className="md-ls__ticks" style={{ backgroundSize: `${[10, 18, 32, 56][index]}px 100%` }} />
              <span className="md-ls__lane-label">{item.name} ×{item.rate}</span>
            </div>
          ))}
        </div>
        <div className="md-ls__hud">
          <strong>{formatLaneTime(time)}</strong>
          <span>/ {formatLaneTime(duration)}</span>
          {lane !== null ? <em>×{LANES[lane].rate}</em> : null}
        </div>
        {showHint ? (
          <span className="md-ls__hint" aria-hidden="true">左右拖动定位 · 上细下快</span>
        ) : null}
      </div>

      <div
        className="md-ls__strip"
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={Math.round(duration)}
        aria-valuenow={Math.round(time)}
        aria-valuetext={`${formatLaneTime(time)}，${current?.label ?? ""}`}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        {sorted.map((frame, index) => {
          const start = frame.time
          const end = sorted[index + 1]?.time ?? duration
          return (
            <button
              key={frame.id}
              type="button"
              className={`md-ls__seg${frame.id === current?.id ? " is-current" : ""}`}
              style={{
                left: `${(start / duration) * 100}%`,
                width: `${Math.max(0, ((end - start) / duration) * 100)}%`,
                background: `linear-gradient(180deg, hsl(${frame.hue ?? 210} 42% ${frame.id === current?.id ? 46 : 34}%), hsl(${frame.hue ?? 210} 40% ${frame.id === current?.id ? 34 : 24}%))`,
              }}
              aria-label={`跳到 ${formatLaneTime(frame.time)} ${frame.label}`}
              data-label={frame.label}
              onClick={() => {
                dismissHint()
                const final = commit(frame.time, 1, false)
                callbacks.current.onScrubEnd?.(final)
              }}
            />
          )
        })}
        <span className="md-ls__playhead" style={{ left: `${progress * 100}%` }} aria-hidden="true" />
      </div>
    </div>
  )
}
