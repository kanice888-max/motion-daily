import {Fragment, useEffect, useMemo, useRef, useState, type CSSProperties} from "react"
import "./seat-ribbon.css"

/** One row of the seat map. All venue data comes from the host via `rows`. */
export interface SeatRibbonRow {
  /** Row label shown on both sides, e.g. "A" or "5". */
  label: string
  /** Number of seats in this row, numbered from 1. */
  seats: number
  /** Price per seat in this row. Falls back to `defaultPrice`. */
  price?: number
  /** Seat numbers already sold in this row, e.g. [5, 6]. */
  taken?: number[]
  /**
   * Contiguous segments split by aisles, as [first, last] seat numbers.
   * A party block never crosses a segment. Defaults to the segments
   * implied by the `aisleAfter` prop.
   */
  segments?: Array<[number, number]>
}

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
  /** False when sold out or when no contiguous block fits the party. */
  available: boolean
  soldOut: boolean
}

export interface SeatRibbonProps {
  title?: string
  /** Venue / hall line, e.g. "XX店 · 3号厅". `cinema` is a legacy alias. */
  venue?: string
  /** @deprecated Use `venue`. Kept for compatibility. */
  cinema?: string
  showtime?: string
  /**
   * Seat map data: rows with seat counts, per-row prices and sold seats.
   * When omitted, a plain `rowCount` × `seatsPerRow` grid with no sold
   * seats is generated from the structure props below.
   */
  rows?: SeatRibbonRow[]
  /** Structure default when `rows` is omitted. Default 8. */
  rowCount?: number
  /** Structure default when `rows` is omitted. Default 14. */
  seatsPerRow?: number
  /** Aisle positions (seat numbers after which a gap is drawn). Default [3, 11]. */
  aisleAfter?: number[]
  /** Sold seat ids merged into the map, e.g. ["A5", "B10"]. */
  takenSeats?: string[]
  /** Price used for rows without their own `price`. Default 0 (price hidden). */
  defaultPrice?: number
  defaultParty?: number
  /** Party-size cap; the cap is always labelled next to the chips. Default 6. */
  maxParty?: number
  /** Force the sold-out state. Also entered automatically when no seat is free. */
  soldOut?: boolean
  /** Text above the map, e.g. "银幕" or "舞台". Default "银幕". */
  screenLabel?: string
  currency?: string
  /** Unit after the row label in summaries. Default "排". */
  rowUnit?: string
  /** Unit after the seat number in summaries. Default "座". */
  seatUnit?: string
  /** Seconds a confirmed block stays locked. 0 disables the countdown. Default 600. */
  holdSeconds?: number
  /** Message shown in the sold-out state. */
  soldOutText?: string
  /** Host theming entry: override the `--sr-*` variables here. */
  style?: CSSProperties
  className?: string
  onChange?: (change: SeatRibbonChange) => void
}

interface NormRow {
  label: string
  seats: number
  price: number
  taken: Set<number>
  segments: Array<[number, number]>
}

interface Block {
  rowIdx: number
  start: number
  orphans: string[]
}

const idOf = (row: NormRow, seat: number) => `${row.label}${seat}`

function segmentsFromAisles(seats: number, aisleAfter: number[]): Array<[number, number]> {
  const cuts = [...new Set(aisleAfter.filter(a => a >= 1 && a < seats))].sort((a, b) => a - b)
  const segments: Array<[number, number]> = []
  let start = 1
  for (const cut of cuts) {
    segments.push([start, cut])
    start = cut + 1
  }
  segments.push([start, seats])
  return segments
}

