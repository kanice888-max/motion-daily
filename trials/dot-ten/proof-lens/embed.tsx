import {createRoot,type Root} from "react-dom/client"
import {ProofLens} from "./ProofLens"
class DemoElement extends HTMLElement {
 private root?:Root
 connectedCallback(){if(this.root)return;this.root=createRoot(this);this.root.render(<ProofLens/>)}
 disconnectedCallback(){this.root?.unmount();this.root=undefined}
}
if(!customElements.get("md-dot-proof-lens"))customElements.define("md-dot-proof-lens",DemoElement)
