import { useRef, useState, type KeyboardEvent, type ReactNode } from "react"
import "./fold-tide.css"

export interface FoldTideItem {
  id: string
  title: string
  body: ReactNode
  meta?: string
  disabled?: boolean
}

export interface FoldTideProps {
  items: FoldTideItem[]
  openIds?: string[]
  defaultOpenIds?: string[]
  /** true: opening one closes the others */
  exclusive?: boolean
  /** expand/collapse duration in ms */
  duration?: number
  tone?: "mist" | "ink"
  label?: string
  onOpenChange?: (openIds: string[]) => void
}

export function FoldTide({
  items,
  openIds,
  defaultOpenIds,
  exclusive = true,
  duration = 420,
  tone = "mist",
  label = "折叠面板",
  onOpenChange,
}: FoldTideProps) {
  const [inner, setInner] = useState<string[]>(
    () => defaultOpenIds ?? (items[0] ? [items[0].id] : []),
  )
  const [pulse, setPulse] = useState<{ id: string; dir: 1 | -1; key: number } | null>(null)
  const open = openIds ?? inner
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([])

  const toggle = (item: FoldTideItem) => {
    if (item.disabled) return
    const isOpen = open.includes(item.id)
    const next = isOpen
      ? open.filter(id => id !== item.id)
      : exclusive
        ? [item.id]
        : [...open, item.id]
    if (openIds === undefined) setInner(next)
    setPulse({ id: item.id, dir: isOpen ? -1 : 1, key: Date.now() })
    onOpenChange?.(next)
  }

  const onKey = (e: KeyboardEvent, index: number) => {
    const enabled = items.map((it, i) => (it.disabled ? -1 : i)).filter(i => i >= 0)
    if (!enabled.length) return
    let target: number | undefined
    if (e.key === "ArrowDown") target = enabled.find(i => i > index) ?? enabled[0]
    else if (e.key === "ArrowUp") target = [...enabled].reverse().find(i => i < index) ?? enabled[enabled.length - 1]
    else if (e.key === "Home") target = enabled[0]
    else if (e.key === "End") target = enabled[enabled.length - 1]
    if (target !== undefined) {
      e.preventDefault()
      btnRefs.current[target]?.focus()
    }
  }

  const pulseIndex = pulse ? items.findIndex(it => it.id === pulse.id) : -1

  return (
    <div
      className="md-fold"
      data-tone={tone}
      role="group"
      aria-label={label}
      style={{ ["--md-fold-duration" as string]: `${duration}ms` }}
    >
      {items.map((item, i) => {
        const isOpen = open.includes(item.id)
        const nudged = pulse !== null && i > pulseIndex
        return (
          <section
            key={item.id}
            className="md-fold-item"
            data-open={isOpen || undefined}
            data-disabled={item.disabled || undefined}
            data-nudge={nudged ? pulse!.dir : undefined}
            // remount the nudge animation each toggle without remounting content
            style={nudged ? { animationName: `md-fold-nudge-${pulse!.key % 2}`, animationDelay: `${(i - pulseIndex - 1) * 36}ms`, ["--md-fold-nudge-amp" as string]: `${Math.max(2, 6 - (i - pulseIndex))}px` } : undefined}
          >
            <h3 className="md-fold-head">
              <button
                type="button"
                ref={el => { btnRefs.current[i] = el }}
                className="md-fold-btn"
                aria-expanded={isOpen}
                aria-controls={`md-fold-panel-${item.id}`}
                id={`md-fold-btn-${item.id}`}
                disabled={item.disabled}
                onClick={() => toggle(item)}
                onKeyDown={e => onKey(e, i)}
              >
                <span className="md-fold-title">{item.title}</span>
                {item.meta ? <span className="md-fold-meta">{item.meta}</span> : null}
                <span className="md-fold-chev" aria-hidden="true" />
              </button>
            </h3>
            <div
              className="md-fold-panel"
              id={`md-fold-panel-${item.id}`}
              role="region"
              aria-labelledby={`md-fold-btn-${item.id}`}
              aria-hidden={!isOpen}
              // @ts-expect-error inert is supported in modern browsers
              inert={!isOpen ? "" : undefined}
            >
              <div className="md-fold-panel-inner">
                <div className="md-fold-body">{item.body}</div>
              </div>
            </div>
          </section>
        )
      })}
    </div>
  )
}
