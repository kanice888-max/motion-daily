import { createRoot } from "react-dom/client"
import { useEffect, useState, type CSSProperties } from "react"
import { SettleSelect, type SettleSelectOption } from "./SettleSelect"

type Tuning = { tone?: string; duration?: number; density?: string }

const BTN = `
.ss-demo-btn{font:inherit;font-size:13px;padding:4px 2px;border:0;background:transparent;color:inherit;cursor:pointer;opacity:.55}
.ss-demo-btn[aria-pressed="true"]{opacity:1;font-weight:700;box-shadow:inset 0 -2px 0 currentColor}
`

const FREQUENCY: SettleSelectOption[] = [
  { value: "weekly", label: "每周配送", hint: "每月 4 盒 · ¥168" },
  { value: "biweekly", label: "每两周配送", hint: "每月 2 盒 · ¥88" },
  { value: "monthly", label: "每月配送", hint: "每月 1 盒 · ¥46" },
  { value: "paused", label: "暂停订阅", hint: "随时可恢复" },
  { value: "gift", label: "赠送好友", hint: "本月名额已满", disabled: true },
]

const ROOM: SettleSelectOption[] = [
  { value: "30", label: "30 分钟", hint: "快速对齐" },
  { value: "60", label: "1 小时", hint: "常规评审" },
  { value: "90", label: "1.5 小时", hint: "含讨论环节" },
  { value: "120", label: "2 小时", hint: "工作坊" },
  { value: "240", label: "半天", hint: "需提前一天预约" },
]

function Demo() {
  const [scene, setScene] = useState<"coffee" | "room">("coffee")
  const [dark, setDark] = useState(false)
  const [tuning, setTuning] = useState<Tuning>({})
  const [freq, setFreq] = useState("biweekly")
  const [room, setRoom] = useState("60")
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const el = document.getElementById("demo")
    const fn = (e: Event) => {
      setTuning((e as CustomEvent<Tuning>).detail ?? {})
      // Tuning only shows while the panel is open, so open it to
      // make every field change immediately visible.
      // Delay past the outside-click close triggered by the tuning
      // controls themselves, then open so the change is visible.
      window.setTimeout(() => {
        if (!document.querySelector(".md-ss-panel"))
          document.querySelector<HTMLButtonElement>(".md-ss-trigger")?.click()
      }, 380)
    }
    el?.addEventListener("md-preview", fn)
    return () => el?.removeEventListener("md-preview", fn)
  }, [])

  const tone = (tuning.tone as "indigo" | "moss" | "plum") ?? "indigo"
  const duration = typeof tuning.duration === "number" ? tuning.duration : 240
  const density = tuning.density === "compact" ? "compact" : "comfortable"

  const theme = dark
    ? ({
        "--md-select-surface": "#171c2b",
        "--md-select-panel": "#1d2336",
        "--md-select-fg": "#e8ebf6",
        "--md-select-muted": "#98a1ba",
        "--md-select-border": "#323b57",
        "--md-select-accent": tone === "moss" ? "#6fc284" : tone === "plum" ? "#d98bb2" : "#8fa0ff",
      } as CSSProperties)
    : undefined

  const summary =
    scene === "coffee"
      ? `下次配送：${FREQUENCY.find(o => o.value === freq)?.label ?? ""}`
      : `已选时长：${ROOM.find(o => o.value === room)?.label ?? ""}`

  return (
    <div
      style={{
        fontFamily: "inherit", width: "100%", boxSizing: "border-box", minWidth: 0,
        maxWidth: 440, margin: "0 auto", padding: "16px 18px 20px", borderRadius: 18,
        background: dark ? "#10141f" : "#eef0f7", color: dark ? "#e8ebf6" : "#1d2333",
      }}
    >
      <style>{BTN}</style>
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 16 }}>
        <button type="button" className="ss-demo-btn" aria-pressed={scene === "coffee"}
          onClick={() => { setScene("coffee"); setOpen(false) }}>咖啡订阅</button>
        <button type="button" className="ss-demo-btn" aria-pressed={scene === "room"}
          onClick={() => { setScene("room"); setOpen(false) }}>会议室预订</button>
        <button type="button" aria-pressed={dark} aria-label="切换深浅色"
          onClick={() => setDark(d => !d)}
          style={{
            font: "inherit", fontSize: 12.5, padding: "3px 10px", marginLeft: "auto",
            borderRadius: 999, cursor: "pointer", color: "inherit",
            border: `1px solid ${dark ? "rgba(232,235,246,.35)" : "rgba(29,35,51,.25)"}`,
            background: "transparent",
          }}>{dark ? "☀ 浅色" : "☾ 深色"}</button>
      </div>

      <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
        {scene === "coffee" ? "配送频率" : "预订时长"}
      </label>
      {scene === "coffee" ? (
        <SettleSelect
          options={FREQUENCY} value={freq} onChange={setFreq}
          open={open} onOpenChange={setOpen}
          label="配送频率" tone={tone} duration={duration} density={density} style={theme}
        />
      ) : (
        <SettleSelect
          options={ROOM} value={room} onChange={setRoom}
          open={open} onOpenChange={setOpen}
          label="预订时长" tone={tone} duration={duration} density={density} style={theme}
        />
      )}

      <div
        aria-live="polite"
        style={{
          marginTop: 14, padding: "12px 14px", borderRadius: 12, fontSize: 13.5,
          background: dark ? "rgba(232,235,246,.07)" : "rgba(29,35,51,.05)",
        }}
      >
        {summary}
        <span style={{ opacity: 0.6 }}> · 点开或用方向键选择，Esc 取消</span>
      </div>
      <div
        style={{
          marginTop: 10, padding: "12px 14px", borderRadius: 12, fontSize: 13.5,
          display: "flex", justifyContent: "space-between", gap: 12,
          border: `1px solid ${dark ? "rgba(232,235,246,.14)" : "rgba(29,35,51,.1)"}`,
          opacity: 0.75,
        }}
      >
        <span>{scene === "coffee" ? "收货地址" : "会议室"}</span>
        <span>{scene === "coffee" ? "梧桐街 12 号" : "三楼 · 枫叶厅"}</span>
      </div>
      {/* Reserve room so the open panel overlays content like a real form. */}
      <div style={{ height: 64 }} aria-hidden="true" />
    </div>
  )
}

createRoot(document.getElementById("demo")!).render(<Demo />)
