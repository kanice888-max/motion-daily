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
  const [playing, setPlaying] = useState(false)
  // One-time first-use hint: shown briefly, dismissed by the first touch/key.
  // It never changes the value and never fires a callback.
  const [showHint, setShowHint] = useState(true)
  useEffect(() => {
    if (!showHint) return
    const timer = window.setTimeout(() => setShowHint(false), 4000)
    return () => window.clearTimeout(timer)
  }, [showHint])
  const dismissHint = useCallback(() => setShowHint(false), [])
  const drag = useRef<{
    pointerId: number
    lastX: number
    startX: number
    startT: number
    moved: number
    origin: "stage" | "strip"
    time: number
  } | null>(null)
  const suppressSegClick = useRef(0)
  const stageRef = useRef<HTMLDivElement>(null)
  const stripRef = useRef<HTMLDivElement>(null)
  const callbacks = useRef({ onChange, onScrubEnd })
  callbacks.current = { onChange, onScrubEnd }
  const timeRef = useRef(time)
  timeRef.current = time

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

  // Playback: the play button really advances the position, like a
  // video player; scrubbing or reaching the end pauses it.
  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => {
      const next = timeRef.current + 0.1
      if (next >= duration) {
        commit(duration, 1, false)
        setPlaying(false)
        callbacks.current.onScrubEnd?.(duration)
      } else {
        commit(next, 1, false)
      }
    }, 100)
    return () => window.clearInterval(timer)
  }, [playing, duration, commit])

  const laneAt = (clientY: number): number => {
    const rect = stageRef.current?.getBoundingClientRect()
    if (!rect || rect.height === 0) return 2
    const ratio = clamp((clientY - rect.top) / rect.height, 0, 0.999)
    return Math.floor(ratio * LANES.length)
  }

  const onPointerDown = (event: ReactPointerEvent, origin: "stage" | "strip") => {
    dismissHint()
    if (origin === "stage" && (event.target as HTMLElement).closest("button")) return
    setPlaying(false)
    drag.current = {
      pointerId: event.pointerId,
      lastX: event.clientX,
      startX: event.clientX,
      startT: performance.now(),
      moved: 0,
      origin,
      time,
    }
    if (origin === "stage") setLane(laneAt(event.clientY))
    try { (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId) } catch { /* synthetic pointers */ }
  }
  const onPointerMove = (event: ReactPointerEvent) => {
    const state = drag.current
    const rect = stageRef.current?.getBoundingClientRect()
    if (!state || !rect || rect.width === 0) return
    state.moved = Math.max(state.moved, Math.abs(event.clientX - state.startX))
    if (state.origin === "strip") {
      // The chapter strip scrubs at normal rate across its full width.
      const stripRect = stripRef.current?.getBoundingClientRect()
      if (!stripRect || stripRect.width === 0) return
      const ratio = clamp((event.clientX - stripRect.left) / stripRect.width, 0, 1)
      state.time = commit(ratio * duration, 1, true)
      return
    }
    const laneIndex = laneAt(event.clientY)
    setLane(laneIndex)
    const rate = LANES[laneIndex].rate
    const dx = event.clientX - state.lastX
    state.lastX = event.clientX
    state.time = commit(state.time + (dx / rect.width) * duration * rate, rate, true)
  }
  const endDrag = (event: ReactPointerEvent) => {
    const state = drag.current
    if (!state) return
    drag.current = null
    setLane(null)
    const isTap = state.moved < 6 && performance.now() - state.startT < 350
    if (isTap) {
      // Tap-to-seek: a short tap on the picture (or chapter strip)
      // jumps straight to that position, like a video player.
      const rect = (state.origin === "strip" ? stripRef.current : stageRef.current)?.getBoundingClientRect()
      if (rect && rect.width > 0) {
        const ratio = clamp((event.clientX - rect.left) / rect.width, 0, 1)
        const final = commit(ratio * duration, 1, false)
        suppressSegClick.current = performance.now()
        callbacks.current.onScrubEnd?.(final)
        return
      }
    }
    if (state.origin === "strip") suppressSegClick.current = performance.now()
    callbacks.current.onChange?.({ time: state.time, rate: 1, scrubbing: false })
    callbacks.current.onScrubEnd?.(state.time)
  }
  const cancelDrag = () => {
    drag.current = null
    setLane(null)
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
    setPlaying(false)
    const final = commit(next, event.shiftKey ? 0.1 : 1, false)
    callbacks.current.onScrubEnd?.(final)
  }

  const hue = current?.hue ?? 210
  const scrubbing = lane !== null

  return (
    <div className="md-ls" style={style}>
      <div
        ref={stageRef}
        className={`md-ls__stage${scrubbing ? " is-scrubbing" : ""}`}
        style={{
          background: photo
            ? undefined
            : `radial-gradient(120% 130% at 50% 0%, hsl(${hue} 38% 30%) 0%, hsl(${hue} 34% 17%) 55%, hsl(${hue} 30% 10%) 100%)`,
        }}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={Math.round(duration)}
        aria-valuenow={Math.round(time)}
        aria-valuetext={`${formatLaneTime(time)}，${current?.label ?? ""}`}
        onKeyDown={onKeyDown}
        onPointerDown={event => onPointerDown(event, "stage")}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={cancelDrag}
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
        {/* Precision lanes only fade in while scrubbing; at rest the
            stage reads as a video player. */}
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
        {!scrubbing ? (
          <button
            type="button"
            className={`md-ls__play${playing ? " is-playing" : ""}`}
            aria-label={playing ? "暂停" : "播放"}
            onClick={() => {
              dismissHint()
              if (!playing && time >= duration) commit(0, 1, false)
              setPlaying(v => !v)
            }}
          >
            {playing ? (
              <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" /></svg>
            )}
          </button>
        ) : null}
        <span className="md-ls__progress" aria-hidden="true">
          <i style={{ width: `${progress * 100}%` }} />
        </span>
        {showHint && !scrubbing ? (
          <span className="md-ls__hint" aria-hidden="true">左右拖动定位 · 上细下快 · 点按跳到该处</span>
        ) : null}
      </div>

      <div
        ref={stripRef}
        className="md-ls__strip"
        onPointerDown={event => onPointerDown(event, "strip")}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={cancelDrag}
      >
        {sorted.map((frame, index) => {
          const start = frame.time
          const end = sorted[index + 1]?.time ?? duration
          // Accent fills only the played part of the strip: past
          // chapters full, current chapter up to the playhead,
          // future chapters stay neutral — the segment itself is
          // never painted whole, so it cannot be misread as progress.
          const fill = end > start ? clamp((time - start) / (end - start), 0, 1) : 0
          return (
            <button
              key={frame.id}
              type="button"
              className={`md-ls__seg${frame.id === current?.id ? " is-current" : ""}`}
              style={{
                left: `${(start / duration) * 100}%`,
                width: `${Math.max(0, ((end - start) / duration) * 100)}%`,
              }}
              aria-label={`跳到 ${formatLaneTime(frame.time)} ${frame.label}`}
              data-label={frame.label}
              onClick={() => {
                // A tap/drag on the strip already seeked by position;
                // only a plain keyboard-style click jumps to chapter start.
                if (performance.now() - suppressSegClick.current < 400) return
                dismissHint()
                setPlaying(false)
                const final = commit(frame.time, 1, false)
                callbacks.current.onScrubEnd?.(final)
              }}
            >
              <i className="md-ls__seg-fill" style={{ width: `${fill * 100}%` }} aria-hidden="true" />
              <span className="md-ls__seg-label" aria-hidden="true">{frame.label}</span>
            </button>
          )
        })}
        <span className="md-ls__playhead" style={{ left: `${progress * 100}%` }} aria-hidden="true" />
      </div>
    </div>
  )
}
