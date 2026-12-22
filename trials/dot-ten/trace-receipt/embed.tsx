import {createRoot,type Root} from "react-dom/client"
import {TraceReceipt} from "./TraceReceipt"
class DemoElement extends HTMLElement {
 private root?:Root
 connectedCallback(){if(this.root)return;this.root=createRoot(this);this.root.render(<TraceReceipt/>)}
 disconnectedCallback(){this.root?.unmount();this.root=undefined}
}
if(!customElements.get("md-dot-trace-receipt"))customElements.define("md-dot-trace-receipt",DemoElement)
