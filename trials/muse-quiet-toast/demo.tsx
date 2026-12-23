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
  "--md-qt-warning": "#9a6b12",
} as CSSProperties

const btn = (): CSSProperties => ({
  appearance: "none",
  border: "1px solid rgba(127,127,127,0.35)",
  background: "transparent",
  color: "inherit",
  borderRadius: 999,
  padding: "7px 14px",
  fontSize: 13,
  fontFamily: "inherit",
  cursor: "pointer",
})

function Demo() {
  const seq = useRef(0)
  const [items, setItems] = useState<QuietToastItem[]>([
    { id: "deploy", title: "v2.4.1 已发布到生产", description: "构建 38 秒 · 全部检查通过", tone: "success", actionLabel: "查看" },
    { id: "delete", title: "已删除「Q3 预算草稿」", tone: "info", actionLabel: "撤销", duration: 8000 },
  ])
  const itemsRef = useRef(items)
  itemsRef.current = items
  const [light, setLight] = useState(false)
  const [log, setLog] = useState("")
  const [duration, setDuration] = useState(5200)

  if (typeof window !== "undefined" && !(window as any).__quietToastPreview) {
    ;(window as any).__quietToastPreview = true
    document.getElementById("demo")?.addEventListener("md-preview", e => {
      const d = (e as CustomEvent<{ duration?: number }>).detail ?? {}
      if (typeof d.duration === "number") setDuration(d.duration)
    })
  }

  const push = (item: Omit<QuietToastItem, "id">) => {
    seq.current += 1
    setItems(prev => [{ ...item, id: `t${seq.current}` }, ...prev])
  }

  const titleOf = (id: string) => itemsRef.current.find(item => item.id === id)?.title ?? "通知"

  return (
    <div style={{ width: "100%", maxWidth: 460, display: "grid", gap: 16, justifyItems: "center" }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center", alignItems: "center" }}>
        <button type="button" style={btn()} onClick={() => push({ title: "已保存到云端", description: "刚刚 · 自动保存已开启", tone: "success" })}>
          保存成功
        </button>
        <button type="button" style={btn()} onClick={() => push({ title: "同步失败", description: "网络中断，修改保留在本地", tone: "error", actionLabel: "重试", duration: 0 })}>
          同步失败
        </button>
        <div
          role="group"
          aria-label="通知配色"
          style={{ display: "inline-flex", padding: 3, borderRadius: 999, background: "rgba(127,127,127,0.16)" }}
        >
          {([
            { label: "深色", value: false },
            { label: "浅色", value: true },
          ] as const).map(option => (
            <button
              key={option.label}
              type="button"
              aria-pressed={light === option.value}
              onClick={() => setLight(option.value)}
              style={{
                appearance: "none",
                border: 0,
                borderRadius: 999,
                padding: "5px 16px",
                fontSize: 13,
                fontFamily: "inherit",
                cursor: "pointer",
                background: light === option.value ? "var(--site-soft, #ffffff)" : "transparent",
                color: "inherit",
                fontWeight: light === option.value ? 650 : 400,
                boxShadow: light === option.value ? "0 1px 4px rgba(0,0,0,0.16)" : "none",
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
      <QuietToast
        style={light ? LIGHT : undefined}
        items={items}
        defaultDuration={duration}
        onDismiss={(id, reason) => {
          const title = titleOf(id)
          setItems(prev => prev.filter(item => item.id !== id))
          if (reason === "timeout") setLog(`「${title}」已自动关闭。`)
          else if (reason === "swipe") setLog(`已划掉「${title}」。`)
          else if (reason === "close") setLog(`已关闭「${title}」。`)
          // "action" already reported a friendlier line via onAction.
        }}
        onAction={id => {
          const item = itemsRef.current.find(entry => entry.id === id)
          setLog(item ? `已点击「${item.actionLabel}」：${item.title}。` : "已处理这条通知。")
        }}
      />
      <p style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap" }} aria-live="polite">{log}</p>
    </div>
  )
}

createRoot(document.getElementById("demo")!).render(<Demo />)
