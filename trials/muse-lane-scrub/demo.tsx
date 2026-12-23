import { useEffect, useRef, useState, type CSSProperties } from "react"
import { createRoot } from "react-dom/client"
import { LaneScrub, formatLaneTime, type LaneScrubFrame } from "./LaneScrub"

const base=document.getElementById("demo")!.dataset.photoBase!
const FRAMES: LaneScrubFrame[] = [
  {"id":"harbor","time":0,"label":"晨港","hue":181,"src":"harbor.webp"},
  {"id":"citrus","time":18,"label":"早茶","hue":19,"src":"citrus.webp"},
  {"id":"surf","time":47,"label":"逐浪","hue":172,"src":"surf.webp"},
  {"id":"terrace","time":86,"label":"午后","hue":32,"src":"terrace.webp"},
  {"id":"sail","time":112,"label":"归帆","hue":9,"src":"sail.webp"},
].map(frame=>({...frame,src:base+frame.src}))

/* Whole-palette sets: accent, active lane, surface tint, border and
   radius change together, so switching is visible at rest too. */
const ORANGE = {
  "--md-ls-accent": "#ffb020",
  "--md-ls-lane-active": "rgba(255,176,32,0.16)",
  "--md-ls-surface": "#171310",
  "--md-ls-border": "rgba(255,176,32,0.28)",
  "--md-ls-radius": "14px",
} as CSSProperties

const GREEN = {
  "--md-ls-accent": "#4cc38a",
  "--md-ls-lane-active": "rgba(76,195,138,0.2)",
  "--md-ls-surface": "#0f1a14",
  "--md-ls-border": "rgba(76,195,138,0.32)",
  "--md-ls-radius": "6px",
} as CSSProperties

const LANE_NAME: Record<number, string> = { 0.1: "精细档", 0.35: "慢速档", 1: "正常档", 2.5: "快速档" }
const chapterAt = (time: number) => {
  let label = FRAMES[0].label
  for (const frame of FRAMES) if (frame.time <= time) label = frame.label
  return label
}

function Demo() {
  const [time, setTime] = useState(47)
  const [green, setGreen] = useState(false)
  const [log, setLog] = useState("当前在 0:47.0（逐浪）。")
  const sweep = useRef<number | undefined>(undefined)
  const sweepOrigin = useRef<number | undefined>(undefined)
  const timeRef = useRef(time)
  timeRef.current = time

  const stopSweep = () => {
    if (sweep.current) window.cancelAnimationFrame(sweep.current)
    sweep.current = undefined
    sweepOrigin.current = undefined
  }
  useEffect(() => stopSweep, [])

  const switchAccent = (nextGreen: boolean) => {
    if (nextGreen === green) return
    setGreen(nextGreen)
    const name = nextGreen ? "绿色强调" : "橙色强调"
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setLog(`已切换为${name}，进度条、播放头和章节进度已同步换色。`)
      return
    }
    // Tuning must be visible at once: sweep the playhead forth and
    // back so the new accent shows in motion, then settle where we were.
    // Re-switching mid-sweep keeps the original position as home,
    // so the demo always settles back where the user actually was.
    const from = sweepOrigin.current ?? timeRef.current
    stopSweep()
    sweepOrigin.current = from
    const delta = from > 90 ? -22 : 22
    const started = performance.now()
    const durationMs = 1100
    setLog(`已切换为${name}，正在演示定位…`)
    const tick = (now: number) => {
      const t = Math.min(1, (now - started) / durationMs)
      const wave = Math.sin(t * Math.PI)
      setTime(from + delta * wave)
      if (t < 1) {
        sweep.current = window.requestAnimationFrame(tick)
      } else {
        sweep.current = undefined
        sweepOrigin.current = undefined
        setTime(from)
        setLog(`已切换为${name}，当前在 ${formatLaneTime(from)}（${chapterAt(from)}）。`)
      }
    }
    sweep.current = window.requestAnimationFrame(tick)
  }

  return (
    <div style={{ width: "100%", maxWidth: 540, display: "grid", gap: 14, justifyItems: "center" }}>
      <LaneScrub
        style={green ? GREEN : ORANGE}
        frames={FRAMES}
        duration={128}
        value={time}
        label="海岸一日"
        onChange={change => {
          if (change.scrubbing) {
            stopSweep()
            setTime(change.time)
            setLog(`正在定位到 ${formatLaneTime(change.time)} · ${LANE_NAME[change.rate] ?? ""}（×${change.rate}）`)
          } else {
            setTime(change.time)
          }
        }}
        onScrubEnd={final => setLog(`已定位到 ${formatLaneTime(final)}（${chapterAt(final)}）。`)}
      />
      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", justifyContent: "center" }}>
        <div
          role="group"
          aria-label="强调色"
          style={{ display: "inline-flex", padding: 3, borderRadius: 999, background: "rgba(127,127,127,0.16)" }}
        >
          {([
            { label: "橙色强调", value: false, dot: "#ffb020" },
            { label: "绿色强调", value: true, dot: "#4cc38a" },
          ] as const).map(option => (
            <button
              key={option.label}
              type="button"
              aria-pressed={green === option.value}
              onClick={() => switchAccent(option.value)}
              style={{
                appearance: "none",
                border: 0,
                borderRadius: 999,
                padding: "5px 14px",
                fontSize: 13,
                fontFamily: "inherit",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 7,
                background: green === option.value ? "var(--site-soft, #ffffff)" : "transparent",
                color: "inherit",
                fontWeight: green === option.value ? 650 : 400,
                boxShadow: green === option.value ? "0 1px 4px rgba(0,0,0,0.16)" : "none",
              }}
            >
              <span aria-hidden="true" style={{ width: 10, height: 10, borderRadius: "50%", background: option.dot, flex: "none" }} />
              {option.label}
            </button>
          ))}
        </div>
        <p style={{ margin: 0, fontSize: 13, opacity: 0.65 }} aria-live="polite">{log}</p>
      </div>
    </div>
  )
}

createRoot(document.getElementById("demo")!).render(<Demo />)
