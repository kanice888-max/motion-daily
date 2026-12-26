import {
  useCallback, useEffect, useId, useLayoutEffect, useRef, useState,
  type CSSProperties, type KeyboardEvent, type ReactNode,
} from "react"
import "./elastic-tabs.css"

export interface ElasticTabItem {
  id: string
  label: string
  /** Optional small count shown after the label. */
  badge?: string | number
  disabled?: boolean
  /** Panel content. Omit when the host renders panels itself. */
  content?: ReactNode
}

export interface ElasticTabsProps {
  items: ElasticTabItem[]
  /** Controlled active tab id. */
  value?: string
  /** Uncontrolled initial active tab id (defaults to first enabled tab). */
  defaultValue?: string
  onChange?: (id: string, index: number) => void
  /** "pill" (default) or "underline". */
  variant?: "pill" | "underline"
  /** Accent tone. Host CSS variables still win over the tone. */
  tone?: "clay" | "pine" | "ink"
  /** Indicator travel time in ms. Default 340. */
  duration?: number
  /** Accessible name for the tab list. */
  label?: string
  className?: string
  style?: CSSProperties
}

const firstEnabled = (items: ElasticTabItem[]) =>
  items.find(i => !i.disabled)?.id ?? items[0]?.id

export function ElasticTabs({
  items, value, defaultValue, onChange,
  variant = "pill", tone = "clay", duration = 340,
  label, className, style,
}: ElasticTabsProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "")
  const [inner, setInner] = useState<string | undefined>(
    () => (defaultValue && items.some(i => i.id === defaultValue && !i.disabled)
      ? defaultValue : firstEnabled(items)),
  )
  const activeId = value !== undefined
    ? (items.some(i => i.id === value && !i.disabled) ? value : firstEnabled(items))
    : (items.some(i => i.id === inner && !i.disabled) ? inner : firstEnabled(items))
  const activeIndex = items.findIndex(i => i.id === activeId)

  const listRef = useRef<HTMLDivElement>(null)
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([])
  const panelWrapRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const prevIndex = useRef(activeIndex)
  const prevHeight = useRef<number | null>(null)
  const [dir, setDir] = useState<1 | -1>(1)
  const [box, setBox] = useState<{ left: number; width: number } | null>(null)
  const [ready, setReady] = useState(false)
  const [travelling, setTravelling] = useState(false)

  const measure = useCallback(() => {
    const btn = btnRefs.current[activeIndex]
    if (!btn) { setBox(null); return }
    setBox({ left: btn.offsetLeft, width: btn.offsetWidth })
  }, [activeIndex])

  useLayoutEffect(() => { measure() }, [measure, items, variant])
  useEffect(() => {
    const list = listRef.current
    if (!list || typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(() => measure())
    ro.observe(list)
    btnRefs.current.forEach(b => b && ro.observe(b))
    return () => ro.disconnect()
  }, [measure, items])

  useEffect(() => {
    if (activeIndex !== prevIndex.current) {
      setDir(activeIndex > prevIndex.current ? 1 : -1)
      prevIndex.current = activeIndex
    }
    btnRefs.current[activeIndex]?.scrollIntoView({ block: "nearest", inline: "nearest" })
  }, [activeIndex])

  // While the indicator stretches across two tabs, keep labels in their
  // resting colours so both stay readable mid-travel; flip on arrival.
  useEffect(() => {
    if (!ready) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    setTravelling(true)
    const id = window.setTimeout(() => setTravelling(false), Math.round(duration * 0.92))
    return () => window.clearTimeout(id)
  }, [activeId, duration, ready])

  // Animate panel height between tabs so content below does not jump.
  useLayoutEffect(() => {
    const wrap = panelWrapRef.current
    const panel = panelRef.current
    if (!wrap || !panel) return
    const next = panel.offsetHeight
    const prev = prevHeight.current
    prevHeight.current = next
    if (prev === null || prev === next || !ready) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    wrap.style.height = `${prev}px`
    wrap.style.overflow = "hidden"
    const raf = requestAnimationFrame(() => {
      wrap.style.transition = `height ${Math.round(duration * 0.8)}ms cubic-bezier(.32,.72,.24,1)`
      wrap.style.height = `${next}px`
    })
    const done = window.setTimeout(() => {
      wrap.style.height = ""; wrap.style.overflow = ""; wrap.style.transition = ""
    }, Math.round(duration * 0.8) + 60)
    return () => { cancelAnimationFrame(raf); window.clearTimeout(done) }
  }, [activeId, duration, ready])

  useEffect(() => { setReady(true) }, [])

  const select = (index: number, focus = false) => {
    const item = items[index]
    if (!item || item.disabled || item.id === activeId) return
    if (value === undefined) setInner(item.id)
    onChange?.(item.id, index)
    if (focus) btnRefs.current[index]?.focus()
  }

  const onKeyDown = (e: KeyboardEvent) => {
    const enabled = items.map((it, i) => (it.disabled ? -1 : i)).filter(i => i >= 0)
    if (!enabled.length) return
    let next: number | undefined
    if (e.key === "ArrowRight") next = enabled.find(i => i > activeIndex) ?? enabled[0]
    else if (e.key === "ArrowLeft") next = [...enabled].reverse().find(i => i < activeIndex) ?? enabled[enabled.length - 1]
    else if (e.key === "Home") next = enabled[0]
    else if (e.key === "End") next = enabled[enabled.length - 1]
    if (next === undefined) return
    e.preventDefault()
    select(next, true)
  }

  if (!items.length) return null
  const active = items[activeIndex]
  const hasPanel = items.some(i => i.content !== undefined)
  // Elastic travel: the leading edge moves first, the trailing edge follows,
  // so the indicator stretches toward the target and then contracts.
  const lead = Math.round(duration * 0.62)
  const trail = Math.round(duration * 0.38)
  const indicatorTransition = !ready
    ? "none"
    : dir === 1
      ? `width ${lead}ms cubic-bezier(.32,.72,.24,1), left ${lead}ms cubic-bezier(.32,.72,.24,1) ${trail}ms`
      : `left ${lead}ms cubic-bezier(.32,.72,.24,1), width ${lead}ms cubic-bezier(.32,.72,.24,1) ${trail}ms`

  return (
    <div
      className={`md-etabs md-etabs--${variant}${className ? ` ${className}` : ""}`}
      data-tone={tone}
      data-travelling={travelling || undefined}
      style={style}
    >
      <div className="md-etabs-list" role="tablist" aria-label={label} ref={listRef} onKeyDown={onKeyDown}>
        {box && (
          <span
            className="md-etabs-indicator"
            aria-hidden="true"
            style={{ left: box.left, width: box.width, transition: indicatorTransition }}
          />
        )}
        {items.map((item, i) => (
          <button
            key={item.id}
            ref={el => { btnRefs.current[i] = el }}
            type="button"
            role="tab"
            id={`${uid}-tab-${item.id}`}
            aria-selected={item.id === activeId}
            aria-controls={hasPanel ? `${uid}-panel-${item.id}` : undefined}
            tabIndex={item.id === activeId ? 0 : -1}
            disabled={item.disabled}
            className="md-etabs-tab"
            onClick={() => select(i)}
          >
            <span className="md-etabs-label">{item.label}</span>
            {item.badge !== undefined && item.badge !== "" && (
              <span className="md-etabs-badge">{item.badge}</span>
            )}
          </button>
        ))}
      </div>
      {hasPanel && active && (
        <div className="md-etabs-panelwrap" ref={panelWrapRef}>
          <div
            key={active.id}
            ref={panelRef}
            role="tabpanel"
            id={`${uid}-panel-${active.id}`}
            aria-labelledby={`${uid}-tab-${active.id}`}
            className={`md-etabs-panel md-etabs-panel--${dir === 1 ? "from-right" : "from-left"}`}
            style={{ animationDuration: `${Math.round(duration * 0.72)}ms` }}
          >
            {active.content}
          </div>
        </div>
      )}
    </div>
  )
}

export default ElasticTabs
