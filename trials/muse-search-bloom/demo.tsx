import { createRoot } from "react-dom/client"
import { useEffect, useRef, useState, type CSSProperties } from "react"
import { SearchBloom, type SearchBloomItem, type SearchBloomProps } from "./SearchBloom"

type Tuning = Partial<SearchBloomProps>

const DOCS: SearchBloomItem[] = [
  { id: "start", label: "快速开始", meta: "指南" },
  { id: "billing", label: "账单与发票", meta: "账户" },
  { id: "export", label: "导出数据", meta: "设置" },
  { id: "roles", label: "成员权限", meta: "团队" },
  { id: "api", label: "API 密钥", meta: "开发" },
  { id: "shortcut", label: "键盘快捷键", meta: "效率" },
]
const SHOP: SearchBloomItem[] = [
  { id: "lamp", label: "折叠台灯", meta: "¥129" },
  { id: "chair", label: "人体工学椅", meta: "¥899" },
  { id: "desk", label: "升降桌", meta: "¥1,499" },
  { id: "shelf", label: "墙面置物架", meta: "¥219" },
  { id: "mug", label: "保温马克杯", meta: "¥59" },
]

function Demo() {
  const [scene, setScene] = useState<"docs" | "shop">("docs")
  const [tuning, setTuning] = useState<Tuning>({})
  const [result, setResult] = useState("")
  const [round, setRound] = useState(0)
  const tuningRef = useRef<Tuning>({})

  useEffect(() => {
    const el = document.getElementById("demo")
    if (!el) return
    const handler = (e: Event) => {
      const detail = ((e as CustomEvent<Tuning>).detail ?? {}) as Tuning
      const prev = tuningRef.current
      tuningRef.current = detail
      setTuning(detail)
      // duration only shows while expanding: remount collapsed, then auto-expand once
      if (detail.duration !== (prev.duration ?? 360) &&
          !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setRound(r => r + 1)
      }
    }
    el.addEventListener("md-preview", handler)
    return () => el.removeEventListener("md-preview", handler)
  }, [])

  const chip = (active: boolean): CSSProperties => ({
    border: `1px solid ${active ? "#1c2733" : "rgba(28,39,51,.3)"}`,
    background: active ? "#1c2733" : "#f2f5f9",
    color: active ? "#fff" : "#1c2733",
    borderRadius: 999, padding: "7px 14px", cursor: "pointer", font: "500 13px inherit",
  })

  return (
    <div style={{ fontFamily: "inherit", padding: 16, maxWidth: "min(640px,100%)", boxSizing: "border-box", margin: "0 auto" }}>
      <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
        <button type="button" style={chip(scene === "docs")} onClick={() => { setScene("docs"); setResult("") }}>文档站顶栏</button>
        <button type="button" style={chip(scene === "shop")} onClick={() => { setScene("shop"); setResult("") }}>商城顶栏</button>
      </div>
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12,
        padding: "14px 18px", border: "1px solid rgba(28,39,51,.14)", borderRadius: 18,
        background: "rgba(127,140,160,.08)", minHeight: 76,
      }}>
        <div style={{ flex: "none", whiteSpace: "nowrap", color: "inherit" }}>
          <div style={{ fontWeight: 700, fontSize: 17 }}>{scene === "docs" ? "云笺文档" : "栖木家居"}</div>
          <div style={{ color: "#68778a", fontSize: 13, marginTop: 2, textOverflow: "ellipsis", maxWidth: "22vw" }}>
            {scene === "docs" ? "指南 · 参考 · 更新日志" : "灯具 · 桌椅 · 收纳"}
          </div>
        </div>
        <SearchBloom
          key={`${scene}-${round}`}
          suggestions={scene === "docs" ? DOCS : SHOP}
          placeholder={scene === "docs" ? "搜索文档…" : "搜索商品…"}
          defaultOpen={round > 0}
          duration={tuning.duration}
          tone={tuning.tone ?? (scene === "shop" ? "forest" : "slate")}
          onSearch={q => setResult(`已搜索「${q}」`)}
          onPick={item => setResult(`打开「${item.label}」`)}
        />
      </div>
      <div aria-live="polite" style={{ minHeight: 22, marginTop: 12, color: "#68778a", fontSize: 13 }}>{result}</div>
    </div>
  )
}

createRoot(document.getElementById("demo")!).render(<Demo />)
