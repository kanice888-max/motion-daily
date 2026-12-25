import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react"
import "./spring-sheet.css"

export interface SpringSheetProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** 无障碍名称 */
  label?: string
  /** 入场过冲幅度 px，0 为无过冲 */
  overshoot?: number
  tone?: "paper" | "ink"
  children?: ReactNode
  className?: string
  style?: CSSProperties
}

export function SpringSheet({
  open: openProp, defaultOpen = false, onOpenChange, label = "面板",
  overshoot = 18, tone = "paper", children, className, style,
}: SpringSheetProps) {
  const [inner, setInner] = useState(defaultOpen)
  const open = openProp ?? inner
  const [mounted, setMounted] = useState(open)
  const [dragY, setDragY] = useState(0)
  const sheetRef = useRef<HTMLDivElement>(null)
  const drag = useRef<{ startY: number; lastY: number; lastT: number; v: number } | null>(null)
  const animated = useRef(false)
  const moved = useRef(0)

  const setOpen = (next: boolean) => {
    if (openProp === undefined) setInner(next)
    onOpenChange?.(next)
  }

  useEffect(() => {
    if (open) {
      setMounted(true)
      setDragY(0)
    } else if (mounted) {
      const t = setTimeout(() => setMounted(false), 260)
      return () => clearTimeout(t)
    }
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) { animated.current = false; return }
    if (!mounted || animated.current) return
    animated.current = true
    const el = sheetRef.current
    if (!el) return
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches
    const over = reduced ? 0 : Math.max(0, Math.min(24, overshoot))
    el.animate(
      [
        { transform: "translateY(105%)" },
        { transform: `translateY(${-over}px)`, offset: 0.72 },
        { transform: "translateY(0)" },
      ],
      { duration: reduced ? 1 : 460, easing: "cubic-bezier(.22,1.2,.36,1)" },
    )
    el.focus({ preventScroll: true })
  }, [open, mounted, overshoot])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false) }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }) // eslint-disable-line react-hooks/exhaustive-deps

  if (!mounted) return null

  const onPointerDown = (e: PointerEvent) => {
    drag.current = { startY: e.clientY, lastY: e.clientY, lastT: performance.now(), v: 0 }
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
  }
  const onPointerMove = (e: PointerEvent) => {
    const d = drag.current
    if (!d) return
    const now = performance.now()
    d.v = (e.clientY - d.lastY) / Math.max(1, now - d.lastT)
    d.lastY = e.clientY; d.lastT = now
    moved.current = Math.abs(e.clientY - d.startY)
    setDragY(Math.max(0, e.clientY - d.startY))
  }
  const onPointerUp = () => {
    const d = drag.current
    drag.current = null
    if (!d) return
    if (dragY > 72 || d.v > 0.55) setOpen(false)
    setDragY(0)
  }

  return (
    <div className={`md-sheet-root${className ? ` ${className}` : ""}`} style={style} data-tone={tone}>
      <button
        type="button" aria-label={`关闭${label}`} className="md-sheet-scrim"
        data-open={open || undefined} onClick={() => setOpen(false)}
      />
      <div
        ref={sheetRef} role="dialog" aria-modal="false" aria-label={label} tabIndex={-1}
        className="md-sheet" data-open={open || undefined}
        style={{ transform: dragY ? `translateY(${dragY}px)` : undefined }}
        onKeyDown={e => { if (e.key === "Escape") setOpen(false) }}
      >
        <button
          type="button" className="md-sheet-grab" aria-label={`收起${label}`}
          onPointerDown={onPointerDown} onPointerMove={onPointerMove}
          onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
          onClick={() => { if (moved.current < 4) setOpen(false); moved.current = 0 }}
        ><span /></button>
        <div className="md-sheet-body">{children}</div>
      </div>
    </div>
  )
}
