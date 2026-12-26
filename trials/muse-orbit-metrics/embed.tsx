import { createRoot, type Root } from "react-dom/client"
import { OrbitMetrics, type OrbitMetric, type OrbitMetricsProps } from "./OrbitMetrics"

const FALLBACK: OrbitMetric[] = [
  { id: "hr", label: "心率", value: "148", detail: "bpm · 阈值区" },
  { id: "pace", label: "配速", value: "4'52\"", detail: "每公里" },
  { id: "cadence", label: "步频", value: "182", detail: "步 / 分" },
  { id: "spo2", label: "血氧", value: "97%", detail: "静息基线 98%" },
  { id: "kcal", label: "消耗", value: "612", detail: "千卡 · 本次训练" },
]

class OrbitMetricsElement extends HTMLElement {
  static observedAttributes = ["data-props", "speed", "tone"]
  private root?: Root
  private props(): Partial<OrbitMetricsProps> {
    try { return JSON.parse(this.getAttribute("data-props") || "{}") } catch { return {} }
  }
  connectedCallback() { this.root ??= createRoot(this); this.renderOrbit() }
  attributeChangedCallback() { this.renderOrbit() }
  disconnectedCallback() { this.root?.unmount(); this.root = undefined }
  private renderOrbit() {
    if (!this.root) return
    const p = this.props()
    const speed = typeof p.speed === "number" ? p.speed
      : this.getAttribute("speed") != null ? Number(this.getAttribute("speed")) : undefined
    this.root.render(
      <OrbitMetrics
        items={Array.isArray(p.items) && p.items.length ? p.items : FALLBACK}
        speed={speed}
        tone={p.tone ?? (this.getAttribute("tone") as OrbitMetricsProps["tone"]) ?? undefined}
        onActiveChange={id => this.dispatchEvent(
          new CustomEvent("orbit-metrics-change", { bubbles: true, detail: { id } }))}
      />,
    )
  }
}
if (!customElements.get("md-muse-orbit-metrics")) {
  customElements.define("md-muse-orbit-metrics", OrbitMetricsElement)
}
