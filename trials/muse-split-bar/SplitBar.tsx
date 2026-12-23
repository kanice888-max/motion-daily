import {useCallback, useEffect, useRef, useState, type CSSProperties} from "react"
import "./split-bar.css"

export type SplitPerson = {id: string; name: string; color: string}
export type SplitChange = {amounts: Record<string, number>; total: number}

export interface SplitBarProps {
  title?: string
  total?: number
  /** Parties sharing the total. At least two; fewer shows an empty state. */
  people: SplitPerson[]
  /** Minimum amount per party. Default 20. */
  min?: number
  /** Adjustment step. Default 5. */
  step?: number
  /** Scoped CSS-variable overrides, e.g. `{ "--msb-bg": "#fff" }`. */
  style?: CSSProperties
  onChange?: (change: SplitChange) => void
}

function equalSplit(total: number, count: number, step: number): number[] {
  if (count <= 0 || total <= 0) return Array.from({length: Math.max(0, count)}, () => 0)
  const base = Math.floor(total / count / step) * step
  const amounts = Array.from({length: count}, () => base)
  let rest = total - base * count
  let i = 0
  while (rest >= step) {
    amounts[i % count] += step
    rest -= step
    i++
  }
  if (rest > 0) amounts[0] += rest
  return amounts
}

/** Integer percentages by largest remainder, so they always sum to 100. */
function percentages(amounts: number[], total: number): number[] {
  if (total <= 0) return amounts.map(() => 0)
  const exact = amounts.map(a => (a / total) * 100)
  const out = exact.map(v => Math.floor(v))
  let rest = 100 - out.reduce((a, b) => a + b, 0)
  const order = exact
    .map((v, i) => ({i, frac: v - Math.floor(v)}))
    .sort((a, b) => b.frac - a.frac || a.i - b.i)
  for (const {i} of order) {
    if (rest <= 0) break
    out[i] += 1
    rest -= 1
  }
  return out
}

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

