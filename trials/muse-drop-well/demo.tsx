import { createRoot } from "react-dom/client"
import { useEffect, useRef, useState, type CSSProperties } from "react"
import { DropWell, type DropWellFile, type DropWellProps } from "./DropWell"

type Tuning = Partial<DropWellProps>

const ASSETS: DropWellFile[] = [
  { name: "春季海报-终版.png", size: 4.2 * 1024 * 1024 },
  { name: "品牌手册.pdf", size: 8.6 * 1024 * 1024 },
  { name: "未压缩原图.tiff", size: 22 * 1024 * 1024 },
]
const INVOICES: DropWellFile[] = [
  { name: "发票-住宿.pdf", size: 0.4 * 1024 * 1024 },
  { name: "发票-打车.pdf", size: 0.3 * 1024 * 1024 },
  { name: "行程单截图.jpg", size: 1.1 * 1024 * 1024 },
]

function Demo() {
  const [scene, setScene] = useState<"assets" | "invoice">("assets")
  const [tuning, setTuning] = useState<Tuning>({})
  const tuningRef = useRef<Tuning>({})

  useEffect(() => {
    const el = document.getElementById("demo")
    if (!el) return
    const handler = (e: Event) => {
      const detail = ((e as CustomEvent<Tuning>).detail ?? {}) as Tuning
      tuningRef.current = detail
      setTuning(detail)
    }
    el.addEventListener("md-preview", handler)
    return () => el.removeEventListener("md-preview", handler)
  }, [])

  const maxSizeMB = tuning.maxSizeMB ?? (scene === "assets" ? 10 : 2)
  const chip = (active: boolean): CSSProperties => ({
    border: `1px solid ${active ? "#2a2140" : "rgba(42,33,64,.3)"}`,
    background: active ? "#2a2140" : "#f4f1fb",
    color: active ? "#fff" : "#2a2140",
    borderRadius: 999, padding: "7px 14px", cursor: "pointer", font: "500 13px inherit",
  })

  return (
    <div style={{ fontFamily: "inherit", padding: 16, maxWidth: scene === "assets" ? "min(560px,100%)" : "min(420px,100%)", boxSizing: "border-box", margin: "0 auto" }}>
      <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
        <button type="button" style={chip(scene === "assets")} onClick={() => setScene("assets")}>设计素材库</button>
        <button type="button" style={chip(scene === "invoice")} onClick={() => setScene("invoice")}>报销附件</button>
      </div>
      <DropWell
        key={`${scene}-${maxSizeMB}-${tuning.tone ?? ""}`}
        accept={scene === "assets" ? ".png,.jpg,.pdf" : ".pdf"}
        maxSizeMB={maxSizeMB}
        maxFiles={scene === "assets" ? 6 : 4}
        tone={tuning.tone ?? (scene === "invoice" ? "ocean" : "violet")}
        label={scene === "assets" ? "把素材拖进来" : "上传发票"}
        initialFiles={scene === "assets" ? ASSETS : INVOICES}
      />
    </div>
  )
}

createRoot(document.getElementById("demo")!).render(<Demo />)
