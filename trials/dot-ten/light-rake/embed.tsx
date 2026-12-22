import {createRoot,type Root} from "react-dom/client"
import {LightRake} from "./LightRake"
class DemoElement extends HTMLElement {
 private root?:Root
 connectedCallback(){if(this.root)return;this.root=createRoot(this);this.root.render(<LightRake/>)}
 disconnectedCallback(){this.root?.unmount();this.root=undefined}
}
if(!customElements.get("md-dot-light-rake"))customElements.define("md-dot-light-rake",DemoElement)
