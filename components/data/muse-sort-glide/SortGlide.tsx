import {
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react"
import "./sort-glide.css"

export type SortGlideScheme = "ledger" | "ink" | "pine"
export type SortGlideDir = "asc" | "desc"
export type SortGlideFormat = "text" | "number" | "money" | "percent" | "decimal"

export interface SortGlideColumn {
  key: string
  label: string
  align?: "left" | "right"
  sortable?: boolean
  format?: SortGlideFormat
  suffix?: string
}

export interface SortGlideRow {
  id: string
  [key: string]: string | number
}

export interface SortGlideSort {
  key: string
  dir: SortGlideDir
  order: string[]
}

export interface SortGlideProps {
  columns: SortGlideColumn[]
  rows: SortGlideRow[]
  /** Accessible table name, also rendered as a visually hidden caption. */
  caption?: string
  /** Controlled sort column key. Omit for uncontrolled. */
  sortKey?: string
  sortDir?: SortGlideDir
  defaultSortKey?: string
  defaultSortDir?: SortGlideDir
  onSortChange?: (sort: SortGlideSort) => void
  scheme?: SortGlideScheme
  density?: "comfortable" | "compact"
  /** Row glide duration in ms. */
  duration?: number
  showRank?: boolean
  emptyText?: string
  className?: string
  style?: CSSProperties
}

function compareValues(a: string | number | undefined, b: string | number | undefined) {
  if (typeof a === "number" && typeof b === "number") return a - b
  return String(a ?? "").localeCompare(String(b ?? ""), "zh-Hans-CN", { numeric: true })
}

export function sortGlideRows(
  rows: SortGlideRow[],
  key: string,
  dir: SortGlideDir,
): SortGlideRow[] {
  const sign = dir === "asc" ? 1 : -1
  return rows
    .map((row, index) => ({ row, index }))
    .sort((x, y) => compareValues(x.row[key], y.row[key]) * sign || x.index - y.index)
    .map(entry => entry.row)
}

function formatCell(value: string | number | undefined, column: SortGlideColumn): string {
  if (value === undefined || value === "") return "—"
  if (typeof value === "number") {
    switch (column.format) {
      case "money":
        return `¥${value.toLocaleString("zh-CN", { maximumFractionDigits: 2 })}`
      case "percent":
        return `${(value * 100).toFixed(1).replace(/\.0$/, "")}%`
      case "decimal":
        return value.toFixed(1)
      case "number":
        return value.toLocaleString("zh-CN")
      default:
        return String(value)
    }
  }
  return String(value)
}

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
}

