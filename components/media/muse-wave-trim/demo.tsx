import { createRoot } from "react-dom/client"
import { useEffect, useRef, useState, type CSSProperties } from "react"
import { WaveTrim, type WaveRange } from "./WaveTrim"

type Tuning = { span?: number; tone?: string }

const peaks = (seed: number, n: number) =>
  Array.from({ length: n }, (_, i) => {
    const t = i / n
    const env = 0.35 + 0.55 * Math.abs(Math.sin(t * Math.PI * 3 + seed))
    const voice = Math.abs(Math.sin(i * 1.7 + seed * 3)) * 0.45
    const pause = i % 17 >= 7 && i % 17 <= 9 || i % 23 >= 13 && i % 23 <= 15
    if (pause) return 0.04 + (i % 3) * 0.02
    return Math.min(1, env * 0.62 + voice)
  })
const PODCAST = peaks(1.3, 84)
const MEMO = peaks(4.1, 48)
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`

const BTN = `
.wave-demo-btn{font:inherit;font-size:14px;padding:7px 14px;border-radius:999px;border:1px solid #d8d0bf;background:transparent;color:inherit;cursor:pointer}
.wave-demo-btn[aria-pressed="true"]{background:#2b2620;color:#f6f1e8;border-color:#2b2620}
.wave-demo-dark .wave-demo-btn{border-color:#4a443a}
.wave-demo-dark .wave-demo-btn[aria-pressed="true"]{background:#f2ede4;color:#23201c;border-color:#f2ede4}
`

function Demo() {
  const [layout, setLayout] = useState<"podcast" | "memo">("podcast")
  const [dark, setDark] = useState(false)
  const [tuning, setTuning] = useState<Tuning>({})
  const [range, setRange] = useState<WaveRange>([0.22, 0.68])
  const [memoRange, setMemoRange] = useState<WaveRange>([0.14, 0.58])
  const [playing, setPlaying] = useState(false)
  const [head, setHead] = useState<number | null>(null)
  const raf = useRef(0)
  const rangeRef = useRef(range); rangeRef.current = range
  const layoutRef = useRef(layout); layoutRef.current = layout

  useEffect(() => {
    const el = document.getElementById("demo")
    let lastSpan: number | undefined = 46
    const fn = (e: Event) => {
      const next = (e as CustomEvent<Tuning>).detail ?? {}
      setTuning(next)
      if (typeof next.span === "number" && next.span !== lastSpan) {
        lastSpan = next.span
        const span = next.span / 100
        const applySpan = (setter: typeof setRange) =>
          setter(([a]) => [Math.min(a, 1 - span), Math.min(a, 1 - span) + span])
        if (layoutRef.current === "memo") applySpan(setMemoRange)
        else applySpan(setRange)
      }
    }
    el?.addEventListener("md-preview", fn)
    return () => el?.removeEventListener("md-preview", fn)
  }, [])
  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  const stop = () => { cancelAnimationFrame(raf.current); setPlaying(false); setHead(null) }
  const play = () => {
    if (playing) return stop()
    setPlaying(true)
    const started = performance.now()
    const tick = (now: number) => {
      const [a, b] = rangeRef.current
      const t = (now - started) / 4200
      if (t >= 1) { setHead(b); setPlaying(false); return }
      setHead(a + (b - a) * t)
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
  }

  const tone = (tuning.tone as "clay" | "pine" | "ink") ?? "clay"
  const theme = dark
    ? ({
        "--md-wave-bar": "rgba(242,237,228,.34)",
        "--md-wave-head": "#f2ede4",
        "--md-wave-soft": tone === "pine" ? "rgba(63,163,134,.22)" : tone === "ink" ? "rgba(232,226,212,.16)" : "rgba(224,122,84,.22)",
        ...(tone === "ink" ? { "--md-wave-accent": "#e8e2d4" } : {}),
      } as CSSProperties)
    : undefined
  const total = layout === "podcast" ? 754 : 96
  const current = layout === "podcast" ? range : memoRange

  return (
    <div className={dark ? "wave-demo-dark" : undefined} style={{
      fontFamily: "inherit", width: "100%", boxSizing: "border-box", minWidth: 0,
      maxWidth: layout === "podcast" ? 620 : 380, margin: "0 auto",
      padding: "16px 18px 14px", borderRadius: 18,
      background: dark ? "#23201c" : "#fffdf8", color: dark ? "#f2ede4" : "#2b2620",
      transition: "max-width 260ms ease",
    }}>
      <style>{BTN}</style>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        <button type="button" className="wave-demo-btn" aria-pressed={layout === "podcast"}
          onClick={() => { setLayout("podcast"); stop() }}>播客剪辑</button>
        <button type="button" className="wave-demo-btn" aria-pressed={layout === "memo"}
          onClick={() => { setLayout("memo"); stop() }}>语音备忘</button>
        <button type="button" className="wave-demo-btn" aria-pressed={dark}
          onClick={() => setDark(d => !d)}>{dark ? "浅色" : "深色"}</button>
      </div>
      <p style={{ margin: "0 2px 4px", fontSize: 17, fontWeight: 700 }}>
        {layout === "podcast" ? "第 42 期 · 设计师的日常" : "会议录音 12月24日"}
      </p>
      {layout === "podcast" ? (
        <WaveTrim peaks={PODCAST} value={range} onChange={setRange} playhead={head}
          tone={tone} style={theme} label="选择播客片段" />
      ) : (
        <WaveTrim peaks={MEMO} value={memoRange} onChange={setMemoRange}
          tone={tone} style={theme} label="选择录音片段" />
      )}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 8 }}>
        {layout === "podcast" && (
          <button type="button" className="wave-demo-btn" aria-pressed={playing} onClick={play}>
            {playing ? "停止" : "试听选段"}
          </button>
        )}
        <span style={{ fontVariantNumeric: "tabular-nums", fontSize: 14, opacity: .75 }}>
          {fmt(current[0] * total)} – {fmt(current[1] * total)}
        </span>
      </div>
    </div>
  )
}

createRoot(document.getElementById("demo")!).render(<Demo />)
