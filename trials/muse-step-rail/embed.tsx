import { createRoot, type Root } from "react-dom/client"
import { StepRail, type StepItem, type StepRailProps } from "./StepRail"

// Generic placeholder only: hosts pass their own steps via data-props.
const FALLBACK: StepItem[] = [
  { id: "step-1", label: "第一步" },
  { id: "step-2", label: "第二步" },
  { id: "step-3", label: "第三步" },
  { id: "step-4", label: "第四步" },
]

class StepRailElement extends HTMLElement {
  static observedAttributes = ["data-props", "value", "orientation", "label"]
  private root?: Root
  private resetKey = 0
  // Local back-step so gallery previews (no host state) still respond to
  // node clicks; a fresh data-props from the host/slider overrides it.
  private localStep?: number

  private props(): Partial<StepRailProps> & { current?: number } {
    try { return JSON.parse(this.getAttribute("data-props") || "{}") } catch { return {} }
  }
  connectedCallback() { this.root ??= createRoot(this); this.renderRail() }
  attributeChangedCallback(name: string) {
    if (name === "data-props") this.localStep = undefined
    this.renderRail()
  }
  disconnectedCallback() { this.root?.unmount(); this.root = undefined }
  replay() { this.resetKey++; this.renderRail() }
  private renderRail() {
    if (!this.root) return
    const p = this.props()
    const current = this.localStep ?? (typeof p.step === "number" ? p.step - 1
      : typeof p.current === "number" ? p.current
      : typeof p.value === "number" ? p.value
      : Number(this.getAttribute("value")) || 0)
    this.root.render(
      <StepRail
        key={this.resetKey}
        steps={Array.isArray(p.steps) ? p.steps : FALLBACK}
        value={current}
        orientation={p.orientation ?? (this.getAttribute("orientation") === "vertical" ? "vertical" : "horizontal")}
        allowBack={p.allowBack}
        disabled={p.disabled}
        label={typeof p.label === "string" ? p.label : this.getAttribute("label") || undefined}
        onChange={(index, step) => {
          this.localStep = index
          this.renderRail()
          this.dispatchEvent(new CustomEvent("step-rail-change", { bubbles: true, detail: { index, id: step.id } }))
        }}
      />,
    )
  }
}
if (!customElements.get("md-muse-step-rail")) customElements.define("md-muse-step-rail", StepRailElement)
