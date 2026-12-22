import {createRoot, type Root} from "react-dom/client"
import {TuckCard} from "./TuckCard"
class TuckElement extends HTMLElement {
  static observedAttributes = ["title", "description"]
  private root?: Root
  connectedCallback(){
    if(this.root) return
    this.root = createRoot(this)
    this.renderCard()
  }
  disconnectedCallback(){
    this.root?.unmount()
    this.root = undefined
  }
  attributeChangedCallback(){this.renderCard()}
  private renderCard(){
    this.root?.render(<TuckCard title={this.getAttribute("title") ?? undefined} description={this.getAttribute("description") ?? undefined} initialArchived={this.hasAttribute("archived")} onChange={archived=>this.dispatchEvent(new CustomEvent("tuck-change",{detail:{archived},bubbles:true}))}/>)
  }
}
if(!customElements.get("md-tuck-card")) customElements.define("md-tuck-card",TuckElement)
