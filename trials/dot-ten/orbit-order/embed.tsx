import {createRoot,type Root} from "react-dom/client"
import {OrbitOrder} from "./OrbitOrder"
class DemoElement extends HTMLElement {
 private root?:Root
 connectedCallback(){if(this.root)return;this.root=createRoot(this);this.root.render(<OrbitOrder/>)}
 disconnectedCallback(){this.root?.unmount();this.root=undefined}
}
if(!customElements.get("md-dot-orbit-order"))customElements.define("md-dot-orbit-order",DemoElement)
