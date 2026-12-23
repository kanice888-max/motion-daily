import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react"
import "./step-rail.css"

export interface StepItem {
  id: string
  label: string
  description?: string
  /** Mark a step as needing attention (e.g. validation failed there). */
  error?: boolean
}

export interface StepRailProps {
  /** Defaults to generic 第一步…第四步 placeholders. */
  steps?: StepItem[]
  /** Controlled current step index (0-based). */
  value?: number
  /** 1-based alias for value (step={2} is the second step); wins when both set. */
  step?: number
  defaultValue?: number
  onChange?: (index: number, step: StepItem) => void
  orientation?: "horizontal" | "vertical"
  /** Allow jumping back to completed steps. Default true. */
  allowBack?: boolean
  disabled?: boolean
  label?: string
  className?: string
  style?: CSSProperties
}

const DEFAULT_STEPS: StepItem[] = [
  { id: "step-1", label: "第一步" },
  { id: "step-2", label: "第二步" },
  { id: "step-3", label: "第三步" },
  { id: "step-4", label: "第四步" },
]

/**
 * Step Rail — progress steps for checkout / onboarding / wizards.
 * The connector fills toward the current step, completed nodes draw a
 * check, and only the current label carries its description, so the
 * rail stays quiet while the eye lands on "where am I".
 */
export function StepRail({
  steps = DEFAULT_STEPS,
  value,
  step,
  defaultValue = 0,
  onChange,
  orientation = "horizontal",
  allowBack = true,
  disabled = false,
  label = "进度",
  className,
  style,
}: StepRailProps) {
  const [inner, setInner] = useState(defaultValue)
  const nodeRefs = useRef<(HTMLButtonElement | null)[]>([])
  const pendingFocus = useRef(false)
  const controlled = step !== undefined ? step - 1 : value
  const current = Math.min(Math.max(controlled ?? inner, 0), Math.max(steps.length - 1, 0))
  // After a keyboard back-step the activated node becomes the current
  // (non-clickable) one; keep focus on the rail instead of dropping it.
  useEffect(() => {
    if (pendingFocus.current) { pendingFocus.current = false; nodeRefs.current[current]?.focus() }
  }, [current])
  const fill = steps.length > 1 ? (current / (steps.length - 1)) * 100 : 100

  const go = (i: number, viaKeyboard = false) => {
    if (disabled || i === current) return
    if (i > current) return // forward progress belongs to the host flow
    if (!allowBack) return
    if (viaKeyboard) {
      pendingFocus.current = true
      // If a controlled host ignores onChange, don't steal focus later.
      setTimeout(() => { pendingFocus.current = false }, 400)
    }
    if (controlled === undefined) setInner(i)
    onChange?.(i, steps[i])
  }

  const onKey = (e: KeyboardEvent, i: number) => {
    const back = orientation === "horizontal" ? "ArrowLeft" : "ArrowUp"
    const fwd = orientation === "horizontal" ? "ArrowRight" : "ArrowDown"
    // Back arrow steps back one from the current step, wherever focus is.
    if (e.key === back && current > 0) { e.preventDefault(); go(current - 1, true) }
    // Forward arrow only moves focus toward the current node; advancing
    // past it belongs to the host flow.
    if (e.key === fwd && i < current) { e.preventDefault(); nodeRefs.current[i + 1]?.focus() }
  }

  if (steps.length === 0) return null

  return (
    <nav
      className={`md-step-rail md-step-rail--${orientation}${className ? ` ${className}` : ""}`}
      style={{ ["--md-step-count" as string]: steps.length, ...style } as CSSProperties}
      aria-label={label}
      data-disabled={disabled || undefined}
    >
      <div className="md-step-rail__track" aria-hidden="true">
        <div
          className="md-step-rail__fill"
          style={orientation === "horizontal" ? { width: `${fill}%` } : { height: `${fill}%` }}
        />
      </div>
      <ol className="md-step-rail__list">
        {steps.map((s, i) => {
          const state = s.error && i <= current ? "error" : i < current ? "done" : i === current ? "current" : "todo"
          const clickable = !disabled && allowBack && i < current
          return (
            <li key={s.id} className={`md-step-rail__item is-${state}${i === current && state !== "current" ? " is-current" : ""}`}>
              <button
                type="button"
                ref={el => { nodeRefs.current[i] = el }}
                className="md-step-rail__node"
                disabled={disabled || (!clickable && i !== current)}
                aria-current={i === current ? "step" : undefined}
                aria-label={`第 ${i + 1} 步：${s.label}${state === "done" ? "（已完成，可返回）" : state === "error" ? (i < current ? "（需处理，可返回）" : "（需处理）") : ""}`}
                onClick={() => go(i)}
                onKeyDown={e => onKey(e, i)}
              >
                {state === "done" ? (
                  <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5 6.5 12 13 4.5" /></svg>
                ) : state === "error" ? (
                  <span aria-hidden="true">!</span>
                ) : (
                  <span aria-hidden="true">{i + 1}</span>
                )}
              </button>
              <span className="md-step-rail__text">
                <span className="md-step-rail__label" title={s.label}>{s.label}</span>
                {state === "current" && s.description && (
                  <span className="md-step-rail__desc">{s.description}</span>
                )}
              </span>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
