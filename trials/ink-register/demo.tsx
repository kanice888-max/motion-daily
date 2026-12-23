import {InkRegister,type InkRegisterProps} from "./InkRegister"
import {createRoot} from "react-dom/client"
const mount=document.getElementById("demo")!
const root=createRoot(mount)
let revision=0
const initial={"text": "OFF\nREGISTER", "offset": 12, "align": "left"} as InkRegisterProps
root.render(<div style={{width:"100%"}}><InkRegister {...initial}/></div>)
mount.addEventListener("md-preview",event=>{const e=event as CustomEvent<InkRegisterProps>&{replay?:boolean};if(e.replay)revision++;root.render(<div style={{width:"100%"}}><InkRegister key={revision} {...initial} {...e.detail}/></div>)})
