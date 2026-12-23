import {X} from "lucide-react"
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react"
import "./quiet-toast.css"

export type QuietToastTone = "success" | "info" | "warning" | "error"
export type QuietToastDismissReason = "timeout" | "close" | "swipe" | "action"

export interface QuietToastItem {
  id: string
  title: string
  description?: string
  tone?: QuietToastTone
  actionLabel?: string
  /** Auto-dismiss delay in ms. 0 keeps the toast until dismissed. */
  duration?: number
}

export interface QuietToastProps {
  items: QuietToastItem[]
  maxVisible?: number
  defaultDuration?: number
  ariaLabel?: string
  /** Host theme overrides, e.g. CSS variables. */
  style?: CSSProperties
  onDismiss?: (id: string, reason: QuietToastDismissReason) => void
  onAction?: (id: string) => void
}

const TONE_WORD: Record<QuietToastTone, string> = {
  success: "完成",
  info: "提示",
  warning: "注意",
  error: "失败",
}

interface TimerState {
  remaining: number
  startedAt: number
  handle?: number
}

/** Identical notifications collapse into one row with a ×N count. */
interface ToastGroup {
  key: string
  item: QuietToastItem
  ids: string[]
}

export function QuietToast({
  items,
  maxVisible = 3,
  defaultDuration = 5200,
  ariaLabel = "通知",
  style,
  onDismiss,
  onAction,
}: QuietToastProps) {
  const [leaving, setLeaving] = useState<ReadonlySet<string>>(new Set())
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set())
  const [paused, setPaused] = useState(false)
  const [heldId, setHeldId] = useState<string | null>(null)
  const [expanded, setExpanded] = useState(false)
  const [drag, setDrag] = useState<{ id: string; dx: number } | null>(null)
  const timers = useRef(new Map<string, TimerState>())
  const leavingRef = useRef(new Set<string>())
  const pending = useRef(new Set<number>())
  const dragStart = useRef<{ id: string; x: number; t: number } | null>(null)
  const callbacks = useRef({ onDismiss, onAction })
  callbacks.current = { onDismiss, onAction }

  const dismissIds = useCallback((rawIds: string[], reason: QuietToastDismissReason) => {
    // Guard against double clicks / repeated triggers: each id dismisses once.
    const ids = rawIds.filter(id => !leavingRef.current.has(id))
    if (ids.length === 0) return
    ids.forEach(id => leavingRef.current.add(id))
    setLeaving(prev => {
      const next = new Set(prev)
      ids.forEach(id => next.add(id))
      return next
    })
    for (const id of ids) {
      const timer = timers.current.get(id)
      if (timer?.handle) window.clearTimeout(timer.handle)
      timers.current.delete(id)
    }
    const handle = window.setTimeout(() => {
      pending.current.delete(handle)
      setHidden(prev => {
        const next = new Set(prev)
        ids.forEach(id => next.add(id))
        return next
      })
      ids.forEach(id => callbacks.current.onDismiss?.(id, reason))
    }, 220)
    pending.current.add(handle)
  }, [])

  // Unmount: cancel countdowns and pending dismiss callbacks.
  useEffect(() => () => {
    for (const timer of timers.current.values()) if (timer.handle) window.clearTimeout(timer.handle)
    timers.current.clear()
    pending.current.forEach(handle => window.clearTimeout(handle))
    pending.current.clear()
  }, [])

  // Prune internal state for ids the host removed, so a reused id shows again.
  useEffect(() => {
    const live = new Set(items.map(item => item.id))
    const stale = (set: ReadonlySet<string>) => [...set].some(id => !live.has(id))
    if (stale(hidden)) setHidden(prev => new Set([...prev].filter(id => live.has(id))))
    if (stale(leaving)) {
      leavingRef.current = new Set([...leavingRef.current].filter(id => live.has(id)))
      setLeaving(prev => new Set([...prev].filter(id => live.has(id))))
    }
  }, [items, hidden, leaving])

  const groups = useMemo<ToastGroup[]>(() => {
    const byKey = new Map<string, ToastGroup>()
    for (const item of items) {
      if (hidden.has(item.id)) continue
      const key = [item.tone ?? "info", item.title, item.description ?? "", item.actionLabel ?? ""].join("\u0000")
      const group = byKey.get(key)
      if (group) group.ids.push(item.id)
      else byKey.set(key, { key, item, ids: [item.id] })
    }
    return [...byKey.values()]
  }, [items, hidden])

  const cap = Number.isFinite(maxVisible) ? Math.max(1, Math.floor(maxVisible)) : 3
  const limit = expanded ? groups.length : cap
  const visible = groups.slice(0, limit)
  const overflow = groups.length - visible.length

  useEffect(() => {
    if (overflow === 0 && expanded && groups.length <= cap) setExpanded(false)
  }, [overflow, expanded, groups.length, cap])

  useEffect(() => {
    const live = new Set(visible.map(group => group.item.id))
    for (const [id, timer] of timers.current) {
      if (!live.has(id)) {
        if (timer.handle) window.clearTimeout(timer.handle)
        timers.current.delete(id)
      }
    }
    if (paused) {
      for (const timer of timers.current.values()) {
        if (timer.handle) {
          window.clearTimeout(timer.handle)
          timer.handle = undefined
          timer.remaining = Math.max(0, timer.remaining - (performance.now() - timer.startedAt))
        }
      }
      return
    }
    for (const group of visible) {
      const item = group.item
      const duration = item.duration ?? defaultDuration
      if (!Number.isFinite(duration) || duration <= 0 || leaving.has(item.id)) continue
      let timer = timers.current.get(item.id)
      if (!timer) {
        timer = { remaining: duration, startedAt: performance.now() }
        timers.current.set(item.id, timer)
      }
      if (!timer.handle) {
        timer.startedAt = performance.now()
        const ids = group.ids
        timer.handle = window.setTimeout(() => dismissIds(ids, "timeout"), timer.remaining)
      }
    }
  }, [visible, paused, leaving, defaultDuration, dismissIds])

  const onPointerDown = (event: ReactPointerEvent, id: string) => {
    if ((event.target as HTMLElement).closest("button")) return
    dragStart.current = { id, x: event.clientX, t: performance.now() }
    try { (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId) } catch { /* synthetic pointers */ }
  }
  const onPointerMove = (event: ReactPointerEvent) => {
    const start = dragStart.current
    if (!start) return
    setDrag({ id: start.id, dx: event.clientX - start.x })
  }
  const endDrag = (event: ReactPointerEvent, group: ToastGroup) => {
    const start = dragStart.current
    dragStart.current = null
    if (!start) return
    const dx = event.clientX - start.x
    const velocity = dx / Math.max(1, performance.now() - start.t)
    setDrag(null)
    if (dx > 72 || (dx > 24 && velocity > 0.55)) dismissIds(group.ids, "swipe")
  }

  if (visible.length === 0) return null

  return (
    <div
      className="md-qt"
      style={style}
      role="region"
      aria-label={ariaLabel}
      onMouseLeave={() => { setPaused(false); setHeldId(null) }}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) {
          setPaused(false)
          setHeldId(null)
        }
      }}
    >
      {visible.map(group => {
        const item = group.item
        const tone = item.tone ?? "info"
        const rawDuration = item.duration ?? defaultDuration
        const duration = Number.isFinite(rawDuration) ? rawDuration : 0
        const dx = drag?.id === item.id ? drag.dx : 0
        return (
          <div
            key={group.key}
            className={`md-qt__item${leaving.has(item.id) ? " is-leaving" : ""}`}
            role={tone === "error" || tone === "warning" ? "alert" : "status"}
            style={{
              transform: drag?.id === item.id ? `translateX(${Math.max(-32, dx)}px)` : undefined,
              opacity: drag?.id === item.id && dx > 72 ? Math.max(0.55, 1 - (dx - 72) / 160) : undefined,
              transition: drag?.id === item.id ? "none" : undefined,
            }}
            onMouseEnter={() => { if (window.matchMedia("(hover: hover)").matches) { setPaused(true); setHeldId(item.id) } }}
            onFocus={() => { setPaused(true); setHeldId(item.id) }}
            onPointerDown={event => onPointerDown(event, item.id)}
            onPointerMove={onPointerMove}
            onPointerUp={event => endDrag(event, group)}
            onPointerCancel={() => {
              dragStart.current = null
              setDrag(null)
            }}
            onKeyDown={event => {
              if (event.key === "Escape") dismissIds(group.ids, "close")
            }}
          >
            <span className={`md-qt__rail md-qt__rail--${tone}`} aria-hidden="true" />
            <span className="md-qt__body">
              <span className="md-qt__meta">
                <em className={`md-qt__word md-qt__word--${tone}`}>{TONE_WORD[tone]}</em>
              </span>
              <strong>
                {item.title}
                {group.ids.length > 1 ? (
                  <span className="md-qt__count" aria-label={`共 ${group.ids.length} 条相同通知`}>
                    ×{group.ids.length}
                  </span>
                ) : null}
              </strong>
              {item.description ? <small>{item.description}</small> : null}
            </span>
            {item.actionLabel ? (
              <button
                type="button"
                className="md-qt__action"
                onClick={() => {
                  if (leavingRef.current.has(item.id)) return
                  callbacks.current.onAction?.(item.id)
                  dismissIds(group.ids, "action")
                }}
              >
                {item.actionLabel}
              </button>
            ) : null}
            <button
              type="button"
              className="md-qt__close"
              aria-label={`关闭通知：${item.title}`}
              onClick={() => dismissIds(group.ids, "close")}
            >
              <X size={17} aria-hidden="true" />
            </button>
            {duration > 0 ? (
              <span
                className={`md-qt__life md-qt__life--${tone}`}
                style={{
                  animationDuration: `${duration}ms`,
                  animationPlayState: paused ? "paused" : "running",
                }}
                aria-hidden="true"
              />
            ) : null}
          </div>
        )
      })}
      {overflow > 0 ? (
        <button
          type="button"
          className="md-qt__more"
          aria-expanded={false}
          onMouseEnter={() => setHeldId(null)}
          onClick={() => setExpanded(true)}
        >
          还有 {overflow} 条通知，点击展开
        </button>
      ) : expanded && groups.length > cap ? (
        <button
          type="button"
          className="md-qt__more"
          aria-expanded={true}
          onMouseEnter={() => setHeldId(null)}
          onClick={() => setExpanded(false)}
        >
          收起通知
        </button>
      ) : null}
    </div>
  )
}
