import {createRoot, type Root} from "react-dom/client"
import {BeadCount} from "./BeadCount"

class BeadCountElement extends HTMLElement {
  static observedAttributes = ["title"]
  private root?: Root
  connectedCallback() {
    if (this.root) return
    this.root = createRoot(this)
    this.renderCount()
  }
  disconnectedCallback() {
    this.root?.unmount()
    this.root = undefined
  }
  attributeChangedCallback() {
    this.renderCount()
  }
  private renderCount() {
    this.root?.render(
      <BeadCount
        title={this.getAttribute("title") ?? undefined}
        onChange={change =>
          this.dispatchEvent(new CustomEvent("bead-count-change", {detail: change, bubbles: true}))
        }
      />,
    )
  }
}
if (!customElements.get("md-muse-bead-count")) customElements.define("md-muse-bead-count", BeadCountElement)
