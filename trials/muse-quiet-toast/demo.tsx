import { useRef, useState, type CSSProperties } from "react"
import { createRoot } from "react-dom/client"
import { QuietToast, type QuietToastItem } from "./QuietToast"

const LIGHT = {
  "--md-qt-surface": "#ffffff",
  "--md-qt-fg": "#1c1e24",
  "--md-qt-muted": "#6b7280",
  "--md-qt-border": "rgba(20,24,40,0.12)",
  "--md-qt-accent": "#2456d6",
  "--md-qt-success": "#178a50",
  "--md-qt-error": "#c93a3a",
} as CSSProperties

const btn = (active = false): CSSProperties => ({
  appearance: "none",
  border: "1px solid rgba(127,127,127,0.35)",
  background: active ? "#1c1e24" : "transparent",
  color: active ? "#fff" : "inherit",
  borderRadius: 999,
  padding: "7px 14px",
  fontSize: 13,
  cursor: "pointer",
})

function Demo() {
  const seq = useRef(0)
  const [items, setItems] = useState<QuietToastItem[]>([
    { id: "deploy", title: "v2.4.1 已发布到生产", description: "构建 38 秒 · 全部检查通过", tone: "success", actionLabel: "查看" },
    { id: "delete", title: "已删除「Q3 预算草稿」", tone: "info", actionLabel: "撤销", duration: 8000 },
  ])
  const [light, setLight] = useState(false)
  const [log, setLog] = useState("悬停或聚焦会暂停倒计时；向右滑可关闭。")

  const push = (item: Omit<QuietToastItem, "id">) => {
    seq.current += 1
    setItems(prev => [{ ...item, id: `t${seq.current}` }, ...prev])
  }

  return (
    <div style={{ width: "100%", maxWidth: 460, display: "grid", gap: 16, justifyItems: "center" }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
        <button type="button" style={btn()} onClick={() => push({ title: "已保存到云端", description: "刚刚 · 自动保存已开启", tone: "success" })}>
          保存成功
        </button>
        <button type="button" style={btn()} onClick={() => push({ title: "同步失败", description: "网络中断，修改保留在本地", tone: "error", actionLabel: "重试", duration: 0 })}>
          同步失败
        </button>
        <button type="button" style={btn(light)} onClick={() => setLight(v => !v)}>
          {light ? "浅色变量" : "深色默认"}
        </button>
      </div>
      <QuietToast
        style={light ? LIGHT : undefined}
        items={items}
        onDismiss={(id, reason) => {
          setItems(prev => prev.filter(item => item.id !== id))
          setLog(`onDismiss(${id}, "${reason}")`)
        }}
        onAction={id => setLog(`onAction(${id})`)}
      />
      <p style={{ margin: 0, fontSize: 13, opacity: 0.65, textAlign: "center" }} aria-live="polite">{log}</p>
    </div>
  )
}

createRoot(document.getElementById("demo")!).render(<Demo />)
