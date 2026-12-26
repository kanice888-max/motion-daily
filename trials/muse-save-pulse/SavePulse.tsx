import { useEffect, useRef, useState } from "react"
import "./save-pulse.css"

export type SaveStatus = "idle" | "dirty" | "saving" | "saved" | "error"

export interface SavePulseProps {
  /** Current document value. A change from the last saved value starts a save. */
  value: string
  /** Host persistence. Resolve = saved, reject = failed (retry stays available). */
  onSave: (value: string) => Promise<void>
  /** Quiet period after the last edit before saving, ms. */
  debounce?: number
  tone?: "paper" | "ink"
  onStatusChange?: (status: SaveStatus) => void
  label?: string
}

export function SavePulse({
  value, onSave, debounce = 600, tone = "paper", onStatusChange, label = "自动保存状态",
}: SavePulseProps) {
  const [status, setStatus] = useState<SaveStatus>("idle")
  const [savedAt, setSavedAt] = useState<string>("")
  const savedValue = useRef(value)
  const latest = useRef(value)
  const seq = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const saveRef = useRef(onSave)
  saveRef.current = onSave
  latest.current = value

  const set = (s: SaveStatus) => { setStatus(s); onStatusChange?.(s) }

  const runSave = (snapshot: string) => {
    const mySeq = ++seq.current
    set("saving")
    saveRef.current(snapshot).then(
      () => {
        if (seq.current !== mySeq) return // a newer save owns the state now
        savedValue.current = snapshot
        if (latest.current !== snapshot) { set("dirty"); schedule() }
        else {
          const d = new Date()
          setSavedAt(`${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`)
          set("saved")
        }
      },
      () => {
        if (seq.current !== mySeq) return
        set("error")
      },
    )
  }
  const schedule = () => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => runSave(latest.current), debounce)
  }

  useEffect(() => {
    if (value === savedValue.current) return
    if (status !== "saving") set("dirty")
    schedule()
    return () => clearTimeout(timer.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, debounce])

  useEffect(() => () => { clearTimeout(timer.current); seq.current++ }, [])

  const retry = () => runSave(latest.current)
  const text =
    status === "idle" ? "自动保存已开启"
    : status === "dirty" ? "有未保存更改"
    : status === "saving" ? "保存中…"
    : status === "saved" ? `已保存 ${savedAt}`
    : "保存失败"

  return (
    <span className={`md-save md-save--${tone} is-${status}`} role="status" aria-label={label}>
      <span className="md-save__dot" aria-hidden="true">
        {status === "saved" && (
          <svg viewBox="0 0 12 12" width="11" height="11"><path d="M2 6.5 4.8 9 10 3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        )}
        {status === "error" && <span className="md-save__bang">!</span>}
      </span>
      <span className="md-save__text" aria-live="polite">{text}</span>
      {status === "error" && (
        <button type="button" className="md-save__retry" onClick={retry}>重试</button>
      )}
    </span>
  )
}
