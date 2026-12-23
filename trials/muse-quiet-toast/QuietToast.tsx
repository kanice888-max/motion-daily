import {X} from "lucide-react"
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react"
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
  const [drag, setDrag] = useState<{ id: string; dx: number } | null>(null)
  const timers = useRef(new Map<string, TimerState>())
  const dragStart = useRef<{ id: string; x: number; t: number } | null>(null)
  const callbacks = useRef({ onDismiss, onAction })
  callbacks.current = { onDismiss, onAction }

  const dismiss = useCallback((id: string, reason: QuietToastDismissReason) => {
    setLeaving(prev => {
      if (prev.has(id)) return prev
      const next = new Set(prev)
      next.add(id)
      return next
    })
    const timer = timers.current.get(id)
    if (timer?.handle) window.clearTimeout(timer.handle)
    timers.current.delete(id)
    window.setTimeout(() => {
      setHidden(prev => new Set(prev).add(id))
      callbacks.current.onDismiss?.(id, reason)
    }, 220)
  }, [])

  const visible = items.filter(item => !hidden.has(item.id)).slice(0, Math.max(1, maxVisible))
  const overflow = items.filter(item => !hidden.has(item.id)).length - visible.length

  useEffect(() => {
    const live = new Set(visible.map(item => item.id))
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
    for (const item of visible) {
      const duration = item.duration ?? defaultDuration
      if (duration <= 0 || leaving.has(item.id)) continue
      let timer = timers.current.get(item.id)
      if (!timer) {
        timer = { remaining: duration, startedAt: performance.now() }
        timers.current.set(item.id, timer)
      }
      if (!timer.handle) {
        timer.startedAt = performance.now()
        timer.handle = window.setTimeout(() => dismiss(item.id, "timeout"), timer.remaining)
      }
    }
  }, [visible, paused, leaving, defaultDuration, dismiss])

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
  const endDrag = (event: ReactPointerEvent) => {
    const start = dragStart.current
    dragStart.current = null
    if (!start) return
    const dx = event.clientX - start.x
    const velocity = dx / Math.max(1, performance.now() - start.t)
    setDrag(null)
    if (dx > 72 || velocity > 0.55) dismiss(start.id, "swipe")
  }

  if (visible.length === 0) return null

  return (
    <div
      className="md-qt"
      style={style}
      role="region"
      aria-label={ariaLabel}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) setPaused(false)
      }}
    >
      {visible.map(item => {
        const tone = item.tone ?? "info"
        const duration = item.duration ?? defaultDuration
        const dx = drag?.id === item.id ? drag.dx : 0
        return (
          <div
            key={item.id}
            className={`md-qt__item${leaving.has(item.id) ? " is-leaving" : ""}`}
            role={tone === "error" || tone === "warning" ? "alert" : "status"}
            style={{
              transform: `translateX(${Math.max(-32, dx)}px)`,
              opacity: dx > 0 ? Math.max(0.35, 1 - dx / 180) : undefined,
              transition: drag?.id === item.id ? "none" : undefined,
            }}
            onPointerDown={event => onPointerDown(event, item.id)}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={() => {
              dragStart.current = null
              setDrag(null)
            }}
          >
            <span className={`md-qt__rail md-qt__rail--${tone}`} aria-hidden="true" />
            <span className="md-qt__body">
              <span className="md-qt__meta">
                <em className={`md-qt__word md-qt__word--${tone}`}>{TONE_WORD[tone]}</em>
                {paused && duration > 0 ? <em className="md-qt__held">已暂停</em> : null}
              </span>
              <strong>{item.title}</strong>
              {item.description ? <small>{item.description}</small> : null}
            </span>
            {item.actionLabel ? (
              <button
                type="button"
                className="md-qt__action"
                onClick={() => {
                  callbacks.current.onAction?.(item.id)
                  dismiss(item.id, "action")
                }}
              >
                {item.actionLabel}
              </button>
            ) : null}
            <button
              type="button"
              className="md-qt__close"
              aria-label={`关闭通知：${item.title}`}
              onClick={() => dismiss(item.id, "close")}
            >
              <X size={17} aria-hidden="true" />
            </button>
            {duration > 0 ? (
              <span
                className="md-qt__life"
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
      {overflow > 0 ? <div className="md-qt__more">还有 {overflow} 条</div> : null}
    </div>
  )
}
