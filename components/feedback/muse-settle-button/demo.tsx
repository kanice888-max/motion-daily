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
    hint: string
    working: string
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
    hint: "发布后旧版本保留 7 天，可随时回滚。",
    working: "正在发布到生产环境…",
    done: "v2.4.1 已上线，旧版本保留 7 天可回滚。",
    failed: "部署节点无响应，线上仍是 v2.4.0，可直接重试。",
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
    hint: "支付前不会扣款，失败可安全重试。",
    working: "正在向银行确认支付…",
    done: "订单已创建，预计明天送达。",
    failed: "银行未返回结果，未重复扣款，可安全重试。",
  },
}

/* Brand skin: solid brand colour + white text keeps the primary-CTA
   hierarchy; only hue and radius change, size and layout stay put. */
const BRAND = {
  "--md-sb-surface": "#6d4bd8",
  "--md-sb-fg": "#ffffff",
  "--md-sb-border": "transparent",
  "--md-sb-accent": "#d9ccff",
  "--md-sb-radius": "999px",
} as CSSProperties

const reducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches

function Switch({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (next: boolean) => void
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      style={{
        appearance: "none",
        border: 0,
        background: "none",
        padding: "4px 2px",
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        fontSize: 13,
        fontFamily: "inherit",
        color: "inherit",
        cursor: "pointer",
      }}
    >
      <span
        aria-hidden="true"
        style={{
          position: "relative",
          flex: "none",
          width: 38,
          height: 22,
          borderRadius: 999,
          background: checked ? "#177a4c" : "rgba(127,127,127,0.38)",
          transition: "background 180ms ease",
        }}
      >
        <span
          style={{
            position: "absolute",
            top: 3,
            left: 3,
            width: 16,
            height: 16,
            borderRadius: "50%",
            background: "#fff",
            boxShadow: "0 1px 3px rgba(0,0,0,0.28)",
            transform: checked ? "translateX(16px)" : "translateX(0)",
            transition: "transform 180ms cubic-bezier(0.22,1,0.36,1)",
          }}
        />
      </span>
      {label}
    </button>
  )
}

function Demo() {
  const [scenario, setScenario] = useState<Scenario>("publish")
  const [status, setStatus] = useState<SettleStatus>("idle")
  const [progress, setProgress] = useState<number | null>(null)
  const [willFail, setWillFail] = useState(false)
  const [brand, setBrand] = useState(false)
  const [disabled, setDisabled] = useState(false)
  const [note, setNote] = useState(SCENARIOS.publish.hint)
  const timers = useRef<number[]>([])
  const stateRef = useRef({ scenario, willFail, disabled })
  stateRef.current = { scenario, willFail, disabled }

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearInterval(t))
    timers.current = []
  }
  useEffect(() => clearTimers, [])

  const reset = (next?: Scenario) => {
    clearTimers()
    const target = next ?? stateRef.current.scenario
    if (next) setScenario(next)
    setStatus("idle")
    setProgress(null)
    setNote(SCENARIOS[target].hint)
  }

  const run = (failOverride?: boolean) => {
    const fail = failOverride ?? stateRef.current.willFail
    const data = SCENARIOS[stateRef.current.scenario]
    clearTimers()
    setStatus("loading")
    setProgress(0)
    setNote(data.working)
    let value = 0
    const timer = window.setInterval(() => {
      value += 0.07 + Math.random() * 0.09
      if (fail && value >= 0.62) {
        window.clearInterval(timer)
        setProgress(0.62)
        setStatus("error")
        setNote(data.failed)
        return
      }
      if (value >= 1) {
        window.clearInterval(timer)
        setProgress(1)
        setStatus("success")
        setNote(data.done)
        return
      }
      setProgress(value)
    }, 130)
    timers.current.push(timer)
  }

  const toggleFail = (next: boolean) => {
    setWillFail(next)
    if (!next) {
      setNote(SCENARIOS[stateRef.current.scenario].hint)
      return
    }
    // Tuning must be visible at once: turning the switch on runs one
    // failing attempt immediately (unless reduced motion / disabled).
    if (stateRef.current.disabled) {
      setNote("已开启模拟失败，解除禁用后点击主按钮即可看到失败与重试。")
    } else if (reducedMotion()) {
      setNote("已开启模拟失败，点击主按钮即可看到失败与重试。")
    } else {
      run(true)
    }
  }

  const toggleDisabled = (next: boolean) => {
    setDisabled(next)
    if (next) {
      clearTimers()
      setStatus("idle")
      setProgress(null)
      setNote("当前不可操作，解除禁用后可继续。")
    } else {
      setNote(SCENARIOS[stateRef.current.scenario].hint)
    }
  }

  const data = SCENARIOS[scenario]

  return (
    <div
      style={{
        width: "100%",
        maxWidth: 440,
        display: "grid",
        gap: 12,
        justifyItems: "center",
        color: "var(--site-ink, #1c1e24)",
      }}
    >
      {/* Real context first: the publish card is visible by default;
          scenario switching and test switches are secondary entries. */}
      <section
        aria-label={data.title}
        style={{
          width: "100%",
          boxSizing: "border-box",
          border: "1px solid var(--site-line, rgba(127,127,127,0.28))",
          background: "var(--site-soft, #f4f4ef)",
          borderRadius: 16,
          padding: "18px 18px 14px",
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
          <button
            type="button"
            onClick={() => reset()}
            style={{
              appearance: "none",
              border: 0,
              background: "none",
              padding: "6px 4px",
              fontSize: 13,
              fontFamily: "inherit",
              color: "inherit",
              opacity: 0.66,
              cursor: "pointer",
            }}
          >
            重置
          </button>
          <SettleButton
            size="md"
            labels={data.labels}
            status={status}
            progress={progress}
            disabled={disabled}
            style={brand ? BRAND : undefined}
            onAction={() => run()}
          />
        </div>
        <p
          style={{ margin: 0, fontSize: 13, lineHeight: 1.5, color: "var(--site-muted, inherit)" }}
          aria-live="polite"
        >
          {note}
        </p>
      </section>

      <div
        style={{
          display: "flex",
          gap: "6px 12px",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          role="group"
          aria-label="演示场景"
          style={{
            display: "inline-flex",
            padding: 3,
            borderRadius: 999,
            background: "rgba(127,127,127,0.16)",
          }}
        >
          {(Object.keys(SCENARIOS) as Scenario[]).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={scenario === key}
              onClick={() => reset(key)}
              style={{
                appearance: "none",
                border: 0,
                borderRadius: 999,
                padding: "5px 13px",
                fontSize: 13,
                fontFamily: "inherit",
                cursor: "pointer",
                background: scenario === key ? "var(--site-soft, #ffffff)" : "transparent",
                color: "inherit",
                fontWeight: scenario === key ? 650 : 400,
                boxShadow: scenario === key ? "0 1px 4px rgba(0,0,0,0.16)" : "none",
              }}
            >
              {SCENARIOS[key].tab}
            </button>
          ))}
        </div>
        <Switch label="模拟失败" checked={willFail} onChange={toggleFail} />
        <Switch label="品牌换肤" checked={brand} onChange={setBrand} />
        <Switch label="禁用" checked={disabled} onChange={toggleDisabled} />
      </div>
    </div>
  )
}

createRoot(document.getElementById("demo")!).render(<Demo />)
