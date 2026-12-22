import {createRoot,type Root} from "react-dom/client"
import {RailAtlas} from "./RailAtlas"
class DemoElement extends HTMLElement {
 private root?:Root
 connectedCallback(){if(this.root)return;this.root=createRoot(this);this.root.render(<RailAtlas/>)}
 disconnectedCallback(){this.root?.unmount();this.root=undefined}
}
if(!customElements.get("md-dot-rail-atlas"))customElements.define("md-dot-rail-atlas",DemoElement)
