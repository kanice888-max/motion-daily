import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react"
import "./spine-index.css"

export interface SpineItem {
  id: string
  label: string
  /** Relative section weight (e.g. word count, duration in minutes, item count). */
  weight: number
  /** Optional compact metric badge (e.g. "4 min" or "1.2k 字"). */
  meta?: string
  /** Optional preview content shown beside the spine when active. */
  content?: ReactNode
}

export interface SpineIndexProps {
  items: SpineItem[]
  value?: string
  defaultValue?: string
  /** Optional reading/playback progress within the active section (0–1). */
  progress?: number
  onValueChange?: (id: string, item: SpineItem) => void
  /** Optional custom preview renderer beside the spine rail. */
  renderPreview?: (item: SpineItem, index: number) => ReactNode
  /** Render only the compact spine rail without a preview panel. */
  hidePreview?: boolean
  ariaLabel?: string
  className?: string
}

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n))

/**
 * Weighted document/chapter spine navigator with Gaussian fish-eye scrubbing
 * and an in-section progress caliper dot.
 */
export function SpineIndex({
  items,
  value,
  defaultValue,
  progress = 0,
  onValueChange,
  renderPreview,
  hidePreview = false,
  ariaLabel = "章节索引",
  className,
}: SpineIndexProps) {
  const isControlled = value !== undefined
  const [internalValue, setInternalValue] = useState(() => defaultValue ?? items[0]?.id ?? "")
  const activeId = isControlled ? value : internalValue
  const activeIndex = useMemo(() => {
    const idx = items.findIndex(item => item.id === activeId)
    return idx >= 0 ? idx : 0
  }, [items, activeId])

  const maxWeight = useMemo(
    () => Math.max(1, ...items.map(item => (Number.isFinite(item.weight) && item.weight > 0 ? item.weight : 1))),
    [items],
  )

  const railRef = useRef<HTMLDivElement>(null)
  const [pointerIdx, setPointerIdx] = useState<number | null>(null)
  const [scrubbing, setScrubbing] = useState(false)
  const pointerIdRef = useRef<number | null>(null)

  const safeProgress = clamp(Number.isFinite(progress) ? progress : 0, 0, 1)

  const selectIndex = useCallback(
    (idx: number) => {
      const item = items[clamp(idx, 0, items.length - 1)]
      if (!item) return
      if (item.id !== activeId) {
        if (!isControlled) setInternalValue(item.id)
        onValueChange?.(item.id, item)
      }
    },
    [items, activeId, isControlled, onValueChange],
  )

  const indexFromClientY = useCallback(
    (clientY: number): number | null => {
      const rail = railRef.current
      if (!rail || !items.length) return null
      const rect = rail.getBoundingClientRect()
      if (rect.height <= 0) return null
      const ratio = clamp((clientY - rect.top) / rect.height, 0, 1)
      return ratio * (items.length - 1)
    },
    [items.length],
  )

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const idxFloat = indexFromClientY(e.clientY)
    if (idxFloat === null) return
    setPointerIdx(idxFloat)
    if (scrubbing && pointerIdRef.current === e.pointerId) {
      selectIndex(Math.round(idxFloat))
    }
  }

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return
    const idxFloat = indexFromClientY(e.clientY)
    if (idxFloat === null) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    pointerIdRef.current = e.pointerId
    setScrubbing(true)
    setPointerIdx(idxFloat)
    selectIndex(Math.round(idxFloat))
  }

  const handlePointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current === e.pointerId) {
      pointerIdRef.current = null
      setScrubbing(false)
    }
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!items.length) return
    let next = activeIndex
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = Math.min(items.length - 1, activeIndex + 1)
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = Math.max(0, activeIndex - 1)
    else if (e.key === "Home") next = 0
    else if (e.key === "End") next = items.length - 1
    else return
    e.preventDefault()
    selectIndex(next)
  }

  const activeItem = items[activeIndex]
  const previewNode =
    !hidePreview && activeItem
      ? renderPreview
        ? renderPreview(activeItem, activeIndex)
        : activeItem.content
      : null

  const rootClass = ["md-si", className].filter(Boolean).join(" ")

  return (
    <div
      className={rootClass}
      data-hide-preview={hidePreview || undefined}
      data-scrubbing={scrubbing || undefined}
      data-hovering={pointerIdx !== null || undefined}
    >
      <div
        ref={railRef}
        className="md-si__rail"
        role="listbox"
        tabIndex={0}
        aria-label={ariaLabel}
        aria-activedescendant={activeItem ? `md-si-opt-${activeItem.id}` : undefined}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onPointerLeave={() => {
          if (!scrubbing) setPointerIdx(null)
        }}
        onKeyDown={handleKeyDown}
      >
        {items.map((item, idx) => {
          const selected = idx === activeIndex
          const focusCenter = pointerIdx !== null ? pointerIdx : activeIndex
          const dist = Math.abs(idx - focusCenter)
          // Gaussian fish-eye wave radiating from the cursor or active item
          const wave = Math.exp(-(dist * dist) / 2.2)
          const hoverActive = pointerIdx !== null && Math.round(pointerIdx) === idx
          const normalizedWeight = clamp(item.weight / maxWeight, 0.16, 1)

          // Rib width combines intrinsic section weight + fish-eye lift
          const basePx = 18 + normalizedWeight * 40
          const liftPx = pointerIdx !== null ? wave * 28 : selected ? 14 : 0
          const ribWidth = Math.round(basePx + liftPx)
          const rowGap = pointerIdx !== null ? 2 + wave * 8 : 2

          return (
            <div
              key={item.id}
              id={`md-si-opt-${item.id}`}
              role="option"
              aria-selected={selected}
              className="md-si__item"
              data-selected={selected || undefined}
              data-focus={hoverActive || undefined}
              style={{
                paddingBlock: `${rowGap}px`,
              }}
            >
              <span className="md-si__rib-wrap" aria-hidden="true">
                <span
                  className="md-si__rib"
                  style={{
                    width: `${ribWidth}px`,
                    opacity: selected || hoverActive ? 1 : 0.32 + wave * 0.48,
                  }}
                />
                {selected && (
                  <span
                    className="md-si__caliper"
                    style={{ left: `${Math.round(safeProgress * ribWidth)}px` }}
                  />
                )}
              </span>

              <span
                className="md-si__label-wrap"
                style={{
                  opacity: selected || hoverActive ? 1 : pointerIdx !== null ? 0.28 + wave * 0.56 : 0.5,
                  transform: `translate3d(${Math.round(wave * (pointerIdx !== null ? 6 : 0))}px, 0, 0)`,
                }}
              >
                <span className="md-si__label">{item.label}</span>
                {item.meta && (selected || hoverActive || wave > 0.6) && (
                  <span className="md-si__meta">{item.meta}</span>
                )}
              </span>
            </div>
          )
        })}
      </div>

      {previewNode !== null && previewNode !== undefined && activeItem && (
        <div key={activeItem.id} className="md-si__preview">
          <div className="md-si__preview-head">
            <span className="md-si__preview-title">{activeItem.label}</span>
            {activeItem.meta && <span className="md-si__preview-meta">{activeItem.meta}</span>}
          </div>
          <div className="md-si__preview-body">{previewNode}</div>
          <div className="md-si__preview-foot" aria-hidden="true">
            <span className="md-si__bar">
              <i style={{ transform: `scaleX(${safeProgress})` }} />
            </span>
            <small>{Math.round(safeProgress * 100)}%</small>
          </div>
        </div>
      )}
    </div>
  )
}
