import {createRoot} from "react-dom/client"
import {PolarScales,type PolarScalesProps} from "./PolarScales"

const mount=document.getElementById("demo")!
const root=createRoot(mount)
let revision=0
const initial:PolarScalesProps={phase:16,density:82,period:16,motion:"flow"}
root.render(<PolarScales {...initial}/>)
mount.addEventListener("md-preview",event=>{
 const e=event as CustomEvent<PolarScalesProps>&{replay?:boolean}
 if(e.replay)revision++
 root.render(<PolarScales key={revision} {...initial} {...e.detail}/>)
})
