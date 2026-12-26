import {createRoot} from "react-dom/client"
import {LoomSurface,type LoomSurfaceProps} from "./LoomSurface"
const mount=document.getElementById("demo")!,root=createRoot(mount)
const initial:LoomSurfaceProps={phase:18,period:18,ribbon:32,motion:"flow"}
let revision=0;root.render(<LoomSurface {...initial}/>)
mount.addEventListener("md-preview",event=>{const e=event as CustomEvent<LoomSurfaceProps>&{replay?:boolean};if(e.replay)revision++;root.render(<LoomSurface key={revision} {...initial} {...e.detail}/>)})
