import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react"
import "./tag-spring.css"

export type TagSpringProps = {
  /** Controlled tag list. Omit for uncontrolled use with defaultValue. */
  value?: string[]
  defaultValue?: string[]
  onChange?: (tags: string[]) => void
  /** Maximum number of tags. Default 8. */
  maxTags?: number
  placeholder?: string
  label?: string
  disabled?: boolean
  /** Accent scheme. Default "clay". */
  tone?: "clay" | "ink" | "pine"
  className?: string
  style?: CSSProperties
}

const TONES: Record<string, CSSProperties> = {
  clay: { "--md-tag-accent": "#c8502e", "--md-tag-chip": "#f0e9da", "--md-tag-surface": "#fff8f2" } as CSSProperties,
  ink: { "--md-tag-accent": "#2b2620", "--md-tag-chip": "#e8e2d4", "--md-tag-surface": "#f4f0e6" } as CSSProperties,
  pine: { "--md-tag-accent": "#1f6f5c", "--md-tag-chip": "#e2efe8", "--md-tag-surface": "#f2f7f3" } as CSSProperties,
}
const norm = (s: string) => s.trim().replace(/\s+/g, " ")

/**
 * Tag input: type and press Enter (or comma) to spring a chip into place.
 * Paste splits on commas/newlines, duplicates pulse in place instead of
 * erroring, Backspace on an empty input first arms the last chip, then
 * removes it. The host owns the data; this owns entry, feedback and motion.
 */
export function TagSpring({
  value, defaultValue = [], onChange, maxTags = 8,
  placeholder = "输入后按回车添加", label = "标签", disabled = false, tone = "clay",
  className, style,
}: TagSpringProps) {
  const [inner, setInner] = useState<string[]>(defaultValue)
  const tags = value ?? inner
  const [draft, setDraft] = useState("")
  const [armed, setArmed] = useState(-1) // chip index armed for backspace delete
  const [pulse, setPulse] = useState(-1)
  const [noteVisible, setNoteVisible] = useState(false)
  const [leaving, setLeaving] = useState<string[]>([])
  const [note, setNote] = useState("")
  const [entering, setEntering] = useState<string[]>([])
  const inputRef = useRef<HTMLInputElement>(null)
  const inputId = useId()
  const timers = useRef<number[]>([])
  const enteringTimer = useRef(0)
  const pulseTimer = useRef(0)
  const noteTimer = useRef(0)
  const tagsRef = useRef(tags); tagsRef.current = tags
  const full = tags.length >= maxTags

  useEffect(() => () => { timers.current.forEach(clearTimeout) }, [])
  useEffect(() => { if (!note) return; if (armed >= 0) return; const t = setTimeout(() => setNote(""), 4000); return () => clearTimeout(t) }, [note, armed])
  // Host may shrink the list externally; never keep armed/pulse pointing past it.
  useEffect(() => { if (armed >= tags.length) setArmed(-1); if (pulse >= tags.length) setPulse(-1) }, [tags.length, armed, pulse])
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)) }

  const commit = (next: string[]) => { if (value === undefined) setInner(next); onChange?.(next) }

  const addMany = (raw: string[]) => {
    if (disabled) return
    const next = [...tags]
    let dup = -1, added = 0, dropped = 0
    for (const r of raw) {
      const t = norm(r)
      if (!t) continue
      const at = next.findIndex(x => x.toLowerCase() === t.toLowerCase())
      if (at >= 0) { dup = at; continue }
      if (next.length >= maxTags) { dropped++; continue }
      next.push(t); added++
    }
    if (added) {
      commit(next); setEntering(next.slice(tags.length))
      clearTimeout(enteringTimer.current)
      enteringTimer.current = window.setTimeout(() => setEntering([]), 500)
      setNote(dropped ? `已添加 ${added} 个，已达上限 ${maxTags} 个` : `已添加 ${added} 个标签，共 ${next.length} 个`)
    }
    if (dup >= 0) {
      setPulse(dup); setNote(`「${next[dup]}」已存在`); setNoteVisible(true)
      clearTimeout(pulseTimer.current)
      pulseTimer.current = window.setTimeout(() => setPulse(-1), 650)
      clearTimeout(noteTimer.current)
      noteTimer.current = window.setTimeout(() => setNoteVisible(false), 1800)
    } else if (!added && next.length >= maxTags) {
      setNote(`最多 ${maxTags} 个标签`)
    }
    setArmed(-1)
  }

  const remove = (tag: string) => {
    if (disabled || leaving.includes(tag)) return
    setLeaving(l => [...l, tag])
    later(() => {
      const cur = [...tagsRef.current]
      const at = cur.indexOf(tag)
      if (at >= 0) { cur.splice(at, 1); commit(cur) }
      setLeaving(l => l.filter(t => t !== tag)); setArmed(-1)
      setNote(`已删除「${tag}」`)
      inputRef.current?.focus()
    }, 180)
  }

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return // IME candidate confirmation is not a commit
    if (e.key === "Enter" || e.key === "," || e.key === "，") {
      e.preventDefault()
      if (full) setNote(`最多 ${maxTags} 个标签`)
      else if (draft.trim()) { addMany([draft]); setDraft("") }
    } else if (e.key === "Backspace" && draft === "" && tags.length) {
      e.preventDefault()
      if (armed === tags.length - 1) remove(tags[tags.length - 1])
      else { setArmed(tags.length - 1); setNote(`再按一次退格删除「${tags[tags.length - 1]}」`) }
    } else if (e.key === "Escape") {
      setDraft(""); setArmed(-1)
    } else if (armed >= 0) setArmed(-1)
  }

  return (
    <div className={`md-tag-spring${className ? " " + className : ""}`} style={{ ...TONES[tone], ...style }}
      data-disabled={disabled || undefined}
      onClick={() => inputRef.current?.focus()}>
      <label className="md-tag-spring__label" htmlFor={inputId}>{label}</label>
      <div className="md-tag-spring__field" data-full={full || undefined}>
        {tags.map((tag, i) => (
          <span key={tag}
            className="md-tag-spring__chip"
            data-armed={armed === i || undefined}
            data-pulse={pulse === i || undefined}
            data-leaving={leaving.includes(tag) || undefined}
            data-entering={entering.includes(tag) || undefined} title={tag}>
            <span className="md-tag-spring__chip-text">{tag}</span>
            <button type="button" className="md-tag-spring__x" disabled={disabled}
              aria-label={`删除标签 ${tag}`}
              onClick={e => { e.stopPropagation(); remove(tag) }}>×</button>
          </span>
        ))}
        <input ref={inputRef} id={inputId} className="md-tag-spring__input" type="text"
          value={draft} disabled={disabled} readOnly={full}
          placeholder={full ? `已达上限 ${maxTags} 个` : tags.length ? "继续添加…" : placeholder}
          onChange={e => setDraft(e.target.value)}
          onKeyDown={onKey}
          onBlur={() => { if (draft.trim()) { addMany([draft]); setDraft("") } setArmed(-1) }}
          onPaste={e => {
            const text = e.clipboardData.getData("text")
            if (/[,，\n]/.test(text)) { e.preventDefault(); addMany(text.split(/[,，\n]/)) }
          }} />
      </div>
      <div className="md-tag-spring__capacity" aria-hidden="true" data-full={full || undefined}>
        <span style={{ width: `${maxTags > 0 ? Math.min(100, (tags.length / maxTags) * 100) : 100}%` }} />
      </div>
      <span className="md-tag-spring__note" data-visible={noteVisible || undefined} aria-live="polite">{note}</span>
    </div>
  )
}
