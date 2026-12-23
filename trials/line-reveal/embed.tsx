import {createRoot, type Root} from "react-dom/client"
import {LineReveal, type LineRevealProps} from "./LineReveal"

class RevealElement extends HTMLElement {
  static observedAttributes=["data-props"]
  private root?: Root
  private revision=0
  connectedCallback(){
    this.root ??= createRoot(this)
    this.draw()
  }
  disconnectedCallback(){
    this.root?.unmount()
    this.root=undefined
  }
  attributeChangedCallback(){ this.draw() }
  replay(){ this.revision++; this.draw() }
  private draw(){
    if(!this.root) return
    let p: Partial<LineRevealProps>
    try { p=JSON.parse(this.getAttribute("data-props") || "{}") } catch { p={} }
    this.root.render(<LineReveal restartKey={this.revision} text={typeof p?.text==="string"?p.text:""}
      direction={p?.direction} delay={p?.delay} duration={p?.duration}/>)
  }
}
if (!customElements.get("md-line-reveal")) customElements.define("md-line-reveal",RevealElement)