export function SortGlide({
  columns,
  rows,
  caption,
  sortKey,
  sortDir,
  defaultSortKey,
  defaultSortDir = "desc",
  onSortChange,
  scheme = "ledger",
  density = "comfortable",
  duration = 550,
  showRank = true,
  emptyText = "暂无数据",
  className,
  style,
}: SortGlideProps) {
  const firstSortable = columns.find(c => c.sortable !== false)?.key ?? columns[0]?.key ?? ""
  const [innerKey, setInnerKey] = useState(defaultSortKey ?? firstSortable)
  const [innerDir, setInnerDir] = useState<SortGlideDir>(defaultSortDir)
  const activeKey = sortKey ?? innerKey
  const activeDir = sortDir ?? innerDir

  const sorted = useMemo(
    () => (activeKey ? sortGlideRows(rows, activeKey, activeDir) : rows),
    [rows, activeKey, activeDir],
  )

  const rowEls = useRef(new Map<string, HTMLTableRowElement>())
  const headerEls = useRef(new Map<string, HTMLButtonElement>())
  const visualTops = useRef<Map<string, number> | null>(null)
  const layoutTops = useRef(new Map<string, number>())
  const firstRender = useRef(true)
  const fadeToken = useRef(0)

  const captureVisualTops = useCallback(() => {
    const tops = new Map<string, number>()
    rowEls.current.forEach((el, id) => tops.set(id, el.getBoundingClientRect().top))
    visualTops.current = tops
  }, [])

  // FLIP: rows glide from their previous visual position to the new slot.
  useLayoutEffect(() => {
    const from = visualTops.current
    visualTops.current = null
    const nextLayout = new Map<string, number>()
    rowEls.current.forEach((el, id) => nextLayout.set(id, el.offsetTop))

    const deltas = new Map<string, number>()
    if (!firstRender.current && !prefersReducedMotion() && duration > 0) {
      rowEls.current.forEach((el, id) => {
        let delta = 0
        if (from?.has(id)) {
          delta = from.get(id)! - el.getBoundingClientRect().top
        } else if (layoutTops.current.has(id)) {
          delta = layoutTops.current.get(id)! - el.offsetTop
        }
        deltas.set(id, delta)
        // Animate the cells: transforms on <tr> are unreliable across engines.
        el.querySelectorAll("td").forEach(cell => {
          cell.getAnimations().forEach(a => a.cancel())
          if (Math.abs(delta) > 1) {
            cell.animate(
              [
                {
                  transform: `translateY(${delta}px)`,
                  boxShadow: "0 10px 22px rgba(15,23,42,.16)",
                  position: "relative",
                  zIndex: 2 + Math.round(Math.min(Math.abs(delta) / 40, 8)),
                },
                {
                  transform: "translateY(0px)",
                  boxShadow: "0 0 0 rgba(15,23,42,0)",
                  position: "relative",
                  zIndex: 2 + Math.round(Math.min(Math.abs(delta) / 40, 8)),
                },
              ],
              {
                duration,
                // Stagger by travel distance so crossing rows do not all
                // pile through the same slot at the same instant.
                delay: Math.min(Math.abs(delta) / 6, 90),
                easing: "cubic-bezier(.3,1.05,.4,1)",
                fill: "backwards",
              },
            )
          }
        })
      })
    }
    // Coverage fade: a row being crossed by a higher row fades out instead
    // of showing sliced glyphs, then fades back as it clears.
    const token = ++fadeToken.current
    if (!firstRender.current && !prefersReducedMotion() && duration > 0) {
      const entries = [...rowEls.current.entries()].map(([id, el]) => ({
        id,
        el,
        cells: [...el.querySelectorAll("td")],
        z: Math.abs(deltas.get(id) ?? 0),
      }))
      const start = performance.now()
      const faded = new Set<string>()
      const tick = () => {
        if (fadeToken.current !== token) return
        // Cell rects carry the glide transform; the <tr> rect does not.
        const rects = entries.map(e => ({ ...e, rect: e.cells[0].getBoundingClientRect() }))
        for (const entry of rects) {
          let cover = 0
          for (const other of rects) {
            if (other === entry || other.z <= entry.z) continue
            const overlap =
              Math.min(entry.rect.bottom, other.rect.bottom) -
              Math.max(entry.rect.top, other.rect.top)
            if (overlap > 0 && entry.rect.height > 0) {
              cover = Math.max(cover, overlap / entry.rect.height)
            }
          }
          // Binary coverage hide: any real overlap hides the crossed row
          // instantly, so no sliced glyphs ever show; it returns once clear.
          if (cover > 0.03) faded.add(entry.id)
          if (cover < 0.01) faded.delete(entry.id)
          const opacity = faded.has(entry.id) ? 0 : 1
          entry.cells.forEach(cell => {
            cell.style.opacity = String(opacity)
          })
        }
        if (performance.now() - start < duration + 260) {
          requestAnimationFrame(tick)
        } else {
          entries.forEach(e => e.cells.forEach(cell => {
            cell.style.opacity = ""
          }))
        }
      }
      requestAnimationFrame(tick)
    }

    layoutTops.current = nextLayout
    firstRender.current = false
  }, [sorted, duration])

  const requestSort = (column: SortGlideColumn) => {
    if (column.sortable === false) return
    const nextDir: SortGlideDir =
      column.key === activeKey ? (activeDir === "desc" ? "asc" : "desc") : "desc"
    captureVisualTops()
    if (sortKey === undefined) setInnerKey(column.key)
    if (sortDir === undefined) setInnerDir(nextDir)
    onSortChange?.({
      key: column.key,
      dir: nextDir,
      order: sortGlideRows(rows, column.key, nextDir).map(r => r.id),
    })
  }

  const onHeaderKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return
    const step = event.key === "ArrowRight" ? 1 : -1
    const sortable = columns.filter(c => c.sortable !== false)
    const current = sortable.findIndex(c => c.key === columns[index].key)
    const next = sortable[(current + step + sortable.length) % sortable.length]
    if (next) {
      event.preventDefault()
      headerEls.current.get(next.key)?.focus()
    }
  }

  return (
    <div
      className={`md-sg${className ? ` ${className}` : ""}`}
      data-scheme={scheme}
      data-density={density}
      style={style}
    >
      <table className="md-sg-table">
        {caption ? <caption className="md-sg-caption">{caption}</caption> : null}
        <thead>
          <tr>
            {showRank ? (
              <th scope="col" className="md-sg-rank-head" aria-label="名次">
                <span aria-hidden="true">#</span>
              </th>
            ) : null}
            {columns.map((column, index) => {
              const isActive = column.key === activeKey
              const sortable = column.sortable !== false
              return (
                <th
                  key={column.key}
                  scope="col"
                  data-align={column.align ?? (index === 0 ? "left" : "right")}
                  data-sorted={isActive || undefined}
                  aria-sort={
                    isActive ? (activeDir === "asc" ? "ascending" : "descending") : undefined
                  }
                >
                  {sortable ? (
                    <button
                      type="button"
                      className="md-sg-head-btn"
                      ref={el => {
                        if (el) headerEls.current.set(column.key, el)
                        else headerEls.current.delete(column.key)
                      }}
                      aria-label={
                        isActive
                          ? `按${column.label}排序，当前${activeDir === "desc" ? "降序" : "升序"}，点击切换`
                          : `按${column.label}排序`
                      }
                      onClick={() => requestSort(column)}
                      onKeyDown={event => onHeaderKeyDown(event, index)}
                    >
                      <span className="md-sg-head-label">{column.label}</span>
                      <span className="md-sg-arrow" data-state={isActive ? activeDir : "idle"} aria-hidden="true">
                        <svg viewBox="0 0 10 14" width="9" height="13" focusable="false">
                          <path d="M5 1.5 8.6 5.4H1.4Z" className="md-sg-arrow-up" />
                          <path d="M5 12.5 1.4 8.6h7.2Z" className="md-sg-arrow-down" />
                        </svg>
                      </span>
                    </button>
                  ) : (
                    <span className="md-sg-head-plain">{column.label}</span>
                  )}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {sorted.length === 0 ? (
            <tr>
              <td className="md-sg-empty" colSpan={columns.length + (showRank ? 1 : 0)}>
                {emptyText}
              </td>
            </tr>
          ) : (
            sorted.map((row, rank) => (
              <tr
                key={row.id}
                ref={el => {
                  if (el) rowEls.current.set(row.id, el)
                  else rowEls.current.delete(row.id)
                }}
              >
                {showRank ? (
                  <td className="md-sg-rank">
                    <span data-top={rank < 3 || undefined}>{rank + 1}</span>
                  </td>
                ) : null}
                {columns.map((column, index) => (
                  <td
                    key={column.key}
                    data-align={column.align ?? (index === 0 ? "left" : "right")}
                    data-sorted={column.key === activeKey || undefined}
                    data-primary={index === 0 || undefined}
                  >
                    <span className="md-sg-cell">
                      {formatCell(row[column.key], column)}
                      {column.suffix ? <span className="md-sg-suffix">{column.suffix}</span> : null}
                    </span>
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
      <span className="md-sg-live" aria-live="polite">
        {activeKey
          ? `已按${columns.find(c => c.key === activeKey)?.label ?? activeKey}${activeDir === "desc" ? "降序" : "升序"}排列`
          : ""}
      </span>
    </div>
  )
}
