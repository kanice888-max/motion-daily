import { useState, type CSSProperties } from "react"
import { createRoot } from "react-dom/client"
import { LaneScrub, type LaneScrubFrame } from "./LaneScrub"

const FRAMES: LaneScrubFrame[] = [
  { id: "open", time: 0, label: "开场", hue: 24 },
  { id: "problem", time: 18, label: "问题", hue: 205 },
  { id: "demo", time: 47, label: "产品演示", hue: 160 },
  { id: "data", time: 86, label: "数据", hue: 258 },
  { id: "close", time: 112, label: "结尾", hue: 340 },
]

const DARK = {
  "--md-ls-surface": "#1d1f26",
  "--md-ls-fg": "#f2f3f7",
  "--md-ls-muted": "#a3a9b8",
  "--md-ls-border": "rgba(255,255,255,0.14)",
  "--md-ls-accent": "#ffb020",
} as CSSProperties

function Demo() {
  const [time, setTime] = useState(47)
  const [dark, setDark] = useState(false)
  const [log, setLog] = useState("在画面上左右拖动定位；手指移到上半区变精细，下半区变快速。")

  return (
    <div style={{ width: "100%", maxWidth: 540, display: "grid", gap: 14, justifyItems: "center" }}>
      <LaneScrub
        style={dark ? DARK : undefined}
        frames={FRAMES}
        duration={128}
        value={time}
        label="发布会录像定位"
        onChange={change => {
          setTime(change.time)
          if (change.scrubbing) setLog(`定位中 ${change.time.toFixed(1)}s · 当前档位 ×${change.rate}`)
        }}
        onScrubEnd={final => setLog(`onScrubEnd(${final.toFixed(1)}s)`)}
      />
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", justifyContent: "center" }}>
        <button
          type="button"
          onClick={() => setDark(v => !v)}
          style={{
            appearance: "none",
            border: "1px solid rgba(127,127,127,0.35)",
            background: dark ? "#1c1e24" : "transparent",
            color: dark ? "#fff" : "inherit",
            borderRadius: 999,
            padding: "7px 14px",
            fontSize: 13,
            cursor: "pointer",
          }}
        >
          {dark ? "暗色变量" : "浅色变量"}
        </button>
        <p style={{ margin: 0, fontSize: 13, opacity: 0.65 }} aria-live="polite">{log}</p>
      </div>
    </div>
  )
}

createRoot(document.getElementById("demo")!).render(<Demo />)
