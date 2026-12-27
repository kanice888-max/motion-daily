import {SillLight,type SillLightProps} from "./SillLight"
import {createRoot} from "react-dom/client"
const mount=document.getElementById("demo")!
const root=createRoot(mount)
const initial:SillLightProps={offset:66,angle:-18,softness:3,palette:"plaster"}
let revision=0
root.render(<SillLight {...initial}/>)
mount.addEventListener("md-preview",event=>{
 const e=event as CustomEvent<SillLightProps>&{replay?:boolean}
 if(e.replay)revision++
 root.render(<SillLight key={revision} {...initial} {...e.detail}/>)
})
