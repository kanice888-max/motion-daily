import { createRoot } from "react-dom/client"
import { useEffect, useRef, useState, type CSSProperties } from "react"
import { SavePulse, type SaveStatus } from "./SavePulse"

interface Tuning { latency?: number; outcome?: "ok" | "fail"; tone?: "paper" | "ink" }

function Demo({ tuning }: { tuning: Tuning }) {
  const [scene, setScene] = useState<"note" | "form">("note")
  const [note, setNote] = useState("周六去雾屿湖边扎营，记得带手冲壶和厚外套。")
  const [shopName, setShopName] = useState("雾屿茶铺")
  const tuningRef = useRef<Tuning>({})
  tuningRef.current = tuning

  const fakeSave = () => new Promise<void>((resolve, reject) => {
    const t = tuningRef.current
    setTimeout(() => (t.outcome === "fail" ? reject(new Error("模拟失败")) : resolve()), t.latency ?? 900)
  })

  const revision = useRef(0)
  const [sample, setSample] = useState("")
  useEffect(() => {
    if (revision.current++ && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setSample(String(revision.current))
    }
  }, [tuning.latency, tuning.outcome])
  const ink = tuning.tone === "ink"
  const panel = { background: ink ? "#211d18" : "#f6f1e8", color: ink ? "#f2ede4" : "#2b2620", borderRadius: 20, padding: 22 }
  const chip = (active: boolean): CSSProperties => ({
    border: `1px solid ${active ? "#c8502e" : "rgba(128,120,108,.55)"}`,
    background: active ? "#c8502e" : "#f6f1e8", color: active ? "#fff" : "#2b2620",
    borderRadius: 999, padding: "7px 14px", cursor: "pointer", font: "500 13px inherit",
  })

  return (
    <div style={{ fontFamily: "inherit", padding: 16 }}>
      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <button type="button" style={chip(scene === "note")} onClick={() => setScene("note")}>笔记编辑器</button>
        <button type="button" style={chip(scene === "form")} onClick={() => setScene("form")}>店铺设置</button>
      </div>
      {scene === "note" ? (
        <div style={panel}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
            <strong style={{ fontSize: 17 }}>湖边露营清单</strong>
            <SavePulse value={note + sample} onSave={fakeSave} tone={tuning.tone} />
          </div>
          <textarea
            value={note}
            onChange={e => setNote(e.target.value)}
            rows={4}
            aria-label="笔记内容"
            style={{ width: "100%", boxSizing: "border-box", border: "1px solid rgba(128,120,108,.4)", borderRadius: 12, padding: 12, font: "inherit", fontSize: 15, lineHeight: 1.6, background: ink ? "#322b23" : "#fffdf8", color: "inherit", resize: "vertical" }}
          />
          <div style={{ fontSize: 13, opacity: .65, marginTop: 10 }}>随便改几个字，看右上角状态走完一圈。</div>
        </div>
      ) : (
        <div style={panel}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
            <strong style={{ fontSize: 17 }}>店铺设置</strong>
            <SavePulse value={shopName + sample} onSave={fakeSave} tone={tuning.tone ?? "ink"} />
          </div>
          <label style={{ display: "block", fontSize: 13, opacity: .75, marginBottom: 6 }}>店铺名称</label>
          <input
            value={shopName}
            onChange={e => setShopName(e.target.value)}
            aria-label="店铺名称"
            style={{ width: "100%", boxSizing: "border-box", border: "1px solid rgba(128,120,108,.6)", borderRadius: 12, padding: "11px 12px", font: "inherit", fontSize: 15, background: ink ? "#322b23" : "#fffdf8", color: "inherit" }}
          />
          <div style={{ fontSize: 13, opacity: .65, marginTop: 10 }}>改店名即自动保存，不用找保存按钮。</div>
        </div>
      )}
    </div>
  )
}

const mount = document.getElementById("demo")!
const root = createRoot(mount)
let edition = 0
const render = (tuning: Tuning) => root.render(<Demo key={edition} tuning={tuning} />)
mount.addEventListener("md-preview", event => {
  const update = event as CustomEvent<Tuning> & { replay?: boolean }
  if (update.replay) edition++
  render(update.detail)
})
render({})
