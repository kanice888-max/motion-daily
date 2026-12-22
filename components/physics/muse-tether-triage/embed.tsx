import { createRoot, type Root } from "react-dom/client"
import { TetherTriage } from "./TetherTriage"

class TetherTriageElement extends HTMLElement {
  static observedAttributes = ["label"]
  private root?: Root
  attributeChangedCallback() { this.renderTriage() }
  connectedCallback() {
    if (this.root) return
    this.root = createRoot(this)
    this.renderTriage()
  }
  private renderTriage() {
    this.root?.render(
      <TetherTriage
        label={this.getAttribute("label") || undefined}
        onDecision={decision => this.dispatchEvent(new CustomEvent("tether-decision", { detail: decision, bubbles: true }))}
      />,
    )
  }
  disconnectedCallback() {
    this.root?.unmount()
    this.root = undefined
  }
}
if (!customElements.get("md-muse-tether-triage")) {
  customElements.define("md-muse-tether-triage", TetherTriageElement)
}
