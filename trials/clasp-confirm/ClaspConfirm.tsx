import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react"
import "./clasp-confirm.css"

export type ClaspConfirmTone = "danger" | "primary" | "neutral"
export type ClaspConfirmSize = "sm" | "md"
export type ClaspConfirmPhase = "idle" | "holding" | "detent" | "done"

export interface ClaspConfirmProps {
  /** Resting button label. */
  label: string
  /** Label shown while the jaws are closing before the detent notch. */
  holdingLabel?: string
  /** Consequence preview revealed once the hold crosses the detent notch. */
  thresholdLabel?: string
  /** Label shown immediately after confirmation commits. */
  doneLabel?: string
  /** Label shown briefly when released early. */
  cancelHint?: string
  /** Total hold duration in milliseconds. Defaults to 1100. */
  holdDuration?: number
  /** Progress fraction (0.45–0.85) where the mechanical detent notch sits. Defaults to 0.72. */
  detentAt?: number
  /** Optional duration (ms) to keep an inline Undo action visible after commit. */
  undoDuration?: number
  /** Label for the inline Undo button. Defaults to "撤销". */
  undoLabel?: string
  /** Semantic tone controlling default CSS accent tokens. */
  tone?: ClaspConfirmTone
  size?: ClaspConfirmSize
  disabled?: boolean
  icon?: ReactNode
  onConfirm?: () => void
  onCancel?: () => void
  onUndo?: () => void
  className?: string
}

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n))

/** Maps linear elapsed time [0..1] onto a tactile resistance-then-snap curve. */
function claspCurve(raw: number, detent: number): number {
  const t = clamp(raw, 0, 1)
  if (t <= detent) {
    const u = t / detent
    // Slight resistance approaching the detent notch.
    const eased = 1 - Math.pow(1 - u, 1.55)
    return eased * detent
  }
  const u = (t - detent) / (1 - detent)
  // Crisp acceleration once past the notch.
  const snapped = Math.pow(u, 0.72)
  return detent + snapped * (1 - detent)
}

/**
 * Bilateral pincer-clasp confirmation button with a mechanical detent notch,
 * consequence reveal, spring recoil cancellation, and optional inline Undo.
 */
