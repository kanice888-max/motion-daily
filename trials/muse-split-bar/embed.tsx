import {createRoot, type Root} from "react-dom/client"
import {SplitBar} from "./SplitBar"

class SplitBarElement extends HTMLElement {
  static observedAttributes = ["title", "total"]
  private root?: Root
  connectedCallback() {
    if (this.root) return
    this.root = createRoot(this)
    this.renderBar()
  }
  disconnectedCallback() {
    this.root?.unmount()
    this.root = undefined
  }
  attributeChangedCallback() {
    this.renderBar()
  }
  private renderBar() {
    const total = Number(this.getAttribute("total"))
    this.root?.render(
      <SplitBar
        title={this.getAttribute("title") ?? undefined}
        total={Number.isFinite(total) && total > 0 ? total : undefined}
        onChange={change =>
          this.dispatchEvent(new CustomEvent("split-bar-change", {detail: change, bubbles: true}))
        }
      />,
    )
  }
}
if (!customElements.get("md-muse-split-bar")) customElements.define("md-muse-split-bar", SplitBarElement)
