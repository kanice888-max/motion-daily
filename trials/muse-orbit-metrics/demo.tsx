import { createRoot } from "react-dom/client"
import { useState, type CSSProperties } from "react"
import { OrbitMetrics, type OrbitMetric, type OrbitMetricsProps } from "./OrbitMetrics"

type Tuning = Partial<OrbitMetricsProps>

const ATHLETE: OrbitMetric[] = [
  { id: "hr", label: "心率", value: "148", detail: "bpm · 阈值区" },
  { id: "pace", label: "配速", value: "4'52\"", detail: "每公里" },
  { id: "cadence", label: "步频", value: "182", detail: "步 / 分" },
  { id: "spo2", label: "血氧", value: "97%", detail: "静息基线 98%" },
  { id: "kcal", label: "消耗", value: "612", detail: "千卡 · 本次训练" },
]
const COLDCHAIN: OrbitMetric[] = [
  { id: "temp", label: "库温", value: "-18.4°", detail: "目标 -20° ~ -16°" },
  { id: "hum", label: "湿度", value: "71%", detail: "近一小时稳定" },
  { id: "door", label: "开门", value: "6 次", detail: "今日累计" },
  { id: "power", label: "功耗", value: "3.2kW", detail: "压缩机运行中" },
  { id: "stock", label: "在库", value: "1,240 箱", detail: "容积率 68%" },
]

function Demo() {
  const [layout, setLayout] = useState<"athlete" | "cold">("athlete")
  const [tuning, setTuning] = useState<Tuning>({})
  if (typeof window !== "undefined" && !(window as any).__orbitPreview) {
    ;(window as any).__orbitPreview = true
    document.getElementById("demo")?.addEventListener("md-preview", e => {
      setTuning((e as CustomEvent<Tuning>).detail ?? {})
    })
  }
  const chip = (active: boolean): CSSProperties => ({
    border: `1px solid ${active ? "#c8502e" : "rgba(128,120,108,.55)"}`,
    background: active ? "#c8502e" : "#f6f1e8", color: active ? "#fff" : "#2b2620",
    borderRadius: 999, padding: "7px 14px", cursor: "pointer", font: "500 13px inherit",
  })
  return (
    <div style={{ fontFamily: "inherit", padding: 16 }}>
      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <button type="button" style={chip(layout === "athlete")} onClick={() => setLayout("athlete")}>运动员体征</button>
        <button type="button" style={chip(layout === "cold")} onClick={() => setLayout("cold")}>冷链仓库</button>
      </div>
      <OrbitMetrics
        key={layout}
        items={layout === "athlete" ? ATHLETE : COLDCHAIN}
        label={layout === "athlete" ? "运动员实时体征" : "冷链仓库状态"}
        speed={tuning.speed} tone={tuning.tone}
      />
    </div>
  )
}

createRoot(document.getElementById("demo")!).render(<Demo />)