export function SplitBar({title, total = 360, people, min = 20, step = 5, style, onChange}: SplitBarProps) {
  const MIN = Math.max(0, min)
  const STEP = step > 0 ? step : 5
  const usable = people.length >= 2 && total >= MIN * people.length && total > 0
  const [amounts, setAmounts] = useState<number[]>(() => equalSplit(total, people.length, STEP))
  // Visual amounts chase the logical amounts through a lightly damped
  // spring so a compressed segment bulges/brightens slightly (scaleY
  // capped at +6%): the deformation only signals which side is being
  // squeezed. Displayed numbers always read the clamped logical amounts,
  // so overshoot past the minimum never shows a below-minimum figure.
  // The total stays conserved; every transfer is pairwise.
  const [visual, setVisual] = useState<number[]>(() => equalSplit(total, people.length, STEP))
  const [dragging, setDragging] = useState<number | null>(null)
  const [stretch, setStretch] = useState(0)
  const [detent, setDetent] = useState<{handle: number; tick: number} | null>(null)
  // Transient minimum-limit feedback: which party hit the floor, and via
  // which handle, so the handle can show its at-limit state.
  const [limit, setLimit] = useState<{handle: number; name: string; color: string} | null>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const [barWidth, setBarWidth] = useState(0)
  useEffect(() => {
    const el = barRef.current
    if (!el || typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(() => setBarWidth(el.clientWidth))
    ro.observe(el)
    setBarWidth(el.clientWidth)
    return () => ro.disconnect()
  }, [usable])
  const dragRef = useRef<{handle: number; startX: number; lastX: number; startAmounts: number[]} | null>(null)
  const amountsRef = useRef(amounts)
  amountsRef.current = amounts
  const visualRef = useRef(visual)
  const velocityRef = useRef<number[]>(people.map(() => 0))
  const targetRef = useRef<number[]>(equalSplit(total, people.length, STEP))
  const rafRef = useRef<number | null>(null)
  const detentTimer = useRef<number | undefined>(undefined)
  const limitTimer = useRef<number | undefined>(undefined)
  const showLimit = useCallback((handle: number, name: string, color: string, hold = false) => {
    setLimit({handle, name, color})
    window.clearTimeout(limitTimer.current)
    if (!hold) limitTimer.current = window.setTimeout(() => setLimit(null), 1800)
  }, [])
  const clearLimitSoon = useCallback(() => {
    window.clearTimeout(limitTimer.current)
    limitTimer.current = window.setTimeout(() => setLimit(null), 1600)
  }, [])

  const runSpring = useCallback(() => {
    if (rafRef.current != null) return
    let last = performance.now()
    const frame = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - last) / 1000))
      last = now
      const stiffness = 190
      const damping = 16.5
      let active = false
      const next = visualRef.current.map((value, i) => {
        const diff = targetRef.current[i] - value
        velocityRef.current[i] += (diff * stiffness - velocityRef.current[i] * damping) * dt
        const moved = value + velocityRef.current[i] * dt
        if (Math.abs(diff) > 0.02 || Math.abs(velocityRef.current[i]) > 0.4) active = true
        return moved
      })
      if (!active) {
        visualRef.current = [...targetRef.current]
        velocityRef.current = velocityRef.current.map(() => 0)
        setVisual(visualRef.current)
        rafRef.current = null
        return
      }
      visualRef.current = next
      setVisual(next)
      rafRef.current = requestAnimationFrame(frame)
    }
    rafRef.current = requestAnimationFrame(frame)
  }, [])

  const setTarget = useCallback(
    (target: number[]) => {
      targetRef.current = target
      if (reducedMotion()) {
        visualRef.current = [...target]
        velocityRef.current = velocityRef.current.map(() => 0)
        setVisual(visualRef.current)
        return
      }
      runSpring()
    },
    [runSpring],
  )

  const emit = useCallback(
    (next: number[]) => {
      const record: Record<string, number> = {}
      people.forEach((p, i) => (record[p.id] = next[i]))
      onChange?.({amounts: record, total})
    },
    [onChange, people, total],
  )

  const apply = useCallback(
    (next: number[], handle?: number) => {
      const changed = next.some((v, i) => v !== amountsRef.current[i])
      setAmounts(next)
      amountsRef.current = next
      setTarget(next)
      if (changed) {
        emit(next)
        if (handle != null && !reducedMotion()) {
          setDetent(d => ({handle, tick: (d?.tick ?? 0) + 1}))
          window.clearTimeout(detentTimer.current)
      window.clearTimeout(limitTimer.current)
          detentTimer.current = window.setTimeout(() => setDetent(null), 180)
        }
      }
    },
    [emit, setTarget],
  )

  // Move value between neighbours of a boundary; total is always conserved.
  const moveBoundary = useCallback((handle: number, deltaYuan: number, from: number[]) => {
    const next = [...from]
    const maxGive = next[handle + 1] - MIN
    const maxTake = next[handle] - MIN
    const delta = Math.max(-maxTake, Math.min(maxGive, Math.round(deltaYuan / STEP) * STEP))
    next[handle] += delta
    next[handle + 1] -= delta
    return next
  }, [MIN, STEP])

  const onPointerDown = (handle: number) => (event: React.PointerEvent<HTMLDivElement>) => {
    event.preventDefault()
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      /* synthetic pointers */
    }
    dragRef.current = {handle, startX: event.clientX, lastX: event.clientX, startAmounts: amountsRef.current}
    setDragging(handle)
    setStretch(0)
  }

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    const bar = barRef.current
    if (!drag || !bar) return
    const width = bar.getBoundingClientRect().width
    if (width <= 0) return
    setStretch(Math.max(-14, Math.min(14, event.clientX - drag.lastX)))
    drag.lastX = event.clientX
    const rawDelta = ((event.clientX - drag.startX) / width) * total
    const next = moveBoundary(drag.handle, rawDelta, drag.startAmounts)
    apply(next, drag.handle)
    // Rubber band: dragging past the minimum lets the boundary visually
    // overshoot with resistance; on release the spring snaps it back.
    const applied = next[drag.handle] - drag.startAmounts[drag.handle]
    const excess = rawDelta - applied
    if (Math.abs(excess) > STEP) {
      // Dragging past the floor: name the party that cannot give more.
      showLimit(drag.handle, excess > 0 ? people[drag.handle + 1].name : people[drag.handle].name, excess > 0 ? people[drag.handle + 1].color : people[drag.handle].color, true)
    } else if (limit?.handle === drag.handle) {
      setLimit(null)
    }
    if (Math.abs(excess) > STEP && !reducedMotion()) {
      const over = Math.sign(excess) * Math.min(8, (Math.abs(excess) - STEP) * 0.12)
      const target = [...next]
      target[drag.handle] += over
      target[drag.handle + 1] -= over
      setTarget(target)
    }
  }

  const endDrag = () => {
    dragRef.current = null
    setDragging(null)
    setStretch(0)
    setTarget(amountsRef.current)
    if (limit) clearLimitSoon()
  }

  const onKeyDown = (handle: number) => (event: React.KeyboardEvent) => {
    const unit = event.shiftKey ? STEP * 4 : STEP
    const pair = amountsRef.current[handle] + amountsRef.current[handle + 1]
    let delta = 0
    if (event.key === "ArrowRight" || event.key === "ArrowUp") delta = unit
    else if (event.key === "ArrowLeft" || event.key === "ArrowDown") delta = -unit
    else if (event.key === "Home") delta = MIN - amountsRef.current[handle]
    else if (event.key === "End") delta = pair - MIN - amountsRef.current[handle]
    else return
    event.preventDefault()
    const next = moveBoundary(handle, delta, amountsRef.current)
    const applied = next[handle] - amountsRef.current[handle]
    if (applied !== Math.round(delta / STEP) * STEP && delta !== 0) {
      showLimit(handle, delta > 0 ? people[handle + 1].name : people[handle].name, delta > 0 ? people[handle + 1].color : people[handle].color)
    } else {
      setLimit(null)
    }
    apply(next, handle)
  }

  const equalizePair = (handle: number) => {
    const pair = amountsRef.current[handle] + amountsRef.current[handle + 1]
    const next = [...amountsRef.current]
    next[handle] = Math.max(MIN, Math.min(pair - MIN, Math.round(pair / 2 / STEP) * STEP))
    next[handle + 1] = pair - next[handle]
    setLimit(null)
    apply(next, handle)
  }

  useEffect(() => {
    const next = equalSplit(total, people.length, STEP)
    setAmounts(next)
    amountsRef.current = next
    visualRef.current = [...next]
    velocityRef.current = next.map(() => 0)
    targetRef.current = next
    setVisual(next)
  }, [total, people.length, STEP])

  useEffect(
    () => () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current)
      window.clearTimeout(detentTimer.current)
    },
    [],
  )

  if (!usable) {
    return (
      <div className="msb-root" style={style}>
        <div className="msb-head">
          {title ? <div className="msb-title">{title}</div> : <span />}
          <div className="msb-total" aria-label={`总量 ${total} 元`}>¥{total}</div>
        </div>
        <p className="msb-empty" role="status">
          {people.length < 2
            ? "至少需要两方才能分配"
            : `总量不足以满足每方最低 ¥${MIN}`}
        </p>
      </div>
    )
  }

  return (
    <div className="msb-root" style={style}>
      <div className="msb-head">
        {title ? <div className="msb-title">{title}</div> : <span />}
        <div className="msb-total" aria-label={`总量 ${total} 元`}>
          ¥{total}
        </div>
      </div>

      {(() => {
        const pcts = percentages(amounts, total)
        // A segment narrower than ~104px cannot hold name + amount + pct;
        // its label moves below the bar instead of being clipped inside.
        const segPx = visual.map(v => (barWidth > 0 ? (v / total) * barWidth : (v / total) * 480))
        const narrow = segPx.map(px => px < 104)
        // Outside labels centred on their segment, clamped into the bar;
        // labels that would collide drop to a second row.
        let lastRight = -Infinity
        const outside = people.map((person, i) => {
          if (!narrow[i]) return null
          const start = visual.slice(0, i).reduce((a, b) => a + b, 0)
          const centre = ((start + visual[i] / 2) / total) * 100
          const row = centre - lastRight < 24 ? 1 : 0
          if (row === 0) lastRight = centre
          return {person, i, centre, row}
        })
        const rows = outside.some(o => o?.row === 1) ? 2 : outside.some(Boolean) ? 1 : 0
        // Handles closer than a grip width stagger vertically + in z-order
        // so both stay grabbable when a segment is squeezed to the floor.
        const handleLeft = people.slice(0, -1).map((_, h) =>
          (visual.slice(0, h + 1).reduce((a, b) => a + b, 0) / total) * 100,
        )
        const crowded = handleLeft.map((left, h) => {
          const px = (pct: number) => (barWidth > 0 ? (pct / 100) * barWidth : pct * 4.8)
          const prev = h > 0 ? px(left - handleLeft[h - 1]) : Infinity
          const next = h < handleLeft.length - 1 ? px(handleLeft[h + 1] - left) : Infinity
          return Math.min(prev, next) < 40
        })
        return (
          <>
            <div
              className="msb-bar"
              ref={barRef}
              role="group"
              aria-label={`可分配总量条，总量 ${total} 元，拖动把手重新分配`}
              style={rows ? {marginBottom: rows * 24 + 6} : undefined}
            >
              <div className="msb-track">
                {people.map((person, i) => {
                  const pct = (visual[i] / total) * 100
                  // Strain: how far the visual segment lags its logical size.
                  // The track clips the bar ends, so the squeeze reads as a
                  // slight brightening plus the bulge inside the clip.
                  const strain = Math.max(-1, Math.min(1, (visual[i] - amounts[i]) / 90))
                  return (
                    <div
                      key={person.id}
                      className={`msb-segment${narrow[i] ? " is-narrow" : ""}`}
                      style={
                        {
                          width: `${pct}%`,
                          "--msb-c": person.color,
                          transform: `scaleY(${1 + Math.abs(strain) * 0.06})`,
                          filter: strain ? `brightness(${1 + Math.abs(strain) * 0.14})` : undefined,
                        } as React.CSSProperties
                      }
                      data-person={person.id}
                    >
                      {!narrow[i] && (
                        <>
                          <span className="msb-seg-name">{person.name}</span>
                          <span className="msb-seg-amount">
                            ¥{amounts[i]}
                            <small className="msb-seg-pct">{pcts[i]}%</small>
                          </span>
                        </>
                      )}
                    </div>
                  )
                })}
              </div>
              {outside.map(
                o =>
                  o && (
                    <span
                      key={o.person.id}
                      className="msb-outside"
                      data-outside={o.person.id}
                      style={
                        {
                          left: `${Math.max(9, Math.min(91, o.centre))}%`,
                          top: `calc(100% + ${8 + o.row * 24}px)`,
                          "--msb-c": o.person.color,
                        } as React.CSSProperties
                      }
                    >
                      <i aria-hidden="true" />
                      {o.person.name} ¥{amounts[o.i]} {pcts[o.i]}%
                    </span>
                  ),
              )}
              {people.slice(0, -1).map((person, handle) => {
                const left = handleLeft[handle]
                const isDetent = detent?.handle === handle
                const offsetY = crowded[handle] ? (handle % 2 === 0 ? -17 : 17) : 0
                return (
                  <div
                    key={person.id}
                    className={`msb-handle${dragging === handle ? " is-dragging" : ""}${isDetent ? " is-detent" : ""}${limit?.handle === handle ? " is-limit" : ""}${crowded[handle] ? " is-crowded" : ""}`}
                    style={
                      {
                        left: `${left}%`,
                        top: `calc(50% + ${offsetY}px)`,
                        zIndex: dragging === handle ? 5 : crowded[handle] ? 3 + (handle % 2) : 2,
                        "--msb-limit-c": limit?.handle === handle ? limit.color : undefined,
                      } as React.CSSProperties
                    }
                    role="slider"
                    tabIndex={0}
                    aria-label={`${people[handle].name}与${people[handle + 1].name}之间的分界，${people[handle].name}占 ${amounts[handle]} 元`}
                    aria-valuemin={MIN}
                    aria-valuemax={amounts[handle] + amounts[handle + 1] - MIN}
                    aria-valuenow={amounts[handle]}
                    aria-valuetext={`${people[handle].name} ¥${amounts[handle]}，${people[handle + 1].name} ¥${amounts[handle + 1]}${amounts[handle] <= MIN ? `，${people[handle].name}已到最低 ¥${MIN}` : amounts[handle + 1] <= MIN ? `，${people[handle + 1].name}已到最低 ¥${MIN}` : ""}`}
                    data-handle={handle}
                    onPointerDown={onPointerDown(handle)}
                    onPointerMove={onPointerMove}
                    onPointerUp={endDrag}
                    onPointerCancel={endDrag}
                    onKeyDown={onKeyDown(handle)}
                    onDoubleClick={() => equalizePair(handle)}
                  >
                    <span
                      className="msb-grip"
                      aria-hidden="true"
                      key={isDetent ? detent.tick : "idle"}
                      style={
                        dragging === handle
                          ? {transform: `scale(1.08) scaleX(${1 + Math.abs(stretch) / 90}) rotate(${stretch * 0.2}deg)`}
                          : undefined
                      }
                    >
                      <i />
                      <i />
                    </span>
                  </div>
                )
              })}
            </div>
          </>
        )
      })()}

      <div className="msb-foot">
        <span className="msb-limit-note" aria-live="polite" style={limit ? {color: limit.color} : undefined}>
          {limit ? `${limit.name} 已到最低 ¥${MIN}` : ""}
        </span>
        <button
          type="button"
          className="msb-btn"
          onClick={() => {
            setLimit(null)
            apply(equalSplit(total, people.length, STEP))
          }}
        >
          平均分配
        </button>
      </div>
    </div>
  )
}