function normalizeRows(props: SeatRibbonProps): NormRow[] {
  const aisleAfter = props.aisleAfter ?? [3, 11]
  const source: SeatRibbonRow[] =
    props.rows && props.rows.length > 0
      ? props.rows
      : Array.from({length: Math.max(1, props.rowCount ?? 8)}, (_, i) => ({
          label: i < 26 ? String.fromCharCode(65 + i) : String(i + 1),
          seats: Math.max(1, props.seatsPerRow ?? 14),
        }))
  const extraTaken = new Map<string, number[]>()
  for (const id of props.takenSeats ?? []) {
    const match = /^(.*?)(\d+)$/.exec(id.trim())
    if (!match) continue
    const list = extraTaken.get(match[1]) ?? []
    list.push(Number(match[2]))
    extraTaken.set(match[1], list)
  }
  return source.map(row => {
    const seats = Math.max(1, Math.floor(row.seats) || 1)
    const taken = new Set<number>()
    for (const seat of [...(row.taken ?? []), ...(extraTaken.get(row.label) ?? [])]) {
      if (seat >= 1 && seat <= seats) taken.add(Math.floor(seat))
    }
    const rawSegments = (row.segments ?? [])
      .map(([a, b]): [number, number] => [Math.max(1, Math.min(a, b)), Math.min(seats, Math.max(a, b))])
      .filter(([a, b]) => a <= b)
      .sort((x, y) => x[0] - y[0])
    return {
      label: row.label,
      seats,
      price: row.price ?? props.defaultPrice ?? 0,
      taken,
      segments: rawSegments.length > 0 ? rawSegments : segmentsFromAisles(seats, aisleAfter),
    }
  })
}

/** Orphan single seats a block would strand inside its segment. */
function orphansFor(row: NormRow, segment: [number, number], start: number, party: number): string[] {
  const orphans: string[] = []
  let runStart: number | null = null
  for (let s = segment[0]; s <= segment[1] + 1; s++) {
    const free = s <= segment[1] && !row.taken.has(s) && !(s >= start && s < start + party)
    if (free && runStart === null) runStart = s
    if (!free && runStart !== null) {
      // only count single seats this block itself strands (adjacent to it),
      // not orphans that already existed elsewhere in the row
      const adjacent = s === start || runStart === start + party
      if (s - runStart === 1 && adjacent) orphans.push(idOf(row, runStart))
      runStart = null
    }
  }
  return orphans
}

/**
 * Best contiguous block near the anchor: the anchor seat must be inside the
 * block when possible, then fewest orphans, then closeness and view.
 * Returns null when no segment can fit the party.
 */
function findBlock(rows: NormRow[], anchorRow: number, anchorSeat: number, party: number): Block | null {
  let best: Block | null = null
  let bestScore = Infinity
  const idealRow = (rows.length - 1) * 0.6
  rows.forEach((row, r) => {
    const rowCenter = (row.seats + 1) / 2
    for (const segment of row.segments) {
      for (let start = segment[0]; start + party - 1 <= segment[1]; start++) {
        let ok = true
        for (let s = start; s < start + party; s++) {
          if (row.taken.has(s)) { ok = false; break }
        }
        if (!ok) continue
        const orphans = orphansFor(row, segment, start, party)
        const center = start + (party - 1) / 2
        const containsAnchor = r === anchorRow && anchorSeat >= start && anchorSeat < start + party
        const score =
          // Same row first: a block in the tapped row (even one stranding an
          // orphan, which is warned about) beats silently jumping rows.
          // Only when the anchor row cannot fit the party does the ribbon move.
          (containsAnchor ? 0 : r === anchorRow ? 300 : 5000) +
          orphans.length * 100 + // below row tiers: containing the tapped seat wins, orphan is warned not dodged by jumping
          Math.abs(r - anchorRow) * 6 +
          Math.abs(center - anchorSeat) * 2 +
          Math.abs(center - rowCenter) * 0.7 +
          Math.abs(r - idealRow) * 0.9
        if (score < bestScore) {
          bestScore = score
          best = {rowIdx: r, start, orphans}
        }
      }
    }
  })
  return best
}

