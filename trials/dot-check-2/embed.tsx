import {createRoot,type Root} from "react-dom/client"
import {FrameShift,isFrameRatio} from "./FrameShift"
class FrameShiftElement extends HTMLElement{
  private root?:Root
  connectedCallback(){
    if(this.root)return
    this.root=createRoot(this)
    const value=this.getAttribute("ratio")
    this.root.render(<FrameShift initialRatio={isFrameRatio(value)?value:undefined} onChange={ratio=>this.dispatchEvent(new CustomEvent("frame-change",{detail:{ratio},bubbles:true}))}/>)
  }
  disconnectedCallback(){this.root?.unmount();this.root=undefined}
}
if(!customElements.get("md-frame-shift"))customElements.define("md-frame-shift",FrameShiftElement)
