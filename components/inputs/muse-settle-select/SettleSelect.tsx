import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react"
import "./settle-select.css"

export interface SettleSelectOption {
  value: string
  label: string
  hint?: string
  disabled?: boolean
}

export interface SettleSelectProps {
  options: SettleSelectOption[]
  value?: string
  defaultValue?: string
  onChange?: (value: string, option: SettleSelectOption) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  placeholder?: string
  label?: string
  disabled?: boolean
  tone?: "indigo" | "moss" | "plum"
  /** Panel open/close duration in ms. */
  duration?: number
  density?: "comfortable" | "compact"
  className?: string
  style?: CSSProperties
}

const TONES = {
  indigo: "#3d4fc4",
  moss: "#3f7a4e",
  plum: "#8a3d63",
} as const

export function SettleSelect({
  options,
  value,
  defaultValue,
  onChange,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  placeholder = "请选择",
  label,
  disabled = false,
  tone = "indigo",
  duration = 240,
  density = "comfortable",
  className,
  style,
}: SettleSelectProps) {
  const uid = useId().replace(/[:]/g, "")
  const listId = `md-ss-list-${uid}`
  const [innerValue, setInnerValue] = useState(defaultValue)
  const current = value !== undefined ? value : innerValue
  const selectedIndex = options.findIndex(o => o.value === current)
  const selected = selectedIndex >= 0 ? options[selectedIndex] : undefined

  const [innerOpen, setInnerOpen] = useState(defaultOpen)
  const open = openProp !== undefined ? openProp : innerOpen
  const [closing, setClosing] = useState(false)
  const [highlight, setHighlight] = useState(-1)
  const [flipUp, setFlipUp] = useState(false)
  const [hlBox, setHlBox] = useState<{ top: number; height: number } | null>(null)

  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const optionRefs = useRef<Array<HTMLDivElement | null>>([])
  const closeTimer = useRef<number | undefined>(undefined)
  const typeahead = useRef<{ text: string; at: number }>({ text: "", at: 0 })

  const setOpen = useCallback(
    (next: boolean) => {
      if (openProp === undefined) setInnerOpen(next)
      onOpenChange?.(next)
    },
    [openProp, onOpenChange],
  )

  const firstEnabled = useCallback(
    (from: number, dir: 1 | -1) => {
      for (let i = from; i >= 0 && i < options.length; i += dir) {
        if (!options[i].disabled) return i
      }
      return -1
    },
    [options],
  )

  const openList = useCallback(
    (startAt?: number) => {
      if (disabled || options.length === 0) return
      window.clearTimeout(closeTimer.current)
      setClosing(false)
      // Flip upward when the space below cannot hold the panel.
      const rect = triggerRef.current?.getBoundingClientRect()
      if (rect) {
        const panelH = Math.min(options.length, 6) * (density === "compact" ? 40 : 52) + 12
        setFlipUp(window.innerHeight - rect.bottom < panelH + 16 && rect.top > panelH + 16)
      }
      const start =
        startAt !== undefined && !options[startAt]?.disabled
          ? startAt
          : selectedIndex >= 0 && !options[selectedIndex].disabled
            ? selectedIndex
            : firstEnabled(0, 1)
      setHighlight(start)
      setOpen(true)
    },
    [disabled, options, density, selectedIndex, firstEnabled, setOpen],
  )

  const closeList = useCallback(
    (refocus = false) => {
      if (!open) return
      setClosing(true)
      window.clearTimeout(closeTimer.current)
      closeTimer.current = window.setTimeout(() => {
        setOpen(false)
        setClosing(false)
      }, Math.max(0, duration * 0.7))
      if (refocus) triggerRef.current?.focus()
    },
    [open, duration, setOpen],
  )

  const choose = useCallback(
    (index: number) => {
      const option = options[index]
      if (!option || option.disabled) return
      if (value === undefined) setInnerValue(option.value)
      if (option.value !== current) onChange?.(option.value, option)
      setHighlight(index)
      closeList(true)
    },
    [options, value, current, onChange, closeList],
  )

  // Keep the gliding highlight aligned with the highlighted row.
  useEffect(() => {
    if (!open || highlight < 0) return
    const el = optionRefs.current[highlight]
    const list = listRef.current
    if (!el || !list) return
    setHlBox({ top: el.offsetTop, height: el.offsetHeight })
    const viewTop = list.scrollTop
    const viewBottom = viewTop + list.clientHeight
    if (el.offsetTop < viewTop) list.scrollTop = el.offsetTop - 6
    else if (el.offsetTop + el.offsetHeight > viewBottom)
      list.scrollTop = el.offsetTop + el.offsetHeight - list.clientHeight + 6
  }, [open, highlight, options, density])

  // Click outside closes without changing the value.
  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) closeList()
    }
    document.addEventListener("pointerdown", onPointerDown)
    return () => document.removeEventListener("pointerdown", onPointerDown)
  }, [open, closeList])

  useEffect(() => () => window.clearTimeout(closeTimer.current), [])

  const move = useCallback(
    (dir: 1 | -1) => {
      setHighlight(prev => {
        const from = prev < 0 ? (dir === 1 ? -1 : options.length) : prev
        const next = firstEnabled(from + dir, dir)
        return next >= 0 ? next : prev
      })
    },
    [firstEnabled, options.length],
  )

  const onKeyDown = (e: KeyboardEvent) => {
    if (disabled) return
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault()
        if (!open) openList()
        else move(1)
        break
      case "ArrowUp":
        e.preventDefault()
        if (!open) openList()
        else move(-1)
        break
      case "Home":
        if (open) { e.preventDefault(); setHighlight(firstEnabled(0, 1)) }
        break
      case "End":
        if (open) { e.preventDefault(); setHighlight(firstEnabled(options.length - 1, -1)) }
        break
      case "PageDown":
        if (open) {
          e.preventDefault()
          setHighlight(prev => {
            let next = prev
            for (let i = 0; i < 5; i++) {
              const n = firstEnabled(next + 1, 1)
              if (n < 0) break
              next = n
            }
            return next
          })
        }
        break
      case "PageUp":
        if (open) {
          e.preventDefault()
          setHighlight(prev => {
            let next = prev
            for (let i = 0; i < 5; i++) {
              const n = firstEnabled(next - 1, -1)
              if (n < 0) break
              next = n
            }
            return next
          })
        }
        break
      case "Enter":
      case " ":
        e.preventDefault()
        if (!open) openList()
        else if (highlight >= 0) choose(highlight)
        break
      case "Escape":
        if (open) { e.preventDefault(); closeList(true) }
        break
      case "Tab":
        if (open) closeList()
        break
      default: {
        // Typeahead: jump to the next option whose label starts with
        // the typed text (single repeated key cycles through matches).
        if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
          const now = Date.now()
          const buf = now - typeahead.current.at > 700 ? e.key : typeahead.current.text + e.key
          typeahead.current = { text: buf, at: now }
          const needle = (buf.length > 1 && [...buf].every(c => c === buf[0]) ? buf[0] : buf).toLowerCase()
          const startFrom = open && highlight >= 0 ? highlight : selectedIndex
          for (let step = 1; step <= options.length; step++) {
            const i = (startFrom + step + options.length) % options.length
            const o = options[i]
            if (!o.disabled && o.label.toLowerCase().startsWith(needle)) {
              if (open) setHighlight(i)
              else choose(i)
              break
            }
          }
        }
      }
    }
  }

  const rootStyle = {
    "--md-select-accent": TONES[tone],
    "--md-select-duration": `${duration}ms`,
    ...style,
  } as CSSProperties

  const empty = options.length === 0

  return (
    <div
      ref={rootRef}
      className={`md-ss${className ? ` ${className}` : ""}`}
      data-open={open || closing ? "true" : undefined}
      data-density={density}
      style={rootStyle}
    >
      <button
        ref={triggerRef}
        type="button"
        className="md-ss-trigger"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open && highlight >= 0 ? `${listId}-${highlight}` : undefined}
        aria-label={label ? `${label}：${selected?.label ?? placeholder}` : undefined}
        disabled={disabled || empty}
        onClick={() => (open ? closeList() : openList())}
        onKeyDown={onKeyDown}
      >
        <span className="md-ss-value" key={selected?.value ?? "__placeholder"}>
          {empty ? "暂无选项" : selected ? selected.label : placeholder}
        </span>
        {selected?.hint ? <span className="md-ss-value-hint">{selected.hint}</span> : null}
        <svg className="md-ss-chevron" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {(open || closing) && (
        <div
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label={label ?? "选项"}
          className={`md-ss-panel${flipUp ? " md-ss-panel-up" : ""}${closing ? " md-ss-panel-closing" : ""}`}
        >
          {hlBox && highlight >= 0 && (
            <div
              className="md-ss-highlight"
              style={{ transform: `translateY(${hlBox.top}px)`, height: hlBox.height }}
              aria-hidden="true"
            />
          )}
          {options.map((option, i) => {
            const isSelected = option.value === current
            return (
              <div
                key={option.value}
                id={`${listId}-${i}`}
                ref={el => { optionRefs.current[i] = el }}
                role="option"
                aria-selected={isSelected}
                aria-disabled={option.disabled || undefined}
                className="md-ss-option"
                data-highlighted={i === highlight || undefined}
                data-selected={isSelected || undefined}
                data-disabled={option.disabled || undefined}
                style={{ "--md-ss-i": i } as CSSProperties}
                onPointerEnter={() => { if (!option.disabled) setHighlight(i) }}
                onPointerDown={e => e.preventDefault()}
                onClick={() => choose(i)}
              >
                <span className="md-ss-option-text">
                  <span className="md-ss-option-label">{option.label}</span>
                  {option.hint ? <span className="md-ss-option-hint">{option.hint}</span> : null}
                </span>
                <svg
                  className={`md-ss-check${isSelected ? " md-ss-check-on" : ""}`}
                  width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"
                >
                  <path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default SettleSelect
