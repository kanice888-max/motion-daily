import { useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react"
import "./wave-trim.css"

export type WaveRange = [number, number]
export type WaveTrimProps = {
  /** Normalised peak heights (0–1), one per bar. Host computes these from audio. */
  peaks: number[]
  /** Selected range as fractions of the whole clip. Controlled when set. */
  value?: WaveRange
  defaultValue?: WaveRange
  onChange?: (range: WaveRange) => void
  /** Fired once when a drag or keyboard adjustment settles. */
  onCommit?: (range: WaveRange) => void
  /** Playhead position as a fraction, or null to hide it. Host drives playback. */
  playhead?: number | null
  /** Snap edges to nearby quiet valleys. Default true. */
  snap?: boolean
  /** Shortest selectable span as a fraction. Default 0.04. */
  minSpan?: number
  label?: string
  disabled?: boolean
  tone?: "clay" | "pine" | "ink"
  className?: string
  style?: CSSProperties
}

const TONES: Record<string, CSSProperties> = {
  clay: { "--md-wave-accent": "#c8502e", "--md-wave-soft": "#f3ddd2" } as CSSProperties,
  pine: { "--md-wave-accent": "#1f6f5c", "--md-wave-soft": "#d7e9df" } as CSSProperties,
  ink: { "--md-wave-accent": "#2b2620", "--md-wave-soft": "#e4ddcd" } as CSSProperties,
}
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))

/**
 * Waveform range picker for trimming audio. Drag an edge, drag inside the
 * selection to move it whole, or drag outside to paint a new span. Edges
 * magnetise to nearby quiet valleys so cuts land in silence, not mid-word.
 * The host owns the audio, peaks and playback; this owns selection.
 */
