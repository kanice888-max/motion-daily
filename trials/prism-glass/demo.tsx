import {PrismGlass,type PrismGlassProps} from "./PrismGlass"
import {createRoot} from "react-dom/client"
const mount=document.getElementById("demo")!
const root=createRoot(mount)
let revision=0
const initial={"angle": 35, "spread": 55, "palette": "violet"} as PrismGlassProps
root.render(<PrismGlass {...initial}/>)
mount.addEventListener("md-preview",event=>{const e=event as CustomEvent<PrismGlassProps>&{replay?:boolean};if(e.replay)revision++;root.render(<PrismGlass key={revision} {...initial} {...e.detail}/>)})
