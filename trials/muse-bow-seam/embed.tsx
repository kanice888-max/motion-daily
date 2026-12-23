import { createRoot, type Root } from "react-dom/client"
import { BowSeam, type BowScene, type BowSeamProps } from "./BowSeam"

const SKYLINE = [34, 52, 41, 63, 47, 58, 38, 55, 44, 66, 49, 36]
const FALLBACK_BEFORE: BowScene = {
  label: "白天", caption: "白天", sky: ["#8ec7e8", "#e8f4fa"],
  building: "#5b7a94", orb: "#ffcf5c", heights: SKYLINE,
}
const FALLBACK_AFTER: BowScene = {
  label: "夜晚", caption: "夜晚", sky: ["#141c33", "#33415e"],
  building: "#10141f", orb: "#f2ead2", lit: true, heights: SKYLINE,
}

class BowSeamElement extends HTMLElement {
  static observedAttributes = ["data-props", "value", "bow", "label"]
  private root?: Root
  private resetKey = 0

  private props(): Partial<BowSeamProps> {
    try { return JSON.parse(this.getAttribute("data-props") || "{}") } catch { return {} }
  }
  connectedCallback() { this.root ??= createRoot(this); this.renderSeam() }
  attributeChangedCallback() { this.renderSeam() }
  disconnectedCallback() { this.root?.unmount(); this.root = undefined }
  replay() { this.resetKey++; this.renderSeam() }
  private renderSeam() {
    if (!this.root) return
    const p = this.props()
    const num = (v: unknown, attr: string) =>
      typeof v === "number" ? v : Number(this.getAttribute(attr)) || undefined
    this.root.render(
      <BowSeam
        key={this.resetKey}
        before={p.before ?? FALLBACK_BEFORE}
        after={p.after ?? FALLBACK_AFTER}
        defaultValue={num(p.value, "value") ?? 50}
        bow={num(p.bow, "bow")}
        label={typeof p.label === "string" ? p.label : this.getAttribute("label") || undefined}
        onChange={value =>
          this.dispatchEvent(new CustomEvent("bow-seam-change", { bubbles: true, detail: { value } }))}
      />,
    )
  }
}
if (!customElements.get("md-muse-bow-seam")) customElements.define("md-muse-bow-seam", BowSeamElement)