export function WaveTrim({
  peaks, value, defaultValue = [0.22, 0.68], onChange, onCommit,
  playhead = null, snap = true, minSpan = 0.04, label = "选择音频片段",
  disabled = false, tone = "clay", className, style,
}: WaveTrimProps) {
  const [inner, setInner] = useState<WaveRange>(defaultValue)
  const range = value ?? inner
  const [snapped, setSnapped] = useState<-1 | 0 | 1>(-1)
  const [dragging, setDragging] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{ mode: "start" | "end" | "move" | "paint"; anchor: number; from: WaveRange; startX: number; active: boolean } | null>(null)

  const valleys = useMemo(() => {
    const out: number[] = []
    for (let i = 1; i < peaks.length - 1; i++) {
      if (peaks[i] <= peaks[i - 1] && peaks[i] <= peaks[i + 1] && peaks[i] < 0.34) {
        out.push((i + 0.5) / peaks.length)
      }
    }
    return out
  }, [peaks])

  const snapTo = (v: number) => {
    if (!snap) return { v, hit: false }
    let best = v, dist = 0.028
    for (const valley of valleys) {
      const d = Math.abs(valley - v)
      if (d < dist) { dist = d; best = valley }
    }
    return { v: best, hit: best !== v }
  }

  const commit = (next: WaveRange, settle = false) => {
    const clean: WaveRange = [clamp(next[0]), clamp(next[1])]
    if (value === undefined) setInner(clean)
    onChange?.(clean)
    if (settle) onCommit?.(clean)
  }

  const frac = (e: PointerEvent) => {
    const rect = rootRef.current!.getBoundingClientRect()
    return clamp((e.clientX - rect.left) / rect.width)
  }

  const apply = (mode: string, at: number, from: WaveRange) => {
    if (mode === "start") {
      const s = snapTo(Math.min(at, from[1] - minSpan))
      setSnapped(s.hit ? 0 : -1)
      commit([s.v, from[1]])
    } else if (mode === "end") {
      const s = snapTo(Math.max(at, from[0] + minSpan))
      setSnapped(s.hit ? 1 : -1)
      commit([from[0], s.v])
    } else if (mode === "move") {
      const span = from[1] - from[0]
      const start = clamp(from[0] + (at - dragRef.current!.anchor), 0, 1 - span)
      setSnapped(-1)
      commit([start, start + span])
    } else {
      const anchor = dragRef.current!.anchor
      let [a, b] = anchor <= at ? [anchor, at] : [at, anchor]
      if (b - a < minSpan) b = Math.min(1, a + minSpan)
      const sa = snapTo(a), sb = snapTo(b)
      setSnapped(sb.hit ? 1 : sa.hit ? 0 : -1)
      commit([sa.v, Math.max(sb.v, sa.v + minSpan)])
    }
  }

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (disabled) return
    const at = frac(e)
    const near = 0.045
    const mode = Math.abs(at - range[0]) < near ? "start"
      : Math.abs(at - range[1]) < near ? "end"
      : at > range[0] && at < range[1] ? "move" : "paint"
    dragRef.current = { mode, anchor: at, from: range, startX: e.clientX, active: mode === "start" || mode === "end" }
    setDragging(true)
    rootRef.current?.setPointerCapture(e.pointerId)
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag || disabled) return
    if (!drag.active) {
      if (Math.abs(e.clientX - drag.startX) < 5) return
      drag.active = true
    }
    apply(drag.mode, frac(e), drag.mode === "move" ? drag.from : range)
  }
  const endDrag = () => {
    if (!dragRef.current) return
    const wasActive = dragRef.current.active
    dragRef.current = null
    if (!wasActive) { setDragging(false); return }
    setDragging(false)
    setSnapped(-1)
    onCommit?.(range)
  }

  const key = (edge: 0 | 1) => (e: KeyboardEvent) => {
    if (disabled) return
    const step = e.shiftKey ? 0.05 : 0.01
    let next: WaveRange | null = null
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = edge ? [range[0], range[1] - step] : [range[0] - step, range[1]]
    else if (e.key === "ArrowRight" || e.key === "ArrowUp") next = edge ? [range[0], range[1] + step] : [range[0] + step, range[1]]
    else if (e.key === "Home") next = edge ? [range[0], range[0] + minSpan] : [0, range[1]]
    else if (e.key === "End") next = edge ? [range[0], 1] : [range[1] - minSpan, range[1]]
    if (!next) return
    e.preventDefault()
    const a = clamp(next[0], 0, 1 - minSpan)
    const b = clamp(next[1], a + minSpan, 1)
    commit([a, b], true)
  }

  const pct = (v: number) => `${Math.round(v * 100)}%`
  return (
    <div
      ref={rootRef}
      className={`md-wave${dragging ? " is-dragging" : ""}${disabled ? " is-disabled" : ""}${className ? ` ${className}` : ""}`}
      style={{ ...TONES[tone], ...style }}
      role="group"
      aria-label={label}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      <div className="md-wave-soft" style={{ left: pct(range[0]), width: pct(range[1] - range[0]) }} aria-hidden="true" />
      <div className="md-wave-bars" aria-hidden="true">
        {peaks.map((peak, i) => {
          const at = (i + 0.5) / peaks.length
          const inside = at >= range[0] && at <= range[1]
          return (
            <span
              key={i}
              className={inside ? "is-in" : undefined}
              style={{ height: `${Math.max(8, clamp(peak) * 100)}%` }}
            />
          )
        })}
      </div>
      {playhead !== null && (
        <span className="md-wave-head" style={{ left: pct(clamp(playhead)) }} aria-hidden="true" />
      )}
      {([0, 1] as const).map((edge) => (
        <span
          key={edge}
          className={`md-wave-handle${snapped === edge ? " is-snapped" : ""}`}
          style={{ left: pct(range[edge]) }}
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label={edge ? "片段终点" : "片段起点"}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(range[edge] * 100)}
          aria-valuetext={pct(range[edge])}
          aria-disabled={disabled || undefined}
          onKeyDown={key(edge)}
        />
      ))}
      <span className="md-wave-sr" aria-live="polite">
        {`已选 ${pct(range[0])} 到 ${pct(range[1])}`}
      </span>
    </div>
  )
}
