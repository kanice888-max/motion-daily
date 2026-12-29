import { useEffect, useRef, useState, type CSSProperties } from "react"
import "./status-glyph.css"

export type StatusGlyphStatus = "queued" | "working" | "done" | "error" | "paused"
export type StatusGlyphScheme = "signal" | "mono" | "soft"

export interface StatusGlyphProps {
  /** Current state. Changing it morphs the same stroke skeleton in place. */
  status?: StatusGlyphStatus
  /**
   * Completion ratio 0–100, drawn as the ring arc in every state
   * (an error keeps the arc where it failed; `queued` ignores it and
   * shows only the faint track). Omit while `working`
   * for an indeterminate rotating arc; `done` always closes the ring.
   */
  progress?: number
  /** Rendered width/height in px. Default 28. */
  size?: number
  /** Stroke width in the 24-unit viewBox. Default 2. */
  strokeWidth?: number
  /** Colour scheme; `mono` proves the shape alone carries the state. */
  scheme?: StatusGlyphScheme
  /** Morph duration in ms. Default 420. */
  duration?: number
  /** Accessible name. Defaults to the state text (排队中 / 进行中 / …). */
  label?: string
  /** Hide from assistive tech when adjacent text already says the state. */
  decorative?: boolean
  /** Fires once when a status morph settles (not on mount). */
  onSettle?: (status: StatusGlyphStatus) => void
  className?: string
  style?: CSSProperties
}

type Pt = [number, number]
/** Two stroke paths share one skeleton across all five states. */
const MARKS: Record<StatusGlyphStatus, { a: Pt[]; b: Pt[] }> = {
  // Clock hands: up, then toward four o'clock. Path B collapses to centre.
  queued: { a: [[12, 7.2], [12, 12], [15.4, 13.6]], b: [[12, 12], [12, 12]] },
  // Both paths collapse to a centre dot; the ring arc carries progress.
  working: { a: [[12, 12], [12, 12], [12, 12]], b: [[12, 12], [12, 12]] },
  // Check mark; path B collapses onto its tip.
  done: { a: [[7.4, 12.6], [10.7, 15.9], [16.6, 8.4]], b: [[16.6, 8.4], [16.6, 8.4]] },
  // Cross: the two paths become the two diagonals.
  error: { a: [[8.6, 8.6], [12, 12], [15.4, 15.4]], b: [[15.4, 8.6], [8.6, 15.4]] },
  // Pause bars.
  paused: { a: [[9.8, 8.2], [9.8, 12], [9.8, 15.8]], b: [[14.2, 8.2], [14.2, 15.8]] },
}

const STATE_TEXT: Record<StatusGlyphStatus, string> = {
  queued: "排队中",
  working: "进行中",
  done: "已完成",
  error: "失败",
  paused: "已暂停",
}

const R = 9.4
const CIRC = 2 * Math.PI * R
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const easeOutBack = (t: number) => {
  const s = 1.15
  const u = t - 1
  return 1 + (s + 1) * u * u * u + s * u * u
}
const pathOf = (pts: Pt[]) =>
  pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join(" ")

export function StatusGlyph({
  status = "queued",
  progress,
  size = 28,
  strokeWidth = 2,
  scheme = "signal",
  duration = 420,
  label,
  decorative = false,
  onSettle,
  className,
  style,
}: StatusGlyphProps) {
  const [points, setPoints] = useState(() => MARKS[status])
  const pointsRef = useRef(points)
  const rafRef = useRef(0)
  const settleRef = useRef(onSettle)
  settleRef.current = onSettle
  const firstRef = useRef(true)

  useEffect(() => {
    if (firstRef.current) {
      firstRef.current = false
      return
    }
    const from = pointsRef.current
    const to = MARKS[status]
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    cancelAnimationFrame(rafRef.current)
    if (reduced || duration <= 0) {
      pointsRef.current = to
      setPoints(to)
      settleRef.current?.(status)
      return
    }
    const start = performance.now()
    const tick = (now: number) => {
      const t = clamp01((now - start) / duration)
      const e = easeOutBack(t)
      const mix = (f: Pt[], g: Pt[]): Pt[] =>
        g.map((p, i) => [f[i][0] + (p[0] - f[i][0]) * e, f[i][1] + (p[1] - f[i][1]) * e])
      const next = { a: mix(from.a, to.a), b: mix(from.b, to.b) }
      pointsRef.current = next
      setPoints(next)
      if (t < 1) rafRef.current = requestAnimationFrame(tick)
      else settleRef.current?.(status)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [status, duration])

  const indeterminate = status === "working" && progress === undefined
  const ratio =
    status === "done"
      ? 1
      : status === "queued"
        ? 0
      : progress !== undefined
        ? clamp01(progress / 100)
        : status === "working"
          ? 0.3
          : 0
  const ariaLabel =
    label ??
    (status === "working" && progress !== undefined
      ? `进行中 ${Math.round(clamp01(progress / 100) * 100)}%`
      : STATE_TEXT[status])

  return (
    <span
      className={`md-sg${className ? ` ${className}` : ""}`}
      data-status={status}
      data-scheme={scheme}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : ariaLabel}
      aria-hidden={decorative || undefined}
      style={{ width: size, height: size, ...style }}
    >
      <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false">
        <circle className="md-sg-track" cx="12" cy="12" r={R} fill="none" strokeWidth={strokeWidth} />
        <g className={indeterminate ? "md-sg-spin" : undefined} style={{ transformOrigin: "12px 12px" }}>
          <circle
            className="md-sg-ring"
            cx="12"
            cy="12"
            r={R}
            fill="none"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={CIRC}
            strokeDashoffset={CIRC * (1 - ratio)}
            transform="rotate(-90 12 12)"
          />
        </g>
        <g
          className={status === "working" ? "md-sg-pulse" : undefined}
          style={{ transformOrigin: "12px 12px" }}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={pathOf(points.a)} />
          <path d={pathOf(points.b)} />
        </g>
      </svg>
    </span>
  )
}
