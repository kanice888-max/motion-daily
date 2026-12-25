import { useEffect, useRef, useState, type CSSProperties, type ClipboardEvent, type KeyboardEvent } from "react"
import "./code-entry.css"

export type CodeEntryProps = {
  /** Number of boxes. Default 6. */
  length?: number
  /** Current code. Controlled when set; may be shorter than length while typing. */
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  /** Fired once when the last empty box is filled. */
  onComplete?: (value: string) => void
  /** "numeric" for SMS codes, "alphanumeric" for pairing / recovery codes. */
  charset?: "numeric" | "alphanumeric"
  /** Show dots instead of characters, for payment PINs. */
  masked?: boolean
  /** Host sets this after a failed verification; boxes shake once and turn red. */
  error?: boolean
  label?: string
  disabled?: boolean
  autoFocus?: boolean
  tone?: "clay" | "pine" | "ink"
  className?: string
  style?: CSSProperties
}

const TONES: Record<string, CSSProperties> = {
  clay: { "--md-code-accent": "#c8502e", "--md-code-soft": "#f6e3d8" } as CSSProperties,
  pine: { "--md-code-accent": "#1f6f5c", "--md-code-soft": "#dcebe2" } as CSSProperties,
  ink: { "--md-code-accent": "#2b2620", "--md-code-soft": "#e7e0cf" } as CSSProperties,
}

/**
 * One-time-code entry: one box per character, auto-advance on type,
 * paste distributes across boxes, backspace walks back. The host owns
 * sending and verifying the code; this owns entry. When the code is
 * complete the boxes settle into the accent tint left to right, so
 * "ready to submit" is visible without a status line.
 */
export function CodeEntry({
  length = 6, value, defaultValue = "", onChange, onComplete,
  charset = "numeric", masked = false, error = false,
  label = "验证码", disabled = false, autoFocus = false,
  tone = "clay", className, style,
}: CodeEntryProps) {
  const clean = (raw: string) =>
    (charset === "numeric" ? raw.replace(/\D/g, "") : raw.replace(/[^a-zA-Z0-9]/g, "").toUpperCase())
      .slice(0, length)
  const [inner, setInner] = useState(() => clean(defaultValue))
  const code = clean(value ?? inner)
  const chars = Array.from({ length }, (_, i) => code[i] ?? "")
  const complete = code.length === length
  const inputs = useRef<Array<HTMLInputElement | null>>([])
  const wasComplete = useRef(complete)
  const [shakeKey, setShakeKey] = useState(0)
  const firstError = useRef(true)

  useEffect(() => {
    if (complete && !wasComplete.current) onComplete?.(code)
    wasComplete.current = complete
  }, [complete, code, onComplete])

  useEffect(() => {
    if (error && !firstError.current) setShakeKey(k => k + 1)
    if (error) firstError.current = false
  }, [error])

  const commit = (next: string, focusAt?: number) => {
    const v = clean(next)
    if (value === undefined) setInner(v)
    onChange?.(v)
    if (focusAt !== undefined) {
      // Focus synchronously: deferring to rAF drops characters when the
      // next keystroke lands before the frame runs.
      const at = Math.max(0, Math.min(length - 1, focusAt))
      inputs.current[at]?.focus()
      inputs.current[at]?.select()
    }
  }

  /** Write text starting at box `at`, replacing from there; returns focus target. */
  const writeAt = (at: number, text: string) => {
    const incoming = clean(text)
    if (!incoming) return
    const next = (code.slice(0, at) + incoming + code.slice(at + incoming.length)).slice(0, length)
    commit(next, Math.min(at + incoming.length, length - 1))
  }

  const onInput = (at: number) => (e: { currentTarget: HTMLInputElement }) => {
    const raw = e.currentTarget.value
    if (!raw) return
    writeAt(at, raw)
  }

  const onKey = (at: number) => (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      e.preventDefault()
      if (chars[at]) commit(code.slice(0, at) + code.slice(at + 1), at)
      else if (at > 0) commit(code.slice(0, at - 1) + code.slice(at), at - 1)
    } else if (e.key === "Delete") {
      e.preventDefault()
      if (chars[at]) commit(code.slice(0, at) + code.slice(at + 1), at)
    } else if (e.key === "ArrowLeft" && at > 0) {
      e.preventDefault(); inputs.current[at - 1]?.focus()
    } else if (e.key === "ArrowRight" && at < length - 1) {
      e.preventDefault(); inputs.current[at + 1]?.focus()
    } else if (e.key === "Home") {
      e.preventDefault(); inputs.current[0]?.focus()
    } else if (e.key === "End") {
      e.preventDefault(); inputs.current[length - 1]?.focus()
    }
  }

  const onPaste = (at: number) => (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    writeAt(at, e.clipboardData.getData("text"))
  }

  return (
    <div
      className={`md-code${complete ? " is-complete" : ""}${error ? " is-error" : ""}${disabled ? " is-disabled" : ""}${className ? ` ${className}` : ""}`}
      style={{ ...TONES[tone], ...style }}
      role="group"
      aria-label={label}
      aria-invalid={error || undefined}
    >
      <div className="md-code-row" key={shakeKey}>
        {chars.map((ch, i) => (
          <span
            key={i}
            className={`md-code-box${ch ? " is-filled" : ""}${length === 6 && i === 3 ? " is-group-start" : ""}`}
            style={{ "--md-code-i": i } as CSSProperties}
          >
            <input
              ref={el => { inputs.current[i] = el }}
              className="md-code-input"
              value={masked && ch ? "•" : ch}
              placeholder=""
              inputMode={charset === "numeric" ? "numeric" : "text"}
              autoComplete={i === 0 ? "one-time-code" : "off"}
              autoCapitalize="characters"
              autoCorrect="off"
              spellCheck={false}
              disabled={disabled}
              autoFocus={autoFocus && i === 0}
              aria-label={`${label}第 ${i + 1} 位`}
              onChange={onInput(i)}
              onKeyDown={onKey(i)}
              onPaste={onPaste(i)}
              onFocus={e => e.currentTarget.select()}
            />
            {ch && (
              <span className="md-code-char" key={`${i}-${ch}`} aria-hidden="true">
                {masked ? <span className="md-code-dot" /> : ch}
              </span>
            )}
          </span>
        ))}
      </div>
      <span className="md-code-sr" aria-live="polite">
        {error ? "验证码不正确" : complete ? "验证码已填完" : ""}
      </span>
    </div>
  )
}
