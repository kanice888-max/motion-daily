import {
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react"
import "./fan-pick.css"

export type FanPickScheme = "slate" | "ink" | "moss"
export type FanPickSize = "comfortable" | "compact"

export interface FanPickItem {
  id: string
  title: string
  meta?: string
  /** Card face gradient stops. The host owns the artwork colours. */
  from: string
  to: string
  /** Text colour on the card face. Defaults to white. */
  ink?: string
}

export interface FanPickProps {
  items: FanPickItem[]
  /** Controlled selected item id. Omit for uncontrolled. */
  value?: string
  defaultValue?: string
  onChange?: (id: string, index: number) => void
  /** Degrees between neighbouring cards when the fan is open. */
  spread?: number
  scheme?: FanPickScheme
  size?: FanPickSize
  /** Controlled open state. Omit to open on hover / focus / first tap. */
  expanded?: boolean
  defaultExpanded?: boolean
  /** Accessible group name. */
  label?: string
  emptyText?: string
  className?: string
  style?: CSSProperties
}

/**
 * A compact picker for "choose one from a small stack": album covers,
 * templates, card faces. The stack shares one low pivot; opening it fans
 * the cards so every candidate can be compared at a glance, and the
 * chosen card straightens and lifts to the front. Preview (opening) and
 * decision (clicking) stay separate actions.
 */
export function FanPick({
  items,
  value,
  defaultValue,
  onChange,
  spread = 12,
  scheme = "slate",
  size = "comfortable",
  expanded,
  defaultExpanded = false,
  label = "选择一张",
  emptyText = "暂无可选项",
  className,
  style,
}: FanPickProps) {
  const [innerValue, setInnerValue] = useState<string | undefined>(
    defaultValue ?? items[0]?.id,
  )
  const [innerOpen, setInnerOpen] = useState(defaultExpanded)
  const [hovering, setHovering] = useState(false)
  const [focused, setFocused] = useState(false)
  const [previewIndex, setPreviewIndex] = useState<number | null>(null)
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([])

  const selectedId = value ?? innerValue
  const selectedIndex = Math.max(
    0,
    items.findIndex(item => item.id === selectedId),
  )
  const open = expanded ?? (innerOpen || hovering || focused)
  const step = Math.min(18, Math.max(2, spread))
  const centre = (items.length - 1) / 2

  const select = (index: number, focus = false) => {
    const item = items[index]
    if (!item) return
    if (value === undefined) setInnerValue(item.id)
    if (item.id !== selectedId) onChange?.(item.id, index)
    if (focus) cardRefs.current[index]?.focus()
  }

  const onKeyDown = (event: KeyboardEvent) => {
    const last = items.length - 1
    let next: number | null = null
    if (event.key === "ArrowRight" || event.key === "ArrowDown")
      next = Math.min(last, selectedIndex + 1)
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp")
      next = Math.max(0, selectedIndex - 1)
    else if (event.key === "Home") next = 0
    else if (event.key === "End") next = last
    if (next !== null) {
      event.preventDefault()
      select(next, true)
    }
  }

  if (items.length === 0) {
    return (
      <div
        className={`md-fp md-fp--${scheme} md-fp--${size}${className ? ` ${className}` : ""}`}
        style={style}
      >
        <div className="md-fp-empty">{emptyText}</div>
      </div>
    )
  }

  const selected = items[selectedIndex]
  const shown = previewIndex !== null && open ? items[previewIndex] : selected
  const shownIndex = previewIndex !== null && open ? previewIndex : selectedIndex

  return (
    <div
      className={`md-fp md-fp--${scheme} md-fp--${size}${open ? " is-open" : ""}${className ? ` ${className}` : ""}`}
      style={style}
      onPointerEnter={event => {
        if (event.pointerType === "mouse") setHovering(true)
      }}
      onPointerLeave={event => {
        if (event.pointerType === "mouse") {
          setHovering(false)
          setPreviewIndex(null)
          if (expanded === undefined) setInnerOpen(false)
        }
      }}
      onFocus={event => {
        // Only keyboard focus opens the fan; a tap focuses too, and
        // that first tap should preview, not decide.
        if ((event.target as HTMLElement).matches(":focus-visible"))
          setFocused(true)
      }}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget as Node))
          setFocused(false)
      }}
    >
      <div
        className="md-fp-stage"
        role="radiogroup"
        aria-label={label}
        onKeyDown={onKeyDown}
      >
        {items.map((item, index) => {
          const isSelected = index === selectedIndex
          const offset = index - centre
          // The chosen card straightens in the middle; the rest re-arc
          // symmetrically behind it so no two cards share an angle.
          const others = items.filter((_, i) => i !== selectedIndex)
          const rank = others.findIndex(item => item.id === items[index].id)
          const arc = isSelected ? 0 : rank - (others.length - 1) / 2
          const angle = open ? arc * step : offset * 3.2
          const lift = open && isSelected ? -16 : open && previewIndex === index ? -8 : 0
          const shiftX = open ? `calc(${arc} * var(--md-fp-shift, 50%))` : `${offset * 5}px`
          const cardStyle = {
            transform: `translate(-50%, 0) translateX(${shiftX}) translateY(${lift}px) rotate(${angle}deg)${isSelected && open ? " scale(1.04)" : ""}`,
            zIndex: isSelected ? items.length + 2 : previewIndex === index ? items.length + 1 : items.length - Math.abs(index - selectedIndex),
            background: `linear-gradient(160deg, ${item.from}, ${item.to})`,
            color: item.ink ?? "#ffffff",
            transitionDelay: open ? `${Math.abs(arc) * 22}ms` : "0ms",
          } as CSSProperties
          return (
            <button
              key={item.id}
              ref={el => {
                cardRefs.current[index] = el
              }}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={item.meta ? `${item.title}，${item.meta}` : item.title}
              tabIndex={isSelected ? 0 : -1}
              className={`md-fp-card${isSelected ? " is-selected" : ""}`}
              style={cardStyle}
              onPointerEnter={event => {
                if (event.pointerType === "mouse") setPreviewIndex(index)
              }}
              onFocus={() => setPreviewIndex(index)}
              onClick={() => {
                // First tap on a closed stack only opens it for comparison;
                // the decision is a second, deliberate tap. Mouse users
                // already opened it by hovering, so their click decides.
                if (!open && expanded === undefined) {
                  setInnerOpen(true)
                  return
                }
                select(index)
              }}
            >
              <span className="md-fp-card-title">{item.title}</span>
              {item.meta ? <span className="md-fp-card-meta">{item.meta}</span> : null}
              <span className="md-fp-card-mark" aria-hidden="true">
                {isSelected ? "✓" : ""}
              </span>
            </button>
          )
        })}
      </div>
      <div className="md-fp-caption" aria-live="polite">
        <span className="md-fp-caption-title">{shownIndex !== selectedIndex ? `预览 · ${shown.title}` : shown.title}</span>
        {shown.meta ? (
          <span className="md-fp-caption-meta">{shown.meta}</span>
        ) : null}
        <span className="md-fp-caption-count">
          {shownIndex + 1} / {items.length}
        </span>
      </div>
    </div>
  )
}
