import { createRoot } from "react-dom/client"
import { useState, type CSSProperties } from "react"
import { AvatarStack, type AvatarPerson, type AvatarStackProps } from "./AvatarStack"

const TEAM: AvatarPerson[] = [
  { id: "lin", name: "林小满", presence: "online" },
  { id: "zhou", name: "周亦舟", presence: "online" },
  { id: "shen", name: "沈亦安", presence: "busy" },
  { id: "wu", name: "吴桐", presence: "away" },
  { id: "he", name: "何青禾", presence: "online" },
  { id: "su", name: "苏蔓" },
  { id: "tang", name: "唐梨" },
  { id: "gu", name: "顾遥" },
]
const GUESTS: AvatarPerson[] = [
  { id: "a", name: "Ada Lovelace", presence: "online" },
  { id: "b", name: "Ben Carter" },
  { id: "c", name: "Cleo Diaz", presence: "away" },
  { id: "d", name: "Dan Ellis" },
  { id: "e", name: "Eve Ford", presence: "online" },
  { id: "f", name: "Finn Gray" },
]

type Tuning = Partial<AvatarStackProps>

function Demo({ tuning }: { tuning: Tuning }) {
  const [layout, setLayout] = useState<"toolbar" | "card">("toolbar")
  const [dark, setDark] = useState(false)

  const ring = dark ? { "--md-stack-ring": "#23201c", "--md-stack-more-bg": "#38332c", "--md-stack-more-fg": "#f2ede4" } as CSSProperties : undefined
  const stack = (items: AvatarPerson[], label: string) => (
    <AvatarStack items={items} label={label} style={ring} {...tuning} />
  )

  return (
    <div style={{
      fontFamily: "inherit", color: dark ? "#f2ede4" : "#2b2620",
      background: dark ? "#23201c" : "#f6f1e8", borderRadius: 16, padding: 16,
      transition: "background .3s ease, color .3s ease",
    }}>
      {layout === "toolbar" ? (
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <strong style={{ fontSize: 15, minWidth: 64, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>产品评审 · Q3 路线图</strong>
          <span style={{ flex: 1, minWidth: 0 }} />
          {stack(TEAM, "协作者")}
          <button type="button" style={{
            border: 0, borderRadius: 999, padding: "8px 16px", cursor: "pointer", flex: "none", whiteSpace: "nowrap",
            background: "#c8502e", color: "#fff", font: "600 14px inherit",
          }}>分享</button>
        </div>
      ) : (
        <div style={{ maxWidth: 340 }}>
          <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 2 }}>周六城市骑行 · 滨江线</div>
          <div style={{ fontSize: 13, opacity: 0.65, marginBottom: 6 }}>周六 08:30 · 江边驿站集合</div>
          {stack(GUESTS, "已报名")}
        </div>
      )}
      <div style={{ display: "flex", gap: 8, marginTop: 18 }}>
        {([["toolbar", "工具栏"], ["card", "活动卡片"]] as const).map(([key, text]) => (
          <button key={key} type="button" onClick={() => setLayout(key)} style={{
            border: "1px solid currentColor", borderRadius: 999, padding: "5px 14px", cursor: "pointer",
            background: layout === key ? (dark ? "#f2ede4" : "#2b2620") : "transparent",
            color: layout === key ? (dark ? "#23201c" : "#f6f1e8") : "inherit", font: "500 13px inherit",
          }}>{text}</button>
        ))}
        <button type="button" onClick={() => setDark(d => !d)} style={{
          border: "1px solid currentColor", borderRadius: 999, padding: "5px 14px", cursor: "pointer",
          background: "transparent", color: "inherit", font: "500 13px inherit",
        }}>{dark ? "浅色" : "深色"}</button>
      </div>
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
