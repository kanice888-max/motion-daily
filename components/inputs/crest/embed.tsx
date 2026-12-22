import { createRoot, type Root } from "react-dom/client"
import { Crest } from "./Crest"

class CrestElement extends HTMLElement {
  static observedAttributes = ["label"]
  private root?: Root
  attributeChangedCallback() { this.renderCrest() }
  connectedCallback() {
    if (this.root) return
    this.root = createRoot(this)
    this.renderCrest()
  }
  private renderCrest() {
    this.root?.render(<Crest label={this.getAttribute("label") || undefined}
      defaultValue={Number(this.getAttribute("value") ?? 64)}
      onChange={value => this.dispatchEvent(new CustomEvent("crest-change", { detail: value, bubbles:true }))}/>)
  }
  disconnectedCallback() {
    this.root?.unmount()
    this.root = undefined
  }
}
if (!customElements.get("md-crest")) customElements.define("md-crest", CrestElement)
