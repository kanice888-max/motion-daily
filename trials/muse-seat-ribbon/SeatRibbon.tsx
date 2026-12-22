import {Fragment, useCallback, useEffect, useMemo, useRef, useState} from "react"
import "./seat-ribbon.css"

export interface SeatPick {
  row: string
  seat: number
  label: string
  price: number
}

export interface SeatRibbonChange {
  seats: SeatPick[]
  total: number
  party: number
  confirmed: boolean
  orphans: string[]
}

interface SeatRibbonProps {
  title?: string
  cinema?: string
  showtime?: string
  defaultParty?: number
  onChange?: (change: SeatRibbonChange) => void
}

const ROWS = ["A", "B", "C", "D", "E", "F", "G", "H"]
const SEATS_PER_ROW = 14
const AISLE_AFTER = [3, 11]
const SEGMENTS: Array<[number, number]> = [[1, 3], [4, 11], [12, 14]]
const TAKEN = new Set([
  "A5", "A6", "A9", "B4", "B10", "B11", "C3", "C7", "C12",
  "D6", "D7", "D13", "E5", "E10", "F4", "F11", "F12",
  "G8", "G9", "H6", "H13",
])

const priceOf = (rowIdx: number) => (rowIdx < 2 ? 39 : rowIdx < 6 ? 49 : 45)
const idOf = (rowIdx: number, seat: number) => `${ROWS[rowIdx]}${seat}`

/** Orphan single seats a block would strand inside its segment. */
function orphansFor(rowIdx: number, start: number, party: number): string[] {
  const seg = SEGMENTS.find(([a, b]) => start >= a && start + party - 1 <= b)
  if (!seg) return []
  const orphans: string[] = []
  let runStart: number | null = null
  for (let s = seg[0]; s <= seg[1] + 1; s++) {
    const free =
      s <= seg[1] && !TAKEN.has(idOf(rowIdx, s)) && !(s >= start && s < start + party)
    if (free && runStart === null) runStart = s
    if (!free && runStart !== null) {
      // only count single seats this block itself strands (adjacent to it),
      // not orphans that already existed elsewhere in the row
      const adjacent = s === start || runStart === start + party
      if (s - runStart === 1 && adjacent) orphans.push(idOf(rowIdx, runStart))
      runStart = null
    }
  }
  return orphans
}

interface Block {
  rowIdx: number
  start: number
  orphans: string[]
}

/** Best contiguous block near the anchor: no orphans first, then closeness and view. */
function findBlock(anchorRow: number, anchorSeat: number, party: number): Block {
  let best: Block | null = null
  let bestScore = Infinity
  for (let r = 0; r < ROWS.length; r++) {
    for (const [segStart, segEnd] of SEGMENTS) {
      for (let start = segStart; start + party - 1 <= segEnd; start++) {
        let ok = true
        for (let s = start; s < start + party; s++) {
          if (TAKEN.has(idOf(r, s))) { ok = false; break }
        }
        if (!ok) continue
        const orphans = orphansFor(r, start, party)
        const center = start + (party - 1) / 2
        const containsAnchor = r === anchorRow && anchorSeat >= start && anchorSeat < start + party
        const score =
          (containsAnchor ? 0 : 5000) +
          orphans.length * 1000 +
          Math.abs(r - anchorRow) * 6 +
          Math.abs(center - anchorSeat) * 2 +
          Math.abs(center - 7.5) * 0.7 +
          Math.abs(r - 4.5) * 0.9
        if (score < bestScore) {
          bestScore = score
          best = {rowIdx: r, start, orphans}
        }
      }
    }
  }
  return best ?? {rowIdx: 4, start: 7, orphans: []}
}

