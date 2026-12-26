import {createRoot} from "react-dom/client"
import {ApertureType,type ApertureTypeProps} from "./ApertureType"
const mount=document.getElementById("demo")!
mount.style.setProperty("--at-ink","var(--site-ink,currentColor)")
const root=createRoot(mount)
const initial:ApertureTypeProps={text:"Form follows\nfeeling.",phase:0,duration:1350,motion:"flow",angle:105}
let revision=0
root.render(<ApertureType {...initial}/>)
mount.addEventListener("md-preview",event=>{
 const e=event as CustomEvent<ApertureTypeProps>&{replay?:boolean}
 if(e.replay)revision++
 root.render(<ApertureType key={revision} {...initial} {...e.detail}/>)
})
