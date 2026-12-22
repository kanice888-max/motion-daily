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
export type ClaspConfirmPhase = "idle" | "holding" | "detent" | "pending" | "done" | "error"
export type ClaspStatus = "idle" | "pending" | "success" | "error"

export interface ClaspConfirmProps {
  /** Resting button label. */
  label: string
  /** Label shown while the jaws are closing before the detent notch. */
  holdingLabel?: string
  /** Consequence preview revealed once the hold crosses the detent notch. */
  thresholdLabel?: string
  /** Host-owned business state; never infer a successful result from a hold. */
  status?: ClaspStatus
  pendingLabel?: string
  errorLabel?: string
  /** Label shown only after the host reports success. */
  doneLabel?: string
  /** Label shown briefly when released early. */
  cancelHint?: string
  /** Total hold duration in milliseconds. Defaults to 1100. */
  holdDuration?: number
  /** Minimum time to read the consequence after detent (ms). */
  reviewDuration?: number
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
  status = "idle",
  pendingLabel = "正在处理…",
  errorLabel = "操作失败，按住重试",
  cancelHint = "已取消",
  holdDuration = 1100,
  reviewDuration = 500,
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
  const safeDuration = Number.isFinite(holdDuration)?Math.max(350,holdDuration):1100
  const reviewMs=Number.isFinite(reviewDuration)?Math.max(450,reviewDuration):500
  const notchAt=safeDuration*safeDetent
  const tailMs=Math.max(safeDuration-notchAt,reviewMs)

  const [phase, setPhaseState] = useState<ClaspConfirmPhase>("idle")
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

  const setPhase = useCallback((next:ClaspConfirmPhase)=>{phaseRef.current=next;setPhaseState(next)},[])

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
        // Host owns success; expiration removes only the undo affordance.
      }
    }
    undoRafRef.current = requestAnimationFrame(step)
  }, [onUndo, undoDuration])

  const commit = useCallback(() => {
    if(phaseRef.current!=="holding"&&phaseRef.current!=="detent")return
    cancelAnimationFrame(rafRef.current)
    activePointerRef.current = null
    rawRef.current = 1
    visualRef.current = 1
    setProgress(1)
    setPhase("pending")
    onConfirm?.()
  }, [onConfirm,setPhase])

  // Only explicit host state may acknowledge business success or failure.
  useEffect(()=>{
    cancelAnimationFrame(undoRafRef.current)
    setUndoLeft(0)
    if(status==="pending"){cancelAnimationFrame(rafRef.current);activePointerRef.current=null;rawRef.current=visualRef.current=1;setProgress(1);setPhase("pending")}
    else if(status==="success"){
      cancelAnimationFrame(rafRef.current);activePointerRef.current=null;rawRef.current=visualRef.current=1;setProgress(1);setPhase("done");setFlash(true)
      window.clearTimeout(flashTimerRef.current);flashTimerRef.current=window.setTimeout(()=>setFlash(false),250)
      startUndoCountdown()
    }else if(status==="error"){
      cancelAnimationFrame(rafRef.current);activePointerRef.current=null;rawRef.current=visualRef.current=0;setProgress(0);setPhase("error")
    }else{
      cancelAnimationFrame(rafRef.current);activePointerRef.current=null;rawRef.current=visualRef.current=0;setProgress(0);setPhase("idle")
    }
    // Status is deliberate; render changes to callback identity must not restart undo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[status])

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
  }, [onCancel,setPhase])

  const beginHold = useCallback(() => {
    if (disabled || ["done","pending","holding","detent"].includes(phaseRef.current)) return
    window.clearTimeout(cancelTimerRef.current)
    setCanceledFlash(false)
    cancelAnimationFrame(rafRef.current)

    // A fresh press always needs a complete uninterrupted hold. The visual
    // recoil can blend into the next gesture, but elapsed confirmation time cannot.
    const fromVisual=visualRef.current
    startTimeRef.current = performance.now()
    rawRef.current=0
    hitDetentRef.current=false
    setPhase("holding")

    const tick = (now: number) => {
      const elapsed = now-startTimeRef.current
      const raw = elapsed<=notchAt?clamp(elapsed/notchAt,0,1)*safeDetent:safeDetent+clamp((elapsed-notchAt)/tailMs,0,1)*(1-safeDetent)
      rawRef.current = raw

      // Brief tactile hesitation right at the detent notch.
      const notchPause =
        !reducedMotionRef.current && raw > safeDetent - 0.025 && raw < safeDetent + 0.045
      const mapped = notchPause
        ? safeDetent
        : reducedMotionRef.current
          ? raw
          : claspCurve(raw, safeDetent)

      const blend=reducedMotionRef.current?0:Math.max(0,1-(now-startTimeRef.current)/160)
      const visual=mapped+(fromVisual-mapped)*blend
      visualRef.current=visual
      setProgress(visual)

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
  }, [disabled, notchAt,tailMs,safeDetent, commit,setPhase])

  const handlePointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (disabled || phase === "done" || phase === "pending") return
    if (e.pointerType === "mouse" && e.button !== 0) return
    if(activePointerRef.current!==null || phaseRef.current==="holding" || phaseRef.current==="detent")return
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
    if (disabled || phase === "done" || phase === "pending") return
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
    if(disabled||phaseRef.current!=="done"||undoLeft<=0)return
    cancelAnimationFrame(undoRafRef.current);setUndoLeft(0);setPhase("pending");onUndo?.()
  }

  useEffect(()=>{if(disabled&&(phaseRef.current==="holding"||phaseRef.current==="detent"))recoilToIdle()},[disabled,recoilToIdle])

  const pct = Math.round(progress * 100)
  const displayLabel =
    phase === "done"
      ? doneLabel
      : phase === "pending" ? pendingLabel
      : phase === "error" ? errorLabel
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
        aria-label={displayLabel}
        aria-busy={phase==="pending"}
        aria-disabled={disabled||phase==="pending"||phase==="done"}
        aria-pressed={phase === "holding" || phase === "detent"}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onLostPointerCapture={handlePointerEnd}
        onBlur={() => {
          if (phaseRef.current === "holding" || phaseRef.current === "detent") recoilToIdle()
        }}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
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

        {/* Invisible size reservation keeps consequence/long labels readable without a layout jump. */}
        <span className="md-cc__sizer" aria-hidden="true">{[label,holdingLabel,thresholdLabel,doneLabel,pendingLabel,errorLabel,cancelHint].map((text,i)=><span key={i}>{text}</span>)}</span>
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
        <button type="button" className="md-cc__undo" disabled={disabled} onClick={handleUndo}>
          <span className="md-cc__undo-bar" aria-hidden="true" style={{ transform: `scaleX(${undoLeft})` }} />
          <span>{undoLabel}</span>
        </button>
      )}

      <span className="md-cc__sr" role="status" aria-live="polite">
        {phase === "detent"
          ? thresholdLabel
          : phase === "done"
            ? doneLabel
            : phase==="pending" ? pendingLabel
            : phase==="error" ? errorLabel
            : canceledFlash
              ? cancelHint
              : ""}
      </span>
    </div>
  )
}
