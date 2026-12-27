import {createRoot} from "react-dom/client"
import {RevisionPick} from "./RevisionPick"
createRoot(document.getElementById("demo")!).render(<RevisionPick original="Make room for what matters." revision="Make space for what matters." />)