/** Largest run of free seats inside one segment, across the whole map. */
function maxContiguous(rows: NormRow[]): number {
  let best = 0
  for (const row of rows) {
    for (const [a, b] of row.segments) {
      let run = 0
      for (let s = a; s <= b; s++) {
        run = row.taken.has(s) ? 0 : run + 1
        if (run > best) best = run
      }
    }
  }
  return best
}

export function SeatRibbon(props: SeatRibbonProps) {
  const {
    title = "选择座位",
    showtime,
    defaultParty = 2,
    maxParty = 6,
    screenLabel = "银幕",
    currency = "¥",
    rowUnit = "排",
    seatUnit = "座",
    holdSeconds = 600,
    soldOutText = "本场次座位已全部售出，可选择其他场次",
    style,
    className,
    onChange,
  } = props
  const venue = props.venue ?? props.cinema
  const partyCap = Math.max(1, Math.floor(maxParty) || 1)
  const clampParty = (n: number) => Math.min(partyCap, Math.max(1, Math.floor(n) || 1))

  const rows = useMemo(
    () => normalizeRows(props),
    // Rebuild only when the host data actually changes identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [props.rows, props.rowCount, props.seatsPerRow, props.aisleAfter, props.takenSeats, props.defaultPrice],
  )
  const freeCount = useMemo(
    () => rows.reduce((sum, row) => sum + row.seats - row.taken.size, 0),
    [rows],
  )
  const soldOut = Boolean(props.soldOut) || freeCount === 0
  const maxRun = useMemo(() => maxContiguous(rows), [rows])
  const hasPrice = rows.some(row => row.price > 0)

  const [party, setParty] = useState(() => clampParty(defaultParty))
  const [anchor, setAnchor] = useState(() => {
    const row = Math.min(rows.length - 1, Math.round((rows.length - 1) * 0.65))
    return {row, seat: Math.max(1, Math.round(rows[row].seats / 2))}
  })
  const [confirmed, setConfirmed] = useState(false)
  const [expired, setExpired] = useState(false)
  const [holdLeft, setHoldLeft] = useState(holdSeconds)
  const armedRef = useRef(false)
  // Touch two-step: first tap only previews (orphan warning included),
  // a second tap on the same block — or the CTA — locks it.
  const [touchPreviewKey, setTouchPreviewKey] = useState<string | null>(null)
  const [interacted, setInteracted] = useState(false)
  const lastPointerRef = useRef<{type: string; at: number}>({type: "", at: 0})
  const mapWrapRef = useRef<HTMLDivElement>(null)
  const seatRefs = useRef(new Map<string, HTMLButtonElement>())
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange

  const anchorRow = Math.min(rows.length - 1, Math.max(0, anchor.row))
  const anchorSeat = Math.min(rows[anchorRow].seats, Math.max(1, anchor.seat))
  const block = useMemo(
    () => (soldOut ? null : findBlock(rows, anchorRow, anchorSeat, party)),
    [rows, anchorRow, anchorSeat, party, soldOut],
  )
  const available = !soldOut && block !== null

  const picks: SeatPick[] = useMemo(() => {
    if (!block) return []
    const row = rows[block.rowIdx]
    return Array.from({length: party}, (_, i) => {
      const seat = block.start + i
      return {row: row.label, seat, label: idOf(row, seat), price: row.price}
    })
  }, [block, party, rows])
  const total = picks.reduce((sum, p) => sum + p.price, 0)
  const pickIds = useMemo(() => new Set(picks.map(p => p.label)), [picks])
  const orphanIds = useMemo(() => new Set(block?.orphans ?? []), [block])

  const emit = (nextConfirmed: boolean, nextBlock: Block | null, nextParty: number) => {
    const seats: SeatPick[] = nextBlock
      ? Array.from({length: nextParty}, (_, i) => {
          const row = rows[nextBlock.rowIdx]
          const seat = nextBlock.start + i
          return {row: row.label, seat, label: idOf(row, seat), price: row.price}
        })
      : []
    onChangeRef.current?.({
      seats,
      total: seats.reduce((sum, p) => sum + p.price, 0),
      party: nextParty,
      confirmed: nextConfirmed,
      orphans: nextBlock?.orphans ?? [],
      available: !soldOut && nextBlock !== null,
      soldOut,
    })
  }
  const emitRef = useRef(emit)
  emitRef.current = emit

  // Hold countdown; on expiry the lock is released and the user is told,
  // instead of sitting on a dead 00:00.
  useEffect(() => {
    if (!confirmed || holdSeconds <= 0) return
    setHoldLeft(holdSeconds)
    const timer = setInterval(() => setHoldLeft(s => Math.max(0, s - 1)), 1000)
    return () => clearInterval(timer)
  }, [confirmed, holdSeconds])

  const stateRef = useRef({block, party})
  stateRef.current = {block, party}
  useEffect(() => {
    if (!confirmed || holdSeconds <= 0 || holdLeft > 0) return
    setConfirmed(false)
    setExpired(true)
    armedRef.current = false
    setTouchPreviewKey(null)
    emitRef.current(false, stateRef.current.block, stateRef.current.party)
  }, [confirmed, holdSeconds, holdLeft])

  const blockKey = (b: Block | null) => (b ? `${b.rowIdx}:${b.start}:${party}` : null)

  const previewAt = (row: number, seat: number, source: "mouse" | "focus" = "mouse") => {
    if (confirmed || soldOut || rows[row].taken.has(seat)) return
    // Compatibility mouse events after a touch tap must not clear the
    // touch preview or re-arm a one-tap lock.
    const last = lastPointerRef.current
    if (source === "mouse" && (last.type === "touch" || last.type === "pen") && Date.now() - last.at < 800) return
    armedRef.current = true
    if (source === "mouse") setTouchPreviewKey(null)
    setExpired(false)
    setInteracted(true)
    setAnchor({row, seat})
  }

  const clickSeat = (row: number, seat: number) => {
    if (confirmed || soldOut || rows[row].taken.has(seat)) return
    const next = findBlock(rows, row, seat, party)
    setAnchor({row, seat})
    setExpired(false)
    setInteracted(true)
    if (!next) { setTouchPreviewKey(null); return }
    const inNext = next.rowIdx === row && seat >= next.start && seat < next.start + party
    const pointer = lastPointerRef.current.type
    if (pointer === "touch" || pointer === "pen") {
      if (touchPreviewKey === blockKey(next) && inNext) {
        setTouchPreviewKey(null)
        setConfirmed(true)
        emit(true, next, party)
      } else {
        // First tap: preview only, so the orphan warning is seen before locking.
        armedRef.current = true
        setTouchPreviewKey(blockKey(next))
        emit(false, next, party)
      }
      return
    }
    const sameBlock = block !== null && next.rowIdx === block.rowIdx && next.start === block.start
    if (sameBlock && armedRef.current && pickIds.has(idOf(rows[row], seat))) {
      setConfirmed(true)
      emit(true, next, party)
    } else {
      armedRef.current = true
      emit(false, next, party)
    }
  }

  const changeParty = (nextParty: number) => {
    const next = clampParty(nextParty)
    setParty(next)
    setConfirmed(false)
    setExpired(false)
    armedRef.current = false
    setTouchPreviewKey(null)
    setInteracted(true)
    emit(false, soldOut ? null : findBlock(rows, anchorRow, anchorSeat, next), next)
  }

  const confirm = () => {
    if (!available) return
    setTouchPreviewKey(null)
    setConfirmed(true)
    setExpired(false)
    emit(true, block, party)
  }

  const unlock = () => {
    setConfirmed(false)
    armedRef.current = false
    setTouchPreviewKey(null)
    emit(false, block, party)
  }

  const onSeatKeyDown = (e: React.KeyboardEvent, row: number, seat: number) => {
    const delta: Record<string, [number, number]> = {
      ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0],
    }
    const d = delta[e.key]
    if (!d && e.key !== "Home" && e.key !== "End") return
    e.preventDefault()
    let r = row
    let s = seat
    if (e.key === "Home") s = 1
    else if (e.key === "End") s = rows[row].seats
    else {
      r = Math.min(rows.length - 1, Math.max(0, row + d[0]))
      s = Math.min(rows[r].seats, Math.max(1, seat + d[1]))
    }
    // skip taken seats in the direction of travel
    const stepR = e.key === "Home" || e.key === "End" ? 0 : d[0]
    const stepS = e.key === "Home" ? 1 : e.key === "End" ? -1 : d[1]
    for (let i = 0; i < rows[r].seats + rows.length && rows[r].taken.has(s); i++) {
      const nr = Math.min(rows.length - 1, Math.max(0, r + stepR))
      const ns = Math.min(rows[nr].seats, Math.max(1, s + stepS))
      if (nr === r && ns === s) break
      r = nr; s = ns
    }
    if (!rows[r].taken.has(s)) seatRefs.current.get(idOf(rows[r], s))?.focus()
  }

  useEffect(() => {
    const wrap = mapWrapRef.current
    if (wrap && wrap.scrollWidth > wrap.clientWidth) {
      wrap.scrollLeft = (wrap.scrollWidth - wrap.clientWidth) / 2
    }
  }, [])

  const holdText = `${String(Math.floor(holdLeft / 60)).padStart(2, "0")}:${String(holdLeft % 60).padStart(2, "0")}`
  const meta = [showtime, venue].filter(Boolean).join(" · ")
  const movedRow = Boolean(block && interacted && !confirmed && block.rowIdx !== anchorRow)
  const hasOrphan = Boolean(block && block.orphans.length > 0 && !confirmed)
  const summaryTitle = soldOut
    ? "本场已售罄"
    : block
      ? party > 1
        ? `${picks[0].row}${rowUnit} ${picks[0].seat}–${picks[picks.length - 1].seat} ${seatUnit}`
        : `${picks[0].row}${rowUnit} ${picks[0].seat} ${seatUnit}`
      : `暂无 ${party} 人连座`
  const summaryText = soldOut
    ? soldOutText
    : !block
      ? `当前最多可连选 ${maxRun} 个座位，减少人数后可继续选座`
      : confirmed
        ? holdSeconds > 0
          ? `已锁定，请在 ${holdText} 内完成支付`
          : "已锁定"
        : expired
          ? "锁定已过期，座位已释放，请重新确认选座"
          : hasOrphan
            ? `⚠ 这样选会留下一个孤座（${block.orphans.join("、")}），难以售出${touchPreviewKey ? "；再点同一组或按「仍要选座」锁定" : ""}`
            : movedRow
              ? `${rows[anchorRow].label}${rowUnit}无 ${party} 人连座，已移到 ${rows[block.rowIdx].label}${rowUnit}（原位虚线标记）${touchPreviewKey ? "；再点同一组或按确认选座锁定" : ""}`
              : touchPreviewKey
                ? `已预览 ${party} 个连座 · 不留孤座；再点同一组或按确认选座锁定`
                : `已为你连好 ${party} 个座位 · 不留孤座`

  return (
    <section
      className={`sr${soldOut ? " is-soldout" : ""}${className ? ` ${className}` : ""}`}
      style={style}
      aria-label={`${title} 选座`}
    >
      <header className="sr-head">
        <div>
          <h3 className="sr-title">{title}</h3>
          {meta && <p className="sr-meta">{meta}</p>}
        </div>
        <div className="sr-party-wrap">
          <div className="sr-party" role="group" aria-label={`选择人数，每单最多 ${partyCap} 人`}>
            {Array.from({length: partyCap}, (_, i) => i + 1).map(n => (
              <button
                key={n}
                type="button"
                className={`sr-chip${n === party ? " is-on" : ""}`}
                aria-pressed={n === party}
                disabled={soldOut}
                onClick={() => changeParty(n)}
              >
                {n}人
              </button>
            ))}
          </div>
          <p className={`sr-party-note${party >= partyCap ? " is-max" : ""}`} aria-live="polite">
            {party >= partyCap ? `已达人数上限 · 每单最多 ${partyCap} 人` : `每单最多 ${partyCap} 人`}
          </p>
        </div>
      </header>

      <div className="sr-screen" aria-hidden="true"><span>{screenLabel}</span></div>

      <div className="sr-map-wrap" ref={mapWrapRef}>
      <div className="sr-map" role="group" aria-label="座位图，点选任意座位预览连座">
        {rows.map((row, r) => (
          <div className="sr-row" key={`${row.label}-${r}`}>
            <span className="sr-row-label">{row.label}</span>
            {Array.from({length: row.seats}, (_, i) => i + 1).map(seat => {
              const id = idOf(row, seat)
              const taken = row.taken.has(seat)
              const inBlock = pickIds.has(id)
              const blockIndex = block && inBlock ? seat - block.start : -1
              const aisleAfterSeat = row.segments.some(([, end]) => end === seat) && seat < row.seats
              const cls = [
                "sr-seat",
                taken ? "is-taken" : "",
                inBlock ? (confirmed ? "is-locked" : "is-preview") : "",
                inBlock && blockIndex === 0 ? "is-first" : "",
                inBlock && blockIndex === party - 1 ? "is-last" : "",
                orphanIds.has(id) && !confirmed ? "is-orphan" : "",
                movedRow && r === anchorRow && seat === anchorSeat ? "is-anchor-ghost" : "",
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
                    disabled={taken || soldOut}
                    aria-pressed={inBlock}
                    aria-label={`${row.label}${rowUnit}${seat}${seatUnit} ${taken ? "已售" : hasPrice ? `${currency}${row.price}` : "可选"}${inBlock ? (confirmed ? " 已锁定" : " 连座预览中") : ""}`}
                    onPointerDown={e => { lastPointerRef.current = {type: e.pointerType, at: Date.now()} }}
                    onMouseEnter={() => previewAt(r, seat, "mouse")}
                    onFocus={() => previewAt(r, seat, "focus")}
                    onClick={() => clickSeat(r, seat)}
                    onKeyDown={e => onSeatKeyDown(e, r, seat)}
                  >
                    {inBlock ? seat : orphanIds.has(id) && !confirmed ? "!" : ""}
                  </button>
                </span>
                {aisleAfterSeat && <span className="sr-aisle" aria-hidden="true" />}
                </Fragment>
              )
            })}
            <span className="sr-row-label">{row.label}</span>
          </div>
        ))}
      </div>
      </div>
      <p className="sr-scroll-hint" aria-hidden="true">座位图可左右滑动查看</p>

      <div className="sr-legend" aria-hidden="true">
        <span><i className="sr-dot is-free" />可选</span>
        <span><i className="sr-dot is-taken" />已售</span>
        <span><i className="sr-dot is-preview" />预览连座</span>
        <span><i className="sr-dot is-locked" />已锁定</span>
        <span><i className="sr-dot is-orphan" />孤座警告</span>
      </div>

      <footer className="sr-summary">
        <div className="sr-summary-text" aria-live="polite">
          <strong>{summaryTitle}</strong>
          <span className={hasOrphan ? "is-warning-text" : undefined}>{summaryText}</span>
        </div>
        {hasPrice && <div className="sr-total">{available ? `${currency}${total}` : "—"}</div>}
        {soldOut ? (
          <button type="button" className="sr-cta" disabled>已售罄</button>
        ) : confirmed && block ? (
          <button type="button" className="sr-cta is-ghost" onClick={unlock}>修改选座</button>
        ) : (
          <button type="button" className={`sr-cta${hasOrphan ? " is-warning" : ""}`} disabled={!available} onClick={confirm}>
            {available ? (hasOrphan ? "仍要选座" : "确认选座") : "无连座"}
          </button>
        )}
      </footer>
    </section>
  )
}