export function ClaspConfirm({
  label,
  holdingLabel = "继续按住锁定",
  thresholdLabel = "即将执行，松手取消",
  doneLabel = "已执行",
  cancelHint = "已取消",
  holdDuration = 1100,
  detentAt = 0.72,
  undoDuration = 0,
  undoLabel = "撤销",
  tone = "danger",
  size = "md",
  disabled = false,
  icon,
  onConfirm,
  onCancel,
  onUndo,
  className,
}: ClaspConfirmProps) {
  const safeDetent = clamp(detentAt, 0.45, 0.85)
  const safeDuration = Math.max(350, holdDuration)

  const [phase, setPhase] = useState<ClaspConfirmPhase>("idle")
  const [progress, setProgress] = useState(0)
  const [detentPulse, setDetentPulse] = useState(false)
  const [flash, setFlash] = useState(false)
  const [canceledFlash, setCanceledFlash] = useState(false)
  const [undoLeft, setUndoLeft] = useState(0)

  const rafRef = useRef(0)
  const startTimeRef = useRef(0)
  const rawRef = useRef(0)
  const visualRef = useRef(0)
  const phaseRef = useRef<ClaspConfirmPhase>("idle")
  const hitDetentRef = useRef(false)
  const pulseTimerRef = useRef(0)
  const flashTimerRef = useRef(0)
  const cancelTimerRef = useRef(0)
  const undoRafRef = useRef(0)
  const activePointerRef = useRef<number | null>(null)
  const reducedMotionRef = useRef(false)

  useEffect(() => {
    phaseRef.current = phase
  }, [phase])

  useEffect(() => {
    if (typeof window === "undefined") return
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    reducedMotionRef.current = mq.matches
    const onChange = () => {
      reducedMotionRef.current = mq.matches
    }
    mq.addEventListener?.("change", onChange)
    return () => {
      mq.removeEventListener?.("change", onChange)
      cancelAnimationFrame(rafRef.current)
      cancelAnimationFrame(undoRafRef.current)
      window.clearTimeout(pulseTimerRef.current)
      window.clearTimeout(flashTimerRef.current)
      window.clearTimeout(cancelTimerRef.current)
    }
  }, [])

  const startUndoCountdown = useCallback(() => {
    cancelAnimationFrame(undoRafRef.current)
    if (!onUndo || undoDuration <= 0) {
      setUndoLeft(0)
      return
    }
    const began = performance.now()
    const step = (now: number) => {
      const left = clamp(1 - (now - began) / undoDuration, 0, 1)
      setUndoLeft(left)
      if (left > 0) {
        undoRafRef.current = requestAnimationFrame(step)
      } else {
        setPhase("idle")
        setProgress(0)
        rawRef.current = 0
        visualRef.current = 0
      }
    }
    undoRafRef.current = requestAnimationFrame(step)
  }, [onUndo, undoDuration])

  const commit = useCallback(() => {
    cancelAnimationFrame(rafRef.current)
    activePointerRef.current = null
    rawRef.current = 1
    visualRef.current = 1
    setProgress(1)
    setPhase("done")
    setFlash(true)
    window.clearTimeout(flashTimerRef.current)
    flashTimerRef.current = window.setTimeout(() => setFlash(false), 360)
    onConfirm?.()
    startUndoCountdown()
  }, [onConfirm, startUndoCountdown])

  const recoilToIdle = useCallback(() => {
    cancelAnimationFrame(rafRef.current)
    activePointerRef.current = null
    const from = visualRef.current
    hitDetentRef.current = false
    setPhase("idle")

    if (from > 0.08) {
      setCanceledFlash(true)
      window.clearTimeout(cancelTimerRef.current)
      cancelTimerRef.current = window.setTimeout(() => setCanceledFlash(false), 780)
      onCancel?.()
    }

    if (reducedMotionRef.current || from < 0.01) {
      rawRef.current = 0
      visualRef.current = 0
      setProgress(0)
      return
    }

    // Velocity-scaled spring recoil back to rest.
    let pos = from
    let vel = -Math.max(1.4, from * 3.8)
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(32, now - last) / 1000
      last = now
      vel += (-220 * pos - 24 * vel) * dt
      pos += vel * dt
      if (pos < 0) pos = 0
      visualRef.current = pos
      rawRef.current = pos
      setProgress(pos)
      if (pos <= 0.004 && Math.abs(vel) < 0.08) {
        visualRef.current = 0
        rawRef.current = 0
        setProgress(0)
        return
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
  }, [onCancel])

  const beginHold = useCallback(() => {
    if (disabled || phaseRef.current === "done") return
    window.clearTimeout(cancelTimerRef.current)
    setCanceledFlash(false)
    cancelAnimationFrame(rafRef.current)

    // Resume smoothly from current position if interrupted mid-recoil.
    startTimeRef.current = performance.now() - rawRef.current * safeDuration
    hitDetentRef.current = rawRef.current >= safeDetent
    setPhase(hitDetentRef.current ? "detent" : "holding")

    const tick = (now: number) => {
      const elapsed = (now - startTimeRef.current) / safeDuration
      const raw = clamp(elapsed, 0, 1)
      rawRef.current = raw

      // Brief tactile hesitation right at the detent notch.
      const notchPause =
        !reducedMotionRef.current && raw > safeDetent - 0.025 && raw < safeDetent + 0.045
      const mapped = notchPause
        ? safeDetent
        : reducedMotionRef.current
          ? raw
          : claspCurve(raw, safeDetent)

      visualRef.current = mapped
      setProgress(mapped)

      if (!hitDetentRef.current && raw >= safeDetent) {
        hitDetentRef.current = true
        setPhase("detent")
        setDetentPulse(true)
        window.clearTimeout(pulseTimerRef.current)
        pulseTimerRef.current = window.setTimeout(() => setDetentPulse(false), 260)
      }

      if (raw >= 1) {
        commit()
        return
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
  }, [disabled, safeDuration, safeDetent, commit])

  const handlePointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (disabled || phase === "done") return
    if (e.pointerType === "mouse" && e.button !== 0) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    activePointerRef.current = e.pointerId
    beginHold()
  }

  const handlePointerEnd = (e: PointerEvent<HTMLButtonElement>) => {
    if (activePointerRef.current !== e.pointerId) return
    if (phaseRef.current === "holding" || phaseRef.current === "detent") {
      recoilToIdle()
    }
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled || phase === "done") return
    if ((e.key === " " || e.key === "Enter") && !e.repeat) {
      e.preventDefault()
      beginHold()
    } else if (e.key === "Escape" && (phaseRef.current === "holding" || phaseRef.current === "detent")) {
      e.preventDefault()
      recoilToIdle()
    }
  }

  const handleKeyUp = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === " " || e.key === "Enter") {
      if (phaseRef.current === "holding" || phaseRef.current === "detent") {
        recoilToIdle()
      }
    }
  }

  const handleUndo = () => {
    cancelAnimationFrame(undoRafRef.current)
    setUndoLeft(0)
    setPhase("idle")
    setProgress(0)
    rawRef.current = 0
    visualRef.current = 0
    onUndo?.()
  }

  const handleResetAfterDone = () => {
    if (onUndo && undoDuration > 0) return
    setPhase("idle")
    setProgress(0)
    rawRef.current = 0
    visualRef.current = 0
  }

  const pct = Math.round(progress * 100)
  const displayLabel =
    phase === "done"
      ? doneLabel
      : phase === "detent"
        ? thresholdLabel
        : phase === "holding"
          ? holdingLabel
          : canceledFlash
            ? cancelHint
            : label

  const rootClass = ["md-cc", className].filter(Boolean).join(" ")

  return (
    <div
      className={rootClass}
      data-tone={tone}
      data-size={size}
      data-phase={phase}
      data-detent-pulse={detentPulse || undefined}
      data-flash={flash || undefined}
      data-canceled={canceledFlash || undefined}
      data-disabled={disabled || undefined}
    >
      <button
        type="button"
        className="md-cc__btn"
        disabled={disabled}
        aria-label={label}
        aria-pressed={phase === "holding" || phase === "detent"}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onBlur={() => {
          if (phaseRef.current === "holding" || phaseRef.current === "detent") recoilToIdle()
        }}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        onClick={phase === "done" ? handleResetAfterDone : undefined}
        onContextMenu={e => e.preventDefault()}
      >
        {/* Bilateral pincer jaws closing symmetrically toward center seam */}
        <span
          className="md-cc__jaw md-cc__jaw--left"
          aria-hidden="true"
          style={{ transform: `scaleX(${progress})` }}
        />
        <span
          className="md-cc__jaw md-cc__jaw--right"
          aria-hidden="true"
          style={{ transform: `scaleX(${progress})` }}
        />

        {/* Vernier ratchet ticks along top and bottom rails */}
        <span className="md-cc__teeth md-cc__teeth--top" aria-hidden="true" />
        <span className="md-cc__teeth md-cc__teeth--bottom" aria-hidden="true" />

        {/* Dual detent notch markers that meet at center when locked */}
        <span className="md-cc__notch md-cc__notch--left" aria-hidden="true" style={{ left: `${safeDetent * 50}%` }} />
        <span className="md-cc__notch md-cc__notch--right" aria-hidden="true" style={{ right: `${safeDetent * 50}%` }} />

        {/* Center seam flash upon snap lock */}
        <span className="md-cc__seam" aria-hidden="true" />

        {/* Label stack */}
        <span className="md-cc__content">
          {phase === "done" ? (
            <svg className="md-cc__check" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path d="M3.8 9.2L7.3 12.7L14.4 5.4" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : (
            icon && <span className="md-cc__icon" aria-hidden="true">{icon}</span>
          )}
          <span key={displayLabel} className="md-cc__label">{displayLabel}</span>
          {(phase === "holding" || phase === "detent") && (
            <span className="md-cc__pct" aria-hidden="true">{pct}%</span>
          )}
        </span>
      </button>

      {phase === "done" && onUndo && undoDuration > 0 && undoLeft > 0 && (
        <button type="button" className="md-cc__undo" onClick={handleUndo}>
          <span className="md-cc__undo-bar" aria-hidden="true" style={{ transform: `scaleX(${undoLeft})` }} />
          <span>{undoLabel}</span>
        </button>
      )}

      <span className="md-cc__sr" role="status" aria-live="polite">
        {phase === "detent"
          ? thresholdLabel
          : phase === "done"
            ? doneLabel
            : canceledFlash
              ? cancelHint
              : ""}
      </span>
    </div>
  )
}
