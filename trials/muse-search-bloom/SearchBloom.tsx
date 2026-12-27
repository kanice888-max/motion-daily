import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react"
import "./search-bloom.css"

export interface SearchBloomItem {
  id: string
  label: string
  meta?: string
}

export interface SearchBloomProps {
  suggestions: SearchBloomItem[]
  placeholder?: string
  defaultOpen?: boolean
  /** expand/collapse duration in ms */
  duration?: number
  tone?: "slate" | "forest"
  label?: string
  onSearch?: (query: string) => void
  onPick?: (item: SearchBloomItem) => void
}

export function SearchBloom({
  suggestions,
  placeholder = "搜索…",
  defaultOpen = false,
  duration = 360,
  tone = "slate",
  label = "搜索",
  onSearch,
  onPick,
}: SearchBloomProps) {
  const [open, setOpen] = useState(defaultOpen)
  const [query, setQuery] = useState("")
  const [active, setActive] = useState(-1)
  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = q
      ? suggestions.filter(s => s.label.toLowerCase().includes(q) || (s.meta ?? "").toLowerCase().includes(q))
      : suggestions
    return list.slice(0, 6)
  }, [query, suggestions])

  const expand = () => {
    setOpen(true)
    requestAnimationFrame(() => inputRef.current?.focus())
  }
  const collapse = (restoreFocus = false) => {
    setOpen(false)
    setActive(-1)
    if (restoreFocus) triggerRef.current?.focus()
  }

  useEffect(() => {
    if (!open) return
    const onDoc = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) collapse()
    }
    document.addEventListener("pointerdown", onDoc)
    return () => document.removeEventListener("pointerdown", onDoc)
  }, [open])

  const pick = (item: SearchBloomItem) => {
    setQuery(item.label)
    setActive(-1)
    onPick?.(item)
    onSearch?.(item.label)
  }

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") { e.preventDefault(); collapse(true) }
    else if (e.key === "ArrowDown") { e.preventDefault(); setActive(a => Math.min(a + 1, results.length - 1)) }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive(a => Math.max(a - 1, -1)) }
    else if (e.key === "Enter") {
      e.preventDefault()
      if (active >= 0 && results[active]) pick(results[active])
      else if (query.trim()) onSearch?.(query.trim())
    }
  }

  return (
    <div
      ref={rootRef}
      className={`sb-root sb-${tone}${open ? " sb-open" : ""}`}
      style={{ ["--sb-duration" as string]: `${duration}ms` }}
    >
      <div className="sb-shell">
        <button
          ref={triggerRef}
          type="button"
          className="sb-trigger"
          aria-label={label}
          aria-expanded={open}
          tabIndex={open ? -1 : 0}
          onClick={expand}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
            <path d="M15.5 15.5 L21 21" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
          <span className="sb-trigger-text">{label}</span>
        </button>
        <input
          ref={inputRef}
          className="sb-input"
          value={query}
          placeholder={placeholder}
          aria-label={label}
          role="combobox"
          aria-expanded={open}
          aria-controls="sb-list"
          aria-activedescendant={active >= 0 ? `sb-opt-${results[active]?.id}` : undefined}
          tabIndex={open ? 0 : -1}
          onChange={e => { setQuery(e.target.value); setActive(-1) }}
          onKeyDown={onKey}
        />
        {open && query && (
          <button type="button" className="sb-clear" aria-label="清空" onClick={() => { setQuery(""); inputRef.current?.focus() }}>
            ×
          </button>
        )}
      </div>
      {open && (
        <ul className="sb-list" id="sb-list" role="listbox" aria-label="搜索建议">
          {results.length === 0 && <li className="sb-empty">没有匹配项，按回车搜索「{query}」</li>}
          {results.map((item, i) => (
            <li key={item.id} role="presentation">
              <button
                type="button"
                id={`sb-opt-${item.id}`}
                role="option"
                aria-selected={i === active}
                className={`sb-item${i === active ? " sb-active" : ""}`}
                style={{ animationDelay: `${i * 36}ms` }}
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(item)}
              >
                <span className="sb-item-label">{item.label}</span>
                {item.meta && <span className="sb-item-meta">{item.meta}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
