import {
  useCallback, useEffect, useId, useMemo, useRef, useState,
  type CSSProperties, type KeyboardEvent, type PointerEvent,
} from "react"
import "./anchor-scrub.css"

export interface AnchorScrubPoint {
  label: string
  value: number
}

export interface AnchorScrubProps {
  /** Series to look back over, oldest first. The last point is "now". */
  points: AnchorScrubPoint[]
  /** Metric name shown above the value, e.g. "本周步数". */
  title?: string
  /** Unit appended to the value, e.g. "步". Ignored when formatValue is set. */
  unit?: string
  /** Custom value formatter. Defaults to thousands-separated rounding. */
  formatValue?: (value: number) => string
  /** Controlled active index. Omit for uncontrolled. */
  value?: number
  /** Uncontrolled initial index. Defaults to the last point ("now"). */
  defaultValue?: number
  /** Fires whenever the active point changes (scrub, keys, return home). */
  onScrub?: (index: number, point: AnchorScrubPoint) => void
  /** Fires when a point is pinned or released. */
  onPinChange?: (pinnedIndex: number | null) => void
  /** Accent tone. Host CSS variables still win over the tone. */
  tone?: "teal" | "iris" | "amber"
  /** Curve interpolation. Default "smooth". */
  curve?: "smooth" | "linear"
  /** Area fill under the curve. Default true. */
  fill?: boolean | "on" | "off"
  /** Plot height in px. Default 132. */
  height?: number
  /** Accessible name for the scrub surface. Defaults to title. */
  label?: string
  className?: string
  style?: CSSProperties
}

const W = 320
const PAD_X = 10
const PAD_TOP = 14
const PAD_BOTTOM = 10

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v))
}

