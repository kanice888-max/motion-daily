import {createRoot} from "react-dom/client"
import {Tideprint, type TideprintProps} from "./Tideprint"

const mount = document.getElementById("demo")!
const root = createRoot(mount)
let revision = 0
mount.addEventListener("md-preview", event=>{
  const preview = event as CustomEvent<TideprintProps> & {replay?: boolean}
  if (preview.replay) revision++
  root.render(<Tideprint {...preview.detail} restartKey={revision} />)
})
root.render(<Tideprint/>)
