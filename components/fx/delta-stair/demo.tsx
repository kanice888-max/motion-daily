import {createRoot} from "react-dom/client"
import {EclipseScreen,type EclipseScreenProps} from "./EclipseScreen"
const mount=document.getElementById("demo")!
const root=createRoot(mount)
let revision=0
const initial:EclipseScreenProps={phase:12,period:12,motion:"flow"}
root.render(<EclipseScreen {...initial}/>)
mount.addEventListener("md-preview",event=>{
 const e=event as CustomEvent<EclipseScreenProps>&{replay?:boolean}
 if(e.replay)revision++
 root.render(<EclipseScreen key={revision} {...initial} {...e.detail}/>)
})
