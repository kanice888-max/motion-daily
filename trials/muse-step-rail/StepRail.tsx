import { useState, type CSSProperties, type KeyboardEvent } from "react"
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
  const current = Math.min(Math.max(value ?? inner, 0), Math.max(steps.length - 1, 0))
  const fill = steps.length > 1 ? (current / (steps.length - 1)) * 100 : 100

  const go = (i: number) => {
    if (disabled || i === current) return
    if (i > current) return // forward progress belongs to the host flow
    if (!allowBack) return
    if (value === undefined) setInner(i)
    onChange?.(i, steps[i])
  }

  const onKey = (e: KeyboardEvent, i: number) => {
    const back = orientation === "horizontal" ? "ArrowLeft" : "ArrowUp"
    const fwd = orientation === "horizontal" ? "ArrowRight" : "ArrowDown"
    if (e.key === back && i > 0) { e.preventDefault(); go(i - 1) }
    if (e.key === fwd && i < current) { e.preventDefault(); go(i + 1) }
  }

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
            <li key={s.id} className={`md-step-rail__item is-${state}`}>
              <button
                type="button"
                className="md-step-rail__node"
                disabled={!clickable}
                aria-current={state === "current" ? "step" : undefined}
                aria-label={`第 ${i + 1} 步：${s.label}${state === "done" ? "（已完成，可返回）" : state === "error" ? "（需处理）" : ""}`}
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
                <span className="md-step-rail__label">{s.label}</span>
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
