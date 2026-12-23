import {createRoot,type Root} from "react-dom/client"
import {Tideprint,type TideprintProps} from "./Tideprint"
class TideprintElement extends HTMLElement {
  static observedAttributes=["data-props"]
  private root?:Root
  private externalKey?:number
  private previous=""
  private revision=0
  connectedCallback(){if(!this.root){this.root=createRoot(this);this.previous="";this.render()}}
  disconnectedCallback(){this.root?.unmount();this.root=undefined}
  attributeChangedCallback(){this.render(true)}
  replay(){this.revision++;this.render()}
  private render(fromAttribute=false){
    if(!this.root)return
    const json=this.getAttribute("data-props")||"{}"
    let p:Partial<TideprintProps>={}
    try{p=JSON.parse(json)||{}}catch{}
    // Preserve the documented repeated-attribute shortcut for existing embeds.
    if(fromAttribute && json===this.previous)this.revision++
    if(p.restartKey!==this.externalKey)this.revision++
    this.externalKey=p.restartKey
    this.previous=json
    this.root.render(<Tideprint fold={p.fold} period={p.period} palette={p.palette} motion={p.motion} restartKey={this.revision}/>)
  }
}
if(!customElements.get("md-tideprint"))customElements.define("md-tideprint",TideprintElement)
