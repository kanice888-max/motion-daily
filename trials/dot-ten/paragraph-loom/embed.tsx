import {createRoot,type Root} from "react-dom/client"
import {ParagraphLoom} from "./ParagraphLoom"
class DemoElement extends HTMLElement {
 private root?:Root
 connectedCallback(){if(this.root)return;this.root=createRoot(this);this.root.render(<ParagraphLoom/>)}
 disconnectedCallback(){this.root?.unmount();this.root=undefined}
}
if(!customElements.get("md-dot-paragraph-loom"))customElements.define("md-dot-paragraph-loom",DemoElement)
