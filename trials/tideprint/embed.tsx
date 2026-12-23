import {createRoot,type Root} from "react-dom/client"
import {Tideprint,type TideprintProps} from "./Tideprint"
class TideprintElement extends HTMLElement {
  static observedAttributes=["data-props"]
  private root?:Root
  private previous=""
  private revision=0
  connectedCallback(){if(!this.root){this.root=createRoot(this);this.previous="";this.render()}}
  disconnectedCallback(){this.root?.unmount();this.root=undefined}
  attributeChangedCallback(){this.render()}
  private render(){
    if(!this.root)return
    const json=this.getAttribute("data-props")||"{}"
    let p:Partial<TideprintProps>={}
    try{p=JSON.parse(json)||{}}catch{}
    if(json===this.previous)this.revision++
    this.previous=json
    this.root.render(<Tideprint fold={p.fold} period={p.period} palette={p.palette} motion={p.motion} restartKey={p.restartKey??this.revision}/>)
  }
}
if(!customElements.get("md-tideprint"))customElements.define("md-tideprint",TideprintElement)
