import { createRoot } from "react-dom/client"
import { useEffect, useState, type CSSProperties } from "react"
import { AnchorScrub, type AnchorScrubPoint } from "./AnchorScrub"

type Tuning = { tone?: string; curve?: string; fill?: string }

const BTN = `
.as-demo-btn{font:inherit;font-size:13px;padding:4px 2px;border:0;background:transparent;color:inherit;cursor:pointer;opacity:.55}
.as-demo-btn[aria-pressed="true"]{opacity:1;font-weight:700;box-shadow:inset 0 -2px 0 currentColor}
`

const STEPS: AnchorScrubPoint[] = [
  { label: "周一", value: 6420 },
  { label: "周二", value: 7180 },
  { label: "周三", value: 5940 },
  { label: "周四", value: 8260 },
  { label: "周五", value: 9015 },
  { label: "周六", value: 12480 },
  { label: "今日", value: 10860 },
]

const ORDERS: AnchorScrubPoint[] = [
  { label: "周一", value: 186 },
  { label: "周二", value: 204 },
  { label: "周三", value: 171 },
  { label: "周四", value: 229 },
  { label: "周五", value: 312 },
  { label: "周六", value: 428 },
  { label: "今日", value: 365 },
]

function Demo() {
  const [scene, setScene] = useState<"steps" | "orders">("steps")
  const [dark, setDark] = useState(false)
  const [tuning, setTuning] = useState<Tuning>({})

  useEffect(() => {
    const el = document.getElementById("demo")
    const fn = (e: Event) => setTuning((e as CustomEvent<Tuning>).detail ?? {})
    el?.addEventListener("md-preview", fn)
    return () => el?.removeEventListener("md-preview", fn)
  }, [])

  const tone = (tuning.tone as "teal" | "iris" | "amber") ?? "teal"
  const curve = tuning.curve === "linear" ? "linear" : "smooth"
  const fill = tuning.fill !== "off"

  const theme = dark
    ? ({
        "--md-scrub-surface": "#14242c",
        "--md-scrub-fg": "#e6f0f2",
        "--md-scrub-muted": "#8aa5ae",
        "--md-scrub-border": "#27414c",
        "--md-scrub-accent": tone === "iris" ? "#9a9af0" : tone === "amber" ? "#e0a83e" : "#2fb3c0",
        "--md-scrub-up": "#3ecf82",
        "--md-scrub-down": "#f0786e",
      } as CSSProperties)
    : undefined

  return (
    <div
      style={{
        fontFamily: "inherit", width: "100%", boxSizing: "border-box", minWidth: 0,
        maxWidth: 460, margin: "0 auto", padding: "16px 18px 18px", borderRadius: 18,
        background: dark ? "#0e1a20" : "#eef3f3", color: dark ? "#e6f0f2" : "#16303a",
      }}
    >
      <style>{BTN}</style>
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 14 }}>
        <button type="button" className="as-demo-btn" aria-pressed={scene === "steps"}
          onClick={() => setScene("steps")}>健康 · 本周步数</button>
        <button type="button" className="as-demo-btn" aria-pressed={scene === "orders"}
          onClick={() => setScene("orders")}>小店 · 本周订单</button>
        <button type="button" aria-pressed={dark} aria-label="切换深浅色"
          onClick={() => setDark(d => !d)}
          style={{
            font: "inherit", fontSize: 12.5, padding: "3px 10px", marginLeft: "auto",
            borderRadius: 999, cursor: "pointer", color: "inherit",
            border: `1px solid ${dark ? "rgba(230,240,242,.35)" : "rgba(22,48,58,.25)"}`,
            background: "transparent",
          }}>{dark ? "☀ 浅色" : "☾ 深色"}</button>
      </div>
      {scene === "steps" ? (
        <AnchorScrub
          points={STEPS} title="本周步数" unit="步"
          tone={tone} curve={curve} fill={fill} style={theme}
        />
      ) : (
        <AnchorScrub
          points={ORDERS} title="本周订单" unit="单"
          tone={tone} curve={curve} fill={fill} style={theme}
        />
      )}
      <p style={{ margin: "12px 2px 0", fontSize: 12.5, opacity: .6 }}>
        拖动回望 · 轻点钉住 · 松手回今日
      </p>
    </div>
  )
}

createRoot(document.getElementById("demo")!).render(<Demo />)
