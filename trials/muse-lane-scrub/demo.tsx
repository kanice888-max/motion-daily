import { useState, type CSSProperties } from "react"
import { createRoot } from "react-dom/client"
import { LaneScrub, type LaneScrubFrame } from "./LaneScrub"

const base=document.getElementById("demo")!.dataset.photoBase!
const FRAMES: LaneScrubFrame[] = [
  {"id":"harbor","time":0,"label":"晨港","hue":181,"src":"harbor.webp"},
  {"id":"citrus","time":18,"label":"早茶","hue":19,"src":"citrus.webp"},
  {"id":"surf","time":47,"label":"逐浪","hue":172,"src":"surf.webp"},
  {"id":"terrace","time":86,"label":"午后","hue":32,"src":"terrace.webp"},
  {"id":"sail","time":112,"label":"归帆","hue":9,"src":"sail.webp"},
].map(frame=>({...frame,src:base+frame.src}))

const BRAND = {
  "--md-ls-accent": "#4cc38a",
  "--md-ls-lane-active": "rgba(76,195,138,0.2)",
  "--md-ls-radius": "6px",
} as CSSProperties

function Demo() {
  const [time, setTime] = useState(47)
  const [brand, setBrand] = useState(false)
  const [log, setLog] = useState("在画面上左右拖动定位；手指移到上半区变精细，下半区变快速。")

  return (
    <div style={{ width: "100%", maxWidth: 540, display: "grid", gap: 14, justifyItems: "center" }}>
      <LaneScrub
        style={brand ? BRAND : undefined}
        frames={FRAMES}
        duration={128}
        value={time}
        label="海岸一日"
        onChange={change => {
          setTime(change.time)
          if (change.scrubbing) setLog(`定位中 ${change.time.toFixed(1)}s · 当前档位 ×${change.rate}`)
        }}
        onScrubEnd={final => setLog(`onScrubEnd(${final.toFixed(1)}s)`)}
      />
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", justifyContent: "center" }}>
        <button
          type="button"
          onClick={() => setBrand(v => !v)}
          style={{
            appearance: "none",
            border: "1px solid rgba(127,127,127,0.35)",
            background: brand ? "#1c1e24" : "transparent",
            color: brand ? "#fff" : "inherit",
            borderRadius: 999,
            padding: "7px 14px",
            fontSize: 13,
            cursor: "pointer",
          }}
        >
          {brand ? "品牌变量" : "默认变量"}
        </button>
        <p style={{ margin: 0, fontSize: 13, opacity: 0.65 }} aria-live="polite">{log}</p>
      </div>
    </div>
  )
}

createRoot(document.getElementById("demo")!).render(<Demo />)
