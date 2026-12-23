import {createRoot} from "react-dom/client"
import {LineReveal, type LineRevealProps} from "./LineReveal"

const mount = document.getElementById("demo")!
const root = createRoot(mount)
let revision = 0
mount.addEventListener("md-preview", event=>{
  const preview = event as CustomEvent<LineRevealProps> & {replay?: boolean}
  if (preview.replay) revision++
  root.render(<LineReveal {...preview.detail} restartKey={revision} />)
})
