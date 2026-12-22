import {createRoot, type Root} from "react-dom/client"
import {EchoGate} from "./EchoGate"

class EchoGateElement extends HTMLElement {
  static observedAttributes = ["action-label", "target-label"]
  private root?: Root
  connectedCallback() {
    if (this.root) return
    this.root = createRoot(this)
    this.renderGate()
  }
  disconnectedCallback() {
    this.root?.unmount()
    this.root = undefined
  }
  attributeChangedCallback() {
    this.renderGate()
  }
  private renderGate() {
    this.root?.render(
      <EchoGate
        actionLabel={this.getAttribute("action-label") ?? undefined}
        targetLabel={this.getAttribute("target-label") ?? undefined}
        onConfirm={result =>
          this.dispatchEvent(new CustomEvent("echo-gate-confirm", {detail: result, bubbles: true}))
        }
        onFail={attempts =>
          this.dispatchEvent(new CustomEvent("echo-gate-fail", {detail: {attempts}, bubbles: true}))
        }
      />,
    )
  }
}
if (!customElements.get("md-muse-echo-gate")) customElements.define("md-muse-echo-gate", EchoGateElement)
