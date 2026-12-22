import {createRoot,type Root} from "react-dom/client"
import {DepthChronicle} from "./DepthChronicle"
class DemoElement extends HTMLElement {
 private root?:Root
 connectedCallback(){if(this.root)return;this.root=createRoot(this);this.root.render(<DepthChronicle/>)}
 disconnectedCallback(){this.root?.unmount();this.root=undefined}
}
if(!customElements.get("md-dot-depth-chronicle"))customElements.define("md-dot-depth-chronicle",DemoElement)
