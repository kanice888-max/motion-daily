import { useState, type CSSProperties } from "react"
import { createRoot } from "react-dom/client"
import { BeadCount, type BeadCountRow } from "./BeadCount"

// Demo data set 1: warehouse stocktake — each row is a shelf zone of 10 slots,
// a bead dialled left means that slot has been checked. (README uses a
// different data set: classroom group scoring.)
const ROWS: BeadCountRow[] = [
  { id: "zone-a", label: "A 区货架" },
  { id: "zone-b", label: "B 区货架" },
  { id: "zone-c", label: "C 区货架" },
  { id: "review", label: "待复核" },
]

function Demo() {
  const [log, setLog] = useState("拨动珠子、点按，或用每排右侧的 − / + 计数。")
  return (
    <div style={{ width: "100%", display: "grid", gap: 12, justifyItems: "center" }}>
      <BeadCount
        title="仓库盘点 · 本批货位"
        rows={ROWS}
        beadsPerRow={10}
        defaultValue={[3, 5, 2, 6]}
        style={{ "--bc-accent": "#0f766e", "--bc-radius": "14px" } as CSSProperties}
        onChange={change =>
          setLog(`onChange 总计 ${change.value} · 各排 ${change.rows.join(" / ")}`)
        }
      />
      <p style={{ margin: 0, fontSize: 13, opacity: 0.65 }} aria-live="polite">{log}</p>
    </div>
  )
}

const element = document.getElementById("demo")
if (element) createRoot(element).render(<Demo />)
