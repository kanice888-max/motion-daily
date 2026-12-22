import {useCallback, useEffect, useRef, useState} from "react"
import "./split-bar.css"

export type SplitPerson = {id: string; name: string; color: string}
export type SplitChange = {amounts: Record<string, number>; total: number}

type Props = {
  title?: string
  total?: number
  people?: SplitPerson[]
  onChange?: (change: SplitChange) => void
}

const DEFAULT_PEOPLE: SplitPerson[] = [
  {id: "me", name: "A", color: "#2f9e6e"},
  {id: "lin", name: "B", color: "#f0a832"},
  {id: "zhe", name: "C", color: "#5b83d6"},
]
const MIN = 20
const STEP = 5

function equalSplit(total: number, count: number): number[] {
  const base = Math.floor(total / count / STEP) * STEP
  const amounts = Array.from({length: count}, () => base)
  let rest = total - base * count
  let i = 0
  while (rest >= STEP) {
    amounts[i % count] += STEP
    rest -= STEP
    i++
  }
  if (rest > 0) amounts[0] += rest
  return amounts
}

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

export function SplitBar({title, total = 360, people = DEFAULT_PEOPLE, onChange}: Props) {
  const [amounts, setAmounts] = useState<number[]>(() => equalSplit(total, people.length))
  // Visual amounts chase the logical amounts through an under-damped spring:
  // segments squeeze, bulge and settle like jelly, numbers roll, and the
  // total stays conserved because every transfer is pairwise.
  const [visual, setVisual] = useState<number[]>(() => equalSplit(total, people.length))
  const [dragging, setDragging] = useState<number | null>(null)
  const [stretch, setStretch] = useState(0)
  const [detent, setDetent] = useState<{handle: number; tick: number} | null>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{handle: number; startX: number; lastX: number; startAmounts: number[]} | null>(null)
  const amountsRef = useRef(amounts)
  amountsRef.current = amounts
  const visualRef = useRef(visual)
  const velocityRef = useRef<number[]>(people.map(() => 0))
  const targetRef = useRef<number[]>(equalSplit(total, people.length))
  const rafRef = useRef<number | null>(null)
  const detentTimer = useRef<number | undefined>(undefined)

  const runSpring = useCallback(() => {
    if (rafRef.current != null) return
    let last = performance.now()
    const frame = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - last) / 1000))
      last = now
      const stiffness = 190
      const damping = 13.5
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
  }, [])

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
    if (Math.abs(excess) > STEP && !reducedMotion()) {
      const over = Math.sign(excess) * Math.min(16, (Math.abs(excess) - STEP) * 0.22)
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
  }

  const onKeyDown = (handle: number) => (event: React.KeyboardEvent) => {
    const unit = event.shiftKey ? STEP * 4 : STEP
    let delta = 0
    if (event.key === "ArrowRight" || event.key === "ArrowUp") delta = unit
    else if (event.key === "ArrowLeft" || event.key === "ArrowDown") delta = -unit
    else return
    event.preventDefault()
    apply(moveBoundary(handle, delta, amountsRef.current), handle)
  }

  const equalizePair = (handle: number) => {
    const pair = amountsRef.current[handle] + amountsRef.current[handle + 1]
    const next = [...amountsRef.current]
    next[handle] = Math.round(pair / 2 / STEP) * STEP
    next[handle + 1] = pair - next[handle]
    apply(next, handle)
  }

  useEffect(() => {
    const next = equalSplit(total, people.length)
    setAmounts(next)
    amountsRef.current = next
    visualRef.current = [...next]
    velocityRef.current = next.map(() => 0)
    targetRef.current = next
    setVisual(next)
  }, [total, people.length])

  useEffect(
    () => () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current)
      window.clearTimeout(detentTimer.current)
    },
    [],
  )

  return (
    <div className="msb-root">
      <div className="msb-head">
        <div className="msb-title">{title ?? "Split Bar"}</div>
        <div className="msb-total" aria-label={`总量 ${total} 元`}>
          <span className="msb-total-label">总量</span>¥{total}
        </div>
      </div>

      <div className="msb-bar" ref={barRef} role="group" aria-label={`可分配总量条，总量 ${total} 元，拖动把手重新分配`}>
        {people.map((person, i) => {
          const pct = (visual[i] / total) * 100
          // Strain: how far the visual segment lags its logical size.
          // Compressed segments bulge taller, stretched ones go thinner.
          const strain = Math.max(-1, Math.min(1, (visual[i] - amounts[i]) / 55))
          return (
            <div
              key={person.id}
              className={`msb-segment${pct < 11 ? " is-narrow" : ""}`}
              style={
                {
                  width: `${pct}%`,
                  "--msb-c": person.color,
                  transform: `scaleY(${1 + Math.abs(strain) * 0.17})`,
                } as React.CSSProperties
              }
              data-person={person.id}
            >
              <span className="msb-seg-name">{person.name}</span>
              <span className="msb-seg-amount">¥{Math.round(visual[i])}</span>
            </div>
          )
        })}
        {people.slice(0, -1).map((person, handle) => {
          const left = (visual.slice(0, handle + 1).reduce((a, b) => a + b, 0) / total) * 100
          const isDetent = detent?.handle === handle
          return (
            <div
              key={person.id}
              className={`msb-handle${dragging === handle ? " is-dragging" : ""}${isDetent ? " is-detent" : ""}`}
              style={{left: `${left}%`}}
              role="slider"
              tabIndex={0}
              aria-label={`${people[handle].name}与${people[handle + 1].name}之间的分界，${people[handle].name}占 ${amounts[handle]} 元`}
              aria-valuemin={MIN}
              aria-valuemax={total - MIN * (people.length - 1)}
              aria-valuenow={amounts[handle]}
              aria-valuetext={`${people[handle].name} ¥${amounts[handle]}，${people[handle + 1].name} ¥${amounts[handle + 1]}`}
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
                    ? {transform: `scale(1.18) scaleX(${1 + Math.abs(stretch) / 46}) rotate(${stretch * 0.45}deg)`}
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

      <div className="msb-readouts" aria-hidden="true">
        {people.map((person, i) => (
          <div key={person.id} className="msb-readout">
            <span className="msb-dot" style={{background: person.color}} />
            <span className="msb-readout-name">{person.name}</span>
            <span className="msb-readout-amount">¥{amounts[i]}</span>
            <span className="msb-readout-pct">{Math.round((amounts[i] / total) * 100)}%</span>
          </div>
        ))}
      </div>

      <div className="msb-foot">
        <span className="msb-hint">拖动把手重新分配 · 双击平分 · 总额不变</span>
        <button type="button" className="msb-btn" onClick={() => apply(equalSplit(total, people.length))}>
          平均分配
        </button>
      </div>
    </div>
  )
}
