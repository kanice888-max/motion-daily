import {createRoot,type Root} from "react-dom/client"
import {PeelTicket} from "./PeelTicket"
class DemoElement extends HTMLElement {
 private root?:Root
 connectedCallback(){if(this.root)return;this.root=createRoot(this);this.root.render(<PeelTicket/>)}
 disconnectedCallback(){this.root?.unmount();this.root=undefined}
}
if(!customElements.get("md-dot-peel-ticket"))customElements.define("md-dot-peel-ticket",DemoElement)
