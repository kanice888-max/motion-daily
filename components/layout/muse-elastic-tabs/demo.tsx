import { createRoot } from "react-dom/client"
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"
import { ElasticTabs } from "./ElasticTabs"

type Tuning = { variant?: string; tone?: string; duration?: number }

const BTN = `
.et-demo-btn{font:inherit;font-size:13px;padding:4px 2px;border:0;background:transparent;color:inherit;cursor:pointer;opacity:.55}
.et-demo-btn[aria-pressed="true"]{opacity:1;font-weight:700;box-shadow:inset 0 -2px 0 currentColor}
.et-row{display:flex;justify-content:space-between;gap:16px;padding:11px 2px;border-bottom:1px solid rgba(128,118,98,.18);font-size:14px}
.et-row:last-child{border-bottom:0}
.et-row b{font-weight:650}
.et-row span{opacity:.62;text-align:right}
`

function Rows({ rows }: { rows: Array<[string, string]> }) {
  return (
    <div>
      {rows.map(([k, v]) => (
        <div className="et-row" key={k}><b>{k}</b><span>{v}</span></div>
      ))}
    </div>
  )
}

function Demo() {
  const [layout, setLayout] = useState<"workspace" | "shop">("workspace")
  const [dark, setDark] = useState(false)
  const [tuning, setTuning] = useState<Tuning>({})
  const [tab, setTab] = useState("overview")
  const [shopTab, setShopTab] = useState("detail")
  const firstTuning = useRef(true)

  useEffect(() => {
    const el = document.getElementById("demo")
    const fn = (e: Event) => {
      const next = (e as CustomEvent<Tuning>).detail ?? {}
      setTuning(prev => {
        // A duration change only shows while switching: advance one tab so
        // the new travel time is visible immediately.
        if (!firstTuning.current && typeof next.duration === "number" && next.duration !== prev.duration) {
          const ids = layout === "workspace" ? ["overview", "members", "billing"] : ["detail", "spec", "reviews"]
          const set = layout === "workspace" ? setTab : setShopTab
          set(cur => ids[(ids.indexOf(cur) + 1) % ids.length])
        }
        firstTuning.current = false
        return next
      })
    }
    el?.addEventListener("md-preview", fn)
    return () => el?.removeEventListener("md-preview", fn)
  }, [layout])

  const variant = tuning.variant === "underline" ? "underline" : "pill"
  const tone = (tuning.tone as "clay" | "pine" | "ink") ?? "clay"
  const duration = typeof tuning.duration === "number" ? tuning.duration : 340
  const theme = dark
    ? ({
        "--md-tabs-surface": "#2c2822",
        "--md-tabs-track": "#38332b",
        "--md-tabs-fg": "#f2ede4",
        "--md-tabs-muted": "#a79d8b",
        "--md-tabs-border": "#4a443a",
        "--md-tabs-accent": tone === "pine" ? "#3fa386" : tone === "ink" ? "#e8e2d4" : "#e07a54",
        "--md-tabs-on-accent": tone === "ink" ? "#23201c" : "#fff8f2",
      } as CSSProperties)
    : undefined

  const workspaceItems: Array<{ id: string; label: string; badge?: number; content: ReactNode }> = [
    {
      id: "overview", label: "概览",
      content: <Rows rows={[["本月活跃成员", "128 人"], ["已用存储", "18.4 / 50 GB"], ["自动备份", "每天 03:00"]]} />,
    },
    {
      id: "members", label: "成员", badge: 12,
      content: <Rows rows={[["沈亦安", "所有者"], ["林小满", "管理员"], ["周亦舟", "编辑"], ["待接受邀请", "2 人"]]} />,
    },
    {
      id: "billing", label: "账单",
      content: <Rows rows={[["当前套餐", "团队版 · 年付"], ["下次续费", "2027-01-15"], ["本期金额", "¥2,388"]]} />,
    },
  ]
  const shopItems: Array<{ id: string; label: string; badge?: number; content: ReactNode }> = [
    {
      id: "detail", label: "商品详情",
      content: <Rows rows={[["面料", "320g 重磅棉"], ["版型", "落肩宽松"], ["发货", "48 小时内"]]} />,
    },
    {
      id: "spec", label: "规格参数",
      content: <Rows rows={[["尺码", "S / M / L / XL"], ["克重", "320 g/m²"], ["洗涤", "冷水机洗"]]} />,
    },
    {
      id: "reviews", label: "评价", badge: 486,
      content: <Rows rows={[["综合评分", "4.8 / 5"], ["版型合适", "92%"], ["面料厚实", "88%"]]} />,
    },
  ]

  return (
    <div
      className={dark ? "et-demo-dark" : undefined}
      style={{
        fontFamily: "inherit", width: "100%", boxSizing: "border-box", minWidth: 0,
        maxWidth: 460, margin: "0 auto", padding: "16px 18px 18px", borderRadius: 18,
        background: dark ? "#23201c" : "#fffdf8", color: dark ? "#f2ede4" : "#2b2620",
      }}
    >
      <style>{BTN}</style>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
        <button type="button" className="et-demo-btn" aria-pressed={layout === "workspace"}
          onClick={() => setLayout("workspace")}>工作区设置</button>
        <button type="button" className="et-demo-btn" aria-pressed={layout === "shop"}
          onClick={() => setLayout("shop")}>商品详情</button>
        <button type="button" className="et-demo-btn" aria-pressed={dark}
          onClick={() => setDark(d => !d)}>{dark ? "浅色" : "深色"}</button>
      </div>
      <p style={{ margin: "0 2px 14px", fontSize: 19, fontWeight: 700 }}>
        {layout === "workspace" ? "设计团队工作区" : "重磅落肩 T 恤"}
      </p>
      {layout === "workspace" ? (
        <ElasticTabs
          items={workspaceItems} value={tab} onChange={setTab}
          variant={variant} tone={tone} duration={duration}
          label="工作区设置" style={theme}
        />
      ) : (
        <ElasticTabs
          items={shopItems} value={shopTab} onChange={setShopTab}
          variant={variant} tone={tone} duration={duration}
          label="商品信息" style={theme}
        />
      )}
    </div>
  )
}

createRoot(document.getElementById("demo")!).render(<Demo />)
