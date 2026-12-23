import { createRoot } from "react-dom/client"
import { useState, type CSSProperties } from "react"
import { FanDeck, type FanDeckItem, type FanDeckProps } from "./FanDeck"

const TEMPLATES: FanDeckItem[] = [
  { id: "report", title: "季度汇报", subtitle: "数据图表 · 16:9", tone: "#c8502e" },
  { id: "launch", title: "新品发布", subtitle: "大图开场 · 16:9", tone: "#1f6f5c" },
  { id: "retro", title: "项目复盘", subtitle: "时间线 · 4:3", tone: "#31579e" },
  { id: "pitch", title: "融资路演", subtitle: "叙事结构 · 16:9", tone: "#7a4a9e" },
  { id: "course", title: "课程课件", subtitle: "章节目录 · 4:3", tone: "#b07d2b" },
]

const PLAYLISTS: FanDeckItem[] = [
  { id: "morning", title: "晨间电台", subtitle: "32 首 · 轻爵士", tone: "#d97b36" },
  { id: "focus", title: "专注白噪", subtitle: "18 首 · 环境声", tone: "#3e7d6b" },
  { id: "night", title: "夜跑节拍", subtitle: "45 首 · 电子", tone: "#4456a8" },
  { id: "old", title: "老歌新听", subtitle: "已下架", tone: "#8a8175", disabled: true },
]

function Demo() {
  const [layout, setLayout] = useState<"wide" | "side">("wide")
  const [dark, setDark] = useState(false)
  const [picked, setPicked] = useState("retro")
  const [tuning, setTuning] = useState<Partial<FanDeckProps>>({})
  const items = layout === "wide" ? TEMPLATES : PLAYLISTS
  const current = items.find(i => i.id === picked) ?? items[0]

  if (typeof window !== "undefined" && !(window as any).__fanDeckPreview) {
    ;(window as any).__fanDeckPreview = true
    document.getElementById("demo")?.addEventListener("md-preview", e => {
      setTuning((e as CustomEvent<Partial<FanDeckProps>>).detail ?? {})
    })
  }

  const theme = (dark
    ? { "--md-fan-surface": "#23201c", "--md-fan-fg": "#f2ede4", "--md-fan-muted": "#a79c8c", "--md-fan-border": "rgba(242,237,228,.16)" }
    : {}) as CSSProperties

  return (
    <div style={{ fontFamily: "inherit", maxWidth: layout === "wide" ? 560 : 340, margin: "0 auto", padding: "8px 4px" }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 4 }}>
        <button type="button" onClick={() => { setLayout("wide"); setPicked("retro") }} aria-pressed={layout === "wide"}>模板库（宽布局）</button>
        <button type="button" onClick={() => { setLayout("side"); setPicked("night") }} aria-pressed={layout === "side"}>歌单侧栏（窄布局）</button>
        <button type="button" onClick={() => setDark(d => !d)} aria-pressed={dark}>{dark ? "浅色" : "深色换肤"}</button>
      </div>
      <FanDeck
        items={items}
        value={current.id}
        onChange={id => setPicked(id)}
        spread={tuning.spread}
        lift={tuning.lift}
        label={tuning.label ?? (layout === "wide" ? "选择演示模板" : "选择歌单")}
        style={theme}
      />
      <p aria-live="polite" style={{ textAlign: "center", margin: "2px 0 0", fontSize: 14 }}>
        已选：<strong>{current.title}</strong>{current.subtitle ? ` · ${current.subtitle}` : ""}（点选、左右拖动或方向键切换）
      </p>
      <p style={{ textAlign: "right", margin: "4px 0 0", fontSize: 11, opacity: 0.55 }}>
        无障碍名称：{tuning.label ?? (layout === "wide" ? "选择演示模板" : "选择歌单")}
      </p>
    </div>
  )
}

createRoot(document.getElementById("demo")!).render(<Demo />)