export function SeatRibbon({
  title = "星际漫游",
  cinema = "万达影城（海岸城店）· 3号厅 IMAX",
  showtime = "周六 12月26日 19:30",
  defaultParty = 2,
  onChange,
}: SeatRibbonProps) {
  const [party, setParty] = useState(defaultParty)
  const [anchor, setAnchor] = useState({row: 5, seat: 7})
  const [block, setBlock] = useState<Block>(() => findBlock(5, 7, defaultParty))
  const [confirmed, setConfirmed] = useState(false)
  const [holdSeconds, setHoldSeconds] = useState(600)
  const armedRef = useRef(false)
  const seatRefs = useRef(new Map<string, HTMLButtonElement>())
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange

  const picks: SeatPick[] = useMemo(
    () =>
      Array.from({length: party}, (_, i) => {
        const seat = block.start + i
        return {
          row: ROWS[block.rowIdx],
          seat,
          label: idOf(block.rowIdx, seat),
          price: priceOf(block.rowIdx),
        }
      }),
    [block, party],
  )
  const total = picks.reduce((sum, p) => sum + p.price, 0)
  const pickIds = useMemo(() => new Set(picks.map(p => p.label)), [picks])
  const orphanIds = useMemo(() => new Set(block.orphans), [block])

  const emit = useCallback(
    (nextConfirmed: boolean, nextBlock: Block, nextParty: number) => {
      const seats = Array.from({length: nextParty}, (_, i) => {
        const seat = nextBlock.start + i
        return {
          row: ROWS[nextBlock.rowIdx],
          seat,
          label: idOf(nextBlock.rowIdx, seat),
          price: priceOf(nextBlock.rowIdx),
        }
      })
      onChangeRef.current?.({
        seats,
        total: seats.reduce((sum, p) => sum + p.price, 0),
        party: nextParty,
        confirmed: nextConfirmed,
        orphans: nextBlock.orphans,
      })
    },
    [],
  )

  useEffect(() => {
    if (!confirmed) return
    setHoldSeconds(600)
    const timer = setInterval(() => setHoldSeconds(s => Math.max(0, s - 1)), 1000)
    return () => clearInterval(timer)
  }, [confirmed])

  const previewAt = (row: number, seat: number) => {
    if (confirmed || TAKEN.has(idOf(row, seat))) return
    armedRef.current = true
    setAnchor({row, seat})
    setBlock(findBlock(row, seat, party))
  }

  const clickSeat = (row: number, seat: number) => {
    if (confirmed || TAKEN.has(idOf(row, seat))) return
    const next = findBlock(row, seat, party)
    const sameBlock = next.rowIdx === block.rowIdx && next.start === block.start
    setAnchor({row, seat})
    setBlock(next)
    if (sameBlock && armedRef.current && pickIds.has(idOf(row, seat))) {
      setConfirmed(true)
      emit(true, next, party)
    } else {
      armedRef.current = true
      emit(false, next, party)
    }
  }

  const changeParty = (nextParty: number) => {
    const next = findBlock(anchor.row, anchor.seat, nextParty)
    setParty(nextParty)
    setBlock(next)
    setConfirmed(false)
    emit(false, next, nextParty)
  }

  const confirm = () => {
    setConfirmed(true)
    emit(true, block, party)
  }

  const unlock = () => {
    setConfirmed(false)
    emit(false, block, party)
  }

  const onSeatKeyDown = (e: React.KeyboardEvent, row: number, seat: number) => {
    const delta: Record<string, [number, number]> = {
      ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0],
    }
    const d = delta[e.key]
    if (!d) return
    e.preventDefault()
    let r = Math.min(ROWS.length - 1, Math.max(0, row + d[0]))
    let s = Math.min(SEATS_PER_ROW, Math.max(1, seat + d[1]))
    // skip taken seats in the direction of travel
    for (let i = 0; i < SEATS_PER_ROW && TAKEN.has(idOf(r, s)); i++) {
      const nr = Math.min(ROWS.length - 1, Math.max(0, r + d[0]))
      const ns = Math.min(SEATS_PER_ROW, Math.max(1, s + d[1]))
      if (nr === r && ns === s) break
      r = nr; s = ns
    }
    seatRefs.current.get(idOf(r, s))?.focus()
  }

  const holdText = `${String(Math.floor(holdSeconds / 60)).padStart(2, "0")}:${String(holdSeconds % 60).padStart(2, "0")}`

  return (
    <section className="sr" aria-label={`${title} 选座`}>
      <header className="sr-head">
        <div>
          <h3 className="sr-title">{title}</h3>
          <p className="sr-meta">{showtime} · {cinema}</p>
        </div>
        <div className="sr-party" role="group" aria-label="选择人数">
          <span className="sr-party-label">人数</span>
          {[1, 2, 3, 4, 5, 6].map(n => (
            <button
              key={n}
              type="button"
              className={`sr-chip${n === party ? " is-on" : ""}`}
              aria-pressed={n === party}
              onClick={() => changeParty(n)}
            >
              {n}人
            </button>
          ))}
        </div>
      </header>

      <div className="sr-screen" aria-hidden="true"><span>银 幕</span></div>

      <div className="sr-map" role="group" aria-label="座位图，点选任意座位预览连座">
        {ROWS.map((rowLabel, r) => (
          <div className="sr-row" key={rowLabel}>
            <span className="sr-row-label">{rowLabel}</span>
            {Array.from({length: SEATS_PER_ROW}, (_, i) => i + 1).map(seat => {
              const id = idOf(r, seat)
              const taken = TAKEN.has(id)
              const inBlock = pickIds.has(id)
              const blockIndex = inBlock ? seat - block.start : -1
              const cls = [
                "sr-seat",
                taken ? "is-taken" : "",
                inBlock ? (confirmed ? "is-locked" : "is-preview") : "",
                inBlock && blockIndex === 0 ? "is-first" : "",
                inBlock && blockIndex === party - 1 ? "is-last" : "",
                orphanIds.has(id) && !confirmed ? "is-orphan" : "",
              ].join(" ")
              return (
                <Fragment key={id}>
                <span className="sr-cell">
                  <button
                    type="button"
                    ref={el => {
                      if (el) seatRefs.current.set(id, el)
                      else seatRefs.current.delete(id)
                    }}
                    className={cls}
                    style={inBlock ? {transitionDelay: `${blockIndex * 35}ms`} : undefined}
                    disabled={taken}
                    aria-pressed={inBlock}
                    aria-label={`${rowLabel}排${seat}座 ${taken ? "已售" : `¥${priceOf(r)}`}${inBlock ? (confirmed ? " 已锁定" : " 连座预览中") : ""}`}
                    onMouseEnter={() => previewAt(r, seat)}
                    onFocus={() => previewAt(r, seat)}
                    onClick={() => clickSeat(r, seat)}
                    onKeyDown={e => onSeatKeyDown(e, r, seat)}
                  >
                    {inBlock ? seat : ""}
                  </button>
                </span>
                {AISLE_AFTER.includes(seat) && <span className="sr-aisle" aria-hidden="true" />}
                </Fragment>
              )
            })}
            <span className="sr-row-label">{rowLabel}</span>
          </div>
        ))}
      </div>

      <div className="sr-legend" aria-hidden="true">
        <span><i className="sr-dot is-free" />可选</span>
        <span><i className="sr-dot is-taken" />已售</span>
        <span><i className="sr-dot is-preview" />连座预览</span>
        <span><i className="sr-dot is-locked" />已锁定</span>
        <span><i className="sr-dot is-orphan" />孤座提醒</span>
      </div>

      <footer className="sr-summary">
        <div className="sr-summary-text" aria-live="polite">
          <strong>
            {picks.map(p => `${p.row}排${p.seat}座`).join(" · ")}
          </strong>
          <span>
            {confirmed
              ? `已锁定，请在 ${holdText} 内完成支付`
              : block.orphans.length > 0
                ? `注意：这样选会留下一个孤座（${block.orphans.join("、")}），影院难以售出`
                : `已为你连好 ${party} 个座位 · 不留孤座`}
          </span>
        </div>
        <div className="sr-total">¥{total}</div>
        {confirmed ? (
          <button type="button" className="sr-cta is-ghost" onClick={unlock}>修改选座</button>
        ) : (
          <button type="button" className="sr-cta" onClick={confirm}>确认选座</button>
        )}
      </footer>
    </section>
  )
}
