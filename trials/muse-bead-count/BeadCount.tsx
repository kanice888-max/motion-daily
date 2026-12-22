import {useCallback, useEffect, useRef, useState} from "react"
import "./bead-count.css"

export type BeadCountChange = {value: number; rows: number[]}

type Props = {
  title?: string
  rows?: number
  beadsPerRow?: number
  defaultValue?: number[]
  onChange?: (change: BeadCountChange) => void
}

const ROW_COLORS = ["#e4572e", "#f0a832", "#2f9e6e", "#5b83d6", "#9b5de5"]
const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

export function BeadCount({
  title = "Bead Count",
  rows = 4,
  beadsPerRow = 10,
  defaultValue = [3, 5, 2, 6],
  onChange,
}: Props) {
  // left[r][i] === true means bead i of row r sits in the counted (left) cluster.
  const [left, setLeft] = useState<boolean[][]>(() =>
    Array.from({length: rows}, (_, r) =>
      Array.from({length: beadsPerRow}, (_, i) => i < (defaultValue[r] ?? 0)),
    ),
  )
  const spacing = 84 / beadsPerRow // clusters hug the ends, leaving a visible middle gap
  const slotX = useCallback(
    (state: boolean[][], r: number, i: number) => {
      const leftIdx = state[r].slice(0, i + 1).filter(Boolean).length - 1
      const rightIdx = state[r].slice(i).filter(v => !v).length - 1
      return state[r][i]
        ? (leftIdx + 0.5) * spacing
        : 100 - (rightIdx + 0.5) * spacing
    },
    [spacing],
  )
  const targets = useCallback(
    (state: boolean[][]) => state.map((row, r) => row.map((_, i) => slotX(state, r, i))),
    [slotX],
  )
  const [visual, setVisual] = useState<number[][]>(() => targets(left))
  const visualRef = useRef(visual)
  const velocityRef = useRef<number[][]>(left.map(row => row.map(() => 0)))
  const targetRef = useRef(targets(left))
  const rafRef = useRef<number | null>(null)
  const dragRef = useRef<{
    r: number; i: number; startX: number; lastX: number; lastT: number; vx: number; moved: boolean
  } | null>(null)
  const [dragging, setDragging] = useState<string | null>(null)
  const trackRefs = useRef<(HTMLDivElement | null)[]>([])

  const runSpring = useCallback(() => {
    if (rafRef.current != null) return
    let last = performance.now()
    const step = (now: number) => {
      const dt = Math.min(32, now - last) / 1000
      last = now
      let active = false
      const next = visualRef.current.map((row, r) =>
        row.map((x, i) => {
          const target = targetRef.current[r][i]
          const v = velocityRef.current[r][i]
          // Expressive spatial spring (stiffness/damping in % units):
          // overshoots a little so beads clack into the cluster and jiggle neighbours.
          const accel = (target - x) * 140 - v * 13
          const nv = v + accel * dt
          velocityRef.current[r][i] = nv
          const nx = x + nv * dt
          if (Math.abs(target - nx) > 0.02 || Math.abs(nv) > 0.05) active = true
          return nx
        }),
      )
      visualRef.current = next
      setVisual(next)
      rafRef.current = active ? requestAnimationFrame(step) : null
    }
    rafRef.current = requestAnimationFrame(step)
  }, [])

  const applyState = useCallback(
    (next: boolean[][]) => {
      setLeft(next)
      targetRef.current = targets(next)
      if (reducedMotion()) {
        visualRef.current = targetRef.current
        velocityRef.current = next.map(row => row.map(() => 0))
        setVisual(targetRef.current)
      } else {
        runSpring()
      }
      const rowCounts = next.map(row => row.filter(Boolean).length)
      onChange?.({value: rowCounts.reduce((a, b) => a + b, 0), rows: rowCounts})
    },
    [onChange, runSpring, targets],
  )

  const setBead = useCallback(
    (r: number, i: number, toLeft: boolean) => {
      if (left[r][i] === toLeft) return
      const next = left.map((row, rr) => row.map((v, ii) => (rr === r && ii === i ? toLeft : v)))
      applyState(next)
    },
    [applyState, left],
  )

  const pointerPct = (r: number, clientX: number) => {
    const rect = trackRefs.current[r]?.getBoundingClientRect()
    if (!rect) return 50
    return Math.min(96, Math.max(4, ((clientX - rect.left) / rect.width) * 100))
  }

  const onPointerDown = (r: number, i: number) => (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture?.(e.pointerId)
    dragRef.current = {r, i, startX: e.clientX, lastX: e.clientX, lastT: performance.now(), vx: 0, moved: false}
    setDragging(`${r}-${i}`)
    targetRef.current = targets(left)
    targetRef.current[r][i] = pointerPct(r, e.clientX)
    if (!reducedMotion()) runSpring()
  }
  const onPointerMove = (r: number, i: number) => (e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current
    if (!drag || drag.r !== r || drag.i !== i) return
    const now = performance.now()
    const rect = trackRefs.current[r]?.getBoundingClientRect()
    if (rect && now > drag.lastT) {
      drag.vx = ((e.clientX - drag.lastX) / rect.width) * 100 / (now - drag.lastT)
    }
    drag.lastX = e.clientX
    drag.lastT = now
    if (Math.abs(e.clientX - drag.startX) > 4) drag.moved = true
    const x = pointerPct(r, e.clientX)
    // Collision push: neighbours yield as the dragged bead shoulders into them.
    const base = targets(left)
    base[r] = base[r].map((slot, ii) => {
      if (ii === i) return x
      const overlap = spacing - Math.abs(slot - x)
      return overlap > 0 ? slot + Math.sign(slot - x || 1) * overlap * 0.85 : slot
    })
    targetRef.current = base
    if (reducedMotion()) {
      visualRef.current = base
      setVisual(base)
    } else runSpring()
  }
  const endDrag = (r: number, i: number) => (e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current
    if (!drag || drag.r !== r || drag.i !== i) return
    dragRef.current = null
    setDragging(null)
    if (!drag.moved) {
      setBead(r, i, !left[r][i]) // a plain tap flips the bead across
      return
    }
    const x = pointerPct(r, e.clientX)
    const toLeft = Math.abs(drag.vx) > 0.09 ? drag.vx < 0 : x < 50
    if (left[r][i] === toLeft) {
      targetRef.current = targets(left)
      if (reducedMotion()) { visualRef.current = targetRef.current; setVisual(targetRef.current) }
      else runSpring()
    } else {
      // Carry flick velocity into the spring so a thrown bead slams the cluster.
      velocityRef.current[r][i] = Math.max(-260, Math.min(260, drag.vx * 1000))
      setBead(r, i, toLeft)
    }
  }

  useEffect(() => () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }, [])

  const rowCounts = left.map(row => row.filter(Boolean).length)
  const value = rowCounts.reduce((a, b) => a + b, 0)
  const fill = (toLeft: boolean) =>
    applyState(left.map(row => row.map(() => toLeft)))

  return (
    <div className="bc-stage">
      <div className="bc-head">
        <div>
          <div className="bc-title">{title}</div>
          <div className="bc-hint">把珠子拨到左边计数 · 甩动会撞进珠串 · 点一下也能翻过去</div>
        </div>
        <div className="bc-readout" aria-live="polite">
          <span className="bc-value">{value}</span>
          <span className="bc-unit">/ {rows * beadsPerRow}</span>
        </div>
      </div>
      <div className="bc-frame">
        {left.map((row, r) => (
          <div className="bc-row" key={r}>
            <div
              className="bc-track"
              ref={el => { trackRefs.current[r] = el }}
            >
              <span className="bc-divider" />
              {row.map((isLeft, i) => (
                <button
                  key={i}
                  type="button"
                  className={`bc-bead${isLeft ? " bc-counted" : ""}${dragging === `${r}-${i}` ? " bc-dragging" : ""}`}
                  style={{
                    left: `${visual[r][i]}%`,
                    background: `radial-gradient(circle at 32% 28%, #ffffffcc, transparent 42%), radial-gradient(circle at 50% 50%, ${ROW_COLORS[r % ROW_COLORS.length]}, ${ROW_COLORS[r % ROW_COLORS.length]} 78%)`,
                  }}
                  aria-pressed={isLeft}
                  aria-label={`第 ${r + 1} 排第 ${i + 1} 颗珠子，${isLeft ? "已计数" : "未计数"}`}
                  onPointerDown={onPointerDown(r, i)}
                  onPointerMove={onPointerMove(r, i)}
                  onPointerUp={endDrag(r, i)}
                  onPointerCancel={endDrag(r, i)}
                  onKeyDown={e => {
                    if (e.key === "ArrowLeft") { e.preventDefault(); setBead(r, i, true) }
                    if (e.key === "ArrowRight") { e.preventDefault(); setBead(r, i, false) }
                  }}
                  onClick={e => { if (e.detail === 0) setBead(r, i, !left[r][i]) }}
                />
              ))}
            </div>
            <span className="bc-rowcount">{rowCounts[r]}</span>
          </div>
        ))}
      </div>
      <div className="bc-actions">
        <button type="button" onClick={() => fill(false)}>清零</button>
        <button type="button" onClick={() => fill(true)}>拨满</button>
      </div>
    </div>
  )
}
