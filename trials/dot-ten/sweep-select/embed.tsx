import {createRoot,type Root} from "react-dom/client"
import {SweepSelect} from "./SweepSelect"
class DemoElement extends HTMLElement {
 private root?:Root
 connectedCallback(){if(this.root)return;this.root=createRoot(this);this.root.render(<SweepSelect/>)}
 disconnectedCallback(){this.root?.unmount();this.root=undefined}
}
if(!customElements.get("md-dot-sweep-select"))customElements.define("md-dot-sweep-select",DemoElement)
