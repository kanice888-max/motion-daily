import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react"
import "./bead-count.css"

/** One labelled counting row, e.g. a shelf zone, a class group, a QC line. */
export interface BeadCountRow {
  /** Stable id echoed back in onChange.rowIds. Defaults to `row-<index>`. */
  id?: string
  /** Visible row label; also used in each bead's aria-label. */
  label: string
  /** Beads in this row (1–20). Falls back to the beadsPerRow prop. */
  beads?: number
  /** Row colour; overrides the --bc-row-1…5 variables for this row only. */
  color?: string
}

export interface BeadCountChange {
  /** Total counted beads across all rows. */
  value: number
  /** Counted beads per row, in row order. */
  rows: number[]
  /** Row ids, in row order. */
  rowIds: string[]
}

export interface BeadCountProps {
  title?: string
  /**
   * Row configuration. Pass labelled rows for real use; a plain number keeps
   * the old behaviour (that many rows labelled 第 1 排 / 第 2 排 …).
   */
  rows?: BeadCountRow[] | number
  /** Default beads per row when a row does not set its own. Default 10. */
  beadsPerRow?: number
  /** Controlled counted-beads-per-row. Omit for uncontrolled. */
  value?: number[]
  /** Initial counted-beads-per-row when uncontrolled. Default all zero. */
  defaultValue?: number[]
  onChange?: (change: BeadCountChange) => void
  /** Host theme overrides, e.g. scoped --bc-* CSS variables. */
  style?: CSSProperties
  clearLabel?: string
  fillLabel?: string
}

interface NormalizedRow {
  id: string
  label: string
  beads: number
  color?: string
}

const clampBeads = (n: number) => Math.min(20, Math.max(1, Math.round(n) || 1))

function normalizeRows(
  rows: BeadCountRow[] | number | undefined,
  beadsPerRow: number,
): NormalizedRow[] {
  const fallback = clampBeads(beadsPerRow)
  if (Array.isArray(rows) && rows.length > 0) {
    return rows.map((row, r) => ({
      id: row.id ?? `row-${r}`,
      label: row.label,
      beads: clampBeads(row.beads ?? fallback),
      color: row.color,
    }))
  }
  const count = typeof rows === "number" ? Math.min(12, Math.max(1, Math.round(rows) || 1)) : 4
  return Array.from({ length: count }, (_, r) => ({
    id: `row-${r}`,
    label: `第 ${r + 1} 排`,
    beads: fallback,
  }))
}

/** Counts -> bead sides. Counted beads form the left cluster (prefix). */
function countsToLeft(config: NormalizedRow[], counts: number[] | undefined): boolean[][] {
  return config.map((row, r) => {
    const counted = Math.min(row.beads, Math.max(0, Math.round(counts?.[r] ?? 0)))
    return Array.from({ length: row.beads }, (_, i) => i < counted)
  })
}

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

