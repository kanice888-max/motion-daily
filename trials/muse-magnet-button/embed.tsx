import { createRoot, type Root } from "react-dom/client"
import { MagnetButton, type MagnetButtonProps } from "./MagnetButton"

class MagnetButtonElement extends HTMLElement {
  static observedAttributes = ["data-props", "strength", "tone"]
  private root?: Root
  private props(): Partial<MagnetButtonProps> & { text?: string } {
    try { return JSON.parse(this.getAttribute("data-props") || "{}") } catch { return {} }
  }
  connectedCallback() { this.root ??= createRoot(this); this.renderButton() }
  attributeChangedCallback() { this.renderButton() }
  disconnectedCallback() { this.root?.unmount(); this.root = undefined }
  private renderButton() {
    if (!this.root) return
    const p = this.props()
    const strength = typeof p.strength === "number" ? p.strength
      : this.getAttribute("strength") != null ? Number(this.getAttribute("strength")) : undefined
    this.root.render(
      <MagnetButton
        strength={strength}
        tone={p.tone ?? (this.getAttribute("tone") as MagnetButtonProps["tone"]) ?? undefined}
        disabled={p.disabled}
        onClick={() => this.dispatchEvent(
          new CustomEvent("magnet-button-click", { bubbles: true }))}
      >
        {p.text ?? "预订首采茶"}
      </MagnetButton>,
    )
  }
}
if (!customElements.get("md-muse-magnet-button")) {
  customElements.define("md-muse-magnet-button", MagnetButtonElement)
}
