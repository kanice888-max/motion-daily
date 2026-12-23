import {PulseStamp,type PulseStampProps} from "./PulseStamp"
import {createRoot} from "react-dom/client"
import "./showcase.css"
const mount=document.getElementById("demo")!,root=createRoot(mount)
let revision=0
const initial:PulseStampProps={label:"Publishing",status:"working",progress:63}
function render(props:PulseStampProps){root.render(<div className="ps-showcase"><PulseStamp key={revision} {...initial} {...props}/><strong>Publishing</strong></div>)}
render(initial)
mount.addEventListener("md-preview",event=>{const e=event as CustomEvent<PulseStampProps>&{replay?:boolean};if(e.replay)revision++;render(e.detail)})
