import { createRoot } from "react-dom/client"
import { useState, type CSSProperties } from "react"
import { BowSeam, type BowScene, type BowSeamProps } from "./BowSeam"

const SKYLINE = [34, 52, 41, 63, 47, 58, 38, 55, 44, 66, 49, 36]

const FOGGY: BowScene = {
  label: "原图", caption: "原图：雾天灰蒙，建筑只剩剪影",
  sky: ["#b9bcb6", "#d8d5cb"], building: "#8d8f88", orb: "#e6e2d4", heights: SKYLINE,
}
const CLEAR: BowScene = {
  label: "修图后", caption: "修图后：去雾提亮，天空与楼体分开",
  sky: ["#7fb2d9", "#dceef7"], building: "#3d5a74", orb: "#ffd166", heights: SKYLINE,
}
const DAY: BowScene = {
  label: "白天", caption: "白天：办公楼正常营业",
  sky: ["#8ec7e8", "#e8f4fa"], building: "#5b7a94", orb: "#ffcf5c", heights: SKYLINE,
}
const NIGHT: BowScene = {
  label: "夜晚", caption: "夜晚：同一排楼，窗灯亮起",
  sky: ["#141c33", "#33415e"], building: "#10141f", orb: "#f2ead2", lit: true, heights: SKYLINE,
}

type Tuning = Partial<BowSeamProps> & { tone?: string }

function Demo() {
  const [layout, setLayout] = useState<"wide" | "side">("wide")
  const [dark, setDark] = useState(false)
  const [pos, setPos] = useState(50)
  const [tuning, setTuning] = useState<Tuning>({})

  if (typeof window !== "undefined" && !(window as any).__bowSeamPreview) {
    ;(window as any).__bowSeamPreview = true
    document.getElementById("demo")?.addEventListener("md-preview", e => {
      setTuning((e as CustomEvent<Tuning>).detail ?? {})
    })
  }

  const tones: Record<string, CSSProperties> = {
    ink: { ["--md-seam-accent" as string]: "#2b2620" },
    brand: { ["--md-seam-accent" as string]: "#1f6f5c" },
    paper: { ["--md-seam-accent" as string]: "#c8502e" },
  }
  const theme = {
    ...(dark ? { "--md-seam-surface": "#23201c", "--md-seam-fg": "#f2ede4" } : {}),
    ...(tones[tuning.tone ?? ""] ?? {}),
  } as CSSProperties

  const seam = (
    <BowSeam
      before={layout === "wide" ? FOGGY : DAY}
      after={layout === "wide" ? CLEAR : NIGHT}
      value={pos}
      onChange={setPos}
      bow={tuning.bow}
      label={tuning.label ?? (layout === "wide" ? "拖动对比修图前后" : "拖动对比昼夜")}
      style={theme}
    />
  )

  return (
    <div style={{ fontFamily: "inherit", maxWidth: 580, margin: "0 auto", padding: "8px 4px" }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
        <button type="button" onClick={() => { setLayout("wide"); setPos(50) }} aria-pressed={layout === "wide"}>修图对比（宽布局）</button>
        <button type="button" onClick={() => { setLayout("side"); setPos(50) }} aria-pressed={layout === "side"}>昼夜侧栏（窄布局）</button>
        <button type="button" onClick={() => setDark(d => !d)} aria-pressed={dark}>{dark ? "浅色" : "深色换肤"}</button>
      </div>
      {layout === "wide" ? seam : (
        <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
          <div style={{ flex: "0 0 300px", maxWidth: "100%" }}>{seam}</div>
          <div style={{ flex: 1, minWidth: 150 }}>
            <strong>城市昼夜</strong>
            <p style={{ margin: "6px 0", fontSize: 14, lineHeight: 1.6 }}>
              同一排楼的昼夜对照，放在文章侧栏里。拖动分隔线，快速拖时线会弯，松手弹直。
            </p>
            <p aria-live="polite" style={{ fontSize: 14 }}>分隔位置：{Math.round(pos)}%</p>
          </div>
        </div>
      )}
      {layout === "wide" && (
        <p aria-live="polite" style={{ textAlign: "center", margin: "8px 0 0", fontSize: 14 }}>
          分隔位置：{Math.round(pos)}%（拖动或方向键，快速拖动看线弯曲）
        </p>
      )}
    </div>
  )
}

createRoot(document.getElementById("demo")!).render(<Demo />)
