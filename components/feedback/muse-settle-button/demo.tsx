import { useEffect, useRef, useState, type CSSProperties } from "react"
import { createRoot } from "react-dom/client"
import { SettleButton, type SettleStatus } from "./SettleButton"

type Scenario = "publish" | "checkout"

const SCENARIOS: Record<
  Scenario,
  {
    tab: string
    title: string
    meta: string
    rows: [string, string][]
    labels: { idle: string; loading: string; success: string; error: string }
    done: string
    failed: string
  }
> = {
  publish: {
    tab: "发布",
    title: "发布 v2.4.1 到生产环境",
    meta: "main · 3 个提交 · 构建已通过",
    rows: [
      ["变更", "结算页改版、修复优惠券叠加"],
      ["影响", "全部用户 · 可一键回滚"],
    ],
    labels: {
      idle: "发布更新",
      loading: "发布中…",
      success: "已发布",
      error: "发布失败，点击重试",
    },
    done: "v2.4.1 已上线，旧版本保留 7 天可回滚。",
    failed: "部署节点无响应，线上仍是 v2.4.0。",
  },
  checkout: {
    tab: "结算",
    title: "确认订单 · 共 3 件商品",
    meta: "收货地址：深圳市南山区科技园",
    rows: [
      ["商品金额", "¥146.00"],
      ["优惠与运费", "−¥18.00 · 包邮"],
    ],
    labels: {
      idle: "确认支付 ¥128.00",
      loading: "支付中…",
      success: "支付成功",
      error: "支付失败，点击重试",
    },
    done: "订单已创建，预计明天送达。",
    failed: "银行未返回结果，未重复扣款，可安全重试。",
  },
}

const BRAND = {
  "--md-sb-surface": "#ffffff",
  "--md-sb-fg": "#2a1a5e",
  "--md-sb-border": "rgba(90, 60, 200, 0.35)",
  "--md-sb-accent": "#6d4bd8",
  "--md-sb-radius": "999px",
} as CSSProperties

const chip = (active = false): CSSProperties => ({
  appearance: "none",
  border: "1px solid var(--site-line, rgba(127,127,127,0.4))",
  background: active ? "var(--site-button, #1c1e24)" : "transparent",
  color: active ? "var(--site-button-ink, #fff)" : "inherit",
  borderRadius: 999,
  padding: "6px 13px",
  fontSize: 13,
  cursor: "pointer",
  fontFamily: "inherit",
})

function Scenarios() {
  const [scenario, setScenario] = useState<Scenario>("publish")
  const [status, setStatus] = useState<SettleStatus>("idle")
  const [progress, setProgress] = useState<number | null>(null)
  const [willFail, setWillFail] = useState(false)
  const [brand, setBrand] = useState(false)
  const [log, setLog] = useState("点击主按钮：进度、结果与重试都在原地完成。")
  const timers = useRef<number[]>([])

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearInterval(t))
    timers.current = []
  }
  useEffect(() => clearTimers, [])

  const reset = (next?: Scenario) => {
    clearTimers()
    if (next) setScenario(next)
    setStatus("idle")
    setProgress(null)
    setLog("已重置，等待操作。")
  }

  const run = () => {
    clearTimers()
    setStatus("loading")
    setProgress(0)
    setLog("onAction() → 宿主请求进行中，重复点击已被拦截。")
    let value = 0
    const timer = window.setInterval(() => {
      value += 0.07 + Math.random() * 0.09
      if (willFail && value >= 0.62) {
        window.clearInterval(timer)
        setProgress(0.62)
        setStatus("error")
        setLog(SCENARIOS[scenario].failed)
        return
      }
      if (value >= 1) {
        window.clearInterval(timer)
        setProgress(1)
        setStatus("success")
        setLog(SCENARIOS[scenario].done)
        return
      }
      setProgress(value)
    }, 130)
    timers.current.push(timer)
  }

  const data = SCENARIOS[scenario]

  return (
    <div style={{ width: "100%", maxWidth: 440, display: "grid", gap: 14, justifyItems: "center", color: "var(--site-ink, #1c1e24)" }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
        {(Object.keys(SCENARIOS) as Scenario[]).map((key) => (
          <button key={key} type="button" style={chip(scenario === key)} onClick={() => reset(key)}>
            {SCENARIOS[key].tab}场景
          </button>
        ))}
        <button
          type="button"
          style={chip(willFail)}
          aria-pressed={willFail}
          onClick={() => setWillFail((v) => !v)}
        >
          模拟失败
        </button>
        <button type="button" style={chip(brand)} aria-pressed={brand} onClick={() => setBrand((v) => !v)}>
          品牌换肤
        </button>
      </div>

      <section
        aria-label={data.title}
        style={{
          width: "100%",
          boxSizing: "border-box",
          border: "1px solid var(--site-line, rgba(127,127,127,0.28))",
          background: "var(--site-soft, #f4f4ef)",
          borderRadius: 16,
          padding: "18px 18px 16px",
          display: "grid",
          gap: 12,
          textAlign: "left",
        }}
      >
        <div>
          <strong style={{ fontSize: 16, lineHeight: 1.4 }}>{data.title}</strong>
          <div style={{ fontSize: 13, opacity: 0.62, marginTop: 2 }}>{data.meta}</div>
        </div>
        <dl style={{ margin: 0, display: "grid", gap: 6, fontSize: 13.5 }}>
          {data.rows.map(([term, value]) => (
            <div key={term} style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
              <dt style={{ opacity: 0.62 }}>{term}</dt>
              <dd style={{ margin: 0, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{value}</dd>
            </div>
          ))}
        </dl>
        <div style={{ display: "flex", gap: 10, alignItems: "center", justifyContent: "flex-end", flexWrap: "wrap" }}>
          <button type="button" style={chip()} onClick={() => reset()}>
            重置
          </button>
          <SettleButton
            labels={data.labels}
            status={status}
            progress={progress}
            style={brand ? BRAND : undefined}
            onAction={run}
          />
        </div>
      </section>

      <p style={{ margin: 0, fontSize: 13, color: "var(--site-muted, inherit)", textAlign: "center" }} aria-live="polite">
        {log}
      </p>
    </div>
  )
}

function Demo(){
  const [expanded,setExpanded]=useState(false)
  const timer=useRef<number | undefined>(undefined)
  useEffect(()=>()=>window.clearTimeout(timer.current),[])
  return <div style={{display:"grid",gap:18,justifyItems:"center",color:"var(--site-ink)"}}>
    {!expanded && <SettleButton size="lg"
      labels={{idle:"发布更新",loading:"发布中…",success:"已发布",error:"重试"}}
      onAction={()=>new Promise<void>(resolve=>{timer.current=window.setTimeout(resolve,1400)})}/>}
    <button type="button" style={chip(expanded)} aria-expanded={expanded}
      onClick={()=>{window.clearTimeout(timer.current);setExpanded(!expanded)}}>{expanded?"返回按钮":"场景与测试"}</button>
    {expanded && <Scenarios/>}
  </div>
}

createRoot(document.getElementById("demo")!).render(<Demo />)
