import { SavePulse } from "./SavePulse"
import { useState } from "react"

const settings = {"latency":900,"outcome":"ok","tone":"paper"} as const

export default function Example() {
  const [text, setText] = useState("雾屿湖边露营，带手冲壶。")
  // Replace this simulated request with your save function.
  const save = () => new Promise<void>((resolve, reject) => {
    setTimeout(() => {
      if (String(settings.outcome) === "fail") reject(new Error("模拟失败"))
      else resolve()
    }, settings.latency)
  })
  return (
    <div style={{ background: String(settings.tone) === "ink" ? "#211d18" : "#f6f1e8", padding: 14 }}>
      <input aria-label="示例文档" value={text} onChange={e => setText(e.target.value)} />
      <SavePulse value={text} tone={settings.tone} onSave={save} />
    </div>
  )
}
