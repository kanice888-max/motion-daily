import { useEffect, useRef, useState } from "react"
import "./caption-track.css"

export interface CaptionLine {
  id: string
  /** Seconds from media start. */
  start: number
  end: number
  text: string
  speaker?: string
}

export interface CaptionTrackProps {
  lines: CaptionLine[]
  /** Total media length in seconds; defaults to the last line's end. */
  duration?: number
  /** Playback rate multiplier. */
  speed?: number
  tone?: "paper" | "ink"
  playing?: boolean
  defaultPlaying?: boolean
  onPlayingChange?: (playing: boolean) => void
  onSeek?: (seconds: number) => void
  onActiveChange?: (id: string) => void
  label?: string
}

const fmt = (s: number) => {
  const m = Math.floor(s / 60)
  const sec = Math.floor(s % 60)
  return `${m}:${String(sec).padStart(2, "0")}`
}

export function CaptionTrack({
  lines, duration, speed = 1, tone = "paper",
  playing, defaultPlaying = false, onPlayingChange, onSeek, onActiveChange,
  label = "字幕同步轨",
}: CaptionTrackProps) {
  const total = duration ?? lines[lines.length - 1]?.end ?? 0
  const [innerPlaying, setInnerPlaying] = useState(defaultPlaying)
  const isPlaying = playing ?? innerPlaying
  const [time, setTime] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const stateRef = useRef({ time: 0, visible: true })
  const active = lines.find(l => time >= l.start && time < l.end) ?? null
  const activeId = active?.id
  const lastActive = useRef<string | undefined>(undefined)

  const setPlaying = (p: boolean) => { setInnerPlaying(p); onPlayingChange?.(p) }
  const seek = (s: number) => {
    const clamped = Math.max(0, Math.min(total, s))
    stateRef.current.time = clamped
    setTime(clamped)
    onSeek?.(clamped)
  }

  useEffect(() => {
    if (!isPlaying) return
    const root = rootRef.current
    let io: IntersectionObserver | undefined
    if (root) {
      io = new IntersectionObserver(([e]) => { stateRef.current.visible = e.isIntersecting })
      io.observe(root)
    }
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(100, now - last)
      last = now
      if (stateRef.current.visible && !document.hidden) {
        const next = stateRef.current.time + (dt / 1000) * speed
        if (next >= total) {
          stateRef.current.time = total
          setTime(total)
          setPlaying(false)
          return
        }
        stateRef.current.time = next
        setTime(next)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); io?.disconnect() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, speed, total])

  useEffect(() => {
    if (activeId && activeId !== lastActive.current) {
      lastActive.current = activeId
      onActiveChange?.(activeId)
      const list = listRef.current
      const el = list?.querySelector<HTMLElement>(`[data-line="${activeId}"]`)
      if (list && el) {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        list.scrollTo({
          top: el.offsetTop - list.clientHeight / 2 + el.clientHeight / 2,
          behavior: reduced ? "auto" : "smooth",
        })
      }
    }
  }, [activeId, onActiveChange])

  return (
    <div ref={rootRef} className={`md-caption md-caption--${tone}`} role="group" aria-label={label}>
      <div className="md-caption__bar">
        <button
          type="button"
          className="md-caption__play"
          aria-label={isPlaying ? "暂停" : "播放"}
          onClick={() => {
            if (!isPlaying && time >= total) seek(0)
            setPlaying(!isPlaying)
          }}
        >
          {isPlaying ? (
            <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><rect x="3" y="2.5" width="3.4" height="11" rx="1" fill="currentColor" /><rect x="9.6" y="2.5" width="3.4" height="11" rx="1" fill="currentColor" /></svg>
          ) : (
            <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M4.5 2.8v10.4c0 .9 1 1.5 1.8 1L14 9a1.15 1.15 0 0 0 0-2L6.3 1.8c-.8-.5-1.8.1-1.8 1Z" fill="currentColor" /></svg>
          )}
        </button>
        <span className="md-caption__time">{fmt(time)} / {fmt(total)}</span>
        <input
          className="md-caption__range"
          type="range"
          min={0}
          max={total}
          step={0.1}
          value={time}
          aria-label="播放进度"
          onChange={e => seek(Number(e.target.value))}
        />
      </div>
      <div ref={listRef} className="md-caption__list">
        {lines.map(line => (
          <button
            key={line.id}
            type="button"
            data-line={line.id}
            className={`md-caption__line${line.id === activeId ? " is-active" : ""}`}
            aria-current={line.id === activeId ? "true" : undefined}
            onClick={() => seek(line.start)}
          >
            <span className="md-caption__stamp">{fmt(line.start)}</span>
            <span className="md-caption__body">
              {line.speaker && <span className="md-caption__speaker">{line.speaker}</span>}
              {line.text}
            </span>
          </button>
        ))}
        {lines.length === 0 && <div className="md-caption__empty">暂无字幕</div>}
      </div>
      <div className="md-caption__now" aria-live="polite">
        {active ? active.text : time >= total && total > 0 ? "播放完毕" : "点任意一行跳到那一刻"}
      </div>
    </div>
  )
}
