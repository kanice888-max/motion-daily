import { createRoot } from "react-dom/client"
import { useEffect, useRef, useState, type CSSProperties } from "react"
import { FanPick, type FanPickItem, type FanPickScheme } from "./FanPick"

type Tuning = { scheme?: string; spread?: number; size?: string }

const COVERS: FanPickItem[] = [
  { id: "dawn", title: "雾港清晨", meta: "128 张 · 海边", from: "#7fb2d9", to: "#2c5f8a" },
  { id: "pine", title: "松林小径", meta: "86 张 · 山里", from: "#7fae7a", to: "#2e5d3a" },
  { id: "dusk", title: "晚霞站台", meta: "64 张 · 城市", from: "#e8a37c", to: "#9c4a2f" },
  { id: "snow", title: "雪原列车", meta: "52 张 · 北方", from: "#b9c9d9", to: "#5b7a99" },
  { id: "night", title: "夜市灯火", meta: "97 张 · 街巷", from: "#8b7fc7", to: "#3d2f73" },
]

const BTN = `
.fp-demo-btn{font:inherit;font-size:13px;padding:5px 12px;border-radius:999px;border:1px solid rgba(127,140,160,.45);background:transparent;color:inherit;cursor:pointer}
.fp-demo-btn[aria-pressed="true"]{font-weight:700;box-shadow:inset 0 0 0 1px currentColor}
@media (max-width:480px){.fp-demo-card{padding:14px 10px 16px !important}}
`

function Demo() {
  const [tuning, setTuning] = useState<Tuning>({})
  const [dark, setDark] = useState(false)
  const [cover, setCover] = useState("dusk")
  const [peek, setPeek] = useState(false)
  const prevTuning = useRef<Tuning>({})
  const peekTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    const el = document.getElementById("demo")
    const fn = (e: Event) => {
      const next = ((e as CustomEvent<Tuning>).detail ?? {}) as Tuning
      const prev = prevTuning.current
      // Spread only shows while the fan is open: open it so tuning is visible.
      if (typeof next.spread === "number" && next.spread !== prev.spread) {
        setPeek(true)
        window.clearTimeout(peekTimer.current)
        peekTimer.current = window.setTimeout(() => setPeek(false), 2400)
      }
      prevTuning.current = next
      setTuning(next)
    }
    el?.addEventListener("md-preview", fn)
    return () => el?.removeEventListener("md-preview", fn)
  }, [])

  const scheme: FanPickScheme =
    tuning.scheme === "ink" || tuning.scheme === "moss" ? tuning.scheme : "slate"
  const theme = dark
    ? ({
        "--md-fp-surface": "#141a20",
        "--md-fp-ink": "#e6edf4",
        "--md-fp-muted": "#93a4b4",
        "--md-fp-border": "#2a343f",
        "--md-fp-accent": "#a5b4fc",
      } as CSSProperties)
    : undefined

  return (
    <div
      className="fp-demo-card"
      style={{
        fontFamily: "inherit", width: "100%", boxSizing: "border-box", minWidth: 0,
        maxWidth: 550, margin: "0 auto", padding: "18px 18px 20px", borderRadius: 18,
        background: dark ? "#0f1318" : "#e4e9ee", color: dark ? "#e6edf4" : "#1d2733",
      }}
    >
      <style>{BTN}</style>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
        <div style={{ fontSize: 15, fontWeight: 700 }}>山海相册 · 选一张封面</div>
        <span style={{ flex: 1 }} />
        <button type="button" className="fp-demo-btn" aria-pressed={dark}
          onClick={() => setDark(d => !d)}>
          深色
        </button>
      </div>
      <FanPick
        items={COVERS}
        value={cover}
        onChange={id => setCover(id)}
        scheme={scheme}
        size={tuning.size === "compact" ? "compact" : "comfortable"}
        spread={typeof tuning.spread === "number" ? tuning.spread : 12}
        expanded={peek ? true : undefined}
        label="选择相册封面"
        style={theme}
      />
      <div style={{ fontSize: 13, opacity: 0.65, marginTop: 10 }}>
        靠近或点一下展开成扇，悬停预览、点选定版。
      </div>
    </div>
  )
}

createRoot(document.getElementById("demo")!).render(<Demo />)
