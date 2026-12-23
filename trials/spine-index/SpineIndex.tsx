import {
  useCallback,
  useEffect,
  useId,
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
  disabled?: boolean
  emptyText?: string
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
  hidePreview = true,
  ariaLabel = "章节索引",
  className,
  disabled = false,
  emptyText = "No sections",
}: SpineIndexProps) {
  const scope = useId()
  const optionId = (id:string) => scope + "-opt-" + encodeURIComponent(id)
  const isControlled = value !== undefined
  const [internalValue, setInternalValue] = useState(() => defaultValue ?? items[0]?.id ?? "")
  const activeId = isControlled ? value : internalValue
  const activeIndex = useMemo(() => {
    const idx = items.findIndex(item => item.id === activeId)
    return idx >= 0 ? idx : 0
  }, [items, activeId])

  const actualActiveId = items[activeIndex]?.id
  const lastEmitted = useRef(actualActiveId)
  useEffect(()=>{lastEmitted.current=actualActiveId},[actualActiveId])
  const maxWeight = useMemo(
    () => Math.max(1, ...items.map(item => (Number.isFinite(item.weight) && item.weight > 0 ? item.weight : 1))),
    [items],
  )

  const railRef = useRef<HTMLDivElement>(null)
  const [pointerIdx, setPointerIdx] = useState<number | null>(null)
  const [scrubbing, setScrubbing] = useState(false)
  const pointerIdRef = useRef<number | null>(null)
  const gestureCenters = useRef<number[] | null>(null)

  const safeProgress = clamp(Number.isFinite(progress) ? progress : 0, 0, 1)

  const selectIndex = useCallback(
    (idx: number) => {
      const item = items[clamp(idx, 0, items.length - 1)]
      if (disabled || !item) return
      if (item.id !== lastEmitted.current) {
        lastEmitted.current = item.id
        if (!isControlled) setInternalValue(item.id)
        onValueChange?.(item.id, item)
      }
    },
    [items, disabled, isControlled, onValueChange],
  )

  const rowCenters = () => Array.from(railRef.current?.querySelectorAll<HTMLElement>(".md-si__item")??[]).map(row=>{const box=row.getBoundingClientRect();return box.top+box.height/2})
  const indexFromClientY = useCallback(
    (clientY: number): number | null => {
      const rail = railRef.current
      if (!rail || !items.length) return null
      const rect = rail.getBoundingClientRect()
      if (rect.height <= 0) return null
      const centers = gestureCenters.current??rowCenters()
      if (!centers.length) return null
      if (clientY<=centers[0]) return 0
      for(let i=1;i<centers.length;i++) if(clientY<=centers[i]) return i-1+(clientY-centers[i-1])/(centers[i]-centers[i-1])
      return centers.length-1
    },
    [items.length],
  )

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if(disabled) return
    const idxFloat = indexFromClientY(e.clientY)
    if (idxFloat === null) return
    setPointerIdx(idxFloat)
    if (pointerIdRef.current === e.pointerId) {
      selectIndex(Math.round(idxFloat))
    }
  }

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (disabled || pointerIdRef.current !== null || (e.pointerType === "mouse" && e.button !== 0)) return
    // Fish-eye rows can expand visually. Freeze their hit centres for this
    // gesture so the navigation never chases the animated positions.
    gestureCenters.current=rowCenters()
    const target=(e.target as HTMLElement).closest<HTMLElement>(".md-si__item")
    const direct=target?Number(target.dataset.index):NaN
    const idxFloat = Number.isFinite(direct)?direct:indexFromClientY(e.clientY)
    if (idxFloat === null) {gestureCenters.current=null;return}
    lastEmitted.current=actualActiveId
    e.currentTarget.focus({preventScroll:true})
    e.currentTarget.setPointerCapture?.(e.pointerId)
    pointerIdRef.current = e.pointerId
    setScrubbing(true)
    setPointerIdx(idxFloat)
    selectIndex(Math.round(idxFloat))
  }

  const handlePointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current === e.pointerId) {
      pointerIdRef.current = null
      gestureCenters.current=null
      lastEmitted.current=actualActiveId
      setScrubbing(false)
      setPointerIdx(null)
    }
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (disabled || !items.length) return
    let next = activeIndex
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = Math.min(items.length - 1, activeIndex + 1)
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = Math.max(0, activeIndex - 1)
    else if (e.key === "Home") next = 0
    else if (e.key === "End") next = items.length - 1
    else return
    e.preventDefault()
    lastEmitted.current=actualActiveId
    selectIndex(next)
  }

  useEffect(()=>{if(disabled){pointerIdRef.current=null;gestureCenters.current=null;setScrubbing(false);setPointerIdx(null)}},[disabled])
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
      data-disabled={disabled || undefined}
      data-hide-preview={hidePreview || undefined}
      data-scrubbing={scrubbing || undefined}
      data-hovering={pointerIdx !== null || undefined}
    >
      {!items.length ? <div className="md-si__empty" role="status">{emptyText}</div> : <div
        ref={railRef}
        className="md-si__rail"
        role="listbox"
        tabIndex={disabled?-1:0}
        aria-disabled={disabled}
        aria-label={ariaLabel}
        aria-activedescendant={activeItem ? optionId(activeItem.id) : undefined}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onLostPointerCapture={handlePointerEnd}
        onBlur={()=>{const id=pointerIdRef.current;pointerIdRef.current=null;gestureCenters.current=null;if(id!==null&&railRef.current?.hasPointerCapture(id))railRef.current.releasePointerCapture(id);setScrubbing(false);setPointerIdx(null)}}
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
          const normalizedWeight = clamp((Number.isFinite(item.weight)?Math.max(0,item.weight):0) / maxWeight, 0.16, 1)

          // Rib width combines intrinsic section weight + fish-eye lift
          const basePx = 18 + normalizedWeight * 40
          const liftPx = pointerIdx !== null ? wave * 28 : selected ? 14 : 0
          const ribWidth = Math.round(basePx + liftPx)
          const rowGap = pointerIdx !== null ? 3 + wave * 6 : 3

          return (
            <div
              key={item.id}
              id={optionId(item.id)}
              title={item.label}
              role="option"
              aria-selected={selected}
              className="md-si__item"
              data-index={idx}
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
                    opacity: selected || hoverActive ? 1 : 0.56 + wave * 0.38,
                  }}
                />
                {selected && (
                  <span
                    className="md-si__caliper"
                    style={{ left: `${safeProgress*100}%` }}
                  />
                )}
              </span>

              <span
                className="md-si__label-wrap"
                style={{
                  opacity: selected || hoverActive ? 1 : pointerIdx !== null ? 0.76 + wave * 0.24 : 0.78,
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
      </div>}

      {previewNode !== null && previewNode !== undefined && activeItem && (
        <div className="md-si__preview">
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
