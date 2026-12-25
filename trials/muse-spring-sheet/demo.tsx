import { createRoot } from "react-dom/client"
import { useEffect, useRef, useState, type CSSProperties } from "react"
import { SpringSheet, type SpringSheetProps } from "./SpringSheet"

type Tuning = Partial<SpringSheetProps>

const FILTERS = ["全部", "设计", "开发", "产品", "运营"]
const JOBS = [
  { title: "视觉设计师", meta: "深圳 · 10–15K" },
  { title: "UI 设计师", meta: "广州 · 10–15K" },
  { title: "品牌设计师", meta: "珠海 · 10–13K" },
]
const SHARE = ["复制链接", "微信", "邮件", "生成海报"]

function Demo() {
  const [layout, setLayout] = useState<"filter" | "share">("filter")
  const [dark, setDark] = useState(false)
  const [open, setOpen] = useState(true)
  const [picked, setPicked] = useState("设计")
  const [copied, setCopied] = useState(false)
  const [tuning, setTuning] = useState<Tuning>({})
  const firstTuning = useRef(true)

  if (typeof window !== "undefined" && !(window as any).__springSheetPreview) {
    ;(window as any).__springSheetPreview = true
    document.getElementById("demo")?.addEventListener("md-preview", e => {
      setTuning((e as CustomEvent<Tuning>).detail ?? {})
    })
  }
  useEffect(() => {
    if (firstTuning.current) { firstTuning.current = false; return }
    setOpen(false)
    const t = setTimeout(() => setOpen(true), 300)
    return () => clearTimeout(t)
  }, [tuning])

  const vars = dark
    ? { "--md-sheet-bg": "#3d372e", "--md-sheet-fg": "#f2ede4" } as CSSProperties
    : undefined
  const fg = dark ? "#f2ede4" : "#2b2620"
  const chip = (active: boolean): CSSProperties => ({
    border: `1px solid ${active ? "#c8502e" : "rgba(128,120,108,.4)"}`,
    background: active ? "#c8502e" : "transparent", color: active ? "#fff" : "inherit",
    borderRadius: 999, padding: "7px 14px", cursor: "pointer", font: "500 13px inherit",
  })
  const hostBtn: CSSProperties = {
    border: 0, borderRadius: 999, padding: "8px 16px", cursor: "pointer",
    background: "#c8502e", color: "#fff", font: "600 14px inherit",
  }

  return (
    <div style={{ fontFamily: "inherit", color: fg, borderRadius: 16, padding: 16, transition: "background .3s" }}>
      <div style={{ display: "flex", gap: 8, marginBottom: 12, color: "#2b2620" }}>
        <button type="button" style={{ ...chip(false), fontWeight: layout === "filter" ? 700 : 500, borderColor: layout === "filter" ? "#2b2620" : undefined }} onClick={() => { setLayout("filter"); setOpen(true) }}>筛选场景</button>
        <button type="button" style={{ ...chip(false), fontWeight: layout === "share" ? 700 : 500, borderColor: layout === "share" ? "#2b2620" : undefined }} onClick={() => { setLayout("share"); setOpen(true) }}>分享场景</button>
        <span style={{ flex: 1 }} />
        <button type="button" style={chip(dark)} onClick={() => setDark(d => !d)}>{dark ? "浅色" : "深色"}</button>
      </div>
      <div style={{
        position: "relative", height: 340, borderRadius: 20, overflow: "hidden",
        background: dark ? "#2e2a24" : "#f6f1e8", border: `1px solid ${dark ? "#454038" : "#e6ddcb"}`,
      }}>
        {layout === "filter" ? (
          <div style={{ padding: 18 }}>
            <div style={{ display: "flex", alignItems: "center", marginBottom: 14 }}>
              <strong style={{ fontSize: 17 }}>职位</strong><span style={{ flex: 1 }} />
              <button type="button" style={hostBtn} onClick={() => setOpen(true)}>筛选</button>
            </div>
            {JOBS.map(j => (
              <div key={j.title} style={{ padding: "12px 0", borderTop: `1px solid ${dark ? "#454038" : "#e6ddcb"}` }}>
                <div style={{ fontWeight: 600, fontSize: 15 }}>{j.title}</div>
                <div style={{ fontSize: 13, opacity: .65, marginTop: 2 }}>{j.meta}</div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ padding: 18 }}>
            <strong style={{ fontSize: 17 }}>周末市集 · 手作专场</strong>
            <p style={{ fontSize: 14, lineHeight: 1.6, opacity: .75 }}>40+ 摊位，现场演示与试吃。周六 10:00–18:00，中心广场。</p>
            <button type="button" style={hostBtn} onClick={() => setOpen(true)}>分享活动</button>
          </div>
        )}
        <SpringSheet
          open={open} onOpenChange={setOpen} style={vars}
          label={layout === "filter" ? "筛选" : "分享"} {...tuning}
        >
          {layout === "filter" ? (
            <>
              <strong style={{ fontSize: 16 }}>筛选</strong>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "14px 0 18px" }}>
                {FILTERS.map(f => (
                  <button key={f} type="button" style={chip(picked === f)} onClick={() => setPicked(f)}>{f}</button>
                ))}
              </div>
              <button type="button" style={{ ...hostBtn, width: "100%", padding: "12px 0" }} onClick={() => setOpen(false)}>
                查看{picked === "全部" ? "" : picked}职位
              </button>
            </>
          ) : (
            <>
              <strong style={{ fontSize: 16 }}>分享</strong>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 14 }}>
                {SHARE.map(s => (
                  <button key={s} type="button" style={{ ...chip(false), padding: "14px 0", borderRadius: 14 }} onClick={() => {
                    if (s === "复制链接") { setCopied(true); setTimeout(() => { setCopied(false); setOpen(false) }, 800) }
                    else setOpen(false)
                  }}>{s === "复制链接" && copied ? "已复制" : s}</button>
                ))}
              </div>
            </>
          )}
        </SpringSheet>
      </div>
    </div>
  )
}

const el = document.getElementById("demo")
if (el) createRoot(el).render(<Demo />)
