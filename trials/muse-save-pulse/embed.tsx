import { createRoot, type Root } from "react-dom/client"
import { useRef, useState } from "react"
import { SavePulse, type SaveStatus } from "./SavePulse"

interface EmbedProps { latency?: number; outcome?: "ok" | "fail"; tone?: "paper" | "ink"; debounce?: number }

/** Host shell for the plain-HTML element: an editable line plus the indicator. */
function EmbedHost({ latency = 900, outcome = "ok", tone, debounce, onStatus }: EmbedProps & { onStatus: (s: SaveStatus) => void }) {
  const [value, setValue] = useState("雾屿湖边露营，带手冲壶。")
  const ref = useRef({ latency, outcome })
  ref.current = { latency, outcome }
  const fakeSave = () => new Promise<void>((resolve, reject) => {
    setTimeout(() => (ref.current.outcome === "fail" ? reject(new Error("模拟失败")) : resolve()), ref.current.latency)
  })
  return (
    <span style={{ display: "inline-flex", background: tone === "ink" ? "#211d18" : "#f6f1e8", color: tone === "ink" ? "#f2ede4" : "#2b2620", borderRadius: 14, padding: 14, boxSizing: "border-box", maxWidth: "100%", alignItems: "center", gap: 14, flexWrap: "wrap", font: "inherit" }}>
      <input
        value={value}
        onChange={e => setValue(e.target.value)}
        aria-label="示例文档"
        style={{ border: "1px solid rgba(128,120,108,.5)", borderRadius: 10, padding: "9px 12px", font: "inherit", fontSize: 14, minWidth: 0, maxWidth: "100%", width: 220, boxSizing: "border-box", background: "transparent", color: "inherit" }}
      />
      <SavePulse value={value} onSave={fakeSave} tone={tone} debounce={debounce} onStatusChange={onStatus} />
    </span>
  )
}

class SavePulseElement extends HTMLElement {
  static observedAttributes = ["data-props", "latency", "outcome", "tone"]
  private root?: Root
  private props(): EmbedProps {
    try { return JSON.parse(this.getAttribute("data-props") || "{}") } catch { return {} }
  }
  connectedCallback() { this.root ??= createRoot(this); this.renderPulse() }
  attributeChangedCallback() { this.renderPulse() }
  disconnectedCallback() { this.root?.unmount(); this.root = undefined }
  private renderPulse() {
    if (!this.root) return
    const p = this.props()
    this.root.render(
      <EmbedHost
        latency={p.latency ?? (this.getAttribute("latency") != null ? Number(this.getAttribute("latency")) : undefined)}
        outcome={p.outcome ?? ((this.getAttribute("outcome") as EmbedProps["outcome"]) || undefined)}
        tone={p.tone ?? ((this.getAttribute("tone") as EmbedProps["tone"]) || undefined)}
        debounce={p.debounce}
        onStatus={status => this.dispatchEvent(
          new CustomEvent("save-pulse-change", { bubbles: true, detail: { status } }))}
      />,
    )
  }
}
if (!customElements.get("md-muse-save-pulse")) {
  customElements.define("md-muse-save-pulse", SavePulseElement)
}
