import { Fragment, useState, type CSSProperties, type KeyboardEvent } from "react"
import "./breadcrumb-fold.css"

export type BreadcrumbItem = { id: string; label: string; href?: string }
export type BreadcrumbFoldScheme = "slate" | "forest" | "plum"
export type BreadcrumbFoldSeparator = "chevron" | "slash"

export type BreadcrumbFoldProps = {
  /** Full path from root to current location. The last item is the current page. */
  items: BreadcrumbItem[]
  /** Fold the middle when the path is longer than this. Default 4. */
  maxVisible?: number
  /** Controlled expanded state; omit for uncontrolled. */
  expanded?: boolean
  defaultExpanded?: boolean
  onExpandChange?: (expanded: boolean) => void
  /** Called when an ancestor crumb is activated. */
  onNavigate?: (item: BreadcrumbItem, index: number) => void
  scheme?: BreadcrumbFoldScheme
  separator?: BreadcrumbFoldSeparator
  /** Accessible name for the nav landmark. Default "面包屑导航". */
  label?: string
  className?: string
  style?: CSSProperties
}

/**
 * Breadcrumb that folds its middle instead of wrapping or truncating the
 * ends: the root and the two nearest ancestors always stay visible, the
 * hidden levels collapse into one "…" button that unfolds them in place.
 */
export function BreadcrumbFold({
  items,
  maxVisible = 4,
  expanded,
  defaultExpanded = false,
  onExpandChange,
  onNavigate,
  scheme = "slate",
  separator = "chevron",
  label = "面包屑导航",
  className,
  style,
}: BreadcrumbFoldProps) {
  const [innerExpanded, setInnerExpanded] = useState(defaultExpanded)
  const isExpanded = expanded ?? innerExpanded
  const setExpanded = (next: boolean) => {
    if (expanded === undefined) setInnerExpanded(next)
    onExpandChange?.(next)
  }

  const limit = Math.max(3, Math.floor(maxVisible) || 4)
  const needsFold = items.length > limit
  // Keep the root plus the nearest ancestors; fold everything between.
  const tailCount = limit - 3 // ancestors kept beside root, ellipsis and current
  const foldStart = 1
  const foldEnd = items.length - 1 - tailCount // exclusive
  const foldedCount = needsFold ? Math.max(0, foldEnd - foldStart) : 0
  const showFold = needsFold && foldedCount > 0

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape" && isExpanded) {
      e.stopPropagation()
      setExpanded(false)
    }
  }

  const sep = (
    <span className="md-crumb-sep" aria-hidden="true">
      {separator === "slash" ? (
        "/"
      ) : (
        <svg viewBox="0 0 16 16" width="12" height="12" fill="none">
          <path d="M6 3.5 10.5 8 6 12.5" stroke="currentColor" strokeWidth="1.8"
            strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </span>
  )

  return (
    <nav
      className={`md-crumb${className ? ` ${className}` : ""}`}
      data-scheme={scheme}
      data-expanded={(showFold && isExpanded) || undefined}
      aria-label={label}
      style={style}
      onKeyDown={onKeyDown}
    >
      <ol className="md-crumb-list">
        {items.map((item, i) => {
          const isCurrent = i === items.length - 1
          const isFolded = showFold && i >= foldStart && i < foldEnd
          const hidden = isFolded && !isExpanded
          return (
            <Fragment key={item.id}>
              <li
                className="md-crumb-item"
                data-folded={isFolded || undefined}
                data-hidden={hidden || undefined}
                aria-hidden={hidden || undefined}
              >
                {isCurrent ? (
                  <span className="md-crumb-current" aria-current="page" title={item.label}>
                    {item.label}
                  </span>
                ) : item.href && !onNavigate ? (
                  <a className="md-crumb-link" href={item.href} title={item.label}
                    tabIndex={hidden ? -1 : undefined}>
                    {item.label}
                  </a>
                ) : (
                  <button type="button" className="md-crumb-link" title={item.label}
                    tabIndex={hidden ? -1 : undefined}
                    onClick={() => onNavigate?.(item, i)}>
                    {item.label}
                  </button>
                )}
                {!isCurrent && sep}
              </li>
              {i === 0 && showFold && (
                <li className="md-crumb-item md-crumb-ellipsis-item">
                  <button
                    type="button"
                    className="md-crumb-ellipsis"
                    aria-expanded={isExpanded}
                    aria-label={
                      isExpanded
                        ? "收起中间层级"
                        : `展开中间 ${foldedCount} 级路径：${items.slice(foldStart, foldEnd).map(x => x.label).join("、")}`
                    }
                    title={items.slice(foldStart, foldEnd).map(x => x.label).join(" / ")}
                    onClick={() => setExpanded(!isExpanded)}
                  >
                    <span className="md-crumb-dots" aria-hidden="true"><i /><i /><i /></span>
                    <span className="md-crumb-count" aria-hidden="true">{foldedCount}</span>
                  </button>
                  {sep}
                </li>
              )}
            </Fragment>
          )
        })}
      </ol>
    </nav>
  )
}
