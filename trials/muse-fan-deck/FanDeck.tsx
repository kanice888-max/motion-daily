import { Lock } from "lucide-react"
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react"
import "./fan-deck.css"

export type FanDeckItem = {
  id: string
  title: string
  subtitle?: string
  /** Per-card accent color; falls back to the deck accent. */
  tone?: string
  disabled?: boolean
}

export type FanDeckProps = {
  items: FanDeckItem[]
  /** Controlled selected id. */
  value?: string
  defaultValue?: string
  onChange?: (id: string, item: FanDeckItem) => void
  /** Degrees between neighbouring cards. Default 9. */
  spread?: number
  /** Pixels the selected card lifts out of the fan. Default 26. */
  lift?: number
  label?: string
  className?: string
  style?: CSSProperties
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

export function FanDeck({
  items,
  value,
  defaultValue,
  onChange,
  spread = 9,
  lift = 26,
  label = "选择一张卡片",
  className,
  style,
}: FanDeckProps) {
  const midEnabled = (() => {
    const midIndex = Math.floor((items.length - 1) / 2)
    for (let d = 0; d < items.length; d++) {
      if (items[midIndex + d] && !items[midIndex + d].disabled) return items[midIndex + d].id
      if (items[midIndex - d] && !items[midIndex - d].disabled) return items[midIndex - d].id
    }
    return undefined
  })()
  const [inner, setInner] = useState(defaultValue ?? midEnabled)
  const selectedId = value ?? inner
  const selectedIndex = Math.max(0, items.findIndex(i => i.id === selectedId))
  const [hover, setHover] = useState<number | null>(null)
  const [dragging, setDragging] = useState(false)
  const drag = useRef<{ x: number; index: number; moved: boolean } | null>(null)
  const refs = useRef<Array<HTMLButtonElement | null>>([])

  const select = (index: number, focus = false) => {
    const item = items[clamp(index, 0, items.length - 1)]
    if (!item || item.disabled) return
    if (value === undefined) setInner(item.id)
    if (item.id !== selectedId) onChange?.(item.id, item)
    if (focus) refs.current[items.indexOf(item)]?.focus()
  }

  const step = (from: number, dir: 1 | -1) => {
    let next = from + dir
    while (next >= 0 && next < items.length && items[next].disabled) next += dir
    if (next >= 0 && next < items.length) select(next, true)
  }

  const onKeyDown = (e: KeyboardEvent, index: number) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); step(index, 1) }
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); step(index, -1) }
    else if (e.key === "Home") { e.preventDefault(); select(items.findIndex(i => !i.disabled), true) }
    else if (e.key === "End") {
      e.preventDefault()
      for (let i = items.length - 1; i >= 0; i--) if (!items[i].disabled) { select(i, true); break }
    }
  }

  const selectRef = useRef(select)
  selectRef.current = select
  const onPointerDown = (e: PointerEvent) => {
    drag.current = { x: e.clientX, index: selectedIndex, moved: false }
    const move = (ev: globalThis.PointerEvent) => {
      const d = drag.current
      if (!d) return
      const dx = ev.clientX - d.x
      if (Math.abs(dx) > 6) { d.moved = true; setDragging(true) }
      if (d.moved) selectRef.current(d.index + Math.round(dx / 44))
    }
    const up = () => {
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("pointercancel", up)
      // Let the click handler see `moved` first, then clear.
      setTimeout(() => { drag.current = null; setDragging(false) }, 0)
    }
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", up)
  }

  if (items.length === 0) {
    return (
      <div className={`md-fan md-fan--empty ${className ?? ""}`} style={style} role="status">
        暂无可选卡片
      </div>
    )
  }

  const mid = (items.length - 1) / 2
  return (
    <div
      className={`md-fan ${dragging ? "md-fan--dragging" : ""} ${className ?? ""}`}
      style={style}
      role="radiogroup"
      aria-label={label}
      onPointerDown={onPointerDown}
    >
      {items.map((item, i) => {
        const offset = i - mid
        const isSelected = i === selectedIndex
        const raised = isSelected ? lift : hover === i ? lift * 0.45 : 0
        // Cards stack by distance from the selected one, so every
        // unselected card exposes its outer strip (left cards their
        // left edge, right cards their right edge) where the spine
        // title sits — readable at rest, no hover needed on touch.
        const side = i < selectedIndex ? "is-left" : i > selectedIndex ? "is-right" : "is-centre"
        return (
          <button
            key={item.id}
            ref={el => { refs.current[i] = el }}
            type="button"
            role="radio"
            aria-checked={isSelected}
            aria-label={item.disabled ? `${item.title}，${item.subtitle ?? "不可用"}` : item.subtitle ? `${item.title}，${item.subtitle}` : item.title}
            disabled={item.disabled}
            tabIndex={isSelected ? 0 : -1}
            className={`md-fan__card ${side} ${isSelected ? "is-selected" : ""} ${item.disabled ? "is-disabled" : ""}`}
            style={{
              transform: `translate(calc(-50% + ${offset} * var(--md-fan-step, 63px) + ${item.disabled ? Math.sign(offset || 1) * 12 : 0}px), ${-raised}px) rotate(${offset * spread}deg)`,
              zIndex: item.disabled ? items.length + 2 : isSelected ? items.length + 1 : hover === i ? items.length : items.length - Math.abs(i - selectedIndex),
              ["--md-fan-tone" as string]: item.tone,
            } as CSSProperties}
            onClick={() => { if (!drag.current?.moved) select(i) }}
            onKeyDown={e => onKeyDown(e, i)}
            onPointerEnter={() => setHover(i)}
            onPointerLeave={() => setHover(null)}
            onFocus={() => setHover(i)}
            onBlur={() => setHover(null)}
          >
            <span className="md-fan__pip" aria-hidden="true" />
            {!isSelected && !item.disabled ? (
              <span className="md-fan__spine" aria-hidden="true">{item.title}</span>
            ) : null}
            <span className="md-fan__title">{item.title}</span>
            {item.disabled ? (
              <span className="md-fan__badge">
                <Lock size={12} strokeWidth={2.2} aria-hidden="true" />
                {item.subtitle ?? "不可用"}
              </span>
            ) : item.subtitle ? (
              <span className="md-fan__sub">{item.subtitle}</span>
            ) : null}
            <span className="md-fan__index" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
          </button>
        )
      })}
      <span className="md-fan__shadow" aria-hidden="true" />
    </div>
  )
}
