import { createRoot } from "react-dom/client"
import { useState, type CSSProperties } from "react"
import { MagnetButton, type MagnetButtonProps } from "./MagnetButton"

type Tuning = Partial<MagnetButtonProps>

function Demo({ tuning }: { tuning: Tuning }) {
  const [scene, setScene] = useState<"hero" | "empty">("hero")
  const [clicked, setClicked] = useState(0)
  const chip = (active: boolean): CSSProperties => ({
    border: `1px solid ${active ? "#c8502e" : "rgba(128,120,108,.55)"}`,
    background: active ? "#c8502e" : "#f6f1e8", color: active ? "#fff" : "#2b2620",
    borderRadius: 999, padding: "7px 14px", cursor: "pointer", font: "500 13px inherit",
  })
  return (
    <div style={{ fontFamily: "inherit", padding: 16 }}>
      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <button type="button" style={chip(scene === "hero")} onClick={() => setScene("hero")}>落地页主行动</button>
        <button type="button" style={chip(scene === "empty")} onClick={() => setScene("empty")}>空状态</button>
      </div>
      {scene === "hero" ? (
        <div style={{ background: "#f6f1e8", borderRadius: 20, padding: "44px 28px", textAlign: "center", color: "#2b2620" }}>
          <div style={{ fontSize: 13, letterSpacing: ".18em", opacity: .6, marginBottom: 10 }}>雾屿茶 · 虚构品牌</div>
          <div style={{ fontSize: 30, fontWeight: 750, lineHeight: 1.25, marginBottom: 10 }}>把山里的雾，<br />泡进杯子里</div>
          <p style={{ opacity: .7, margin: "0 0 26px", fontSize: 14 }}>高山乌龙，春季首采，限量三百罐。</p>
          <MagnetButton strength={tuning.strength} tone={tuning.tone} onClick={() => setClicked(c => c + 1)}>
            预订首采茶
          </MagnetButton>
          <div aria-live="polite" style={{ marginTop: 18, fontSize: 13, opacity: .65, minHeight: 18 }}>
            {clicked ? `已点击 ${clicked} 次` : "把指针慢慢靠近按钮"}
          </div>
        </div>
      ) : (
        <div style={{ background: "#211d18", borderRadius: 20, padding: "44px 28px", textAlign: "center", color: "#f2ede4" }}>
          <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>收藏夹还是空的</div>
          <p style={{ opacity: .7, margin: "0 0 26px", fontSize: 14 }}>逛逛本周新到的虚构好物，喜欢的先收进来。</p>
          <MagnetButton strength={tuning.strength} tone={tuning.tone ?? "ink"} onClick={() => setClicked(c => c + 1)}>
            去逛逛
          </MagnetButton>
          <div aria-live="polite" style={{ marginTop: 18, fontSize: 13, opacity: .65, minHeight: 18 }}>
            {clicked ? `已点击 ${clicked} 次` : "把指针慢慢靠近按钮"}
          </div>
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