export function BeadCount({
  title = "计数",
  rows,
  beadsPerRow = 10,
  value,
  defaultValue,
  onChange,
  style,
  clearLabel = "清零",
  fillLabel = "拨满",
}: BeadCountProps) {
  const config = useMemo(() => normalizeRows(rows, beadsPerRow), [rows, beadsPerRow])
  const configKey = config.map(row => `${row.id}:${row.beads}`).join("|")
  const hintId = useId()

  // left[r][i] === true means bead i of row r sits in the counted (left) cluster.
  const [innerLeft, setInnerLeft] = useState<boolean[][]>(() => countsToLeft(config, defaultValue))
  const left = useMemo(
    () => (value !== undefined ? countsToLeft(config, value) : innerLeft),
    [config, value, innerLeft],
  )
  const safeLeft = useMemo<boolean[][]>(
    () =>
      config.map((row, r) =>
        Array.from({ length: row.beads }, (_, i) => left[r]?.[i] ?? false),
      ),
    [config, left],
  )

  const spacingOf = useCallback((r: number) => 94 / config[r].beads, [config])
  const slotX = useCallback(
    (state: boolean[][], r: number, i: number) => {
      const spacing = spacingOf(r)
      const leftIdx = state[r].slice(0, i + 1).filter(Boolean).length - 1
      const rightIdx = state[r].slice(i).filter(v => !v).length - 1
      return state[r][i] ? (leftIdx + 0.5) * spacing : 100 - (rightIdx + 0.5) * spacing
    },
    [spacingOf],
  )
  const targets = useCallback(
    (state: boolean[][]) => state.map((row, r) => row.map((_, i) => slotX(state, r, i))),
    [slotX],
  )

  const [visual, setVisual] = useState<number[][]>(() => targets(safeLeft))
  const visualRef = useRef(visual)
  const velocityRef = useRef<number[][]>(safeLeft.map(row => row.map(() => 0)))
  const targetRef = useRef(targets(safeLeft))
  const rafRef = useRef<number | null>(null)
  const dragRef = useRef<{
    r: number; i: number; startX: number; lastX: number; lastT: number; vx: number; moved: boolean
  } | null>(null)
  const [dragging, setDragging] = useState<string | null>(null)
  const trackRefs = useRef<(HTMLDivElement | null)[]>([])
  const beadRefs = useRef<(HTMLButtonElement | null)[][]>([])
  // Roving tabindex: exactly one bead per row is a Tab stop.
  const [focusCol, setFocusCol] = useState<number[]>(() => config.map(() => 0))

  const runSpring = useCallback(() => {
    if (rafRef.current != null) return
    let last = performance.now()
    const step = (now: number) => {
      const dt = Math.min(32, now - last) / 1000
      last = now
      let active = false
      const next = visualRef.current.map((row, r) =>
        row.map((x, i) => {
          const target = targetRef.current[r]?.[i] ?? x
          const v = velocityRef.current[r]?.[i] ?? 0
          // Spatial spring in % units. Damping is high enough that a bead
          // settles into the cluster with one small clack, not a jiggle show.
          const accel = (target - x) * 140 - v * 17
          const nv = v + accel * dt
          if (velocityRef.current[r]) velocityRef.current[r][i] = nv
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

  const settleTo = useCallback(
    (state: boolean[][]) => {
      targetRef.current = targets(state)
      if (reducedMotion()) {
        visualRef.current = targetRef.current
        velocityRef.current = state.map(row => row.map(() => 0))
        setVisual(targetRef.current)
      } else {
        runSpring()
      }
    },
    [runSpring, targets],
  )

  // Keep the picture in sync when the host changes value / rows.
  const firstSync = useRef(true)
  useEffect(() => {
    if (firstSync.current) {
      firstSync.current = false
      return
    }
    if (dragRef.current) return
    if (visualRef.current.length !== config.length ||
        visualRef.current.some((row, r) => row.length !== config[r].beads)) {
      visualRef.current = targets(safeLeft)
      velocityRef.current = safeLeft.map(row => row.map(() => 0))
      setVisual(visualRef.current)
    }
    settleTo(safeLeft)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [configKey, value])

  const applyState = useCallback(
    (next: boolean[][]) => {
      const rowCounts = next.map(row => row.filter(Boolean).length)
      const prevCounts = safeLeft.map(row => row.filter(Boolean).length)
      if (rowCounts.every((n, r) => n === prevCounts[r])) {
        settleTo(safeLeft)
        return
      }
      if (value === undefined) setInnerLeft(next)
      settleTo(next)
      onChange?.({
        value: rowCounts.reduce((a, b) => a + b, 0),
        rows: rowCounts,
        rowIds: config.map(row => row.id),
      })
    },
    [config, onChange, safeLeft, settleTo, value],
  )

  const setBead = useCallback(
    (r: number, i: number, toLeft: boolean) => {
      if (safeLeft[r][i] === toLeft) return
      applyState(safeLeft.map((row, rr) => row.map((v, ii) => (rr === r && ii === i ? toLeft : v))))
    },
    [applyState, safeLeft],
  )

  /** +/- steppers and +/- keys: count one more / one fewer bead in a row. */
  const stepRow = useCallback(
    (r: number, delta: 1 | -1) => {
      const row = safeLeft[r]
      const i = delta > 0 ? row.indexOf(false) : row.lastIndexOf(true)
      if (i < 0) return
      setBead(r, i, delta > 0)
    },
    [safeLeft, setBead],
  )

  const pointerPct = (r: number, clientX: number) => {
    const rect = trackRefs.current[r]?.getBoundingClientRect()
    if (!rect) return 50
    return Math.min(96, Math.max(4, ((clientX - rect.left) / rect.width) * 100))
  }

  const onPointerDown = (r: number, i: number) => (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture?.(e.pointerId)
    dragRef.current = { r, i, startX: e.clientX, lastX: e.clientX, lastT: performance.now(), vx: 0, moved: false }
    setDragging(`${r}-${i}`)
    setFocusCol(prev => prev.map((c, rr) => (rr === r ? i : c)))
    targetRef.current = targets(safeLeft)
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
    const base = targets(safeLeft)
    const spacing = spacingOf(r)
    base[r] = base[r].map((slot, ii) => {
      if (ii === i) return x
      const overlap = spacing - Math.abs(slot - x)
      return overlap > 0 ? slot + Math.sign(slot - x || 1) * overlap * 0.55 : slot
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
      setBead(r, i, !safeLeft[r][i])
      return
    }
    const x = pointerPct(r, e.clientX)
    const toLeft = Math.abs(drag.vx) > 0.09 ? drag.vx < 0 : x < 50
    if (safeLeft[r][i] === toLeft) {
      settleTo(safeLeft)
    } else {
      if (velocityRef.current[r]) {
        velocityRef.current[r][i] = Math.max(-180, Math.min(180, drag.vx * 1000))
      }
      setBead(r, i, toLeft)
    }
  }
  /** Pointer cancel / Escape: revert to the pre-drag state, no flip, no callback. */
  const cancelDrag = (r: number, i: number) => () => {
    const drag = dragRef.current
    if (!drag || drag.r !== r || drag.i !== i) return
    dragRef.current = null
    setDragging(null)
    settleTo(safeLeft)
  }

  useEffect(() => () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }, [])

  const focusBead = (r: number, i: number) => {
    const rr = Math.min(config.length - 1, Math.max(0, r))
    const ii = Math.min(config[rr].beads - 1, Math.max(0, i))
    setFocusCol(prev => prev.map((c, row) => (row === rr ? ii : c)))
    beadRefs.current[rr]?.[ii]?.focus()
  }

  const onBeadKeyDown = (r: number, i: number) => (e: React.KeyboardEvent<HTMLButtonElement>) => {
    switch (e.key) {
      case "ArrowLeft": e.preventDefault(); focusBead(r, i - 1); break
      case "ArrowRight": e.preventDefault(); focusBead(r, i + 1); break
      case "ArrowUp": e.preventDefault(); focusBead(r - 1, i); break
      case "ArrowDown": e.preventDefault(); focusBead(r + 1, i); break
      case "Home": e.preventDefault(); focusBead(r, 0); break
      case "End": e.preventDefault(); focusBead(r, config[r].beads - 1); break
      case "+": case "=": e.preventDefault(); stepRow(r, 1); break
      case "-": case "_": e.preventDefault(); stepRow(r, -1); break
      case "Escape": cancelDrag(r, i)(); break
      // Space / Enter keep native button activation (onClick, detail === 0).
    }
  }

  const rowCounts = safeLeft.map(row => row.filter(Boolean).length)
  const total = rowCounts.reduce((a, b) => a + b, 0)
  const capacity = config.reduce((a, row) => a + row.beads, 0)
  const fill = (toLeft: boolean) => applyState(safeLeft.map(row => row.map(() => toLeft)))

  return (
    <div className="bc-stage" style={style}>
      <div className="bc-head">
        <div className="bc-title">{title}</div>
        <div className="bc-readout" aria-live="polite" aria-label={`总计 ${total} / ${capacity}`}>
          <span className="bc-value">{total}</span>
          <span className="bc-unit">/ {capacity}</span>
        </div>
      </div>
      <p className="bc-sr-only" id={hintId}>
        每排一个 Tab 停靠点；方向键在珠子与排之间移动，空格或回车翻转当前珠子，
        加号和减号增减本排计数；也可以点按或拖动珠子，拨到左边即计数。
      </p>
      <div className="bc-frame">
        {config.map((row, r) => {
          const count = rowCounts[r]
          const full = count >= row.beads
          const empty = count <= 0
          const rowStyle = {
            "--bc-row-color": row.color ?? `var(--bc-row-${(r % 5) + 1})`,
          } as CSSProperties
          return (
            <div className="bc-row" key={row.id} style={rowStyle}>
              <span className="bc-rowlabel" title={row.label}>{row.label}</span>
              <div
                className="bc-track"
                role="group"
                aria-label={`${row.label}：已计数 ${count} / ${row.beads}${full ? "，已满" : empty ? "，已空" : ""}`}
                ref={el => { trackRefs.current[r] = el }}
              >
                <span className="bc-divider" aria-hidden="true" />
                {safeLeft[r].map((isLeft, i) => (
                  <button
                    key={i}
                    ref={el => {
                      if (!beadRefs.current[r]) beadRefs.current[r] = []
                      beadRefs.current[r][i] = el
                    }}
                    type="button"
                    tabIndex={Math.min(focusCol[r] ?? 0, row.beads - 1) === i ? 0 : -1}
                    className={`bc-bead${isLeft ? " bc-counted" : ""}${dragging === `${r}-${i}` ? " bc-dragging" : ""}`}
                    style={{ left: `${visual[r]?.[i] ?? slotX(safeLeft, r, i)}%` }}
                    aria-pressed={isLeft}
                    aria-describedby={hintId}
                    aria-label={`${row.label}第 ${i + 1} 颗，${isLeft ? "已计数" : "未计数"}（本排 ${count} / ${row.beads}）`}
                    onFocus={() => setFocusCol(prev => prev.map((c, rr) => (rr === r ? i : c)))}
                    onPointerDown={onPointerDown(r, i)}
                    onPointerMove={onPointerMove(r, i)}
                    onPointerUp={endDrag(r, i)}
                    onPointerCancel={cancelDrag(r, i)}
                    onKeyDown={onBeadKeyDown(r, i)}
                    onClick={e => { if (e.detail === 0) setBead(r, i, !safeLeft[r][i]) }}
                  />
                ))}
              </div>
              <span className="bc-rowcount" aria-hidden="true">
                {count}<span className="bc-rowmax">/{row.beads}</span>
              </span>
              <span className="bc-steppers">
                <button
                  type="button"
                  tabIndex={-1}
                  disabled={empty}
                  aria-label={`${row.label}减一${empty ? "（已空）" : ""}`}
                  onClick={() => stepRow(r, -1)}
                >−</button>
                <button
                  type="button"
                  tabIndex={-1}
                  disabled={full}
                  aria-label={`${row.label}加一${full ? "（已满）" : ""}`}
                  onClick={() => stepRow(r, 1)}
                >+</button>
              </span>
            </div>
          )
        })}
      </div>
      <div className="bc-actions">
        <button
          type="button"
          disabled={total <= 0}
          aria-label={`${clearLabel}${total <= 0 ? "（已全部清零）" : ""}`}
          onClick={() => fill(false)}
        >{clearLabel}</button>
        <button
          type="button"
          disabled={total >= capacity}
          aria-label={`${fillLabel}${total >= capacity ? "（已全部拨满）" : ""}`}
          onClick={() => fill(true)}
        >{fillLabel}</button>
      </div>
    </div>
  )
}
