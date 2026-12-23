import { createRoot } from "react-dom/client"
import { useState, type CSSProperties } from "react"
import { StepRail, type StepItem } from "./StepRail"

const CHECKOUT: StepItem[] = [
  { id: "cart", label: "购物车", description: "确认 3 件商品" },
  { id: "address", label: "收货地址", description: "选择或新增地址" },
  { id: "pay", label: "支付", description: "微信 / 支付宝 / 银行卡" },
  { id: "done", label: "完成", description: "订单已生成" },
]
const ONBOARD: StepItem[] = [
  { id: "profile", label: "完善资料", description: "头像与昵称" },
  { id: "team", label: "邀请成员", description: "可稍后补充" },
  { id: "import", label: "导入数据", description: "CSV / API" },
  { id: "launch", label: "开始使用", description: "进入工作台" },
]
const CONTENT = [
  "购物车里有 3 件商品，合计 ¥486。确认无误后填写收货地址。",
  "默认地址：深圳市南山区科技园路 8 号。也可以新增一个地址。",
  "选择支付方式。支付成功后订单进入备货。",
  "订单已生成，预计明天送达。可在订单页查看物流。",
]

const SIDE_CONTENT = [
  "补全头像与昵称，团队成员能认出你。",
  "通过邮箱邀请同事，之后也能在设置里补加。",
  "把现有客户与订单数据带进来，支持 CSV 与 API。",
  "一切就绪，进入工作台开始处理第一件事。",
]

type Tuning = { step?: number; orientation?: string }

const DEMO_CSS = `
.step-demo-btn{font:inherit;font-size:14px;padding:7px 14px;border-radius:999px;border:1px solid #d8d0bf;background:transparent;color:inherit;cursor:pointer}
.step-demo-btn[aria-pressed="true"]{background:#2b2620;color:#f6f1e8;border-color:#2b2620}
.step-demo-btn:disabled{opacity:.4;cursor:default}
.step-demo-primary{background:#c8502e;border-color:#c8502e;color:#fff;font-weight:600}
.step-demo-dark .step-demo-btn{border-color:#4a443a}
.step-demo-dark .step-demo-btn[aria-pressed="true"]{background:#f2ede4;color:#23201c;border-color:#f2ede4}
`

function Demo() {
  const [layout, setLayout] = useState<"checkout" | "side">("checkout")
  const [dark, setDark] = useState(false)
  const [addrError, setAddrError] = useState(false)
  const [step, setStep] = useState(1)
  const [tuneOrient, setTuneOrient] = useState<"horizontal" | "vertical" | null>(null)

  if (typeof window !== "undefined" && !(window as any).__stepRailPreview) {
    ;(window as any).__stepRailPreview = true
    document.getElementById("demo")?.addEventListener("md-preview", e => {
      const d = (e as CustomEvent<Tuning>).detail ?? {}
      if (typeof d.step === "number") setStep(Math.min(3, Math.max(0, d.step - 1)))
      // Orientation tuning only rotates the rail; the scene and its
      // steps stay put so before/after are directly comparable.
      if (d.orientation === "vertical" || d.orientation === "horizontal") setTuneOrient(d.orientation)
    })
  }

  const theme = (dark ? {
    "--md-step-fg": "#f2ede4", "--md-step-muted": "#a79e8f",
    "--md-step-track": "#3d3830", "--md-step-surface": "#23201c",
    "--md-step-accent": "#e0704f",
  } : {}) as CSSProperties

  const steps = layout === "checkout"
    ? CHECKOUT.map(s => s.id === "address" && addrError ? { ...s, error: true } : s)
    : ONBOARD
  const rail = (
    <StepRail
      steps={steps}
      value={step}
      onChange={i => setStep(i)}
      orientation={tuneOrient ?? (layout === "side" ? "vertical" : "horizontal")}
      label={layout === "checkout" ? "结账进度" : "开通进度"}
      style={theme}
    />
  )
  const nextLabel = layout === "checkout"
    ? (step === 2 ? "确认支付" : "下一步")
    : (step === 2 ? "导入并继续" : "下一步")
  const controls = (
    <div style={{ display: "flex", gap: 8, marginTop: 18, flexWrap: "wrap", alignItems: "center" }}>
      <button type="button" className="step-demo-btn" disabled={step === 0} onClick={() => setStep(s => Math.max(0, s - 1))}>上一步</button>
      <button type="button" className="step-demo-btn step-demo-primary" disabled={step === 3} onClick={() => setStep(s => Math.min(3, s + 1))}>{nextLabel}</button>
      <span aria-live="polite" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>
        {`第 ${step + 1} 步：${steps[step].label}`}
      </span>
    </div>
  )

  return (
    <div className={dark ? "step-demo-dark" : undefined} style={{
      fontFamily: "inherit", maxWidth: 600, margin: "0 auto", padding: "16px 16px 14px", borderRadius: 18,
      background: dark ? "#23201c" : "#fffdf8", color: dark ? "#f2ede4" : "#2b2620",
    }}>
      <style>{DEMO_CSS}</style>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        <button type="button" className="step-demo-btn" aria-pressed={layout === "checkout"} onClick={() => { setLayout("checkout"); setTuneOrient(null); setStep(1) }}>结账页</button>
        <button type="button" className="step-demo-btn" aria-pressed={layout === "side"} onClick={() => { setLayout("side"); setTuneOrient(null); setStep(1) }}>开通向导</button>
        <button type="button" className="step-demo-btn" aria-pressed={dark} onClick={() => setDark(d => !d)}>{dark ? "浅色" : "深色换肤"}</button>
        {layout === "checkout" && (
          <button type="button" className="step-demo-btn" aria-pressed={addrError} onClick={() => setAddrError(v => !v)}>
            {addrError ? "地址已修正" : "模拟地址出错"}
          </button>
        )}
      </div>
      {(tuneOrient ?? (layout === "side" ? "vertical" : "horizontal")) === "horizontal" ? (
        <div>
          {rail}
          <p style={{ margin: "22px 2px 0", fontSize: 15, lineHeight: 1.7 }}>
            {addrError && step === 1 ? "收货地址不完整，请直接补全后再继续。" : addrError && step > 1 ? "收货地址不完整，请点「收货地址」节点返回补全。" : CONTENT[step]}
          </p>
          {controls}
        </div>
      ) : (
        <div style={{ display: "flex", gap: 28, alignItems: "flex-start", flexWrap: "wrap" }}>
          <div style={{ flex: "0 1 210px", minWidth: 168 }}>{rail}</div>
          <div style={{ flex: "1 1 220px", minWidth: 186 }}>
            <strong style={{ fontSize: 17 }}>{steps[step].label}</strong>
            <p style={{ margin: "8px 0 0", fontSize: 15, lineHeight: 1.7 }}>{layout === "side" ? SIDE_CONTENT[step] : CONTENT[step]}</p>
            {controls}
          </div>
        </div>
      )}
    </div>
  )
}

createRoot(document.getElementById("demo")!).render(<Demo />)