/** Catmull-Rom spline as cubic beziers; tension 0 gives straight segments. */
function pathFor(xs: number[], ys: number[], smooth: boolean) {
  if (xs.length === 0) return ""
  if (xs.length === 1) return `M ${xs[0]} ${ys[0]}`
  let d = `M ${xs[0].toFixed(2)} ${ys[0].toFixed(2)}`
  for (let i = 0; i < xs.length - 1; i++) {
    const x0 = xs[Math.max(0, i - 1)], y0 = ys[Math.max(0, i - 1)]
    const x1 = xs[i], y1 = ys[i]
    const x2 = xs[i + 1], y2 = ys[i + 1]
    const x3 = xs[Math.min(xs.length - 1, i + 2)], y3 = ys[Math.min(ys.length - 1, i + 2)]
    const t = smooth ? 1 / 6 : 0
    const c1x = x1 + (x2 - x0) * t, c1y = y1 + (y2 - y0) * t
    const c2x = x2 - (x3 - x1) * t, c2y = y2 - (y3 - y1) * t
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${x2.toFixed(2)} ${y2.toFixed(2)}`
  }
  return d
}

export function AnchorScrub({
  points, title, unit, formatValue,
  value, defaultValue, onScrub, onPinChange,
  tone = "teal", curve = "smooth", fill = true, height = 132,
  label, className, style,
}: AnchorScrubProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "")
  const n = points.length
  const last = Math.max(0, n - 1)
  const fillOn = fill === true || fill === "on"

  const [inner, setInner] = useState(() =>
    clamp(defaultValue ?? last, 0, last))
  const active = clamp(value !== undefined ? value : inner, 0, last)
  const [pinned, setPinned] = useState<number | null>(null)
  const [scrubbing, setScrubbing] = useState(false)
  // Continuous position the dot glides through on its way to `active`;
  // the magnetic snap comes from easing this float toward the integer.
  const [pos, setPos] = useState(active)
  const posRef = useRef(active)
  const rafRef = useRef(0)
  const plotRef = useRef<HTMLDivElement>(null)
  const gesture = useRef<{ x: number; t: number; moved: boolean } | null>(null)

  const setActive = useCallback((idx: number) => {
    const next = clamp(Math.round(idx), 0, last)
    if (value === undefined) setInner(next)
    if (next !== active && points[next]) onScrub?.(next, points[next])
  }, [active, last, onScrub, points, value])

  // Glide pos -> active with a critically-damped-ish spring; instant when
  // the user prefers reduced motion.
  useEffect(() => {
    cancelAnimationFrame(rafRef.current)
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      posRef.current = active
      setPos(active)
      return
    }
    let vel = 0
    let prev = performance.now()
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000)
      prev = now
      const k = scrubbing ? 460 : 190
      const c = 2 * Math.sqrt(k) * (scrubbing ? 1 : 0.92)
      const acc = k * (active - posRef.current) - c * vel
      vel += acc * dt
      posRef.current += vel * dt
      if (Math.abs(active - posRef.current) < 0.02 && Math.abs(vel) < 0.35) {
        posRef.current = active
        setPos(active)
        return
      }
      setPos(posRef.current)
      rafRef.current = requestAnimationFrame(step)
    }
    rafRef.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafRef.current)
  }, [active, scrubbing])

  // Keep pos in range when the host swaps in a shorter series.
  useEffect(() => {
    if (posRef.current > last) { posRef.current = last; setPos(last) }
    if (pinned !== null && pinned > last) setPinned(null)
  }, [last, pinned])

  const geo = useMemo(() => {
    const values = points.map(p => p.value)
    const min = Math.min(...values), max = Math.max(...values)
    const span = max - min || Math.abs(max) || 1
    const lo = min - span * 0.12, hi = max + span * 0.12
    const xs = points.map((_, i) =>
      n <= 1 ? W / 2 : PAD_X + (i / (n - 1)) * (W - PAD_X * 2))
    const ys = values.map(v =>
      PAD_TOP + (1 - (v - lo) / (hi - lo)) * (height - PAD_TOP - PAD_BOTTOM))
    return { xs, ys, min, max }
  }, [points, n, height])

  const line = pathFor(geo.xs, geo.ys, curve === "smooth")
  const area = n > 1
    ? `${line} L ${geo.xs[n - 1].toFixed(2)} ${height} L ${geo.xs[0].toFixed(2)} ${height} Z`
    : ""

  // Interpolated readout so the number counts as the dot travels.
  const i0 = clamp(Math.floor(pos), 0, last)
  const i1 = clamp(i0 + 1, 0, last)
  const frac = clamp(pos - i0, 0, 1)
  const shownValue = n
    ? points[i0].value + (points[i1].value - points[i0].value) * frac
    : 0
  const dotX = n ? geo.xs[i0] + (geo.xs[i1] - geo.xs[i0]) * frac : W / 2
  const dotY = n ? geo.ys[i0] + (geo.ys[i1] - geo.ys[i0]) * frac : height / 2

  const fmt = formatValue ?? ((v: number) =>
    `${Math.round(v).toLocaleString("zh-CN")}${unit ? ` ${unit}` : ""}`)

  const atNow = active === last
  const refPoint = atNow ? points[0] : points[last]
  const curPoint = points[active]
  const deltaPct = refPoint && refPoint.value !== 0 && curPoint
    ? ((curPoint.value - refPoint.value) / Math.abs(refPoint.value)) * 100
    : null

  const indexFromClientX = (clientX: number) => {
    const rect = plotRef.current?.getBoundingClientRect()
    if (!rect || n <= 1) return last
    const ratio = (clientX - rect.left) / rect.width
    const plotRatio = (ratio * W - PAD_X) / (W - PAD_X * 2)
    return clamp(Math.round(plotRatio * (n - 1)), 0, last)
  }

  const home = pinned ?? last
  const returnHome = useCallback(() => setActive(home), [home, setActive])

  const togglePin = (idx: number) => {
    if (pinned === idx) {
      setPinned(null)
      onPinChange?.(null)
      setActive(last)
    } else {
      setPinned(idx)
      onPinChange?.(idx)
      setActive(idx)
    }
  }

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (n <= 1) return
    // Suppress compatibility mouse events after touch, which would
    // otherwise replay the tap and toggle the pin straight back off.
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    gesture.current = { x: e.clientX, t: performance.now(), moved: false }
    setScrubbing(true)
    setActive(indexFromClientX(e.clientX))
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!gesture.current) return
    if (Math.abs(e.clientX - gesture.current.x) > 6) gesture.current.moved = true
    setActive(indexFromClientX(e.clientX))
  }
  const endGesture = (e: PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const g = gesture.current
    gesture.current = null
    setScrubbing(false)
    if (!g || cancelled) { if (!cancelled) return; returnHome(); return }
    const idx = indexFromClientX(e.clientX)
    const quickTap = !g.moved && performance.now() - g.t < 450
    if (quickTap && idx !== last) togglePin(idx)
    else if (quickTap && idx === last && pinned !== null) togglePin(pinned)
    else returnHome()
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (n <= 1) return
    const step = (d: number) => {
      const next = clamp(active + d, 0, last)
      setPinned(next === last ? null : next)
      if (next === last) onPinChange?.(null)
      setActive(next)
    }
    switch (e.key) {
      case "ArrowLeft": case "ArrowDown": e.preventDefault(); step(-1); break
      case "ArrowRight": case "ArrowUp": e.preventDefault(); step(1); break
      case "Home": e.preventDefault(); step(-last); break
      case "End": e.preventDefault(); step(last); break
      case "Enter": case " ":
        e.preventDefault()
        if (active !== last) togglePin(active)
        break
      case "Escape":
        if (pinned !== null) { setPinned(null); onPinChange?.(null) }
        setActive(last)
        break
    }
  }

  if (n === 0) {
    return (
      <div className={`md-scrub${className ? ` ${className}` : ""}`} data-tone={tone} style={style}>
        {title ? <p className="md-scrub-title">{title}</p> : null}
        <p className="md-scrub-empty">暂无数据</p>
      </div>
    )
  }

  const valueText = curPoint
    ? `${curPoint.label}，${fmt(curPoint.value)}${atNow ? "，最新" : ""}${pinned === active ? "，已钉住" : ""}`
    : ""

  return (
    <div
      className={`md-scrub${className ? ` ${className}` : ""}`}
      data-tone={tone}
      data-scrubbing={scrubbing || undefined}
      data-pinned={pinned !== null || undefined}
      style={style}
    >
      <div className="md-scrub-head">
        <div className="md-scrub-head-main">
          {title ? <p className="md-scrub-title">{title}</p> : null}
          <p className="md-scrub-value">{fmt(shownValue)}</p>
        </div>
        <div className="md-scrub-meta">
          <span className="md-scrub-when">
            {curPoint?.label}{atNow ? " · 最新" : pinned === active ? " · 已钉住" : ""}
          </span>
          {deltaPct !== null && n > 1 ? (
            <span
              className="md-scrub-delta"
              data-dir={deltaPct > 0.05 ? "up" : deltaPct < -0.05 ? "down" : "flat"}
            >
              {deltaPct > 0.05 ? "▲" : deltaPct < -0.05 ? "▼" : "—"}{" "}
              {Math.abs(deltaPct).toFixed(deltaPct % 1 === 0 ? 0 : 1)}%
              <span className="md-scrub-delta-ref">
                {atNow ? ` 较${points[0].label}` : " 较最新"}
              </span>
            </span>
          ) : null}
        </div>
      </div>

      <div
        ref={plotRef}
        className="md-scrub-plot"
        role="slider"
        tabIndex={0}
        aria-label={label ?? title ?? "数据回望"}
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={active}
        aria-valuetext={valueText}
        aria-orientation="horizontal"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={e => endGesture(e, false)}
        onPointerCancel={e => endGesture(e, true)}
        onKeyDown={onKeyDown}
        style={{ height }}
      >
        <svg
          className="md-scrub-svg"
          viewBox={`0 0 ${W} ${height}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`${uid}-fade`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" className="md-scrub-stop-a" />
              <stop offset="100%" className="md-scrub-stop-b" />
            </linearGradient>
            <clipPath id={`${uid}-past`}>
              <rect x="0" y="0" width={dotX} height={height} />
            </clipPath>
            <clipPath id={`${uid}-future`}>
              <rect x={dotX} y="0" width={W - dotX} height={height} />
            </clipPath>
          </defs>
          <line
            className="md-scrub-baseline"
            x1={PAD_X} x2={W - PAD_X}
            y1={height - PAD_BOTTOM + 4} y2={height - PAD_BOTTOM + 4}
          />
          {/* Future (right of the cursor) stays visible but recedes. */}
          <g clipPath={`url(#${uid}-future)`} className="md-scrub-future">
            {fillOn && area ? <path className="md-scrub-area" d={area} fill={`url(#${uid}-fade)`} /> : null}
            <path className="md-scrub-line" d={line} />
          </g>
          <g clipPath={`url(#${uid}-past)`}>
            {fillOn && area ? <path className="md-scrub-area" d={area} fill={`url(#${uid}-fade)`} /> : null}
            <path className="md-scrub-line" d={line} />
          </g>
          {geo.xs.map((x, i) => (
            <circle
              key={i}
              className="md-scrub-node"
              data-on={i === active || undefined}
              cx={x} cy={geo.ys[i]} r={i === active ? 0 : 2.4}
            />
          ))}
          {pinned !== null ? (
            <circle className="md-scrub-anchor" cx={dotX} cy={6} r={3.2} />
          ) : null}
          <line
            className="md-scrub-guide"
            x1={dotX} x2={dotX} y1={6} y2={height - PAD_BOTTOM + 4}
          />
        </svg>
        <span
          className="md-scrub-dot"
          style={{
            left: `${(dotX / W) * 100}%`,
            top: `${(dotY / height) * 100}%`,
          }}
          aria-hidden="true"
        />
      </div>

      {n > 1 ? (
        <div className="md-scrub-labels" aria-hidden="true">
          {points.map((p, i) => (
            <span
              key={i}
              className="md-scrub-label"
              data-on={i === active || undefined}
              style={{ left: `${(geo.xs[i] / W) * 100}%` }}
            >
              {n <= 8 || i === 0 || i === last || i === active ? p.label : ""}
            </span>
          ))}
        </div>
      ) : null}
      <span className="md-scrub-live" aria-live="polite">
        {pinned !== null && points[pinned]
          ? `已钉住 ${points[pinned].label}`
          : ""}
      </span>
    </div>
  )
}
