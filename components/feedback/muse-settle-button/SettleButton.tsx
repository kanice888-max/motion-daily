import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
} from "react"
import "./settle-button.css"

export type SettleStatus = "idle" | "loading" | "success" | "error"

export interface SettleButtonLabels {
  idle: string
  loading?: string
  success?: string
  error?: string
}

export interface SettleButtonProps {
  /** Visible label for each state. Only `idle` is required. */
  labels: SettleButtonLabels
  /**
   * Controlled status. When omitted, the button manages its own status:
   * if `onAction` returns a Promise it shows loading, then success or
   * error from the real result, and settles back to idle after
   * `resetDelay`. It never invents a result on its own.
   */
  status?: SettleStatus
  defaultStatus?: SettleStatus
  /**
   * Determinate progress from 0 to 1 while loading. Omit for an
   * indeterminate arc. Values outside the range are clamped.
   */
  progress?: number | null
  size?: "sm" | "md" | "lg"
  fullWidth?: boolean
  disabled?: boolean
  type?: "button" | "submit"
  ariaLabel?: string
  /** Milliseconds before an uncontrolled success/error returns to idle. 0 keeps the state. */
  resetDelay?: number
  className?: string
  style?: CSSProperties
  onAction?: (event: ReactMouseEvent<HTMLButtonElement>) => void | Promise<unknown>
  onStatusChange?: (status: SettleStatus) => void
}

const ORDER: SettleStatus[] = ["idle", "loading", "success", "error"]
const CIRCUMFERENCE = 2 * Math.PI * 9

export function SettleButton({
  labels,
  status: controlledStatus,
  defaultStatus = "idle",
  progress,
  size = "md",
  fullWidth = false,
  disabled = false,
  type = "button",
  ariaLabel,
  resetDelay = 2600,
  className,
  style,
  onAction,
  onStatusChange,
}: SettleButtonProps) {
  const [innerStatus, setInnerStatus] = useState<SettleStatus>(defaultStatus)
  const status = controlledStatus ?? innerStatus
  const [previous, setPrevious] = useState<SettleStatus | null>(null)
  const lastStatus = useRef(status)
  const previousTimer = useRef<number | undefined>(undefined)
  const runId = useRef(0)
  const resetTimer = useRef<number | undefined>(undefined)
  const mounted = useRef(true)

  // Roll only between the previous and current label, so a
  // loading -> error change never flashes the success wording.
  useEffect(() => {
    if (lastStatus.current === status) return
    setPrevious(lastStatus.current)
    lastStatus.current = status
    if (previousTimer.current) window.clearTimeout(previousTimer.current)
    previousTimer.current = window.setTimeout(() => setPrevious(null), 340)
  }, [status])

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      runId.current += 1
      if (resetTimer.current) window.clearTimeout(resetTimer.current)
      if (previousTimer.current) window.clearTimeout(previousTimer.current)
    }
  }, [])

  const setStatus = (next: SettleStatus) => {
    if (controlledStatus === undefined) setInnerStatus(next)
    onStatusChange?.(next)
  }

  const scheduleReset = () => {
    if (resetDelay <= 0) return
    if (resetTimer.current) window.clearTimeout(resetTimer.current)
    resetTimer.current = window.setTimeout(() => {
      if (mounted.current) setStatus("idle")
    }, resetDelay)
  }

  const handleClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    // Loading and success block repeat submission but stay focusable,
    // so keyboard users do not lose their place mid-request.
    if (disabled || status === "loading" || status === "success") {
      event.preventDefault()
      return
    }
    const result = onAction?.(event)
    if (controlledStatus !== undefined) return
    if (!result || typeof (result as Promise<unknown>).then !== "function") return
    const run = ++runId.current
    if (resetTimer.current) window.clearTimeout(resetTimer.current)
    setStatus("loading")
    ;(result as Promise<unknown>).then(
      () => {
        if (!mounted.current || runId.current !== run) return
        setStatus("success")
        scheduleReset()
      },
      () => {
        if (!mounted.current || runId.current !== run) return
        setStatus("error")
        scheduleReset()
      },
    )
  }

  const resolved: Record<SettleStatus, string> = {
    idle: labels.idle,
    loading: labels.loading ?? labels.idle,
    success: labels.success ?? labels.idle,
    error: labels.error ?? labels.idle,
  }
  const determinate = typeof progress === "number" && Number.isFinite(progress)
  const clamped = determinate ? Math.min(1, Math.max(0, progress)) : 0
  const arcOffset =
    status === "success"
      ? 0
      : status === "error"
        ? CIRCUMFERENCE * 0.22
        : status === "loading" && determinate
          ? CIRCUMFERENCE * (1 - clamped)
          : CIRCUMFERENCE * 0.72

  return (
    <span className={`md-sb-wrap${fullWidth ? " is-full" : ""}`}>
      <button
        type={type}
        className={`md-sb md-sb--${size} is-${status}${fullWidth ? " is-full" : ""}${className ? ` ${className}` : ""}`}
        style={style}
        disabled={disabled}
        aria-label={ariaLabel ?? resolved[status]}
        aria-busy={status === "loading" || undefined}
        aria-disabled={status === "loading" || status === "success" || undefined}
        data-status={status}
        onClick={handleClick}
      >
        <span className="md-sb__glyph" aria-hidden="true">
          <svg viewBox="0 0 24 24" focusable="false">
            <circle className="md-sb__track" cx="12" cy="12" r="9" />
            <circle
              className={`md-sb__arc${status === "loading" && !determinate ? " is-spinning" : ""}`}
              cx="12"
              cy="12"
              r="9"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={arcOffset}
            />
            <circle className="md-sb__dot" cx="12" cy="12" r="2.6" />
            <path className="md-sb__check" d="M7.6 12.6 L10.7 15.7 L16.4 8.9" pathLength={1} />
            <path className="md-sb__bang" d="M12 7.4 L12 13.4" pathLength={1} />
            <circle className="md-sb__bang-dot" cx="12" cy="16.6" r="1.15" />
          </svg>
        </span>
        <span className="md-sb__labels" aria-hidden="true">
          <span className="md-sb__labels-sizer">
            {ORDER.map((key) => (
              <span key={key} className="md-sb__label">
                {resolved[key]}
              </span>
            ))}
          </span>
          {previous && previous !== status ? (
            <span key={`prev-${previous}`} className="md-sb__label is-leaving">
              {resolved[previous]}
            </span>
          ) : null}
          <span key={`${status}-${resolved[status]}`} className="md-sb__label is-current">
            {resolved[status]}
          </span>
        </span>
      </button>
      <span className="md-sb__sr" role="status" aria-live="polite">
        {status === "idle" ? "" : resolved[status]}
      </span>
    </span>
  )
}
