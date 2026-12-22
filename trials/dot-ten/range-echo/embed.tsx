import {createRoot,type Root} from "react-dom/client"
import {RangeEcho} from "./RangeEcho"
class DemoElement extends HTMLElement {
 private root?:Root
 connectedCallback(){if(this.root)return;this.root=createRoot(this);this.root.render(<RangeEcho/>)}
 disconnectedCallback(){this.root?.unmount();this.root=undefined}
}
if(!customElements.get("md-dot-range-echo"))customElements.define("md-dot-range-echo",DemoElement)
