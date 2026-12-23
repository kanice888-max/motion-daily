import { createRoot } from "react-dom/client"
import { LineReveal, type LineRevealProps } from "./LineReveal"

const mount = document.getElementById("demo")!
const root = createRoot(mount)
let replay = 0
mount.addEventListener("md-preview",event=>{
  const props = (event as CustomEvent<LineRevealProps>).detail
  root.render(<LineReveal key={++replay} {...props} />)
})
