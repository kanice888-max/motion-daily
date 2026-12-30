import {createRoot,type Root} from "react-dom/client"
import {BridgeTest} from "./BridgeTest"
class BridgeElement extends HTMLElement { private root?:Root; connectedCallback(){this.root=createRoot(this);this.root.render(<BridgeTest label={this.getAttribute("label")||undefined}/>)} disconnectedCallback(){this.root?.unmount();this.root=undefined} }
if(!customElements.get("md-muse-bridge-test"))customElements.define("md-muse-bridge-test",BridgeElement);