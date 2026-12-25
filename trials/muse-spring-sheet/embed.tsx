import { createRoot, type Root } from "react-dom/client"
import { useState } from "react"
import { SpringSheet, type SpringSheetProps } from "./SpringSheet"

const FILTERS = ["全部", "设计", "开发", "产品", "运营"]

function EmbedSheet({ props, emit }: { props: Partial<SpringSheetProps>; emit: (open: boolean) => void }) {
  const [open, setOpen] = useState(true)
  const [picked, setPicked] = useState("设计")
  const change = (next: boolean) => { setOpen(next); emit(next) }
  return (
    <div style={{ position: "relative", height: 320, borderRadius: 20, overflow: "hidden", background: "#f6f1e8", fontFamily: "inherit" }}>
      <div style={{ padding: 18, display: "flex", alignItems: "center" }}>
        <strong style={{ fontSize: 17 }}>职位</strong><span style={{ flex: 1 }} />
        <button type="button" onClick={() => change(true)} style={{
          border: 0, borderRadius: 999, padding: "8px 16px", cursor: "pointer",
          background: "#c8502e", color: "#fff", font: "600 14px inherit",
        }}>筛选</button>
      </div>
      <SpringSheet open={open} onOpenChange={change} label="筛选"
        overshoot={props.overshoot} tone={props.tone}>
        <strong style={{ fontSize: 16 }}>筛选</strong>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "14px 0 18px" }}>
          {FILTERS.map(f => (
            <button key={f} type="button" onClick={() => setPicked(f)} style={{
              border: `1px solid ${picked === f ? "#c8502e" : "rgba(128,120,108,.4)"}`,
              background: picked === f ? "#c8502e" : "transparent", color: picked === f ? "#fff" : "inherit",
              borderRadius: 999, padding: "7px 14px", cursor: "pointer", font: "500 13px inherit",
            }}>{f}</button>
          ))}
        </div>
        <button type="button" onClick={() => change(false)} style={{
          border: 0, borderRadius: 999, width: "100%", padding: "12px 0", cursor: "pointer",
          background: "#c8502e", color: "#fff", font: "600 14px inherit",
        }}>查看设计职位</button>
      </SpringSheet>
    </div>
  )
}

class SpringSheetElement extends HTMLElement {
  static observedAttributes = ["data-props", "overshoot", "tone", "label"]
  private root?: Root
  private props(): Partial<SpringSheetProps> {
    try { return JSON.parse(this.getAttribute("data-props") || "{}") } catch { return {} }
  }
  connectedCallback() { this.root ??= createRoot(this); this.renderSheet() }
  attributeChangedCallback() { this.renderSheet() }
  disconnectedCallback() { this.root?.unmount(); this.root = undefined }
  replay() { this.renderSheet(true) }
  private renderSheet(remount = false) {
    if (!this.root) return
    const p = this.props()
    const over = typeof p.overshoot === "number" ? p.overshoot : Number(this.getAttribute("overshoot")) || undefined
    this.root.render(
      <EmbedSheet key={remount ? Date.now() : "sheet"}
        props={{ overshoot: over, tone: p.tone ?? (this.getAttribute("tone") as SpringSheetProps["tone"]) ?? undefined }}
        emit={open => this.dispatchEvent(new CustomEvent("spring-sheet-change", { bubbles: true, detail: { open } }))} />,
    )
  }
}
if (!customElements.get("md-muse-spring-sheet")) customElements.define("md-muse-spring-sheet", SpringSheetElement)
