import { createRoot } from "react-dom/client"
import { useEffect, useState, type CSSProperties } from "react"
import { CodeEntry } from "./CodeEntry"

type Tuning = { length?: number; tone?: string; masked?: string }

const BTN = `
.code-demo-btn{font:inherit;font-size:14px;padding:7px 14px;border-radius:999px;border:1px solid #d8d0bf;background:transparent;color:inherit;cursor:pointer}
.code-demo-btn[aria-pressed="true"]{background:#2b2620;color:#f6f1e8;border-color:#2b2620}
.code-demo-dark .code-demo-btn{border-color:#4a443a}
.code-demo-dark .code-demo-btn[aria-pressed="true"]{background:#f2ede4;color:#23201c;border-color:#f2ede4}
.code-demo-submit{font:inherit;font-size:15px;font-weight:650;width:100%;padding:12px;border:0;border-radius:14px;background:#c8502e;color:#fff8f2;cursor:pointer;transition:opacity 160ms ease,transform 120ms ease}
.code-demo-submit:disabled{background:#e3dac6;color:#8a7f68;cursor:default}
.code-demo-dark .code-demo-submit:disabled{background:#3a352c;color:#9a9081}
.code-demo-submit:not(:disabled):active{transform:scale(.985)}
`

function Demo() {
  const [layout, setLayout] = useState<"login" | "pair">("login")
  const [dark, setDark] = useState(false)
  const [tuning, setTuning] = useState<Tuning>({})
  const [code, setCode] = useState("248")
  const [pairCode, setPairCode] = useState("")
  const [error, setError] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    const el = document.getElementById("demo")
    const fn = (e: Event) => {
      const next = (e as CustomEvent<Tuning>).detail ?? {}
      setTuning(next)
      if (typeof next.length === "number") {
        setCode(c => c.slice(0, next.length))
        setError(false); setDone(false)
      }
    }
    el?.addEventListener("md-preview", fn)
    return () => el?.removeEventListener("md-preview", fn)
  }, [])

  const tone = (tuning.tone as "clay" | "pine" | "ink") ?? "clay"
  const length = layout === "login" ? (tuning.length ?? 6) : 4
  const masked = tuning.masked === "masked"
  const current = layout === "login" ? code : pairCode
  const setCurrent = layout === "login" ? setCode : setPairCode
  const theme = dark
    ? ({
        "--md-code-surface": "#2c2822",
        "--md-code-fg": "#f2ede4",
        "--md-code-border": "#554d40",
        "--md-code-soft": tone === "pine" ? "rgba(63,163,134,.24)" : "rgba(224,122,84,.24)",
        ...(tone === "ink" ? { "--md-code-accent": "#e8e2d4" } : {}),
      } as CSSProperties)
    : undefined

  const submit = () => {
    if (layout === "login" && current !== "248913".slice(0, length)) {
      setError(true)
      return
    }
    setError(false)
    setDone(true)
  }

  return (
    <div className={dark ? "code-demo-dark" : undefined} style={{
      fontFamily: "inherit", width: "100%", boxSizing: "border-box", minWidth: 0,
      maxWidth: layout === "login" ? 420 : 340, margin: "0 auto",
      padding: "16px 18px 18px", borderRadius: 18,
      background: dark ? "#23201c" : "#fffdf8", color: dark ? "#f2ede4" : "#2b2620",
      transition: "max-width 260ms ease",
    }}>
      <style>{BTN}</style>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
        <button type="button" className="code-demo-btn" aria-pressed={layout === "login"}
          onClick={() => { setLayout("login"); setError(false); setDone(false) }}>短信登录</button>
        <button type="button" className="code-demo-btn" aria-pressed={layout === "pair"}
          onClick={() => { setLayout("pair"); setError(false); setDone(false) }}>设备配对</button>
        <button type="button" className="code-demo-btn" aria-pressed={dark}
          onClick={() => setDark(d => !d)}>{dark ? "浅色" : "深色"}</button>
      </div>
      <p style={{ margin: "0 2px 6px", fontSize: 19, fontWeight: 700 }}>
        {layout === "login" ? "输入短信验证码" : "输入配对码"}
      </p>
      <p style={{ margin: "0 2px 18px", fontSize: 14, opacity: .68 }}>
        {layout === "login" ? "已发送至 138 •••• 2048" : "在电视屏幕上查看四位配对码"}
      </p>
      <CodeEntry
        length={length}
        value={current}
        onChange={v => { setCurrent(v); setError(false); setDone(false) }}
        charset={layout === "login" ? "numeric" : "alphanumeric"}
        masked={masked}
        error={error}
        tone={tone}
        style={theme}
        label={layout === "login" ? "短信验证码" : "配对码"}
      />
      {error && (
        <p role="alert" style={{ margin: "10px 2px 0", fontSize: 14, color: "#b3261e" }}>
          验证码不正确，请重新输入
        </p>
      )}
      <div style={{ marginTop: 18 }}>
        <button type="button" className="code-demo-submit"
          disabled={current.length !== length} onClick={submit}>
          {done ? "验证通过 ✓" : layout === "login" ? "登录" : "配对"}
        </button>
      </div>
      {layout === "login" && (
        <p style={{ margin: "12px 2px 0", fontSize: 13, opacity: .55 }}>
          演示验证码 {"248913".slice(0, length)}，可整段粘贴
        </p>
      )}
    </div>
  )
}

createRoot(document.getElementById("demo")!).render(<Demo />)
