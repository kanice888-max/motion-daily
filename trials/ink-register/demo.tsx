import {InkRegister,type InkRegisterProps} from "./InkRegister"
import {createRoot} from "react-dom/client"
import "./showcase.css"
const mount=document.getElementById("demo")!,root=createRoot(mount)
let revision=0
const initial:InkRegisterProps={text:"OFF\nREGISTER",offset:12,align:"left"}
function render(props:InkRegisterProps){root.render(<div className="ir-showcase"><InkRegister key={revision} {...initial} {...props} marks/></div>)}
render(initial)
mount.addEventListener("md-preview",event=>{const e=event as CustomEvent<InkRegisterProps>&{replay?:boolean};if(e.replay)revision++;render(e.detail)})
