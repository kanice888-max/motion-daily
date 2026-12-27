import { useMemo, useRef, useState, type DragEvent } from "react"
import "./drop-well.css"

export interface DropWellFile {
  name: string
  size: number
}

export interface DropWellEntry extends DropWellFile {
  id: string
  status: "accepted" | "rejected"
  reason?: string
}

export interface DropWellProps {
  /** comma list of extensions, e.g. ".png,.jpg,.pdf"; empty accepts all */
  accept?: string
  maxSizeMB?: number
  maxFiles?: number
  /** ripple duration in ms */
  duration?: number
  tone?: "violet" | "ocean"
  label?: string
  hint?: string
  initialFiles?: DropWellFile[]
  onFiles?: (accepted: DropWellEntry[]) => void
  onReject?: (rejected: DropWellEntry[]) => void
}

let seq = 0
const fmtSize = (n: number) =>
  n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`

export function DropWell({
  accept = ".png,.jpg,.pdf",
  maxSizeMB = 10,
  maxFiles = 6,
  duration = 900,
  tone = "violet",
  label = "上传文件",
  hint,
  initialFiles,
  onFiles,
  onReject,
}: DropWellProps) {
  const exts = useMemo(
    () => accept.split(",").map(s => s.trim().toLowerCase()).filter(Boolean),
    [accept],
  )
  const validate = (files: DropWellFile[], existingAccepted: number): DropWellEntry[] => {
    let accepted = existingAccepted
    return files.map(f => {
      const ext = f.name.includes(".") ? `.${f.name.split(".").pop()!.toLowerCase()}` : ""
      let reason: string | undefined
      if (exts.length && !exts.includes(ext)) reason = `不支持 ${ext || "该"} 格式`
      else if (f.size > maxSizeMB * 1024 * 1024) reason = `超过 ${maxSizeMB} MB`
      else if (accepted >= maxFiles) reason = `最多 ${maxFiles} 个`
      if (!reason) accepted++
      return { ...f, id: `dw-${++seq}`, status: reason ? "rejected" : "accepted", reason }
    })
  }

  const [entries, setEntries] = useState<DropWellEntry[]>(
    () => (initialFiles ? validate(initialFiles, 0) : []),
  )
  const [over, setOver] = useState(false)
  const [ripple, setRipple] = useState<{ key: number; ok: boolean; mixed?: boolean } | null>(null)
  const depth = useRef(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const ingest = (files: DropWellFile[]) => {
    if (!files.length) return
    const acceptedCount = entries.filter(e => e.status === "accepted").length
    const judged = validate(files, acceptedCount)
    setEntries(prev => [...judged, ...prev].slice(0, 12))
    const okCount = judged.filter(j => j.status === "accepted").length
    setRipple({ key: Date.now(), ok: okCount === judged.length, mixed: okCount > 0 && okCount < judged.length })
    const acc = judged.filter(j => j.status === "accepted")
    const rej = judged.filter(j => j.status === "rejected")
    if (acc.length) onFiles?.(acc)
    if (rej.length) onReject?.(rej)
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    depth.current = 0
    setOver(false)
    ingest(Array.from(e.dataTransfer.files).map(f => ({ name: f.name, size: f.size })))
  }

  const acceptedTotal = entries.filter(e => e.status === "accepted").length

  return (
    <div
      className={`dw-root dw-${tone}${over ? " dw-over" : ""}`}
      style={{ ["--dw-duration" as string]: `${duration}ms` }}
    >
      <button
        type="button"
        className="dw-well"
        aria-label={`${label}，点击选择或拖放文件`}
        onClick={() => inputRef.current?.click()}
        onDragEnter={e => { e.preventDefault(); depth.current++; setOver(true) }}
        onDragOver={e => e.preventDefault()}
        onDragLeave={() => { depth.current--; if (depth.current <= 0) setOver(false) }}
        onDrop={onDrop}
      >
        {ripple && (
          <span key={ripple.key} className={`dw-ripple${ripple.mixed ? " dw-ripple-mixed" : ripple.ok ? "" : " dw-ripple-bad"}`} aria-hidden="true" />
        )}
        <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" className="dw-icon">
          <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M4 16v3a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19v-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <span className="dw-label">{over ? "松手放进来" : label}</span>
        <span className="dw-hint">
          {hint ?? `${exts.length ? exts.join(" / ") : "任意格式"} · 单个 ≤ ${maxSizeMB} MB · 最多 ${maxFiles} 个 · 或点击选择`}
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={accept || undefined}
        hidden
        aria-hidden="true"
        tabIndex={-1}
        onChange={e => {
          ingest(Array.from(e.target.files ?? []).map(f => ({ name: f.name, size: f.size })))
          e.target.value = ""
        }}
      />
      {entries.length > 0 && (
        <div className="dw-status" aria-live="polite">
          已接受 {acceptedTotal} 个{entries.length - acceptedTotal > 0 ? ` · 被拒 ${entries.length - acceptedTotal} 个` : ""}
        </div>
      )}
      {entries.length > 0 && (
        <ul className="dw-list" aria-label="已选择文件">
          {entries.map(entry => (
            <li key={entry.id} className={`dw-entry dw-${entry.status}`}>
              <span className="dw-entry-mark" aria-hidden="true">{entry.status === "accepted" ? "✓" : "!"}</span>
              <span className="dw-entry-name" title={entry.name}>{entry.name}</span>
              <span className="dw-entry-meta">
                {entry.status === "accepted" ? fmtSize(entry.size) : entry.reason}
              </span>
              <button
                type="button"
                className="dw-remove"
                aria-label={`移除 ${entry.name}`}
                onClick={() => setEntries(prev => prev.filter(e => e.id !== entry.id))}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
